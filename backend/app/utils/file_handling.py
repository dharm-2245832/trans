import os
import uuid
import aiofiles
from fastapi import UploadFile, HTTPException, status
from app.utils.logger import logger

ALLOWED_EXTENSIONS = {"mp4", "mov", "wav", "mp3", "mpeg"}
UPLOAD_DIR = "uploads"
TRANSCRIPT_DIR = "transcripts"

def get_file_extension(filename: str) -> str:
    return filename.split(".")[-1].lower() if "." in filename else ""

def is_valid_file(filename: str) -> bool:
    return get_file_extension(filename) in ALLOWED_EXTENSIONS

def is_video(filename: str) -> bool:
    return get_file_extension(filename) in {"mp4", "mov", "mpeg"}

async def save_upload_file(upload_file: UploadFile) -> str:
    if not is_valid_file(upload_file.filename):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    unique_filename = f"{uuid.uuid4()}_{upload_file.filename}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    try:
        async with aiofiles.open(file_path, 'wb') as out_file:
            while content := await upload_file.read(1024 * 1024):  # 1MB chunks
                await out_file.write(content)
        return file_path
    except Exception as e:
        logger.error(f"Error saving file {upload_file.filename}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error saving uploaded file"
        )

def delete_file(file_path: str):
    if file_path and os.path.exists(file_path):
        try:
            os.remove(file_path)
            logger.info(f"Deleted file: {file_path}")
        except Exception as e:
            logger.error(f"Error deleting file {file_path}: {e}")
