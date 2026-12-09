# Architektur von erklärbär

Stand: 8. Dezember 2026. Diese Dokumentation beschreibt die vorhandene Umsetzung und unterscheidet sie von optionalen beziehungsweise noch nicht praktisch geprüften Erweiterungen.

## 1. Grundidee

**erklärbär ist ein durch Codex gesteuerter Produktionsablauf im Projektordner.** Es gibt keinen eigenen Webdienst, keine Datenbank und keinen dauerhaft laufenden KI-Server. Du beschreibst einen Film in natürlicher Sprache. Codex liest die Projektanweisungen und den Video-Skill, entwickelt die Inhalte, erstellt den filmspezifischen Code und führt lokale Werkzeuge aus.

Dabei haben drei Ebenen unterschiedliche Aufgaben:

| Ebene | Aufgabe | Ort |
|---|---|---|
| Agent | Auftrag verstehen, recherchieren, didaktisch und gestalterisch entscheiden, Werkzeuge ausführen, Ergebnisse beurteilen | aktuelle Codex-Sitzung |
| Skill und Projektanweisungen | wiederverwendbares Vorgehen, Qualitätsregeln, Dateiverträge und Konventionen | `AGENTS.md`, `skills/educational-video/` |
| Technische Werkzeuge | Sprachdienste aufrufen, Dateien messen, Zeiten berechnen, mischen, rendern und prüfen | `tools/`, Remotion, FFmpeg |

Der Skill ist also eine Arbeitsanleitung mit Hilfsmitteln, kein separat laufendes Modell. Die CLI erzeugt aus einem Thema allein noch kein Drehbuch; diese Arbeit übernimmt Codex.

```mermaid
flowchart LR
    Nutzer[Auftrag und optionale Referenzen] --> Agent[Codex-Agent]
    Regeln[AGENTS.md und Video-Skill] --> Agent
    Agent --> Recherche[Recherche und Quellen]
    Agent --> Provider[Bild- und Sprachwerkzeuge]
    Agent --> Film[Filmspezifischer React-Code]
    Provider --> Dateien[Lokale Produktionsdateien]
    Recherche --> Dateien
    Film --> Remotion[Remotion im Render-Browser]
    Dateien --> Remotion
    Dateien --> FFmpeg[FFmpeg und ffprobe]
    FFmpeg --> Mix[Fertige Tonmischung]
    Mix --> Remotion
    Remotion --> Export[MP4 und Untertitel]
    Export --> Pruefung[Technische und visuelle Prüfung]
```

## 2. Ablauf einer neuen Produktion

Der folgende Ablauf ist ein typischer Produktionsweg. Einzelne Arbeiten, etwa Referenzanalyse oder erste Schlüsselbilder, können früher stattfinden. Verbindlich ist: **Die tatsächliche Stimme bestimmt die endgültigen Zeiten.**

```mermaid
sequenceDiagram
    actor Nutzer
    participant Agent as Codex mit Skill
    participant Dateien as Produktionsordner
    participant Dienste as Externe Werkzeuge / Provider
    participant Audio as FFmpeg / ffprobe
    participant Renderer as Remotion
    Nutzer->>Agent: Thema, Zielgruppe, Dauer, Stilbild, Budget
    Agent->>Agent: Auftrag klären, Umgebung prüfen, ggf. recherchieren
    Agent->>Dateien: Brief, Quellen, Drehbuch, Storyboard und Stilbibel
    Agent->>Dienste: Sprechertext synthetisieren
    Dienste-->>Dateien: Originale Sprachsegmente
    Agent->>Audio: In PCM decodieren und tatsächliche Dauern messen
    Audio-->>Dateien: WAV-Dateien und gemessene Zeiten
    Agent->>Dateien: Timeline und SRT aus Segmentgrenzen erstellen
    Agent->>Dienste: Illustrationen mit Stilbeschreibung und ggf. Referenzbild
    Dienste-->>Dateien: Bilder und Herkunftsdaten
    Agent->>Dateien: Filmspezifischen Code und geprüfte Musikzuordnung erstellen
    Agent->>Audio: Stimme und Musik mischen, Ducking, Normalisierung
    Audio-->>Dateien: Eine fertige Mischspur
    Agent->>Renderer: Vorschau / Prüfbilder und anschließend Export
    Renderer-->>Dateien: Temporäres MP4
    Agent->>Audio: Format, Bildrate und Dauer prüfen
    Agent->>Dateien: Aktuellen Export ersetzen, danach umfassendere QA speichern
    Agent-->>Nutzer: Video, optionale SRT und Kostenübersicht
```

### Inhalt und Gestaltung

