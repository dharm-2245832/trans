from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.utils.config import settings
from app.utils.logger import logger
from app.routes import api_router
from app.database.connection import connect_to_mongo, close_mongo_connection
import os
import uvicorn

app = FastAPI(
    title="Transcripto AI API",
    description="API for Video & Audio Transcription App",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Error Handling Middleware
@app.middleware("http")
async def error_handling_middleware(request: Request, call_next):
    try:
        response = await call_next(request)
        return response
    except Exception as exc:
        logger.error(f"Unhandled error processing request {request.url.path}: {exc}", exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"message": "Internal Server Error"}
        )

# Database connection events
@app.on_event("startup")
async def startup_db_client():
    logger.info("Starting up database client...")
    await connect_to_mongo()

    # Ensure upload and transcript directories exist
    os.makedirs("uploads", exist_ok=True)
    os.makedirs("transcripts", exist_ok=True)

@app.on_event("shutdown")
async def shutdown_db_client():
    logger.info("Shutting down database client...")
    await close_mongo_connection()

# Include Routers
app.include_router(api_router, prefix="/api")

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
