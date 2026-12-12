"""Local speech transcription with word timestamps; no audio is uploaded."""
import argparse
import hashlib
import json
from pathlib import Path
from faster_whisper import WhisperModel

parser = argparse.ArgumentParser()
parser.add_argument('files', nargs='+', type=Path)
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--model', default='small')
parser.add_argument('--model-dir', type=Path, default=Path('.cache/speech-models'))
parser.add_argument('--language', default='de')
args = parser.parse_args()
model = WhisperModel(args.model, device='cpu', compute_type='int8', download_root=str(args.model_dir))
result = {'method': 'local faster-whisper transcription; word timestamps are estimates, not forced alignment or listening review', 'model': args.model, 'recordings': []}
args.output.parent.mkdir(parents=True, exist_ok=True)
for path in args.files:
    segments, info = model.transcribe(str(path), language=args.language, word_timestamps=True, vad_filter=False, beam_size=5)
    words = [{'text': w.word.strip(), 'start': w.start, 'end': w.end} for s in segments for w in (s.words or [])]
    result['recordings'].append({'path': str(path), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'words': words})
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'{path}: {len(words)} Wörter', flush=True)
