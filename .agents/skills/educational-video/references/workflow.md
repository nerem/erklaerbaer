# Arbeitsablauf

Eine Produktion pro Verzeichnis `videos/<slug>/`. Originale und wiederverwendbare Zwischenprodukte erhalten; abgelöste Exporte und doppelte Medienkopien bereinigen:

| Ort | Inhalt |
|---|---|
| `production/brief.json` | Auftrag und Annahmen |
| `production/plan.json` | Szenen mit stabilen IDs und kurzen Sprecherabschnitten |
| `production/sources.md` | Behauptungen mit Quellen-IDs und Belegen |
| `production/narration.md` | lesbarer Sprechertext |
| `production/storyboard.md` | Bildfunktion, Aktionen und vorläufiger Schnittplan |
| `production/style-bible.md` | gemeinsame Bildsprache |
| `production/assets.json` | Assets, Rechte, Herkunft, Versionen, Prüfsummen |
| `audio/` | unveränderte Originale, Synthesen, Alignment, Mischstufen |
| `production/voice-index.json` | Cacheindex tatsächlich erzeugter Sprachsegmente |
| `production/timeline.json` | auf Audio aufgelöste Zeiten |
| `public/assets/` | lokale Renderdateien einschließlich Mischung |
| `out/` | aktuelles MP4, optional gleichnamige SRT, kosten.txt, bei Bedarf quellen-und-lizenzen.txt |
| `production/reports/` | technische Belege, Credits, Messungen und Prüfbilder |
| `production/previews/` | aktuelle Vorschauen |
| `production/work/` | temporäre Renderdateien |

Recherche `on` immer, `auto` bei unzureichender Faktenbasis, `off` ausschließlich bereitgestellte Inhalte. Technische Dokumentation darf unabhängig davon gelesen werden. Keine Angaben aus nicht gelesenen Quellen als geprüft darstellen.

Bei beauftragter Faktenrecherche oder Inhaltsprüfung dokumentiert `production/sources.md` nicht nur Belege, sondern auch konkret gefundene Unschärfen, Widersprüche, sinnvolle Vereinfachungen und offene Fragen mit Quellen, Prüfstand und gegebenenfalls Verbesserungsvorschlag. Wesentliche ungelöste Punkte zusätzlich in der QA festhalten. Bei Recherche `off` nur die bereitgestellten Inhalte auswerten und fehlende externe Prüfung kenntlich machen. Eine solche agentische Prüfung ist keine Garantie für Vollständigkeit oder Fehlerfreiheit.

Didaktik: vom konkreten Beispiel zur Erklärung, eine zentrale Idee pro Abschnitt, Zusammenhänge zeigen, Transferfrage. Geschichte: Ursachen, Zuspitzung und Folgen auseinanderhalten. Naturwissenschaften: Modelle und Wirklichkeit unterscheiden. Mathematik: exakte Konstruktionen und Zwischenschritte. Sprachen: überprüfte Aussprache und rechtlich zulässige Texte.

Bei Revisionen im bestehenden Verzeichnis bleiben. Cache hängt von Text, Provider, Modell, Einstellungen und Modell-/Assetversion ab. Nach Bildänderungen Stimme erhalten; nach Sprachänderungen nachfolgende Zeiten und Mischung aktualisieren. Originalmaterial nicht überschreiben.

Die geplante Laufzeit ist ein Ziel, kein Zeitnachweis. Erst die tatsächliche Aufnahme entscheidet. Nie geschätzte Zeiten als verifiziert ausgeben.




