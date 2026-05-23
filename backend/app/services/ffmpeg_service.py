import ffmpeg
import os
from app.utils.logger import logger

def extract_audio(video_path: str) -> str:
    """
    Extracts audio from a video file and saves it as a temporary .wav file.
    Returns the path to the extracted audio file.
    """
    try:
        base_name = os.path.splitext(os.path.basename(video_path))[0]
        audio_output_path = os.path.join("uploads", f"{base_name}_extracted.wav")

        logger.info(f"Extracting audio from {video_path} to {audio_output_path}")

        stream = ffmpeg.input(video_path)
        stream = ffmpeg.output(stream, audio_output_path, acodec='pcm_s16le', ac=1, ar='16k')
        ffmpeg.run(stream, overwrite_output=True, quiet=True)

        return audio_output_path
    except ffmpeg.Error as e:
        logger.error(f"FFmpeg error: {e.stderr.decode() if e.stderr else str(e)}")
        raise Exception("Failed to extract audio from video")
    except Exception as e:
        logger.error(f"Error extracting audio: {str(e)}")
        raise e
