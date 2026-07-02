/* ============================================================
   app.js — Die Schaltzentrale

   Verbindet alle Teile miteinander:
   - Tabs (HTML / CSS / JS) umschalten
   - Sprache der Oberfläche (Deutsch / Englisch)
   - Speichern im Browser (localStorage), damit nach dem
     Neuladen nichts verloren geht
   ============================================================ */

/* ------------- Übersetzungen der Oberfläche ------------- */
const UEBERSETZUNGEN = {
  de: {
    befehle: "Befehle",
    vorschau: "Vorschau",
    hinweis: "Klicke auf einen Befehl, um sein Beispiel in den Editor einzufügen.",
    meinstDu: "Meinst du",
    suche: "Befehl suchen…",
  },
  en: {
    befehle: "Commands",
    vorschau: "Preview",
    hinweis: "Click a command to insert its example into the editor.",
    meinstDu: "Did you mean",
    suche: "Search a command…",
  },
};

/* ------------- Der Startcode für neue Besucher ------------- */
const STARTCODE = {
  html:
    "<h1>Hallo, ich bin Levi! 👋</h1>\n" +
    "<p>Das ist meine erste eigene Webseite.</p>\n" +
    "<button id=\"farb-knopf\">Klick mich!</button>\n",
  css:
    "body {\n" +
    "  font-family: sans-serif;\n" +
    "  text-align: center;\n" +
    "  background: linear-gradient(#89f7fe, #66a6ff);\n" +
    "  padding: 40px;\n" +
    "}\n\n" +
    "button {\n" +
    "  font-size: 20px;\n" +
    "  padding: 10px 20px;\n" +
    "  border: none;\n" +
    "  border-radius: 10px;\n" +
    "  cursor: pointer;\n" +
    "}\n",
  js:
    "// Der Knopf macht die Seite bunt!\n" +
    "const knopf = document.getElementById(\"farb-knopf\");\n\n" +
    "knopf.addEventListener(\"click\", function () {\n" +
    "  const zufallsFarbe = \"hsl(\" + Math.round(Math.random() * 360) + \", 80%, 70%)\";\n" +
    "  document.body.style.background = zufallsFarbe;\n" +
    "});\n",
};

/* ------------- Gespeicherten Stand laden ------------- */
let puffer;
try {
  puffer = JSON.parse(localStorage.getItem("levi-code-puffer"));
} catch (fehler) {
  puffer = null;
}
if (!puffer || typeof puffer.html !== "string") {
  puffer = { html: STARTCODE.html, css: STARTCODE.css, js: STARTCODE.js };
}

let aktiverTab = localStorage.getItem("levi-code-tab") || "html";
let uiSprache = localStorage.getItem("levi-code-ui-sprache") || "de";

/* ------------- Speichern (mit kurzer Verzögerung) ------------- */
let speicherTimer = null;
function planeSpeichern() {
  clearTimeout(speicherTimer);
  speicherTimer = setTimeout(speichere, 300);
}
function speichere() {
  localStorage.setItem("levi-code-puffer", JSON.stringify(puffer));
  localStorage.setItem("levi-code-tab", aktiverTab);
  localStorage.setItem("levi-code-ui-sprache", uiSprache);
}

/* ------------- Hilfsfunktion für die Vorschau ------------- */
// Gibt den aktuellen Code aller drei Tabs zurück
function holeAlleCodes() {
  return { html: puffer.html, css: puffer.css, js: puffer.js };
}

/* ------------- Tabs umschalten ------------- */
function wechsleTab(neuerTab) {
  aktiverTab = neuerTab;

  // Den richtigen Tab-Knopf hervorheben
  for (const knopf of document.querySelectorAll(".tab")) {
    knopf.classList.toggle("aktiv", knopf.dataset.sprache === neuerTab);
  }

  // Editor mit dem Code dieses Tabs füllen
  eingabeFeld.value = puffer[neuerTab];
  setzeEditorSprache(neuerTab);
  aktualisiereEditor();
  versteckeTooltip();
  renderBefehlsListe();
  planeSpeichern();
  eingabeFeld.focus();
}

for (const knopf of document.querySelectorAll(".tab")) {
  knopf.addEventListener("click", function () {
    wechsleTab(knopf.dataset.sprache);
  });
}

/* ------------- Oberflächen-Sprache (DE/EN) ------------- */
function wendeUebersetzungAn() {
  const texte = UEBERSETZUNGEN[uiSprache];

  // Alle Elemente mit data-i18n bekommen den passenden Text
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = texte[element.dataset.i18n];
  }

  sucheFeld.placeholder = texte.suche;
  document.getElementById("sprach-knopf").textContent =
    "🌍 " + uiSprache.toUpperCase();
}

document.getElementById("sprach-knopf").addEventListener("click", function () {
  uiSprache = uiSprache === "de" ? "en" : "de";
  wendeUebersetzungAn();
  renderBefehlsListe(); // Erklärungen neu in der richtigen Sprache
  planeSpeichern();
});

/* ------------- Bei jeder Eingabe: alles aktualisieren ------------- */
eingabeFeld.addEventListener("input", function () {
  puffer[aktiverTab] = eingabeFeld.value;
  aktualisiereEditor();
  pruefeTippfehler();
  planeVorschau();
  planeSpeichern();
});

/* ------------- Los geht's! ------------- */
eingabeFeld.value = puffer[aktiverTab];
setzeEditorSprache(aktiverTab);
for (const knopf of document.querySelectorAll(".tab")) {
  knopf.classList.toggle("aktiv", knopf.dataset.sprache === aktiverTab);
}
aktualisiereEditor();
wendeUebersetzungAn();
renderBefehlsListe();
aktualisiereVorschau();
eingabeFeld.focus();
