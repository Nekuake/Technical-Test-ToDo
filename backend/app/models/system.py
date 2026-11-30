from pydantic import BaseModel


class HealthCheckResult(BaseModel):
    status: str
    detail: str | None = None
