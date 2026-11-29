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
