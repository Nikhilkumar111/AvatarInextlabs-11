from pydantic import BaseModel

class AudioMessage(BaseModel):
    type: str
    data: str