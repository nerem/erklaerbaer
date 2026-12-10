# erklärbär architecture

This document describes the existing implementation and distinguishes working functionality from optional or incompletely tested extensions. Setup and commands are in [README.md](README.md); repository instructions are in [AGENTS.md](AGENTS.md).

## 1. Overview

**erklärbär is an agent-driven production workflow in a local project directory.** It does not have a dedicated web service, database, or continuously running AI server. A user describes a video in natural language. The coding agent reads the project instructions and the educational-video skill, develops the content, writes film-specific code, and runs local tools.

| Layer | Responsibility | Location |
| --- | --- | --- |
| Agent | Understand the request, research, make teaching and design decisions, run tools, and assess results | Current coding-agent session |
| Skill and project instructions | Reusable workflow, quality rules, data contracts, and conventions | `AGENTS.md`, `.agents/skills/educational-video/` |
| Tools | Call speech providers, measure files, resolve timing, mix, render, and check output | `tools/`, Remotion, FFmpeg |

The skill is a set of instructions and helpers, not a separately running model. The CLI does not create a researched script from a topic on its own; the agent performs that work.

```mermaid
flowchart LR
    User[Request and optional references] --> Agent[Coding agent]
    Rules[AGENTS.md and video skill] --> Agent
    Agent --> Research[Research and sources]
    Agent --> Providers[Image and speech providers]
    Agent --> Film[Film-specific React code]
    Providers --> Files[Local production files]
    Research --> Files
    Film --> Remotion[Remotion render browser]
    Files --> Remotion
    Files --> FFmpeg[FFmpeg and ffprobe]
    FFmpeg --> Mix[Final audio mix]
    Mix --> Remotion
    Remotion --> Export[MP4 and subtitles]
    Export --> QA[Technical and visual checks]
```

## 2. Production workflow

The order can vary: for example, reference analysis and a representative illustration may happen earlier. The final timing is based on the actual voice recording.

```mermaid
sequenceDiagram
    actor User
    participant Agent as Agent and skill
    participant Files as Production directory
    participant Services as External providers
    participant Audio as FFmpeg and ffprobe
    participant Renderer as Remotion
    User->>Agent: Topic, audience, duration, reference, budget
    Agent->>Agent: Interpret request, inspect environment, research as needed
    Agent->>Files: Brief, sources, script, storyboard, style bible
    Agent->>Services: Synthesize narration
    Services-->>Files: Original speech segments
    Agent->>Audio: Decode to PCM and measure durations
    Audio-->>Files: WAV segments and measured times
    Agent->>Files: Create timeline and SRT from segment boundaries
    Agent->>Services: Request illustrations with style description and optional reference
    Services-->>Files: Images and provenance
    Agent->>Files: Film-specific code and verified music selection
    Agent->>Audio: Mix voice and optional music, duck and normalize
    Audio-->>Files: One final mix
    Agent->>Renderer: Preview or inspection frames, then final render
    Renderer-->>Files: Temporary MP4
    Agent->>Audio: Check format, frame rate, and duration
    Agent->>Files: Replace current export and record further QA
    Agent-->>User: Video, optional SRT, and cost information
```

### Content and visual design

The agent defines learning objectives, an accessible narration, and the purpose of each scene. Factual claims are connected to sources. Research can be enabled, performed automatically when needed, or explicitly disabled.

A **user-supplied style reference takes priority** over presets and earlier films. The agent inspects it, saves it locally, and documents properties such as palette, texture, forms, light, and detail in a style bible. Its subject is not automatically copied. Typography, diagrams, and motion are developed to match, and a representative image or scene is reviewed before producing the full series.

The Revolution video is an example, not a mandatory look, source list, music choice, or diagram style for new topics. A prompt alone does not establish a visual match; the actual result must be inspected.

### Timing and synchronization

Speech segments have stable IDs. `voice` keeps the provider original and a decoded PCM WAV; timing uses the measured PCM, avoiding possible MP3 padding discrepancies.

`prepare` sums the measured durations to derive scene boundaries and subtitles. Remotion converts common boundaries to frame numbers. The duration is rounded up to whole frames; an optional end card may add time.

Default TTS subtitles cover complete synthesis segments, including any leading or trailing silence. **They are not word-aligned.** Automatic alignment or transcription and an actual listening review are distinct checks.

## 3. Components

