# erklärbär

Wie Agent, Skill, Provider und Renderer zusammenspielen, beschreibt [ADOC.md](ADOC.md) mit Ablaufdiagrammen, Komponenten, Zugangsdaten und Architekturentscheidungen.

Beispiel für einen neuen Auftrag mit Stilreferenzbild:

> Erstelle ein 75-sekündiges Video zum Wasserkreislauf für Klasse 6. Orientiere die Gestaltung am angehängten Referenzbild. Deutsche Sprecherstimme, dezente Musik, optionale Untertitel. API-Budget maximal 2 Euro.

Dein Video-Agent für illustrierte Lernvideos. Öffne diesen Projektordner in Codex und beschreibe das nächste Video auf Deutsch. Die `AGENTS.md` verweist auf den aktiven Skill unter `.agents/skills/educational-video/`. Jede Produktion bekommt einen eigenen Ordner unter `videos/`; Originale und wiederverwendbare Assets bleiben erhalten; korrigierte Exporte ersetzen die bisherige Ausgabe.

Beispiel: „Erstelle ein 75-sekündiges Video zur Photosynthese für die 7. Klasse, auf Deutsch, im Stil Scientific Editorial, mit natürlicher Sprecherstimme, dezenter Musik, Untertiteln und Quellen.“

## Stand

Videoproduktionen unter `videos/` sind lokal und werden nicht ins Git-Repository aufgenommen. Auf anderen Rechnern sind sie daher nur verfügbar, wenn sie separat übertragen oder gesichert werden. `production/reports/last-render.json` verweist jeweils auf den letzten tatsächlichen Export; Prüfstand und Grenzen stehen in der zugehörigen `production/reports/qa.md`.

## Einmalige Einrichtung

In einer Umgebung mit freigegebenem Netzwerk:

```powershell
npm install
npm run skills:install
npm run typecheck
npm test
node tools/studio.mjs doctor
```