Der Agent formuliert Lernziele, einen verständlichen Sprechertext und die Funktion jeder Szene. Sachbehauptungen werden mit Quellen verknüpft. Recherche kann eingeschaltet, automatisch nach Bedarf oder ausdrücklich ausgeschaltet sein.

Ein geliefertes **Stilreferenzbild hat Vorrang** vor Presets und früheren Filmen. Der Agent betrachtet es und beschreibt beispielsweise Palette, Textur, Formen, Licht und Detailgrad in einer Stilbibel. Die Referenz soll nicht automatisch ihr Motiv auf den neuen Film übertragen. Typografie, Diagramme und Bewegung werden passend dazu entwickelt. Zunächst wird ein repräsentatives Bild beziehungsweise eine Szene geprüft.

Das Revolutionsvideo ist ein Beispiel. Sein Indigo-/Ocker-Look, seine Quellen, Musik und historischen Diagramme sind keine Vorgabe für andere Themen. Ein Stil lässt sich zudem nicht allein durch einen Bildprompt garantieren: Ergebnisse müssen mit der Referenz verglichen werden.

### Zeitliche Synchronisation

Sprachsegmente erhalten stabile IDs. `voice` speichert das Provideroriginal und eine decodierte PCM-WAV. Letztere vermeidet mögliche Unterschiede durch MP3-Randpadding und wird tatsächlich vermessen.

`prepare` summiert diese gemessenen Dauern. Daraus entstehen Szenenanfänge, Szenenenden und Untertitel. Remotion rechnet die gemeinsamen Zeitgrenzen einmal in Bildnummern um. Die Filmdauer wird auf ganze Bilder aufgerundet; ein optionaler Abspann kann hinzukommen.

Die aktuellen TTS-Untertitel gelten jeweils für einen vollständigen Syntheseabschnitt einschließlich möglicher Randstille. **Sie sind keine wortgenaue Ausrichtung.**

## 3. Komponenten und Technologien

| Komponente | Warum sie eingesetzt wird |
|---|---|
| **Codex und Video-Skill** | Flexible Planung aus natürlichen Aufträgen, Recherche, Themen- und Stilentscheidungen sowie bedarfsgerechte Codeerstellung. |
| **Node.js und JavaScript-Werkzeuge** | Lokale Orchestrierung, JSON-Dateien, HTTP-Aufrufe, Prüfsummen, Cache und Prozesssteuerung. |
| **React und TypeScript** | Beschreiben Bildaufbau, Beschriftungen und Animationen als bearbeitbaren Code. |
| **Remotion** | Berechnet die React-Komposition für konkrete Bildnummern, bietet Studio-Vorschau und rendert MP4. Nutzt einen eigenen heruntergeladenen Render-Browser. |
| **FFmpeg / ffprobe** | Decodieren, Audio vermessen und mischen, Lautheit prüfen, Ton neu codieren und Videostreams ohne Bildneuberechnung übernehmen. Lokale npm-Binärpakete werden automatisch gefunden. |
| **Bildwerkzeug der Codex-Umgebung** | Erzeugt Illustrationen; anschließend werden die Dateien lokal übernommen und im Assetmanifest erfasst. Kein zusätzlicher Bild-API-Client wird erzwungen. |
| **Sprachadapter** | Austauschbare Anbindung an OpenAI, ElevenLabs oder lokales Piper. Die Adapter verwenden native HTTP-Aufrufe beziehungsweise einen lokalen Prozess. |
| **uv und optional Python** | Verwalten die lokale Piper-Umgebung. Der normale Remotion-/OpenAI-Weg benötigt kein eigenes Python-Programm. |

Die installierten Versionen stehen in `package.json` und `package-lock.json`; aktuell verwendet das Projekt Remotion 4.0.549. Die offiziellen Remotion Skills liegen unter `.agents/skills/remotion-*` und dienen dem Agenten als technische Anleitungen.

### Zuständigkeit der Dateien

