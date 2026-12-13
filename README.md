# erklärbär

**An agent-assisted workflow for creating illustrated educational videos.** Provide a topic, your own script, or a spoken recording. The agent can research and plan the film, prepare narration and visuals, and use Remotion and FFmpeg to produce an editable video project.

This is a local, file-based workflow for a coding agent, not a hosted service or a one-command video generator. The agent makes the research, teaching, design, and quality decisions; the included tools handle operations such as speech synthesis, timing, audio mixing, rendering, and technical checks.

## Choose your starting point

You can combine these inputs and say whether you want the agent to research, check, or leave the provided material unchanged:

- **A topic or question:** ask the agent to research the subject, document its sources, and develop a script.
- **Your own script:** provide the text and specify whether it must be followed exactly or may be edited. The agent can create visuals and, if requested, generate narration for it. You can also supply sources or ask the agent to research and check the content.
- **Your own recording:** provide your recorded narration, optionally with its script. The recording supplies the voice and determines the timing, so AI voice generation is not needed. The agent can build visuals and subtitles around the recording; it does not change the spoken content unless you request that.

For example:

> Research the water cycle and create a German educational video for sixth grade. Use the attached image as a visual style reference, a calm generated voice, optional subtitles, and an API budget of at most €2.

> Create a video from my attached script. Keep the wording unchanged and use the sources I provide.

> Use my voice recording and script to make an illustrated video. Keep the recording as the narration and do not generate a replacement voice.

The included [project instructions](AGENTS.md) currently default to German responses and production documents. You can request another language for a particular project.

## What it does

- Organizes each production under `videos/<slug>/`, with its own storyboard, sources, assets, audio, timeline, and film-specific Remotion code.
- When research or content review is requested, documents supporting sources and identified factual uncertainties, simplifications, source conflicts, and potential improvements in `production/sources.md`.
- Supports user-provided visual references, generated illustrations, and precise diagrams and animations drawn in code.
- Times scenes using measured narration segments. The default SRT uses segment boundaries, not word-level alignment.
- Renders a compact H.264/AAC MP4, optional subtitles, and separate source and license information. It does not add project branding or a credits screen automatically.
- Supports targeted revisions and reuses matching voice segments. A sound-only change can reuse the existing video stream.

`videos/` is deliberately ignored by Git. Productions, including their editable sources and media, stay on the local machine and need a separate backup or transfer. A fresh clone contains no example production.

## Requirements

- Node.js and npm; versions are pinned in `package-lock.json`.
- A coding agent that can use the project instructions and skills, such as Codex.
- FFmpeg and ffprobe: the project can use its npm binary packages, or `FFMPEG_PATH` and `FFPROBE_PATH` can point to local binaries.
- Remotion's bundled browser for rendering (`npx remotion browser ensure`).
- For **generated** narration, a configured speech provider: OpenAI, ElevenLabs, or an optional local Piper installation and separately acquired voice model. A supplied recording does not require AI voice synthesis. Credentials belong in environment variables; `.env.example` documents their names and is not loaded automatically.
- Network access and any applicable budget authorization for cloud providers, research, and installation. Python dependencies are managed with uv.

Remotion and other dependencies have their own licensing terms. In particular, Remotion is not MIT-licensed; see [Credits and third-party licenses](.agents/skills/educational-video/CREDITS.md).

## Setup

From the project directory:

```bash
npm ci
npm run skills:install
npm run typecheck
npm test
node tools/studio.mjs doctor
```

The official Remotion Agent Skills are installed separately from their upstream repository; they are not shipped or relicensed here. Some npm environments require explicit approval for the `ffmpeg-static` and `esbuild` install scripts. On Windows, `./tools/studio.ps1 doctor` can also import the relevant user-level environment variables without printing their values.

Open the repository in your coding agent and describe the video you want. The agent reads [AGENTS.md](AGENTS.md) and the [educational-video skill](.agents/skills/educational-video/SKILL.md), then creates a production and its film-specific `src/index.ts`.

## Continue a production

For an existing `videos/NAME/` production with an approved OpenAI API budget:

```bash
node tools/studio.mjs voice videos/NAME --provider openai --allow-paid
node tools/studio.mjs prepare videos/NAME
node tools/studio.mjs mix videos/NAME
node tools/studio.mjs render videos/NAME --preview
node tools/studio.mjs render videos/NAME
node tools/studio.mjs qa videos/NAME
```

The `--allow-paid` switch permits the API call; it does **not** enforce a spending limit. The agent must track the authorized budget. The default final export is 1440 × 810 when the production canvas is 1920 × 1080; add `--full-hd` for the full canvas resolution. Previews are temporary and can be removed after successful verification.

`out/` contains the current MP4, an optional same-named SRT, `kosten.txt`, and, when needed, `quellen-und-lizenzen.txt`. Supply required attribution alongside the video when sharing it. Technical reports, preview images, and temporary files remain under `production/`.

## Revisions and quality

Ask for a specific scene by its stable ID, for example “Change only scene s03.” Text changes require new audio for the affected segments and updated timing; visual changes can usually retain the existing narration. For a sound-only revision with an unchanged timeline, `node tools/remux-audio.mjs videos/NAME` reuses the video stream.

When reviewing a production, check `videos/NAME/production/sources.md` for the agent's source notes and any identified issues or improvement suggestions. Important unresolved issues also belong in `production/reports/qa.md`. This is an agent-assisted review, not an automated or exhaustive fact checker: the file may contain no findings because none were found, because a point was not checked, or because research was disabled. Ask the agent to research and review the script explicitly when you need that review; it should distinguish checked sources from open questions and preserve a locked script or recording unless you authorize changes.

For a supplied recording, `recording` supports external transcription and forced alignment when the required providers are configured and upload and paid calls are authorized. The current CLI uses ElevenLabs for forced alignment and, if no transcript is supplied, OpenAI for transcription; a supplied transcript avoids the transcription call. Review the transcript and alignment before building the recording timeline. This processing does not synthesize a replacement voice.

Local transcription is also available without uploading audio. For example:

```powershell
uv run --cache-dir .cache/uv --with faster-whisper==1.2.1 --with av==15.1.0 python tools/local-audio/transcribe.py videos/NAME/s01.m4a videos/NAME/s02.m4a --output videos/NAME/production/work/local-transcription.json
```

The first run downloads the `small` model and dependencies; subsequent runs can use `--offline` when cached. The JSON contains source hashes and estimated word times for each recording. Review the transcript, word timing and audio before using them to time captions or visual cuts. Transcription timestamps are estimates, not forced alignment or a listening review. The script does not itself edit a timeline or recordings.

The technical QA checks media properties and loudness; it does not replace listening to the narration, reviewing transitions and subtitles, checking facts, or confirming the rights of third-party assets. Open issues belong in each production's `production/reports/qa.md`.

## Project layout

```text
.agents/skills/educational-video/  Workflow, references, credits, and helper scripts
tools/                            CLI, provider adapters, and media checks
renderer/                         Shared Remotion components
videos/<slug>/                    Local, Git-ignored productions
```

See [ADOC.md](ADOC.md) for architecture and implementation details.

## License

The project's own code and documentation are available under the [MIT License](LICENSE). Dependencies, provider services, separately installed Remotion skills, voice models, and media retain their own terms; see [CREDITS.md](.agents/skills/educational-video/CREDITS.md).
