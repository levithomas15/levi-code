/* ============================================================
   server.js — Ein Mini-Webserver für Levi-Code

   Starten mit:  node server.js
   Dann im Browser öffnen:  http://localhost:4173
   ============================================================ */

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 4173;

// Welche Datei-Endung welchen Typ hat (damit der Browser sie versteht)
const TYPEN = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

http
  .createServer(function (anfrage, antwort) {
    // "/" bedeutet: die Startseite (index.html)
    let dateiPfad = anfrage.url.split("?")[0];
    if (dateiPfad === "/") dateiPfad = "/index.html";

    const vollerPfad = path.join(__dirname, path.normalize(dateiPfad));

    // Sicherheits-Check: nur Dateien aus DIESEM Ordner ausliefern
    if (!vollerPfad.startsWith(__dirname)) {
      antwort.writeHead(403);
      antwort.end("Verboten");
      return;
    }

    fs.readFile(vollerPfad, function (fehler, inhalt) {
      if (fehler) {
        antwort.writeHead(404);
        antwort.end("Nicht gefunden: " + dateiPfad);
        return;
      }
      const endung = path.extname(vollerPfad);
      antwort.writeHead(200, { "Content-Type": TYPEN[endung] || "application/octet-stream" });
      antwort.end(inhalt);
    });
  })
  .listen(PORT, function () {
    console.log("Levi-Code läuft auf http://localhost:" + PORT);
  });
