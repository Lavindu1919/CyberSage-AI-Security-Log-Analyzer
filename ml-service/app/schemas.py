
from typing import Optional
from pydantic import BaseModel, Field


class SecurityLog(BaseModel):
    source: str = Field(min_length=1, max_length=100)
    hostname: Optional[str] = "unknown"
    level: str = Field(min_length=1, max_length=20)
    eventType: Optional[str] = "general"
    message: str = Field(min_length=1, max_length=5000)
    sourceIp: Optional[str] = None
    occurredAt: Optional[str] = None


class AnalysisRequest(BaseModel):
    logs: list[SecurityLog] = Field(min_length=1, max_length=1000)


class AnalysisResult(BaseModel):
    total_logs: int
    suspicious_logs: int
    results: list[dict]
