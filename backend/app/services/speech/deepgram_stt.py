import asyncio
import logging
from deepgram.clients.prerecorded import PrerecordedOptions
from app.deepgram_client import deepgram

logger = logging.getLogger(__name__)

async def transcribe_audio(audio_bytes: bytes):
    try:
        options = PrerecordedOptions(
            model="nova-3",
            punctuate=True,
            encoding="linear16",
            sample_rate=16000,
            channels=1
        )

        response = await asyncio.to_thread(
            deepgram.listen.prerecorded.v("1").transcribe_file,
            {
                "buffer": audio_bytes,
                "mimetype": "audio/raw"
            },
            options
        )

        print("STT called")

        transcript = response["results"]["channels"][0]["alternatives"][0]["transcript"]

        print("Transcript:", transcript)

        return transcript if transcript else None

    except Exception as e:
        logger.error("Deepgram STT error: %s", e)
        return None