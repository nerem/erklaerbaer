# Qualitätsprüfung

In `production/reports/qa.md` für jedes Kriterium PASS, FAIL, SKIP oder UNVERIFIED mit Beleg festhalten. Keine finale Freigabe bei Fehlern; ungeprüfte Kriterien offen nennen.

- Auftrag: Thema, Klassenstufe, Sprache, Lernziele, tatsächliche Dauer, gewünschte Stimme und Musik.
- Fakten: Aussagen mit konkret gelesenen Quellen verknüpft, Daten und präzise Diagramme geprüft, keine erfundenen Zitate. Vereinfachungen bei Bedarf außerhalb des Films dokumentieren.
- Didaktik: konkreter Einstieg, verständlicher Mechanismus, angemessenes Tempo, Transferfrage, keine redundante Textüberlastung.
- Bild: Dateien vorhanden und gesichtet, konsistent, keine störende Schrift oder historische Fehler, gut lesbar, sichere Ränder. Repräsentative echte Renderbilder und Übergänge prüfen.
- Einblendungen: alle vier Bildecken, Anfang und Ende prüfen. Keine Projekt-/Kanal-/Herstellernamen, Logos, Wasserzeichen oder dekorativen Schulfach-Badges. Keine Quellen-/Lizenzfußzeilen oder entsprechenden Abspänne; Nachweise in der Begleitdatei.
- Zeit: tatsächliche Audiolängen, keine verlorenen oder abgeschnittenen Sprachsegmente, Untertitel gegen Audio, gemeinsame Schnittgrenzen, gültige SRT.
- Ton: Anfang, Schnitte und Ende sowie möglichst vollständige Mischung abhören. Verständliche Sprache, korrekte Aussprache, unauffällige Musik, keine Übersteuerung oder abrupten Schleifen. Lautheit des decodierten Exports messen.
- Rechte: Bildherkunft, Providerbedingungen, Schrift, Sprecherrechte, konkrete Musikaufnahme und Komposition, nötige Credits und KI-Hinweis. Keine Geheimnisse im Paket.
- Technik: echte Datei, H.264/AAC, 1920 × 1080 bei 30 FPS beziehungsweise vereinbartes Format; Dauer und Streams mit ffprobe prüfen. Keine ungewollten schwarzen oder eingefrorenen Bilder.
- Lieferung: fertiges MP4, verfügbare Untertitel, Quellen, Credits, QA und bearbeitbare Produktion. Vorschauen und fehlende Stimme ausdrücklich kennzeichnen.

`node tools/studio.mjs qa videos/NAME` schreibt technische Prüfungen und Messungen. Sicht-/Hörfreigaben müssen danach separat ergänzt werden. Ein erfolgreicher Programmlauf ist keine erfolgreiche Videoproduktion.


Quellen, Lizenzen und Herkunft stehen außerhalb des Films in out/quellen-und-lizenzen.txt. Keine Quellenfußzeilen, Lizenztafeln oder entsprechenden Abspänne ohne ausdrücklichen Auftrag. Die Datei enthält nötige Namensnennung, Originalquelle, Lizenzlink, Änderungen und KI-Hinweise. Bei Weitergabe mitliefern oder die erforderlichen Angaben in der Videobeschreibung verfügbar halten. Falls ein Medium zwingend Attribution im Bild verlangt, ein anderes passendes Medium wählen.
