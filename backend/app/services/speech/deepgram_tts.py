import asyncio
import logging
from app.deepgram_client import deepgram # Assuming 'deepgram' is a DeepgramClient instance

logger = logging.getLogger(__name__)

async def synthesize_speech(text: str) -> bytes | None:
    try:
        def generate_speech_sync():
            # Corrected call: deepgram.speak.v1.audio.generate
            # This assumes `deepgram` from `app.deepgram_client` is a DeepgramClient instance.
            response = deepgram.speak.v1.audio.generate(
                text=text,
                model="aura-2-asteria-en"  # Deepgram voice model
            )
            logger.info("Deepgram TTS API call successful.")
            return response.stream.getvalue()
            
        # Run the synchronous Deepgram call in a separate thread
        audio_bytes = await asyncio.to_thread(generate_speech_sync)
        return audio_bytes

    except Exception as e:
        logger.error("Deepgram TTS error: %s", e)
        return None
    




    