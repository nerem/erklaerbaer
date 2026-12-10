# Credits and third-party licenses

## The educational-video skill

The `educational-video` skill and its supporting scripts were developed for the erklärbär project, with assistance from OpenAI's Codex. The project's own files are provided under the [MIT License](../../../LICENSE). The Git history identifies Felix Kammerlander as the author of the repository commits; this is not a claim about authorship of third-party materials or automatically generated content.

## Remotion Agent Skills

This project uses the [Remotion Agent Skills](https://github.com/remotion-dev/skills) maintained by Remotion. They are installed separately via `npm run skills:install` and are not part of this project's MIT license. The upstream repository did not provide an identifiable license file when checked on 2026-12-10; consult the upstream maintainers or obtain permission if you need to redistribute those files. Installation or availability of source code alone does not establish an MIT license.

## Software used by the workflow

These are dependencies, not code relicensed by this project. The installed package versions and their complete dependency tree are recorded in the root `package-lock.json`; consult each package's own license and notices when redistributing it.

| Component | Role | License or conditions |
| --- | --- | --- |
| [Remotion](https://www.remotion.dev/docs/license/pricing) | Video composition and rendering | Remotion's own license; not MIT. Eligibility for free use and company licensing depend on the applicable terms. |
| [React and React DOM](https://github.com/facebook/react/blob/main/LICENSE) | Composition UI | MIT. |
| [TypeScript](https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt) | Type checking | Apache License 2.0. |
| [ffmpeg-static](https://github.com/eugeneware/ffmpeg-static) | FFmpeg binary distribution | The installed npm package declares GPL-3.0-or-later; bundled FFmpeg builds have their own applicable terms. Check the actual binary and distribution obligations. |
| [ffprobe-static](https://github.com/eugeneware/ffprobe-static) | FFprobe binary distribution | The npm wrapper declares MIT; the included FFprobe binaries have their own applicable licenses. |
| [Piper](https://github.com/OHF-Voice/piper1-gpl) | Optional local speech synthesis | The optional package and each separately obtained voice model have their own licenses; verify the installed version and model. |

Cloud speech, transcription and image-generation services are optional and governed by the selected provider's terms and pricing. No claim is made that their models or services are MIT-licensed. Video assets, recordings, music, sources and generated output must be checked and documented for each production; they are not covered by the repository's license merely because this workflow uses them.
