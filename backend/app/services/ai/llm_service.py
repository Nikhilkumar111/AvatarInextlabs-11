from google import genai
from app.core.config import GEMINI_API_KEY
import logging

logger = logging.getLogger(__name__)

client = genai.Client(api_key=GEMINI_API_KEY)


async def generate_response(text: str) -> str:
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=text
        )

        return response.text

    except Exception as e:
        logger.error("Gemini generation error: %s", e)
        return "Sorry, something went wrong while generating the response."