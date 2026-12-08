# Verification (2026-12-08)

Ran locally using Node.js 22.16.0:
- structural validator accepts the synthetic fixture only with `--allow-fixture`;
- SRT utility writes two correctly formatted synthetic cues;
- validator rejects fixture by default;
- six negative checks (overlap, gap, source offset/duration mismatch, caption outside narration, caption beyond timeline, duplicate scene ID) passed.

Not tested: external API calls, TTS, transcription/alignment, music retrieval, image generation, actual Remotion project creation/installation/render, video playback, provider credentials, Windows/macOS execution and discovery in individual coding-agent clients. FFmpeg was available but no media was produced. The utilities do not certify factual correctness, license rights or media sync. No actual video or audio is included.
