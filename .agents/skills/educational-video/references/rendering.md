# Ausführen und Rendern

Alle Befehle im Projektstamm. Auf einer Umgebung mit erlaubtem Netzwerk zuerst `npm install` ausführen und das erzeugte Lockfile behalten. Danach `npm run skills:install`, offizielle Remotion Skills lesen und `npm run typecheck`. FFmpeg und ffprobe müssen ausführbar sein. Remotion lädt seinen gebündelten Browser; keine fremden Browserpfade als stillen Ersatz verwenden.

Für ein Video mit vorhandenem `production/plan.json`:

```powershell
node tools/studio.mjs doctor
node tools/studio.mjs voice videos/NAME --provider openai --allow-paid
node tools/studio.mjs prepare videos/NAME
node tools/studio.mjs mix videos/NAME
node tools/studio.mjs render videos/NAME --preview
node tools/studio.mjs render videos/NAME
node tools/studio.mjs qa videos/NAME
```

Kostenfreigabe und Zugang müssen vor API-Aufrufen vorliegen. Alternativ `--provider elevenlabs` oder ein vorhandenes lokales Piper-Modell. Alle Python-Abhängigkeiten mit uv verwalten; `uv sync --project tools/local-audio` für Piper. Keine Installation mit bloßem pip.

Studio mit Produktionsdaten:

```powershell
npx remotion studio videos/NAME/src/index.ts --public-dir=videos/NAME/public --props=videos/NAME/production/render-props.json
```

Nach Manifeständerungen `prepare` beziehungsweise `mix` erneut ausführen, bevor Studio geladen wird. Leere Standardkomposition ist ausdrücklich keine Vorschau einer fertigen Produktion.

Der Renderer verwendet gemeinsame gerundete Grenzen, aus Audio berechnete Dauer, lokale Assets, H.264/AAC und eine einzige vorgemischte Tonspur. Animation ist bildbasiert und reproduzierbar. Prüfsummen verhindern das Rendern mit einer veralteten Mischung. Exporte verwenden feste sprechende Namen und ersetzen nach Prüfung die vorige Ausgabe; `production/reports/last-render.json` zeigt den letzten Export und ob er Vorschau oder Szenenausschnitt ist.

Bei einer Produktionsfläche von 1920 × 1080 verwendet der finale Standardexport 1440 × 810, H.264 CRF 26 und AAC 160 kbit/s. Andere Produktionsabmessungen bleiben beim finalen Export unverändert. `node tools/studio.mjs render videos/NAME --full-hd` rendert in voller Produktionsauflösung; `--preview` rendert weiterhin kleiner. Die Qualität ist an tatsächlichen Szenen zu prüfen. Vorschauen werden nach erfolgreichem finalem Export entfernt.

Gezielte Revision: `voice ... --scene s03`, dann `prepare`, `mix` und `render ... --preview --scene s03`. Bildrevision über `register` mit derselben Asset-ID; alte Datei und Metadatenhistorie bleiben erhalten. Anschließend gesamtes Video neu prüfen.

Wiederverwendbare Komponenten in `renderer/src/primitives.tsx`: Kamera, Ebenentransformation, Papier, Textreveal, Pfadzeichnung, Kartenpfad, Formel. Karten- und Formeldarstellungen sind Grundbausteine, keine automatisch korrekten Fachmodelle. Komplexe Animationen gezielt pro Szene ergänzen. Optional Manim in eigenem uv-Projekt; gerenderte Clips lokal speichern und deren Dauer messen.

Erfahrung unter Windows: npm kann Installationsskripte zurückhalten. Gezielte Freigabe mit `npm install-scripts approve ffmpeg-static esbuild`, danach `npm rebuild ffmpeg-static esbuild`; keine pauschale Freigabe fremder Skripte. `EPERM` bei Unterprozessen bedeutet nicht automatisch, dass FFmpeg fehlt. Vor Neuinstallation Pfad und Sandboxberechtigung prüfen und erforderlichenfalls den konkret blockierten Produktionsbefehl zur Freigabe vorlegen. Den Abschluss eines laufenden Binärdownloads abwarten; eine schon existierende EXE kann noch unvollständig oder gesperrt sein.

Die erste echte Produktion verwendet die vollständigen lokalen ffmpeg-static/ffprobe-static-Pakete. Remotions eigene FFmpeg-Version enthält nicht alle Filter für Ducking und Fades. Repräsentative Szenenbilder mit `node tools/inspect-frames.mjs videos/NAME` prüfen. Tatsächlicher Render- und Prüfstand steht in der Produktions-QA.





Für ein neues Thema eigenen Filmcode unter videos/NAME/src/index.ts erstellen und nur diesen rendern. Die Dateien unter renderer/src sind Bausteine und das historische Beispiel, kein universeller fertiger Film. Bei neuen Themen Fakten, Diagramme, Quellen, Credits und Stil aus dem Auftrag entwickeln. Fehlender Filmcode bricht mit einer klaren Meldung ab statt den Film eines anderen Themas als Ersatz zu verwenden.
