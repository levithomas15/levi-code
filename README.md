# ⚡ Levi-Code

Mein eigener Code-Editor im Browser — zum Lernen von HTML, CSS und JavaScript!

## Was er kann

- **Drei Tabs**: HTML, CSS und JavaScript schreiben
- **Live-Vorschau**: rechts sieht man sofort, was der Code macht
- **Tippfehler-Helfer**: Wer `<bueton>` tippt, bekommt den Vorschlag „Meinst du `<button>`?" — ein Klick korrigiert es
- **📖 Befehls-Übersicht**: alle Befehle mit Erklärung und Beispiel zum Einfügen
- **🌍 Deutsch/Englisch** umschaltbar
- **Automatisches Speichern** im Browser

## Selbst starten

Entweder die Datei `index.html` direkt im Browser öffnen — oder mit Mini-Server:

```
node server.js
```

Dann im Browser öffnen: http://localhost:4173

## Wie es gebaut ist

Alles selbst geschrieben, ohne fremde Bibliotheken:

| Datei | Aufgabe |
|---|---|
| `index.html` | Das Grundgerüst |
| `style.css` | Das Aussehen (dunkles Design) |
| `js/daten.js` | Das Wörterbuch mit ~200 Befehlen |
| `js/editor.js` | Der Editor mit buntem Code |
| `js/korrektur.js` | Der Tippfehler-Helfer |
| `js/befehle.js` | Das Befehle-Panel |
| `js/vorschau.js` | Die Live-Vorschau |
| `js/app.js` | Die Schaltzentrale |