| Datei / Modul | Aufgabe |
|---|---|
| `tools/studio.mjs` | Haupt-CLI mit `doctor`, `voice`, `prepare`, `mix`, `render`, `register`, Aufnahmeverarbeitung und `qa`. |
| `tools/studio.ps1` | Windows-Starter: übernimmt fehlende Prozessvariablen aus den Benutzer-Umgebungsvariablen, ohne Schlüsselwerte auszugeben. |
| `tools/providers.mjs` | Sprachsynthese, Transkription und Forced Alignment. |
| `tools/timing.mjs` | Auflösen der Timeline und Gruppieren echter Wortzeitstempel. |
| `tools/render-entry.mjs` | Verlangt den eigenen Einstieg `src/index.ts` einer Produktion; kein stiller Rückgriff auf einen anderen Film. |
| `tools/export-files.mjs` | Sprechende Dateinamen, temporäre Ausgabepfade, technische Grundprüfung und Ersetzen des Exports. |
| `tools/remux-audio.mjs` | Reine Tonkorrekturen mit unverändertem Videostream. |
| `tools/inspect-frames.mjs`, `tools/verify-narration.mjs` | Prüfbilder und zusätzliche automatische Transkription zur Inhaltskontrolle. |
| `tools/archive-render.mjs` | Trotz des historischen Namens: nur ein aktueller kleiner Quellstand und Kostenübersicht, keine laufenden Medienarchive. |
| `tools/core.mjs` | Gemeinsame Datei-, Prozess-, HTTP-, Pfad- und Prüfsummenfunktionen. |

## 4. Projekt- und Produktionsstruktur

```text
erklärbär/
├── AGENTS.md                     Projektregeln für neue Sitzungen
├── skills/educational-video/     Maßgebliche Skill-Fassung
├── .agents/skills/               Skill-Kopie zur Erkennung + Remotion Skills
├── tools/                       Ausführbare Produktionswerkzeuge
├── renderer/                    Wiederverwendbare Vorlagen / Beispielbausteine
├── package.json / package-lock.json
└── videos/<slug>/               Eine unabhängige Produktion
    ├── src/                     Eigener Filmcode, Einstieg index.ts
    ├── audio/                   Originale, Sprachsegmente und Mischstufen
    ├── public/assets/           Lokale Bilder, Musik und fertige Mischung
    ├── production/
    │   ├── brief.json           Auftrag, Ausgabe-Basisname, ggf. Stilreferenzen
    │   ├── plan.json            Szenen und Sprecherabschnitte
    │   ├── sources.md           Sachquellen und Aussagen
    │   ├── style-bible.md        Gestalterische Festlegungen
    │   ├── assets.json          Herkunft, Rechte und Prüfsummen der Medien
    │   ├── voice-index.json     Zuordnung zu tatsächlich erzeugten Sprachdateien
    │   ├── timeline.json        Aufgelöste Zeiten
    │   ├── mix-settings.json    Produktionsbezogene Musiklautstärke
    │   ├── reports/             QA, Messungen, Credits, Kostenbelege, Prüfbilder
    │   ├── previews/            Aktuelle Vorschauen
    │   ├── work/                Temporäre Renderdateien
    │   └── render-source/       Ein aktueller kleiner Quellstand
    └── out/
        ├── <sprechender-name>.mp4
        ├── <sprechender-name>.srt   Optional zuschaltbare Untertitel
        └── kosten.txt
```

Der Agent erstellt die Produktionsunterlagen; es gibt dafür keinen separaten Projektassistenten mit eigener Oberfläche. Das Ausgabeformat bestimmt `brief.json` mit `exportName`. Die SRT hat denselben Basisnamen wie das MP4, damit geeignete Player sie neben dem Film erkennen können; alternativ lässt sie sich bei einem Videoportal als Untertitelspur hochladen.

`skills/educational-video/` ist die maßgebliche Fassung. Die Kopie unter `.agents/skills/educational-video/` muss bei Änderungen synchron gehalten werden; es gibt dafür aktuell keinen automatischen Hintergrunddienst.

## 5. Tonkorrekturen und gezielte Revisionen

```mermaid
sequenceDiagram
    actor Nutzer
    participant Agent as Codex
    participant Mix as FFmpeg-Mischung
    participant MP4 as Vorhandenes MP4
    participant Ausgabe as Aktuelle Ausgabe
    Nutzer->>Agent: Musik etwas lauter
    Agent->>Agent: mix-settings.json anpassen
    Agent->>Mix: mix aus vorhandener Stimme und Musik
    Mix-->>Agent: Neue normalisierte Mischspur
    Agent->>MP4: Videostream unverändert lesen
    Agent->>Ausgabe: Temporäres MP4 mit neuer AAC-Tonspur
    Agent->>Ausgabe: Grundprüfung, dann bisherigen Film ersetzen
    Agent->>Ausgabe: Lautheit und vollständige Mediendaten prüfen
    Agent-->>Nutzer: Gleicher Dateiname, korrigierter Ton
```

**Nur Ton geändert:** kein neuer Bildrender und keine neue Sprachsynthese nötig. `remux-audio.mjs` prüft, ob Ausgangsfilm, Timeline und Mischspur zusammenpassen, und kopiert den Videostream.

