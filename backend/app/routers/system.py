from fastapi import APIRouter

from app.models.system import HealthCheckResult

router = APIRouter(tags=["system"])


@router.get("/health")
def health() -> HealthCheckResult:
    return HealthCheckResult(status="ok")
