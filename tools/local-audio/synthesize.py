"""Local Piper adapter. Supply an existing model and its matching .onnx.json.
Use uv run --project tools/local-audio python tools/local-audio/synthesize.py MODEL OUT.
The model's license must be recorded before use; model download is deliberately separate.
"""
import sys
import wave
from piper import PiperVoice

model, output = sys.argv[1:]
voice = PiperVoice.load(model)
with wave.open(output, "wb") as target:
    voice.synthesize_wav(sys.stdin.read(), target)
