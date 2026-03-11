# from fastapi import WebSocket, WebSocketDisconnect

# from app.services.speech.deepgram_stt import transcribe_audio
# from app.services.ai.llm_service import generate_response
# from app.services.speech.deepgram_tts import synthesize_speech


# async def handle_audio_stream(ws: WebSocket):
#     try:
#         while True:
#             message = await ws.receive()

#             audio_chunk = message.get("bytes")

#             # Ignore non-audio messages
#             if audio_chunk is None:
#                 continue

#             transcript = await transcribe_audio(audio_chunk)

#             if not transcript:
#                 continue

#             print("User:", transcript)

#             ai_response = await generate_response(transcript)

#             print("AI:", ai_response)

#             audio_reply = await synthesize_speech(ai_response)

#             # Ensure TTS returned bytes
#             if isinstance(audio_reply, bytes):
#                 await ws.send_bytes(audio_reply)

#     except WebSocketDisconnect:
#         print("Client disconnected")
#         # The connection is already considered closed by the client.
#         # No need to explicitly call ws.close() here.

#     except Exception as e:
#         print("Stream error:", e)
#         # If an unexpected error occurs, the connection might still be open.
#         # It's *possible* you'd want to close it here, but often letting the function exit
#         # after logging the error is sufficient, and avoids double-close issues if the
#         # error was related to the connection already being in a bad state.
#         # If you *do* want to ensure it's closed, wrap it in a try-except for RuntimeError.
#         # Example:
#         # try:
#         #     await ws.close(code=1011) # 1011 for internal error
#         # except RuntimeError:
#         #     pass # Already closed

#     finally:
#         # REMOVE THIS LINE:
#         # await ws.close()
#         print("WebSocket handler finished.") # You can keep this for logging purposes









from fastapi import WebSocket, WebSocketDisconnect

from app.services.speech.deepgram_stt import transcribe_audio
from app.services.ai.llm_service import generate_response
from app.services.speech.deepgram_tts import synthesize_speech


async def handle_audio_stream(ws: WebSocket):
    buffer = b""  # audio buffer

    try:
        while True:
            message = await ws.receive()

            audio_chunk = message.get("bytes")

            # Ignore non-audio messages
            if audio_chunk is None:
                continue

            # Add chunk to buffer
            buffer += audio_chunk

            # Wait until enough audio is collected
            if len(buffer) < 32000:
                continue

            transcript = await transcribe_audio(buffer)

            # Clear buffer after sending to STT
            buffer = b""

            if not transcript:
                continue

            print("User:", transcript)

            ai_response = await generate_response(transcript)

            print("AI:", ai_response)

            audio_reply = await synthesize_speech(ai_response)

            if isinstance(audio_reply, bytes):
                await ws.send_bytes(audio_reply)

    except WebSocketDisconnect:
        print("Client disconnected")

    except Exception as e:
        print("Stream error:", e)

    finally:
        print("WebSocket handler finished.")










