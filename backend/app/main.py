import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.engine import Engine
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.api.bills import router as bills_router
from app.api.analytics import router as analytics_router
from app.api.health import router as health_router
from app.api.reminders import router as reminders_router
from app.core.config import get_settings
from app.db.session import initialize_database, make_engine, make_session_factory

logger = logging.getLogger(__name__)


def create_app(engine: Engine | None = None) -> FastAPI:
    settings = get_settings()
    database_engine = engine if engine is not None else make_engine(settings.database_url)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        initialize_database(database_engine)
        yield
        database_engine.dispose()

    application = FastAPI(title=settings.app_name, version=settings.app_version, lifespan=lifespan)
    application.state.session_factory = make_session_factory(database_engine)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Accept"],
    )
    application.include_router(health_router, prefix="/api/v1")
    application.include_router(bills_router, prefix="/api")
    application.include_router(analytics_router, prefix="/api")
    application.include_router(reminders_router, prefix="/api")

    @application.exception_handler(IntegrityError)
    async def integrity_error(_request: Request, _exc: IntegrityError):
        return JSONResponse(status_code=409, content={"detail": "Database constraint conflict"})

    @application.exception_handler(SQLAlchemyError)
    async def database_error(_request: Request, _exc: SQLAlchemyError):
        logger.error("Database operation failed")
        return JSONResponse(status_code=503, content={"detail": "Database operation failed"})

    @application.exception_handler(Exception)
    async def unexpected_error(request: Request, exc: Exception):
        logger.error("Unhandled request error on %s", request.url.path, exc_info=exc)
        return JSONResponse(status_code=500, content={"detail": "Internal server error"})

    return application


app = create_app()
