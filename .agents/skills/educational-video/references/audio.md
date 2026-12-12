# Stimme und Mischung

## Generierte Stimme

Eine konsistente natürliche deutsche Stimme. Kurze zusammenhängende Sinnabschnitte synthetisieren und jedes Ergebnis mit ffprobe messen. Zu kleine Einheiten können die Sprachmelodie verschlechtern: bei Hörprüfung zu größeren Abschnitten wechseln und anschließend ausrichten. Originaltext, Aussprache-Normalisierung und tatsächlich gesendeten Text erhalten. Keine Nachahmung realer Personen ohne Erlaubnis. KI-Stimme in der Begleitdatei kennzeichnen.

Der CLI-Standard nutzt gemessene Synthesesegmentgrenzen als Untertitelgrenzen einschließlich möglicher Randstille. Keine wortgenaue Ausrichtung und keine geprüfte Aussprache. Keine Wortzeiten aus Zeichenlängen ableiten.

Erfahrung aus der ersten Produktion: MP3-Randpadding kann zu Summenfehlern führen. `voice` erhält deshalb die Provider-MP3 und erzeugt eine kanonische PCM-WAV. Timeline und Mischung verwenden diese tatsächlich decodierten WAV-Dateien. Der Windows-Starter `tools/studio.ps1` übernimmt nachträglich gesetzte Benutzer-Umgebungsvariablen, ohne Schlüsselwerte auszugeben.

## Vorhandene Aufnahmen

Originalbytes und SHA-256 erhalten, Mediendaten mit ffprobe messen. Transkript gegen Aufnahme prüfen; danach Forced Alignment mit echten Wort-/Phrasenzeitstempeln. Sprachdateien nur bei entsprechender Autorisierung extern übertragen. `recording` sichert, transkribiert optional und richtet aus; `recording-timeline --reviewed` setzt einen geprüften, vollständig passenden Szenentext voraus.

Kontinuierliche Tonspur bevorzugen. Keine Kürzungen, Pausenentfernung, Reihenfolgeänderung oder Beschleunigung ohne Auftrag. Bei Schnitten eine Schnittliste mit Quelldatei, Quellanfang/-ende und Zielanfang speichern. Zeiten auf die endgültige Filmzeit umrechnen. Die CLI unterstützt unveränderte kontinuierliche Aufnahmen; komplexe Schnitte gesondert implementieren.

## Musik und Lautheit

Rechte sowohl an Komposition als auch konkreter Aufnahme klären, einschließlich Synchronisierung, Bearbeitung und Weitergabe. Bevorzugt CC0 oder geeignete CC-BY-Aufnahmen; Titel, Urheber, Quelle, Lizenzversion, Link und Änderungen speichern. Kein Schluss aus dem bloßen Wort „royalty-free“. Ungeklärte Musik weglassen und berichten.

`mix` startet Musik leise unter Sprache, blendet ein/aus und verwendet sprachgesteuertes Sidechain-Ducking. Zweipass-Normalisierung auf etwa −17 LUFS und −1,5 dBTP vor AAC; den tatsächlich decodierten MP4-Export erneut messen. Richtwert: −16 bis −18 LUFS und maximal −1 dBTP. Werte ersetzen kein Abhören. Nur eine endgültige Mischspur im Renderer. Abrupte Schleifen, Sprachverluste und unverständliche Mischung verhindern.

SRT nur aus tatsächlichem Alignment oder nachweisbaren Segmentgrenzen. Kurze Phrasen, meist höchstens zwei Zeilen. Lücken, Überlappungen und Grenzen anhand der Aufnahme prüfen. Strukturprüfung und Hörprüfung unterscheiden.

Erfahrung aus der ersten Hör-Rückmeldung: Eine pauschale Musiklautstärke von 0,07 plus Ducking war bei einer bereits leisen Streicherfläche kaum wahrnehmbar. Pegel anhand der konkreten Aufnahme kalibrieren. Produktionsbezogene Korrektur über `production/mix-settings.json` (`musicGainDb`); Fades und Ducking beibehalten. Reine Tonänderungen können mit `tools/remux-audio.mjs` ohne erneutes Bildrendern exportiert werden.



## Lokale Transkription

Für vorhandene Aufnahmen steht tools/local-audio/transcribe.py zur Verfügung. Installation und Aufruf stehen in README.md; Python-Abhängigkeiten werden mit uv verwaltet. Das Modell verarbeitet Audio lokal und speichert Quell-Hashes sowie geschätzte Wortzeiten. Transkript und Zeitmarken gegen die Aufnahme prüfen; Transkription ist kein Forced Alignment und keine Hörprüfung. Bildwechsel und Untertitel erst nach ausreichender Prüfung ausrichten.

