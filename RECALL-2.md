# Recall 2.0
Live: https://faulixx11.github.io/Recall/index.html

Lokale Version: bestehender Schlüssel recall:guest und Datenformat version 1 bleiben kompatibel. Neue Felder sind optional. Exportiere wichtige Daten als JSON-Backup; der Browser kann lokale Daten entfernen. Bei konkurrierenden Gast-Tabs wird ein Überschreiben abgefangen. Ein Tagesbackup speichert die vorherige Version, wenn Speicherplatz verfügbar ist.

## Lernsystem
- FSRS (ts-fsrs 5.4.1, unverändert versioniert), separate Zustände je Richtung. Neue Abrufe sind im Smart-Modus begrenzt; fällige Wiederholungen haben Vorrang.
- Intensivtraining: 6/12/18 Karten, kurze Pausen und höchstens vier Versuche pro Richtung. Zusätzliche frühe Abrufe werden als Drill protokolliert, nicht als fällige FSRS-Wiederholung. Langfristige Beherrschung bleibt von zeitlich getrennten erfolgreichen Abrufen abhängig.
- Schriftlich, klassisch, Hörverständnis und gemischt. Tippfehlerheuristik ist keine semantische KI; Alternativen explizit hinterlegen. Browser-Stimmen variieren.
- Schwachstellen, Tests ohne Änderung der FSRS-Termine, Prüfungsschätzung ohne weitere Abrufe, zusätzliche Fehlerstatistik.
- Kategorien, Set-Suche, CSV/TSV/Text, Alternativen, Hinweise, Mehrfachauswahl.
- PWA/Offline-Cache mit fest versionierter FSRS-Abhängigkeit; erfolgreiche erste Online-Installation erforderlich. Installierbarkeit hängt vom Browser ab.

## Wissenschaftliche Grundlage
- Rawson & Dunlosky (2011): https://pubmed.ncbi.nlm.nih.gov/21707204/
- Successive Relearning (2022): https://doi.org/10.1177/09637214221100484
- Spacing and retrieval practice (2022): https://www.nature.com/articles/s44159-022-00089-1
- FSRS-Dokumentation: https://open-spaced-repetition.github.io/ts-fsrs/
Gruppengröße, Tageslimit und Drill-Abstand sind konfigurierbare Produktheuristiken, keine wissenschaftlich universellen Optima. Keine Lerngarantie.

## Cloud
Die vorhandene Supabase-Integration und das SQL-Schema bleiben erhalten. Es ist kein Cloud-Projekt konfiguriert. Für geräteübergreifende Synchronisation muss ein autorisiertes Supabase-Projekt eingerichtet werden: SQL aus index.html ausführen, öffentliche URL und Publishable/Anon-Key eintragen, Auth-Redirect auf die GitHub-Pages-Adresse konfigurieren, RLS prüfen. Niemals Service-Role-/Secret-Key veröffentlichen. Lokale Daten sind weiterhin pro Browser gespeichert. Cloud-Konflikte werden nicht automatisch zusammengeführt.

## Grenzen
Noch keine vollständige IndexedDB-Migration, keine automatische semantische Antwortbewertung, kein vollständiger Anki-APKG-Import und keine systemweiten Erinnerungen. Historische Detailstatistiken können nicht nachträglich erfunden werden. Browser-, PWA-, Cloud- und End-to-End-Tests sind gesondert erforderlich.

## 2.1 – Erweiterungen
- 14-Tage-Plan mit konfigurierbarem Zeitbudget, Lerntagen, fälligen Abrufen vor neuen Karten und Übertrag offener Abrufe. Vorschau ohne Simulation zukünftiger Bewertungen; vorhandene Prüfungen werden angezeigt.
- Globale Bibliothekssuche, regelbasierte Qualitätsprüfung (Duplikate, widersprüchliche Vorderseiten, Länge, identische Seiten), CSV-Export mit Formelpräfix-Schutz.
- Zusätzliche Modi: zuletzt falsch, neu, frei, Multiple Choice mit vorhandenen Antworten und schriftlichem Fallback; System-Farbschema.
- Reine Kernlogik in recall-core.mjs, Testdatei recall-core.test.mjs (`node --test recall-core.test.mjs`). Sechs direkte Assertions der Kernlogik im Entwicklungswerkzeug bestanden; Node-Testdatei und Browser-/Deploymenttests noch nicht ausgeführt.
- Datenformat bleibt Version 1; neue Einstellungen optional. Service Worker aktualisiert.

