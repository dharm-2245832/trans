from fastapi import APIRouter
from app.controllers.transcribe_controller import router as transcribe_router

api_router = APIRouter()

api_router.include_router(transcribe_router, tags=["Transcriptions"])
