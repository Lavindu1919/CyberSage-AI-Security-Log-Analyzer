
from fastapi import FastAPI, HTTPException

from app.schemas import AnalysisRequest
from app.detector import detector


app = FastAPI(
    title="CyberSage ML Service",
    description="Machine learning based security log analysis API",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "success": True,
        "message": "CyberSage ML Service is running",
        "service": "CyberSage ML API"
    }


@app.get("/health")
def health():
    return {
        "success": True,
        "status": "healthy",
        "model": "IsolationForest",
        "service": "CyberSage ML Service"
    }


@app.post("/analyze")
def analyze_logs(request: AnalysisRequest):

    try:
        results = detector.analyze(request.logs)

        suspicious_count = sum(
            1 for result in results
            if result["riskScore"] >= 60
        )

        return {
            "success": True,
            "totalLogs": len(results),
            "suspiciousLogs": suspicious_count,
            "results": results
        }

    except Exception as error:
        print(f"Analysis error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Failed to analyze security logs"
        )
