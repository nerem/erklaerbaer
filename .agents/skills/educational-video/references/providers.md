# Provider und Konfiguration

Verfügbare Hostwerkzeuge bevorzugen, danach konfigurierte APIs oder lokale Engines. Keine Schlüsselwerte ausgeben. Kostenpflichtige Aufrufe und Uploads benötigen passende Autorisierung; CLI-Schalter ersetzen keinen Auftrag.

| Fähigkeit | Implementierung | Konfiguration |
|---|---|---|
| Bilder | eingebautes Bildwerkzeug, danach `register` | Metadaten mit Prompt, Provider, Modell soweit bekannt, Rechten und Prüfsumme |
| Stimme | OpenAI Speech | `OPENAI_API_KEY`, optional `OPENAI_TTS_MODEL`, `OPENAI_TTS_VOICE` |
| Stimme | ElevenLabs | `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, optional `ELEVENLABS_TTS_MODEL` |
| Lokale Stimme | Piper über uv | `PIPER_MODEL` mit passender `.onnx.json`, Modelllizenz prüfen |
| Transkription | OpenAI | `OPENAI_API_KEY`, optional `OPENAI_STT_MODEL` |
| Alignment | ElevenLabs Forced Alignment | `ELEVENLABS_API_KEY`, geprüftes Transkript |
| Mischung und Prüfung | FFmpeg/ffprobe | im PATH oder `FFMPEG_PATH`, `FFPROBE_PATH` |
| Renderer | Remotion | npm-Abhängigkeiten und gebündelter Browser |

Die Adapter stehen in `tools/providers.mjs`. Bildprovider sind über den Importvertrag austauschbar; es gibt bewusst keinen zusätzlich erzwungenen Bild-API-Anbieter. Eigene Generatoren liefern lokale Dateien und denselben Metadatenvertrag.

Stand Dezember 2026: Die bestehende Speech-API-Anbindung mit `gpt-4o-mini-tts` funktioniert für diese Produktion, ist aber laut offizieller Deprecation-Liste zur Abschaltung am 6. Januar 2027 vorgesehen. Vor späteren Produktionen den Status prüfen. Der dort empfohlene Nachfolger `gpt-realtime-2.1-mini` benötigt einen anderen Adapter; ihn nicht einfach als Modellname an `/v1/audio/speech` senden. Beleg: https://developers.openai.com/api/docs/deprecations.

Dokumentation:
- https://developers.openai.com/api/docs/guides/text-to-speech
- https://developers.openai.com/api/docs/guides/speech-to-text
- https://elevenlabs.io/docs/api-reference/forced-alignment/create
- https://github.com/OHF-Voice/piper1-gpl
- https://www.remotion.dev/docs/agents/skills
- https://www.remotion.dev/docs/license/pricing

Live-Aufrufe, lokale Modellinstallation und Render müssen im jeweiligen Umfeld getestet werden. Die erste Sitzung hatte gesperrten Shell-Netzzugriff und keine Stimmenzugänge. Keine funktionierende Providerintegration allein aus vorhandenen Adapterdateien ableiten. Piper-Modellgewichte und deren konkrete Lizenz sind nicht enthalten.

