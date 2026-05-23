import os
import uuid
from faster_whisper import WhisperModel
from app.utils.logger import logger

# Initialize Whisper Model
# Using 'base' model for speed, can be upgraded to 'small', 'medium', or 'large-v3'
model_size = "base"
# Optional: Use "cuda" if GPU is available, else "cpu"
logger.info(f"Loading faster-whisper model '{model_size}'...")
model = WhisperModel(model_size, device="cpu", compute_type="int8")

def format_timestamp(seconds: float) -> str:
    """Formats seconds into SRT timestamp format (HH:MM:SS,mmm)"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    seconds_remaining = seconds % 60
    milliseconds = int((seconds_remaining - int(seconds_remaining)) * 1000)
    return f"{hours:02d}:{minutes:02d}:{int(seconds_remaining):02d},{milliseconds:03d}"

import asyncio

async def transcribe_audio(file_path: str):
    """
    Transcribes audio/video file using faster-whisper.
    Returns transcript text, language, duration, and generates TXT and SRT files.
    """
    try:
        logger.info(f"Starting transcription for {file_path}")
        # Run synchronous CPU-bound task in a thread pool to avoid blocking the event loop
        segments_gen, info = await asyncio.to_thread(model.transcribe, file_path, beam_size=5)

        # We need to evaluate the generator in a thread too because it runs inference
        segments = await asyncio.to_thread(list, segments_gen)

        language = info.language
        duration = info.duration

        full_text = []
        srt_content = []

        for i, segment in enumerate(segments):
            # For full text
            full_text.append(segment.text.strip())

            # For SRT
            start_time = format_timestamp(segment.start)
            end_time = format_timestamp(segment.end)
            srt_content.append(f"{i + 1}\n{start_time} --> {end_time}\n{segment.text.strip()}\n")

        final_text = " ".join(full_text)
        final_srt = "\n".join(srt_content)

        # Save TXT and SRT files
        base_filename = str(uuid.uuid4())
        txt_filepath = os.path.join("transcripts", f"{base_filename}.txt")
        srt_filepath = os.path.join("transcripts", f"{base_filename}.srt")

        with open(txt_filepath, "w", encoding="utf-8") as f:
            f.write(final_text)

        with open(srt_filepath, "w", encoding="utf-8") as f:
            f.write(final_srt)

        logger.info("Transcription completed successfully")

        return {
            "text": final_text,
            "language": language,
            "duration": duration,
            "txt_filepath": txt_filepath,
            "srt_filepath": srt_filepath
        }
    except Exception as e:
        logger.error(f"Error during transcription: {e}")
        raise Exception("Transcription failed")
