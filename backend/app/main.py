from fastapi import FastAPI
from app.api.routes.websocket import router as websocket_router
from app.api.routes.health import router as health_router

app = FastAPI(title="Voice AI Backend")

app.include_router(websocket_router)
app.include_router(health_router)


@app.get("/")
def root():
    return {"message": "Voice AI backend running"}