| Component | Purpose |
| --- | --- |
| Coding agent and video skill | Plan from natural-language requests, research, decide on content and style, and write production code. |
| Node.js tools | Local orchestration, JSON, HTTP requests, checksums, caching, and process control. |
| React and TypeScript | Describe editable layouts, labels, and animations. |
| Remotion | Evaluate React compositions frame by frame, provide Studio previews, and render MP4 using its bundled browser. |
| FFmpeg and ffprobe | Decode, measure and mix audio, check loudness, encode audio, and copy video streams for audio-only revisions. |
| Agent environment's image tool | Generate illustrations, which are then saved locally and registered with provenance. |
| Speech adapters | Connect to OpenAI, ElevenLabs, or local Piper using HTTP or a local process. |
| uv and optional Python | Manage local Python dependencies, especially the optional Piper environment. |

Installed JavaScript versions are recorded in `package.json` and `package-lock.json`. The official Remotion skills are installed separately under `.agents/skills/remotion-*`; they are not included in this repository. Their upstream terms and dependency licenses are described in [CREDITS.md](.agents/skills/educational-video/CREDITS.md).

### Tool responsibilities

| File | Responsibility |
| --- | --- |
| `tools/studio.mjs` | Main CLI: `doctor`, `voice`, `prepare`, `mix`, `render`, `register`, recording workflow, and `qa`. |
| `tools/studio.ps1` | Windows launcher that imports missing process variables from user environment variables without printing their values. |
| `tools/providers.mjs` | Speech synthesis, transcription, and forced-alignment adapters. |
| `tools/timing.mjs` | Resolve timelines and group actual word timestamps. |
| `tools/render-entry.mjs` | Require the production's own `src/index.ts`; do not silently use another film's renderer. |
| `tools/render-settings.mjs`, `tools/export-files.mjs` | Export settings, descriptive filenames, temporary paths, validation, and replacement. |
| `tools/remux-audio.mjs` | Audio-only corrections while copying the video stream. |
| `tools/inspect-frames.mjs`, `tools/verify-narration.mjs` | Inspection images and optional automatic transcript checks. |
| `tools/archive-render.mjs` | Maintain one small current source snapshot and cost information, not a growing media archive. |
| `tools/core.mjs` | Shared file, process, HTTP, path, and checksum utilities. |

## 4. Project and production structure

```text
erklärbär/
├── AGENTS.md                     Project instructions
├── .agents/skills/               Educational-video skill; separately installed Remotion skills
├── tools/                        Executable production tools
├── renderer/                     Shared components and starting points
├── package.json / package-lock.json
└── videos/<slug>/                Local, Git-ignored production
    ├── src/                      Film-specific code, entry point index.ts
    ├── audio/                    Originals, speech segments, and mix stages
    ├── public/assets/            Local images, music, and final mix
    ├── production/
    │   ├── brief.json            Request, export basename, optional references
    │   ├── plan.json             Scenes and narration segments
    │   ├── sources.md            Sources and factual claims
    │   ├── style-bible.md        Design decisions
    │   ├── assets.json           Provenance, rights, and checksums
    │   ├── voice-index.json      Mapping to generated speech files
    │   ├── timeline.json         Resolved timing
    │   ├── mix-settings.json     Production-specific music level
    │   ├── reports/              QA, measurements, credits, inspection images
    │   ├── previews/             Temporary previews
    │   ├── work/                 Temporary files
    │   └── render-source/        One small current source snapshot
    └── out/                      Current MP4, optional SRT, costs and sources
```

The agent creates production documents; there is no separate project-creation UI. `brief.json` specifies `exportName`. The MP4 and optional SRT share that basename, allowing compatible players to associate them.

The educational-video skill under `.agents/skills/educational-video/` is the authoritative copy and is discoverable by the agent. Production tools use its scripts directly. The `videos/` directory is ignored by Git; back up or transfer local productions separately.

## 5. Revisions

| Change | Workflow |
| --- | --- |
| Audio mix only | Rebuild the mix, verify the existing export and timeline, then use `tools/remux-audio.mjs` to copy the video stream and replace the audio. Check the resulting file. |
| Visual asset or scene | Reuse existing narration and timing where possible, update the asset or film code, and render and check again. |
| Narration text | Regenerate affected speech segments, then recalculate timeline, subtitles, and mix. Subsequent edit points may move. |

