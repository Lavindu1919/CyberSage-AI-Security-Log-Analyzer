
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  Activity,
  AlertTriangle,
  ShieldCheck,
  BrainCircuit,
  RefreshCw
} from 'lucide-react';

import {
  getAnalyses,
  runAnalysis
} from '../services/api';

import StatCard from '../components/dashboard/StatCard';
import RiskDistribution from '../components/dashboard/RiskDistribution';
import AnalysisHistoryChart from '../components/dashboard/AnalysisHistoryChart';
import SuspiciousLogsTable from '../components/dashboard/SuspiciousLogsTable';

export default function Dashboard() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const loadAnalyses = useCallback(async () => {
    try {
      setError('');

      const data = await getAnalyses();

      setAnalyses(data.analyses || []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalyses();
  }, [loadAnalyses]);

  const latestAnalysis = analyses[0];

  const results = latestAnalysis?.results || [];

  const statistics = useMemo(() => {
    const total = results.length;

    const suspicious = results.filter(
      item => item.riskScore >= 60
    ).length;

    const anomalies = results.filter(
      item => item.isAnomaly
    ).length;

    const critical = results.filter(
      item => item.riskLevel === 'critical'
    ).length;

    return { total, suspicious, anomalies, critical };
  }, [results]);

  const handleRunAnalysis = async () => {
    try {
      setRunning(true);
      setError('');

      await runAnalysis();

      await loadAnalyses();
    } catch (err) {
      setError(err.message || 'Analysis failed.');
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-slate-400">
        Loading CyberSage dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Dashboard heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Security Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            AI-powered security monitoring and threat detection
          </p>

          {latestAnalysis && (
            <p className="mt-2 text-xs text-slate-500">
              Latest analysis: {new Date(
                latestAnalysis.createdAt
              ).toLocaleString()}
            </p>
          )}
        </div>

        <button
          onClick={handleRunAnalysis}
          disabled={running}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <BrainCircuit size={18} />

          {running ? 'Analyzing Logs...' : 'Run ML Analysis'}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Analyzed Logs"
          value={statistics.total}
          description="Latest analysis"
          icon={Activity}
        />

        <StatCard
          title="Suspicious Logs"
          value={statistics.suspicious}
          description="Risk score 60 or above"
          icon={AlertTriangle}
        />

        <StatCard
          title="Detected Anomalies"
          value={statistics.anomalies}
          description="Flagged by anomaly detection"
          icon={BrainCircuit}
        />

        <StatCard
          title="Critical Events"
          value={statistics.critical}
          description="Critical risk classification"
          icon={ShieldCheck}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RiskDistribution results={results} />

        <AnalysisHistoryChart analyses={analyses} />
      </div>

      {/* Suspicious events */}
      <SuspiciousLogsTable results={results} />

      {/* Refresh */}
      <div className="flex justify-end">
        <button
          onClick={loadAnalyses}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <RefreshCw size={15} />
          Refresh Dashboard
        </button>
      </div>

    </div>
  );
}
