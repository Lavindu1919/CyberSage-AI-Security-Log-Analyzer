
import re
import numpy as np

from collections import Counter
from sklearn.ensemble import IsolationForest


SEVERITY_MAP = {
    "debug": 0,
    "info": 1,
    "warning": 2,
    "error": 3,
    "critical": 4
}


class SecurityDetector:

    def __init__(self):
        self.model = IsolationForest(
            n_estimators=100,
            contamination=0.05,
            random_state=42
        )

        # Demonstration baseline only.
        # Replace with an authorized, representative
        # benign log dataset before production use.
        rng = np.random.default_rng(42)

        baseline = np.column_stack([
            rng.choice([0, 1, 2], 1000, p=[0.1, 0.75, 0.15]),
            rng.normal(100, 35, 1000).clip(10, 500),
            rng.choice([0, 1], 1000, p=[0.97, 0.03]),
            rng.choice([0, 1], 1000, p=[0.2, 0.8]),
            rng.integers(0, 24, 1000)
        ])

        self.model.fit(baseline)

    def extract_features(self, log):

        level = str(log.level).lower()

        severity = SEVERITY_MAP.get(level, 1)

        message = log.message.lower()

        failed_login = int(
            bool(re.search(
                r"failed password|failed login|authentication failure|invalid password",
                message
            ))
        )

        has_ip = int(bool(log.sourceIp))

        event_hour = 12

        if log.occurredAt:
            try:
                event_hour = int(log.occurredAt[11:13])
                if not 0 <= event_hour <= 23:
                    event_hour = 12
            except (ValueError, TypeError):
                event_hour = 12

        return [
            severity,
            len(message),
            failed_login,
            has_ip,
            event_hour
        ]

    def analyze(self, logs):

        features = np.array([
            self.extract_features(log)
            for log in logs
        ])

        anomaly_predictions = self.model.predict(features)
        anomaly_values = self.model.decision_function(features)

        failed_ip_counts = Counter(
            log.sourceIp
            for log in logs
            if log.sourceIp and self.extract_features(log)[2] == 1
        )

        results = []

        for index, log in enumerate(logs):

            reasons = []
            rule_score = 0

            message = log.message.lower()
            level = log.level.lower()

            # Rule 1: Critical severity
            if level == "critical":
                reasons.append("Critical severity event")
                rule_score = max(rule_score, 90)

            # Rule 2: Failed authentication
            if self.extract_features(log)[2] == 1:
                reasons.append("Failed authentication detected")
                rule_score = max(rule_score, 65)

            # Rule 3: Repeated failed login attempts
            if (
                log.sourceIp
                and failed_ip_counts[log.sourceIp] >= 5
                and self.extract_features(log)[2] == 1
            ):
                reasons.append("Repeated failed logins from the same IP")
                rule_score = max(rule_score, 95)

            # Rule 4: Suspicious message keywords
            if re.search(
                r"unauthorized|privilege escalation|malware|"
                r"ransomware|command injection",
                message
            ):
                reasons.append("Suspicious security keyword detected")
                rule_score = max(rule_score, 80)

            # Isolation Forest anomaly score
            decision_value = float(anomaly_values[index])

            anomaly_score = int(
                np.clip(
                    (0.10 - decision_value) / 0.40 * 100,
                    0,
                    100
                )
            )

            is_anomaly = bool(anomaly_predictions[index] == -1)

            if is_anomaly:
                reasons.append("Unusual log behavior detected by Isolation Forest")

            # Combine rule and anomaly scores
            risk_score = int(
                min(100, max(
                    rule_score,
                    anomaly_score * 0.70 + rule_score * 0.30
                ))
            )

            if risk_score >= 80:
                risk_level = "critical"
            elif risk_score >= 60:
                risk_level = "high"
            elif risk_score >= 30:
                risk_level = "medium"
            else:
                risk_level = "low"

            results.append({
                "source": log.source,
                "hostname": log.hostname,
                "level": level,
                "eventType": log.eventType,
                "message": log.message,
                "sourceIp": log.sourceIp,
                "riskScore": risk_score,
                "riskLevel": risk_level,
                "isAnomaly": is_anomaly,
                "reasons": reasons,
                "anomalyDecisionValue": round(decision_value, 4)
            })

        return results


detector = SecurityDetector()