**Bild oder Szene geändert:** vorhandene Stimme und Zeiten bleiben nach Möglichkeit bestehen. Neue Bilder beziehungsweise neuer Filmcode werden gerendert.

**Sprechertext geändert:** betroffene Sprachsegmente neu erzeugen, anschließend Timeline, Untertitel und Mischung neu berechnen. Alle nachfolgenden Schnittpunkte können sich verschieben.

Sprachdateien werden anhand von Text, Provider und Einstellungen gehasht und nur bei passendem Cache samt Dateiprüfsumme wiederverwendet. Bildimporte erhalten ebenfalls Prüfsummen und stabile Asset-IDs. Diese Wiederverwendung ist noch kein allgemeiner Workflow-Cache für jede denkbare Abhängigkeit; der Agent entscheidet weiterhin, welche Schritte neu ausgeführt werden müssen.

## 6. Zugangsdaten und Laufzeitvoraussetzungen

Für den bislang praktisch geprüften Weg genügen eine nutzbare Codex-Sitzung mit Bildwerkzeug und **`OPENAI_API_KEY` für die Stimme**. Die Codex-Anmeldung und ein API-Schlüssel für Sprachaufrufe sind getrennte Zugänge.

| Variable / Voraussetzung | Wann benötigt |
|---|---|
| `OPENAI_API_KEY` | OpenAI-Sprachsynthese, OpenAI-Transkription und die optionale Kontrolltranskription. |
| `OPENAI_TTS_MODEL`, `OPENAI_TTS_VOICE` | Optionale Auswahl; der aktuelle Adapter verwendet standardmäßig `gpt-4o-mini-tts` und `marin`. |
| `OPENAI_STT_MODEL` | Optionale Modellauswahl für Transkription. |
| `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` | Alternative ElevenLabs-Stimme; für Forced Alignment genügt der API-Schlüssel. |
| `ELEVENLABS_TTS_MODEL` | Optionale ElevenLabs-Modellauswahl. |
| `PIPER_MODEL` | Optionales lokales ONNX-Stimmenmodell samt passender Konfiguration; kein Cloud-Schlüssel nötig. Modell und Lizenz müssen separat bereitgestellt werden. |
| `FFMPEG_PATH`, `FFPROBE_PATH` | Nur bei abweichenden lokalen Programmpfaden; sonst npm-Paket und anschließend PATH. |
| Node.js / npm, Render-Browser | Für Werkzeuge und Remotion erforderlich. Installation gemäß README. |
| uv / Python | Nur für Python-Werkzeuge, insbesondere die optionale Piper-Anbindung. |

Zugangsdaten werden als Umgebungsvariablen bereitgestellt. `.env.example` erklärt die Namen, wird aber nicht automatisch als Konfiguration geladen. Der PowerShell-Starter übernimmt eine definierte Auswahl von Windows-Benutzervariablen; sonst muss die Variable im Prozess vorhanden sein. Keine Schlüssel in Briefs, Prompts, Quelldateien oder Berichte schreiben.

Die Umgebung benötigt Netzwerkzugriff für Installation, Recherche und Cloud-Provider sowie die Erlaubnis, lokale Unterprozesse auszuführen. Ein `EPERM` ist nicht automatisch ein fehlendes Programm. Ein fertig vorbereiteter Render verwendet lokale Medien; Remotion oder dessen Lizenz-/Telemetriefunktionen sind damit nicht pauschal als vollständig netzwerkfrei zugesichert.

Kostenpflichtige Sprachaufrufe benötigen in der CLI `--allow-paid` und eine passende Nutzerfreigabe. **Dieser Schalter ist kein technisch erzwungenes Euro-Limit.** Budgetkontrolle und Kostenaufschreibung übernimmt derzeit der Agent. `kosten.txt` unterscheidet Schätzung und tatsächliche Abrechnung; eine automatische Konten-/Rechnungsabfrage ist nicht implementiert.

## 7. Architekturentscheidungen

