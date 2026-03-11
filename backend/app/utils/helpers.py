import base64


def encode_audio(audio_bytes):
    return base64.b64encode(audio_bytes).decode()


def decode_audio(audio_base64):
    return base64.b64decode(audio_base64)