Das Lockfile ist vorhanden; `npm ci` installiert die festgelegten Pakete reproduzierbar. FFmpeg/ffprobe werden aus den lokalen npm-Paketen automatisch gefunden; alternativ `FFMPEG_PATH`/`FFPROBE_PATH` setzen. Die freigegebenen Installationsskripte für ffmpeg-static und esbuild müssen ausgeführt werden dürfen. Remotion benötigt zusätzlich seinen gebündelten Browser (`npx remotion browser ensure`). Organisationsabhängige Lizenzbedingungen vor produktivem Einsatz klären: [Remotion](https://www.remotion.dev/docs/license/pricing).

Stimme wählen: OpenAI (`OPENAI_API_KEY`), ElevenLabs (`ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`) oder lokales Piper. `.env.example` beschreibt die Variablen; sie wird nicht automatisch geladen. Schlüssel nur lokal setzen, nicht in Chat oder Repository speichern. Für Piper: `uv sync --project tools/local-audio`, vorhandenes lizenziertes deutsches ONNX-Modell samt Konfiguration bereitstellen und `PIPER_MODEL` setzen. Modellgewichte sind nicht enthalten.

Unter Windows übernimmt `./tools/studio.ps1 doctor` auch nachträglich gesetzte Benutzer-Umgebungsvariablen, ohne Schlüsselwerte auszugeben. Dieselbe Startdatei kann alle Befehle ersetzen, etwa `./tools/studio.ps1 voice videos/NAME --provider openai --allow-paid`. Sie ändert keine Netzwerk- oder Berechtigungseinstellungen.

## Produktion fortsetzen

Nach Providerwahl und Einrichtung, Beispiel mit OpenAI und autorisierten API-Kosten:

```powershell
node tools/studio.mjs voice videos/NAME --provider openai --allow-paid
node tools/studio.mjs prepare videos/NAME
node tools/studio.mjs mix videos/NAME
node tools/studio.mjs render videos/NAME --preview
node tools/studio.mjs render videos/NAME
node tools/studio.mjs qa videos/NAME
```

`NAME` steht für eine vorhandene lokale Produktion. Der Standardexport ist kompakt: Bei einer Produktionsfläche von 1920 × 1080 entsteht ein Video mit 1440 × 810. Für Full HD `node tools/studio.mjs render videos/NAME --full-hd` verwenden. Die Vorschau wird weiterhin kleiner gerendert.

Vor `mix` eine passende Musikaufnahme mit dokumentierten Kompositions- und Aufnahmerechten im Assetmanifest auswählen. Ohne passende Aufnahme entsteht eine Mischung nur mit Stimme; dieser offene Wunsch muss dann ausdrücklich berichtet werden. Vorschau sichten und abhören, Fehler beheben, erst danach finale Fassung freigeben. Technische QA ersetzt diese Prüfung nicht.

## Gezielt überarbeiten

„Ändere nur Szene s03“ genügt als Auftrag an Codex. Sprachsegmente und Bilder sind versioniert bzw. nach Inhalt zwischengespeichert. Technisch: `voice … --scene s03`, danach `prepare`, `mix` und `render … --preview --scene s03`. Bildwechsel über `register` mit gleicher Asset-ID und neuen Metadaten; alte Dateien bleiben erhalten. Exporte verwenden feste sprechende Namen aus brief.json → exportName und werden nach erfolgreicher Prüfung ersetzt. Keine automatischen Versionsarchive.

Eigene Aufnahmen: `recording … --file PFAD --allow-upload --allow-paid`, optional `--transcript TEXTDATEI`. Danach Transkript und Alignment gegen die Aufnahme prüfen, Szenentext abgleichen und `recording-timeline … --reviewed`. Das Original bleibt erhalten. Ohne Uploadfreigabe keine Übertragung; lokale Transkription ist bisher nicht implementiert.

`tools/studio.mjs` zeigt ohne Argumente alle Befehle. Es ist eine Werkzeugkette für den Agenten; Recherche, Drehbuch und fachliche Szenenentwicklung übernimmt Codex mit dem Skill.

Für reine Tonrevisionen nach `mix` mit unveränderter Timeline: `node tools/remux-audio.mjs videos/NAME`. Der vorhandene finale Videostream wird ohne erneutes Bildrendern übernommen. Danach `qa` ausführen. Lautstärke der Musik pro Produktion über `production/mix-settings.json` mit `musicGainDb` einstellen; keine globale Lautstärkeänderung für alle Videos.


Dateinamen und Speicher: `production/brief.json` enthält `exportName`, z. B. `ursachen-der-franzoesischen-revolution`. Standard sind ein aktuelles MP4, optionale gleichnamige SRT, kosten.txt und bei Bedarf quellen-und-lizenzen.txt. Korrekturen werden temporär geschrieben, geprüft und ersetzen dann die Ausgabe. Alte Exporte und doppelte Medienarchive nicht automatisch aufheben. Unter `production/render-source/` liegt nur der aktuelle kleine Quellstand; Bilder und Ton liegen einmalig in der Produktion. Historische Fassungen nur auf ausdrücklichen Wunsch behalten.


Der Ausgabeordner ist für Anwender gedacht: MP4, optional gleichnamige SRT, kosten.txt und bei Bedarf quellen-und-lizenzen.txt. Technische Belege liegen unter production/reports, Vorschauen unter production/previews und temporäre Renderdateien unter production/work. Die SRT kann ein Player (z. B. VLC) bei gleichem Dateibasisnamen neben dem MP4 als zuschaltbare Untertitel laden. Für YouTube lässt sie sich separat als Untertitelspur hochladen; zum normalen Abspielen des Films ist sie nicht nötig.

## Neue Themen und Stilreferenzen

Jede Produktion erhält eigenen Filmcode unter `videos/<slug>/src/index.ts`. Die gemeinsamen Dateien in renderer/ sind Vorlagen und Bausteine, keine Stilpflicht. Für Studio: `npm run studio -- videos/NAME/src/index.ts --public-dir=videos/NAME/public --props=videos/NAME/production/render-props.json`.

Ein Bild kann als Stilreferenz mitgegeben werden: „Erstelle ein Video über den Wasserkreislauf; orientiere die Bildsprache an diesem Referenzbild, übernimm aber nicht dessen Motiv.“ Der Agent sichert und betrachtet die Referenz, entwickelt daraus die Stilbibel und passt Illustrationen, Farben, Typografie, Diagramme und Bewegung an. Das Revolutionsvideo ist keine automatische Vorlage für neue Filme.


Quellen, Lizenz- und Herkunftshinweise werden standardmäßig nicht im Video eingeblendet. Die verständliche Begleitdatei out/quellen-und-lizenzen.txt enthält die Nachweise. Beim Weitergeben mitliefern beziehungsweise erforderliche Attribution bei einem Upload in die Videobeschreibung übernehmen.

Videos erhalten kein automatisch erzeugtes Branding: keine Projekt- oder Kanalnamen, Logos, Wasserzeichen oder dekorativen Schulfach-Ecklabels. „erklärbär“ bezeichnet nur das Produktionswerkzeug. Quellen, Lizenzen und Herkunft stehen in der Begleitdatei; fachliche Überschriften und Diagrammbeschriftungen bleiben Teil des Films.
