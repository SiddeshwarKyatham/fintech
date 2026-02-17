from __future__ import annotations

import logging
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette import status

# Load .env from app directory so it works regardless of current working directory.
load_dotenv(Path(__file__).resolve().parent / ".env")

from app.database import Base, engine
from app.routers import auth, users


logger = logging.getLogger(__name__)


# Instantiate the FastAPI application.
app = FastAPI(
    title="Fintech API",
    version="0.1.0",
    description="Production-ready FastAPI application skeleton.",
)


# Configure CORS.
# Adjust `allow_origins` to your deployment domains in production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include routers.
app.include_router(auth.router)
app.include_router(users.router)


@app.get("/health", tags=["health"])
async def health_check() -> dict:
    """
    Simple health check endpoint.

    This can be extended later to include checks for:
    - Database connectivity
    - External service dependencies
    - Application configuration
    """
    return {"status": "ok"}


@app.on_event("startup")
async def on_startup() -> None:
    """
    Application startup hook.

    - Ensures all database tables are created based on SQLAlchemy models.
      For serious production use, prefer Alembic migrations instead of
      relying on `create_all`.
    """

    # Create DB tables if they do not exist.
    Base.metadata.create_all(bind=engine)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """
    Catch-all for unhandled server errors. Validation and HTTP errors
    are re-raised so FastAPI returns 422/4xx as appropriate.
    """
    from fastapi import HTTPException
    from fastapi.exceptions import RequestValidationError

    if isinstance(exc, (HTTPException, RequestValidationError)):
        raise exc
    logger.exception("Unhandled exception: %s", exc)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error."},
    )


# Additional routers will be included here, for example:
# from app.routers import users
# app.include_router(users.router, prefix="/users", tags=["users"])


if __name__ == "__main__":
    # This block is primarily for local development.
    # In production, use a proper ASGI server (e.g. `uvicorn app.main:app`).
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )

