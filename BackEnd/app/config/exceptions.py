import logging

from fastapi import Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError


logger = logging.getLogger("matchpoint")


async def database_exception_handler(
    request: Request,
    exc: SQLAlchemyError,
):
    # Log the real database error on the server.
    # Do not expose database details to the frontend.
    logger.exception(
        "Database error during %s %s",
        request.method,
        request.url.path,
        exc_info=exc,
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "A database error occurred"
        },
    )


async def unexpected_exception_handler(
    request: Request,
    exc: Exception,
):
    # Log the real exception on the server.
    logger.exception(
        "Unexpected error during %s %s",
        request.method,
        request.url.path,
        exc_info=exc,
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected server error occurred"
        },
    )