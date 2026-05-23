from fastapi import APIRouter, UploadFile, File, HTTPException, status
from fastapi.responses import FileResponse
from typing import List

from app.utils.file_handling import save_upload_file, is_video, delete_file
from app.services.ffmpeg_service import extract_audio
from app.services.transcription_service import transcribe_audio
from app.database.crud import TranscriptRepository
from app.models.transcript import TranscriptResponse, TranscriptListResponse

router = APIRouter()

@router.post("/transcribe", response_model=TranscriptResponse, status_code=status.HTTP_201_CREATED)
async def create_transcription(file: UploadFile = File(...)):
    """
    Uploads a video/audio file, transcribes it, stores in DB, and cleans up temp files.
    """
    file_path = None
    audio_path = None

    try:
        # 1. Save uploaded file
        file_path = await save_upload_file(file)

        import asyncio

        # 2. If video, extract audio
        if is_video(file.filename):
            audio_path = await asyncio.to_thread(extract_audio, file_path)
            target_path = audio_path
        else:
            target_path = file_path

        # 3. Transcribe audio
        transcription_result = await transcribe_audio(target_path)

        # 4. Store metadata in DB
        transcript_data = {
            "filename": file.filename,
            "original_filename": file.filename,
            "duration": transcription_result["duration"],
            "language": transcription_result["language"],
            "transcript_text": transcription_result["text"],
            "srt_filepath": transcription_result["srt_filepath"],
            "txt_filepath": transcription_result["txt_filepath"]
        }

        saved_transcript = await TranscriptRepository.create_transcript(transcript_data)

        # Convert to response model
        response_data = TranscriptResponse.from_mongo(saved_transcript.model_dump(by_alias=True))
        return response_data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        # 5. Delete temp uploaded files
        if file_path:
            delete_file(file_path)
        if audio_path:
            delete_file(audio_path)

@router.get("/transcriptions", response_model=TranscriptListResponse)
async def get_all_transcriptions():
    """Gets all previous transcriptions from DB."""
    transcripts_data = await TranscriptRepository.get_all_transcripts()
    transcripts = [TranscriptResponse.from_mongo(t) for t in transcripts_data]
    return TranscriptListResponse(transcripts=transcripts, total=len(transcripts))

@router.get("/transcriptions/{transcript_id}", response_model=TranscriptResponse)
async def get_transcript(transcript_id: str):
    """Gets a single transcript by ID."""
    transcript = await TranscriptRepository.get_transcript_by_id(transcript_id)
    if not transcript:
        raise HTTPException(status_code=404, detail="Transcript not found")
    return TranscriptResponse.from_mongo(transcript)

@router.delete("/transcriptions/{transcript_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_transcript(transcript_id: str):
    """Deletes a transcript from DB and removes its associated text files."""
    transcript = await TranscriptRepository.get_transcript_by_id(transcript_id)
    if not transcript:
        raise HTTPException(status_code=404, detail="Transcript not found")

    # Delete from DB
    deleted = await TranscriptRepository.delete_transcript(transcript_id)
    if not deleted:
        raise HTTPException(status_code=500, detail="Failed to delete transcript from database")

    # Delete associated files
    if transcript.get("txt_filepath"):
        delete_file(transcript["txt_filepath"])
    if transcript.get("srt_filepath"):
        delete_file(transcript["srt_filepath"])

@router.get("/download/txt/{transcript_id}")
async def download_txt(transcript_id: str):
    """Downloads the TXT transcript file."""
    transcript = await TranscriptRepository.get_transcript_by_id(transcript_id)
    if not transcript or not transcript.get("txt_filepath"):
        raise HTTPException(status_code=404, detail="Transcript file not found")

    file_path = transcript["txt_filepath"]
    return FileResponse(
        path=file_path,
        filename=f"{transcript['original_filename']}.txt",
        media_type='text/plain'
    )

@router.get("/download/srt/{transcript_id}")
async def download_srt(transcript_id: str):
    """Downloads the SRT subtitle file."""
    transcript = await TranscriptRepository.get_transcript_by_id(transcript_id)
    if not transcript or not transcript.get("srt_filepath"):
        raise HTTPException(status_code=404, detail="Subtitle file not found")

    file_path = transcript["srt_filepath"]
    return FileResponse(
        path=file_path,
        filename=f"{transcript['original_filename']}.srt",
        media_type='text/plain'
    )
