# Datenverträge

`production/plan.json` enthält `format` mit `width`, `height`, `fps` und `scenes`. Jede Szene besitzt `id`, `component`, `title`, `kicker`, `assetIds`, `claimIds` und `cues` mit stabiler `id` und tatsächlich zu sprechendem `text`. Ein Plan ist noch keine zeitlich geprüfte Timeline.

`timeline.json` Version 1:

```json
{
  "version": 1,
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "duration": 12.5,
  "voiceMode": "recording",
  "timingStatus": "verified",
  "scenes": [{"id":"s01","start":0,"end":12.5,"assetIds":[],"claimIds":[]}],
  "voiceClips": [{"path":"audio/original.wav","start":0,"end":12.5,"sourceStart":0,"sourceEnd":12.5}],
  "captions": [],
  "music": null
}
```

Sekunden gelten auf der endgültigen Filmzeit. Szenen decken die Dauer lückenlos ab. IDs sind eindeutig, Zeiten endlich und nicht negativ, Ende größer als Anfang. Voiceclips und Untertitel sind sortiert und überlappen nicht. Quell- und Zieldauer bleiben ohne autorisierte Zeitveränderung gleich. `voiceMode`: `tts`, `recording`, `none`; stille Ausgabe nur bei Auftrag oder als klar beschriftete Vorschau. `timingStatus=fixture` ausschließlich für Tests, nie als reale Aufnahme ausgeben.

Zusätzliche Felder für Renderer und Belege sind zulässig. Ein gemessener Syntheseabschnitt ist kein Wort-Alignment. Tatsächliche Prüfmethode in `timingEvidence` speichern; `verified` allein bedeutet keine Hörprüfung.

`assets.json` ist ein Array mit `id`, `path`, `kind`, `origin`, `sourceUrl`, `creator`, `license`, `licenseUrl`, `prompt`, `provider`, `model`, `sha256`, `rightsStatus`, `visualReviewed` nach Bedarf. `rightsStatus`: `verified`, `user-provided`, `pending`. Externe ungeklärte Medien nicht final rendern. Generierte Medien erhalten Providerbedingungen statt erfundener CC-Lizenzen. Pfade relativ zur Produktion; Renderdateien unter `public/`. Musik braucht `selected=true`, geklärte Kompositions- und Aufnahmerechte sowie Herkunft.

```powershell
node .agents/skills/educational-video/scripts/check-timeline.mjs videos/NAME/production/timeline.json
node .agents/skills/educational-video/scripts/captions.mjs videos/NAME/production/timeline.json videos/NAME/out/video.srt
```

Diese Werkzeuge prüfen Struktur, keine Sachrichtigkeit, Medienintegrität oder Rechte. `--allow-fixture` ausschließlich für Tests verwenden.