## Weiter offene Anforderungen (Masterprompt)
| Bereich | Status |
|---|---|
| Lernalgorithmus | FSRS vorhanden; individuelle Parameteroptimierung, validierte Nutzenoptimierung, getrennte Methodenmodelle offen |
| Planung/Prüfungen | Teilweise: 14-Tage-Plan und Set-Termine; vollständige prüfungsspezifische Mehrtagesoptimierung und Prioritäten offen |
| Lernmodi | Teilweise: Lückentext, Zuordnung, verlässliche Aussprachebewertung offen |
| Sprachen / Bewertung | Teilweise: TTS, Varianten, Fehlerheuristik vorhanden; kein semantisches Modell |
| Bibliothek | Teilweise: Suche, Kategorien, Mehrfachauswahl; Papierkorb, Tags, Versionierung, Archiv offen |
| Formate / Import | Teilweise: Text, CSV, TSV, JSON-Backup; PDF, XLSX, APKG, Multimedia und Rich Text offen |
| KI / Qualität | Regelprüfung vorhanden; echtes Modell und fachliche Verifikation offen, externer Dienst nötig |
| Statistik / Motivation | Teilweise: Langzeitfilter, Heatmap, Kalibrierung, freiwillige Ziele offen |
| Design / UX | Teilweise: responsive UI, Theme; vollständiger WCAG- und Browsertest offen |
| Cloud | Extern blockiert: Supabase-Konfiguration, Auth- und RLS-Integrationstest; Merge-Logik offen |
| Offline | Teilweise: Cache und Manifest; lokale FSRS-Datei und IndexedDB-Migration offen |
| Benachrichtigungen / Zusammenarbeit | Offen; serverseitige Infrastruktur und Freigabeprüfungen erforderlich |
| Sicherheit / Performance / Tests | Teilweise: Escaping, Backup, RLS-Schema; Last-, Integrations-, E2E- und Sicherheitsprüfungen offen |
| Veröffentlichung | Commit auf main vorgesehen; Pages-Deployment gesondert prüfen |

## 2.2 – Erweiterungen
- Papierkorb für einzelne Karten, Mehrfachlöschung und Sets; Wiederherstellung einschließlich Lernständen, Ersatz-Zielset bei fehlendem ursprünglichem Set. Endgültiges Löschen separat bestätigt; JSON-Backup enthält Papierkorb.
- Aktivitätsanalyse mit 7/30/90/365 Tagen und Gesamtzeit, 90-Tage-Heatmap und Erfolgsquote je Lernmethode.
- Lückentext aus einem vorhandenen Beispielsatz bei tatsächlichem Vorkommen der Zielantwort; sonst schriftliche Abfrage. Multiple Choice zählt als Übung und verändert FSRS nicht.
- Vier direkte Assertions für Papierkorb und Statistik bestanden; Syntax der eingebetteten App geprüft. Kein realer Browsertest oder Cloud-Test.
- Die Tabelle zu 2.1 ist für Papierkorb, Lückentext und Statistik-Zeitfilter entsprechend aktualisiert zu interpretieren. Die übrigen offenen Anforderungen bleiben bestehen.

## 2.3 – Erweiterungen
- Favorisierte und archivierte Sets; pausierte Karten werden bei der Planung und in Lernmodi ausgeschlossen. Tags, Quellen und Erklärungen in Karten; Suche berücksichtigt Tags.
- Private portable JSON-Set-Dateien, die ausschließlich freigegebene Inhaltsfelder enthalten (keine IDs, Lernstände, Prüfungsdaten oder Kontodaten); Import als neues Set. Kein serverseitiger Freigabelink.
- Freiwillige Tages-/Wochenziele nach unterschiedlichen erfolgreichen Abrufen, ohne Streak-Verlustdruck; 0 deaktiviert.
- Testdatei auf zehn Fälle erweitert; App-Syntax und portable Datenfelder geprüft. Weiter offen: Browser-/E2E, vollständige Cloud- und KI-Anbindung, IndexedDB, PDF/XLSX/APKG, automatische FSRS-Optimierung, Multimedia, serverseitige Freigaben, Push und Lasttests.

## Recall 3.0 – vereinfachtes Lernen
- Standard-Lernen startet sofort. Fünf aufeinanderfolgende richtige Abrufe je gewählter Richtung, Fehler setzt die Richtung auf 0; bei beidseitigen Sets ist die Kartenstufe das Minimum beider Richtungen. Der Fortschritt basiert auf der Summe der Kartenstufen; 100 % erst bei allen Karten auf 5. Pausierte Karten bleiben im Nenner, archivierte Sets sind von der Gesamtübersicht ausgeschlossen.
- Fehlerfach ist eine abgeleitete Ansicht derselben Karten, ohne Kopien. Nach vollständigem Erreichen von Stufe 5 erscheint die Karte in der Fehlerhistorie. Frühere FSRS-Daten und Protokolle bleiben unverändert; die neuen Lernstufen beginnen bei 0, da historische Abrufe keine verlässliche Fünf-Stufen-Serie belegen. Neue Fehlerstatistik bezieht sich auf das neue System.
- Sitzungszustand wird zusammen mit Karten und Protokoll im bisherigen Workspace gespeichert, einschließlich Fortsetzungsposition. Gastdaten bleiben lokal; Cloud erfordert weiterhin Konfiguration. Rückgängig innerhalb einer laufenden Ansicht, nicht nach Neuladen.
- Optionale FSRS-Planung im Hintergrund; freiwillige Wiederholung beherrschter Karten kann Fehler erneut öffnen. Alte Lernmodi sind in erweiterten Einstellungen verfügbar und führen weiterhin ihre eigene FSRS-Statistik, nicht die Fünf-Stufen-Zähler.
- 16 Kernlogik-Testfälle mit JS-Prüfung bestanden, Modulsyntax geprüft. GitHub CI und Browser-Tests separat zu überprüfen.

### 3.0.1
- Fünf-Stufen-Lernen ist unabhängig vom optionalen FSRS-CDN; bei fehlender Verbindung bleiben Standardkarten verfügbar. Offline-Installation scheitert nicht mehr allein an fehlendem FSRS.
- Doppelte Einstellungsfelder entfernt, Speicherfehler auch beim Abschluss sichtbar. Browser-CI für Desktop, Smartphone, Neuladen und FSRS-Ausfall ergänzt. Ergebnisse in Actions prüfen.
