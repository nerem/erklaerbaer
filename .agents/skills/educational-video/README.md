# Educational Video Studio — Agent Skill v0.1.0

Portable skill for illustrated educational films across subjects. Copy the entire `educational-video/` directory, not just `SKILL.md`, into the skill directory supported by your coding agent (often `.agents/skills/educational-video/` in the project; some clients use `.claude/skills/` or `.github/skills/`). Consult your installed agent's current skill discovery docs and use its explicit skill invocation or a natural language request. The Agent Skills format does not mandate a discovery path. Official format: https://agentskills.io/.

## First run

Open a writable production repository in the coding agent. Ensure Node.js, FFmpeg/ffprobe and an appropriate Remotion environment are available. If desired, configure image generation, TTS and alignment via existing tools or your own provider accounts. Do not put keys in a prompt, repository or production manifest. The agent should request approval for costs or private data transfer as appropriate. For Remotion, use its official project creation/skills instructions: https://www.remotion.dev/docs/agents. Check licensing for your use.

Example request:
> Use the educational-video skill. Create a four-minute German illustrated explainer on why the French Revolution began in 1789, for grade 8. Historical gouache style, generated voice, optional licensed background music. Research first. Render a 1080p MP4, SRT and editable project.

Or:
> Use the educational-video skill with my voiceover.wav and script.md. Do not change the spoken content. Align scenes and captions to the actual voice, generate images, use subtle music only with verified rights, then render.

## Scope and limitations

This is an orchestration skill, not a standalone video generator. It includes a workflow, provider guidance, a timing contract and two executable zero-dependency helpers; the executing agent must implement provider integrations and the scene-specific Remotion project or use existing ones. No API credentials, copyrighted music, generated speech, generated illustrations, or finished video are bundled. The example brief is a starting point, not verified historical research. Synthetic timing fixture is strictly for tests. Default design decisions are overridable. See `TESTS.md` for what was actually tested.