| Entscheidung | Begründung und Konsequenz |
|---|---|
| Agent + Skill statt Plattform | Kleine lokale Werkzeugkette, flexible Themen und wenig Betriebsaufwand. Dafür bleibt die Agentensitzung für Planung und fachliche Entscheidungen erforderlich. |
| Dateien statt Datenbank | Zwischenstände sind lesbar, kopierbar und leicht nachprüfbar. Der Agent muss Dateiverträge und Pfade konsistent halten. |
| Eigener Filmcode pro Produktion | Neue Themen und Stile dürfen bestehende Videos nicht versehentlich verändern. Gemeinsame Vorlagen sind Ausgangspunkte, keine vorgeschriebenen Designs. |
| Remotion für Bilder, FFmpeg für Medienarbeit | Remotion eignet sich für programmatische Animation und exakte Beschriftung; FFmpeg für Mischung, Codierung, Messung und schnelle Tonrevisionen. |
| Stimme als Zeitbasis | Synchronisation richtet sich nach dem gesprochenen Ergebnis statt nach geschätzter Wortzahl. |
| Eine vorgemischte Tonspur | Fades, Ducking und Normalisierung lassen sich unabhängig prüfen; keine doppelt eingebundene Stimme im Film. |
| Sprechende feste Ausgabenamen | Korrekturen ersetzen die aktuelle Ausgabe nach einer technischen Grundprüfung. Keine automatische Ansammlung großer MP4-Versionen oder Medienkopien. |
| Originale und wiederverwendbare Ergebnisse behalten | Neue Szenenfassungen können vorhandene Bilder und Sprachsegmente nutzen. Alte Exportdateien sind dafür nicht erforderlich. |
| Provider hinter kleinen Adaptern | Stimmenanbieter können gewechselt werden. Unterschiedliche Provider liefern aber nicht automatisch identische Stimmen, Zeitstempel oder API-Formate. |

## 8. Prüfstand und Grenzen

Mit dem ersten Film praktisch erprobt: OpenAI-Stimme, Illustrationen über das eingebaute Bildwerkzeug, tatsächliche Audiovermessung, SRT, lizenzierte Musik, Ducking, Lautheitsnormalisierung, Remotion-Export und nachträgliche Tonkorrekturen. Die technischen Prüfungen umfassen unter anderem H.264/AAC, Auflösung, Bildrate, Laufzeit, Prüfsumme, integrierte Lautheit und True Peak. Prüfbilder und zusätzliche Transkriptionen ergänzen diese Kontrollen.

Noch nicht Ende-zu-Ende erprobt: ein zweites Thema mit Stilreferenzbild, ElevenLabs, Piper und der vollständige Weg mit einer fremden Sprachaufnahme. Für Aufnahmen existieren Transkription und ElevenLabs-Alignment; das Transkript muss geprüft und der Szenentext angepasst werden, bevor `recording-timeline --reviewed` eine Timeline erzeugt. Eine lokale Transkription ist noch nicht angebunden. Komplexe Audioschnitte mit Schnittliste sind kein fertiger automatischer Editor.

Manim ist eine mögliche Erweiterung für mathematische Animationen, bislang weder installiert noch in die Produktions-CLI integriert. Echte Parallaxe benötigt getrennte Illustrationsebenen; sie entsteht nicht automatisch aus einem flachen Bild.

Vollständiges Abhören, subjektive Natürlichkeit, historische Plausibilität und gestalterische Qualität können nicht allein durch erfolgreiche Tests bestätigt werden. Der jeweilige Prüfstand steht in `production/reports/qa.md`.

Provider ändern ihre APIs und Modelle. Der Status des aktuellen OpenAI-Sprachmodells und die bereits dokumentierte nötige Migration stehen in [references/providers.md](skills/educational-video/references/providers.md). Dortige Hinweise vor späteren Produktionen prüfen; ein neuer Modellname allein macht einen alten Adapter nicht kompatibel.

Weitere Einstiegspunkte: [README.md](README.md) für Benutzung und Befehle, [AGENTS.md](AGENTS.md) für Projektregeln und [SKILL.md](skills/educational-video/SKILL.md) für das vollständige Arbeitsverfahren.

## Ergänzung: Quellen und Lizenzen außerhalb des Videos

Standardmäßig gibt es keine Quellenfußzeilen oder Quellen-/Lizenzabspänne im Film. tools/attribution.mjs erstellt bei finalen Exporten die Begleitdatei out/quellen-und-lizenzen.txt aus Sachquellen, Credits und Assetmanifest. Diese nutzerrelevante Datei ist neben Film, optionaler SRT und kosten.txt im Ausgabeordner erlaubt. Interne Detailbelege bleiben unter production/. Bei Weitergabe müssen erforderliche Urheber- und Lizenzangaben verfügbar bleiben, beispielsweise durch die Begleitdatei oder eine Videobeschreibung. Ein Abspann wird nicht zur Attribution benötigt und nur auf ausdrücklichen gestalterischen Auftrag vorgesehen.

Gestaltungsregel: keine eigenständig erzeugten Projekt-/Kanal-/Herstellermarken, Logos, Wasserzeichen oder dekorativen Schulfach-Ecklabels im Video. Der Projektname ist keine automatisch einzublendende Bildmarke. Diese Vorgabe wird in AGENTS.md, Skill und Sichtprüfung verankert.