Speech cache keys incorporate text, provider, and settings; cached files are checked against their recorded checksums. Imported images also receive checksums and stable asset IDs. This is not a general-purpose cache for every dependency: the agent decides which steps must be repeated.

## 6. Credentials and runtime requirements

| Variable or requirement | Use |
| --- | --- |
| `OPENAI_API_KEY` | OpenAI speech synthesis, transcription, and optional transcript checks. |
| `OPENAI_TTS_MODEL`, `OPENAI_TTS_VOICE` | Optional model and voice selection; current adapter defaults are `gpt-4o-mini-tts` and `marin`. |
| `OPENAI_STT_MODEL` | Optional transcription model selection. |
| `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` | Alternative ElevenLabs voice; forced alignment requires the API key. |
| `ELEVENLABS_TTS_MODEL` | Optional ElevenLabs model selection. |
| `PIPER_MODEL` | Optional local ONNX voice model and matching configuration, acquired separately with its own license. |
| `FFMPEG_PATH`, `FFPROBE_PATH` | Optional overrides; otherwise the tools try npm packages and then PATH. |
| Node.js, npm, render browser | Required for tools and Remotion; see the README. |
| uv and Python | Required only for Python tools such as the optional Piper adapter. |

Credentials are supplied via environment variables. `.env.example` describes names but is not loaded automatically. The PowerShell launcher can import selected Windows user variables. Do not write secrets into briefs, prompts, source files, or reports.

Installation, research, and cloud services may require network access. Local subprocesses must be permitted. `EPERM` does not necessarily mean a program is missing. Although a prepared render uses local media, do not assume Remotion's licensing or telemetry functions are always completely offline.

Paid speech calls require `--allow-paid` and user authorization. **The switch is not an enforced monetary limit.** The agent currently tracks the budget; automatic billing lookup is not implemented. Record estimates separately from actual charges.

## 7. Design decisions

- **Agent and skill, rather than a platform:** a small local toolchain supports flexible subjects, but the agent remains responsible for planning and editorial decisions.
- **Files, rather than a database:** intermediate results are readable and portable, while the agent must keep file contracts consistent.
- **Film-specific code:** new topics and styles must not silently change existing productions.
- **Remotion for composition; FFmpeg for media operations:** programmatic graphics and animation are paired with audio mixing, encoding, and measurement.
- **Voice determines timing:** measured audio, rather than estimated word counts, defines scene and subtitle boundaries.
- **One premixed audio track:** mixing and normalization can be inspected independently without duplicating narration in the renderer.
- **One descriptive export name:** successful corrections replace the current output instead of accumulating timestamped MP4 copies.
- **Preserve originals and reusable results:** assets and speech can be reused without retaining superseded exports.
- **Small provider adapters:** providers are replaceable, but their voices, timestamps, formats, and terms are not interchangeable.

## 8. Validation and limitations

One production has exercised OpenAI narration, generated illustrations, measured audio timing, SRT export, licensed music, ducking, loudness normalization, Remotion export, and a later audio correction. Technical checks include H.264/AAC, dimensions, frame rate, duration, hashes, integrated loudness, and true peak. Inspection images and automatic transcripts provide additional evidence.

The complete ElevenLabs, Piper, and user-provided-recording workflows have not been verified end to end. Recording support includes transcription and ElevenLabs forced alignment; the transcript and scene text must be reviewed before `recording-timeline --reviewed`. Local transcription and an automatic editor for complex audio cuts are not implemented.

Manim is a possible mathematical-animation extension, but it is not installed or integrated into the production CLI. True parallax requires separate illustration layers; a flat image does not provide it automatically.

Passing automated tests does not establish listening quality, naturalness, historical accuracy, artistic quality, or rights clearance. Record the actual review and unresolved items in the production's `production/reports/qa.md`. Provider APIs and models can change; consult [providers.md](.agents/skills/educational-video/references/providers.md) and verify actual availability.

## 9. Sources, licenses, and branding

The default video contains no source or license footer and no credits end card. `tools/attribution.mjs` builds `out/quellen-und-lizenzen.txt` from the production's sources, credits, and asset manifest. Keep required attribution available with the video or in its description when sharing.

Do not independently add project, channel, or manufacturer branding, logos, watermarks, or decorative subject labels to video corners. Necessary educational titles and diagram labels remain allowed. Check all four corners before delivery.
