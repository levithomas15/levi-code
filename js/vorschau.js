/* ============================================================
   vorschau.js — Die Live-Vorschau

   Baut aus den drei Tabs (HTML + CSS + JS) eine komplette
   Mini-Webseite und zeigt sie rechts im Rahmen (iframe) an.
   Der Rahmen ist eine "Sandbox": Was darin passiert, kann
   Levi-Code selbst nicht kaputtmachen.
   ============================================================ */

const vorschauFrame = document.getElementById("vorschau");

let vorschauTimer = null;

// Nicht bei JEDEM Buchstaben neu bauen, sondern erst,
// wenn man kurz (0,4 Sekunden) aufgehört hat zu tippen.
// Sonst würde die Vorschau beim Tippen flackern.
function planeVorschau() {
  clearTimeout(vorschauTimer);
  vorschauTimer = setTimeout(aktualisiereVorschau, 400);
}

function aktualisiereVorschau() {
  const codes = holeAlleCodes(); // kommt aus app.js
  vorschauFrame.srcdoc = baueDokument(codes.html, codes.css, codes.js);
}

function baueDokument(html, css, js) {
  // Ein "</script>" im getippten JS würde unser Dokument zerbrechen —
  // deshalb wird es entschärft
  const sicheresJs = js.replace(/<\/script/gi, "<\\/script");

  return (
    "<!DOCTYPE html>\n" +
    "<html>\n<head>\n<meta charset=\"UTF-8\">\n" +
    "<style>\n" + css + "\n</style>\n" +
    "</head>\n<body>\n" +
    html +
    "\n<script>\n" + sicheresJs + "\n</" + "script>\n" +
    "</body>\n</html>"
  );
}
