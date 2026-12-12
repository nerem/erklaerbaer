# Stilrichtungen und Animation

Standard: hochwertiges illustriertes Sachbuch als Film. Papiertextur, kontrollierte Tiefe, ruhige Komposition, reduzierte Typografie. Keine Avatare, Folienoptik, beliebige Stockmontage oder Textwände.

| Stil | Eigenschaften |
|---|---|
| `historical-gouache` | deckende Gouache, Papierkorn, Indigo, Pergament, Ocker, zurückhaltendes Zinnober; passende Kleidung, Architektur und Materialien |
| `modern-flat` | geometrische Illustration, wenige starke Akzente, feines Korn, gezielte Symbolik |
| `scientific-editorial` | präzise Mechanismen, semantische Farben, sorgfältige Beschriftung, transparente Ebenen |
| `mathematical` | exakte Linien und Koordinaten, schrittweise Beweise, klare Formeln |

Stilbibel: Hexfarben und Bedeutung, Licht, Kanten, Textur, Schrift und Lizenz, wiederkehrende Figuren, Format, Sicherheitsränder, Kamera. Keine Übernahme der Identität lebender Künstler. Referenzbilder wiederverwenden; nicht voraussetzen, dass ein Provider feste Seeds unterstützt.

Bildprompt: präzises Motiv, räumliche Beziehungen, Bildausschnitt, Stilbibel, ruhige Textbereiche und zusätzliche Ränder. Keine Schrift oder Zahlen im generierten Bild. Präzise Diagramme und Karten nachträglich programmatisch setzen. Jede Illustration prüfen; historische Rekonstruktion in der Begleitdatei kennzeichnen, nicht als Herkunftsfußzeile im Film.

Bewegung nach Bedeutung: Annäherung zum Einstieg, Detailaufnahme beim relevanten Objekt, gezeichnete Kausalpfeile, Hervorhebung zur Stimme. Karten brauchen korrekte Geometrie, Zeitstrahlen korrekte Daten; symbolische Abstände dürfen keine falsche Genauigkeit suggerieren. Unaufgeforderte Hinweise zur Schematisierung gehören nicht ins Bild. Parallaxe nur mit getrennten Ebenen. Bei Vollbildern kleine Kamerabewegungen. Keine Dauerbewegung, kein Springen, keine zufälligen Übergänge.

Große, gut lesbare Beschriftung für Unterrichtsprojektion. Ränder nicht durch Kamerafahrten freilegen. Vorschau bei 720p prüfen. Ein animierter Datenvergleich beantwortet eine inhaltliche Frage und besitzt belegte Werte.


## Stil aus einem Referenzbild

Ein bereitgestelltes Bild ist eine gleichberechtigte Eingabe und hat als Stilvorgabe Vorrang vor den Presets. Es darf ausdrücklich nur die Gestaltung bestimmen; Motiv und Fakten des Bildes nicht ohne Auftrag in das neue Video übernehmen.

1. Original unverändert z. B. unter `production/references/stilreferenz.png` sichern und tatsächlich ansehen. Im Brief `visualStyle: "custom-reference"` und `styleReferences` als Liste mit `path`, `role: "style"` und optionalen Nutzerhinweisen festhalten. Mehrere Bilder dürfen unterschiedliche Rollen haben (Stil, Figur, Motiv, Komposition); diese unterscheiden. Unaufgelöste Widersprüche nur erfragen, wenn sie das Ergebnis wesentlich beeinflussen.
2. Bildsprache in `style-bible.md` ableiten: Farben, Textur, Kanten, Formen, Kontrast, Licht, Detailgrad, Figurengestaltung und räumliche Tiefe. Bewegungsstil und Typografie passend zum Film ergänzen, nicht aus einem einzelnen Bild als eindeutig vorgegeben behaupten.
3. Die Referenz mit ihrer Rolle an das verfügbare Bildwerkzeug übergeben. Unterstützt der Provider keine Bildeingabe, das offen festhalten und die abgeleitete Stilbeschreibung verwenden. Referenzen und tatsächlich verwendete Prompts/Provider-Einstellungen im Assetmanifest speichern.
4. Zunächst ein passendes Schlüsselbild beziehungsweise eine repräsentative Szene erzeugen und mit der Referenz vergleichen, anschließend konsistent weiterarbeiten. Eine Freigabe nur einholen, wenn beauftragt oder eine wichtige Entscheidung offen ist. Keine feste Seed-Konsistenz versprechen.
5. Auch Programmzeichnungen, Karten, Diagramme, Formeln, Beschriftungen und Übergänge an die neue Gestaltung anpassen. Historische Ocker-/Indigofarben und Georgia sind keine universellen Vorgaben.

Ohne Referenz: ausdrücklichen Stilwunsch verwenden; ansonsten anhand Thema und Zielgruppe eine passende eigene Bildsprache ausarbeiten. Bestehende Produktionen nicht als versteckte Stilvorgabe behandeln. Ein Stilwechsel eines vorhandenen Films erneuert primär Bilder und Gestaltung, nicht unnötig die Sprecheraufnahme.


Kein Branding erzeugen: weder im Bildprompt noch im React-Filmcode Projekt-/Kanal-/Herstellernamen, Logos, Wasserzeichen oder dekorative Schulfach-Ecklabels hinzufügen. „erklärbär“ ist der Name des Produktionswerkzeugs, keine Bildmarke im Film. Fachlich notwendige Titel, Datumsangaben und Diagrammbeschriftungen bleiben Teil der Erklärung. Bei Sichtprüfung alle vier Ecken kontrollieren.
