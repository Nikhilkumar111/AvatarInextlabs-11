from fastapi import APIRouter, WebSocket
from app.services.streaming.audio_stream_handler import handle_audio_stream

router = APIRouter()

@router.websocket("/ws/audio")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    await handle_audio_stream(websocket)