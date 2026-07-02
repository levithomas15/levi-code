/* ============================================================
   korrektur.js — Die Tippfehler-Korrektur

   Beim Tippen wird das Wort am Cursor geprüft:
   Kennt Levi-Code das Wort nicht, sucht es das ÄHNLICHSTE
   bekannte Wort und fragt: "Meinst du <button>?"
   Ein Klick auf den Vorschlag korrigiert den Tippfehler.
   ============================================================ */

const tooltip          = document.getElementById("tooltip");
const tooltipVorschlag = document.getElementById("tooltip-vorschlag");

// Merkt sich, welche Korrektur der Tooltip gerade anbietet
let aktuelleKorrektur = null;
// Wenn man Escape drückt, wird das Wort nicht nochmal angemeckert
let verworfenesWort = null;

/* ------------------------------------------------------------
   Die Wortlisten werden aus DATEN (daten.js) gebaut.
   Für JavaScript werden Namen wie "console.log()" in einzelne
   Wörter zerlegt: "console" und "log".
   ------------------------------------------------------------ */
function baueWortlisten() {
  const listen = { html: [], css: [], js: [] };

  for (const eintrag of DATEN.html) listen.html.push(eintrag.name);
  for (const eintrag of DATEN.css) listen.css.push(eintrag.name);

  const schonDrin = new Set();
  for (const eintrag of DATEN.js) {
    for (const wort of eintrag.name.split(/[^A-Za-z]+/)) {
      if (wort.length >= 2 && !schonDrin.has(wort)) {
        schonDrin.add(wort);
        listen.js.push(wort);
      }
    }
  }
  return listen;
}

const WORTLISTEN = baueWortlisten();

/* ------------------------------------------------------------
   Die Wort-Distanz: Wie viele Änderungen braucht man, um aus
   Wort A das Wort B zu machen? (Buchstabe ändern, einfügen,
   löschen oder zwei Nachbarn vertauschen)
   Beispiel: "bueton" -> "button" = 1 Änderung (e wird zu t)
   ------------------------------------------------------------ */
function wortDistanz(a, b) {
  const tabelle = [];
  for (let i = 0; i <= a.length; i++) {
    tabelle[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      if (i === 0) {
        tabelle[0][j] = j;
        continue;
      }
      const kosten = a[i - 1] === b[j - 1] ? 0 : 1;
      tabelle[i][j] = Math.min(
        tabelle[i - 1][j] + 1,          // Buchstabe löschen
        tabelle[i][j - 1] + 1,          // Buchstabe einfügen
        tabelle[i - 1][j - 1] + kosten  // Buchstabe ersetzen
      );
      // Zwei vertauschte Nachbarn ("buttno" -> "button") zählen nur 1
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        tabelle[i][j] = Math.min(tabelle[i][j], tabelle[i - 2][j - 2] + 1);
      }
    }
  }
  return tabelle[a.length][b.length];
}

/* ------------------------------------------------------------
   Findet das Wort, in dem der Cursor gerade steht — aber nur
   an Stellen, wo ein Befehl hingehört:
   - HTML: nur direkt nach "<" oder "</"
   - CSS:  nur am Anfang einer Eigenschafts-Zeile
   - JS:   überall
   So wird normaler Text nicht angemeckert.
   ------------------------------------------------------------ */
const WORT_ZEICHEN = {
  html: /[a-zA-Z0-9]/,
  css: /[a-zA-Z-]/,
  js: /[a-zA-Z0-9_$]/,
};

function wortAmCursor(text, cursor, sprache) {
  const zeichen = WORT_ZEICHEN[sprache];

  // Vom Cursor aus nach links und rechts bis zum Wort-Rand laufen
  let start = cursor;
  while (start > 0 && zeichen.test(text[start - 1])) start--;
  let ende = cursor;
  while (ende < text.length && zeichen.test(text[ende])) ende++;

  const wort = text.slice(start, ende);
  if (wort.length < 3) return null; // zu kurz, um sicher zu sein

  if (sprache === "html") {
    // Nur Wörter direkt nach < oder </ sind Tag-Namen
    const davor = text[start - 1];
    const davor2 = text[start - 2];
    if (davor !== "<" && !(davor === "/" && davor2 === "<")) return null;
  }

  if (sprache === "css") {
    // Nur am Anfang einer Zeile im Block (nach "{" oder ";")
    // ist es eine Eigenschaft wie "color"
    let i = start - 1;
    while (i >= 0 && /[ \t\n]/.test(text[i])) i--;
    if (i >= 0 && text[i] !== "{" && text[i] !== ";") return null;
  }

  return { wort: wort, start: start, ende: ende };
}

/* ------------------------------------------------------------
   Sucht das ähnlichste bekannte Wort.
   Bei kurzen Wörtern darf nur 1 Fehler drin sein,
   bei längeren bis zu 2 — sonst raten wir zu wild.
   ------------------------------------------------------------ */
function findeVorschlag(wort, sprache) {
  const liste = WORTLISTEN[sprache];

  // Ist das Wort schon richtig? Dann gibt es nichts zu korrigieren.
  if (liste.includes(wort)) return null;

  const wortKlein = wort.toLowerCase();
  const maxFehler = wort.length <= 4 ? 1 : 2;

  let bester = null;
  let besteDistanz = Infinity;

  for (const kandidat of liste) {
    // Sehr unterschiedlich lange Wörter können nicht ähnlich sein
    if (Math.abs(kandidat.length - wort.length) > maxFehler) continue;

    const d = wortDistanz(wortKlein, kandidat.toLowerCase());
    if (d < besteDistanz) {
      besteDistanz = d;
      bester = kandidat;
    }
    if (besteDistanz === 0) break; // besser geht nicht
  }

  if (bester !== null && besteDistanz <= maxFehler) return bester;
  return null;
}

/* ------------------------------------------------------------
   Die Haupt-Prüfung: läuft bei jeder Eingabe
   ------------------------------------------------------------ */
function pruefeTippfehler() {
  const gefunden = wortAmCursor(eingabeFeld.value, eingabeFeld.selectionStart, editorSprache);

  if (!gefunden) {
    versteckeTooltip();
    verworfenesWort = null;
    return;
  }

  // Dieses Wort wurde mit Escape weggedrückt? Dann Ruhe geben.
  if (gefunden.wort === verworfenesWort) {
    versteckeTooltip();
    return;
  }
  verworfenesWort = null;

  const vorschlag = findeVorschlag(gefunden.wort, editorSprache);
  if (vorschlag) {
    zeigeTooltip(vorschlag, gefunden.start, gefunden.ende);
  } else {
    versteckeTooltip();
  }
}

/* ------------------------------------------------------------
   Tooltip anzeigen — direkt unter dem falschen Wort.
   Weil die Schrift eine Monospace-Schrift ist (alle Buchstaben
   gleich breit), können wir die Position einfach ausrechnen:
   Spalte mal Buchstaben-Breite, Zeile mal Zeilen-Höhe.
   ------------------------------------------------------------ */
let zeichenBreite = 0;
let zeilenHoehe = 0;
let innenAbstand = 0;

function messeSchrift() {
  const stil = getComputedStyle(eingabeFeld);
  zeilenHoehe = parseFloat(stil.lineHeight);
  innenAbstand = parseFloat(stil.paddingTop);
  const messer = document.createElement("canvas").getContext("2d");
  messer.font = stil.fontSize + " " + stil.fontFamily;
  zeichenBreite = messer.measureText("M").width;
}

function zeigeTooltip(vorschlag, start, ende) {
  if (zeichenBreite === 0) messeSchrift();

  aktuelleKorrektur = { vorschlag: vorschlag, start: start, ende: ende };

  // Im HTML-Tab zeigen wir den Vorschlag mit spitzen Klammern an
  tooltipVorschlag.textContent =
    editorSprache === "html" ? "<" + vorschlag + ">" : vorschlag;

  // Zeile und Spalte des Wort-Anfangs ausrechnen
  const davor = eingabeFeld.value.slice(0, start);
  const zeile = davor.split("\n").length - 1;
  const spalte = start - (davor.lastIndexOf("\n") + 1);

  let oben = innenAbstand + (zeile + 1) * zeilenHoehe - eingabeFeld.scrollTop + 4;
  let links = innenAbstand + spalte * zeichenBreite - eingabeFeld.scrollLeft;

  // Nicht aus dem Editor herausragen lassen
  const behaelter = document.getElementById("editor-container");
  links = Math.max(4, Math.min(links, behaelter.clientWidth - 240));
  oben = Math.max(4, Math.min(oben, behaelter.clientHeight - 44));

  tooltip.style.top = oben + "px";
  tooltip.style.left = links + "px";
  tooltip.classList.remove("versteckt");
}

function versteckeTooltip() {
  tooltip.classList.add("versteckt");
  aktuelleKorrektur = null;
}

/* ------------------------------------------------------------
   Klick auf den Vorschlag: das falsche Wort wird ersetzt.
   ("mousedown" statt "click", damit das Textfeld den Fokus
   nicht verliert, bevor wir korrigieren können.)
   ------------------------------------------------------------ */
tooltipVorschlag.addEventListener("mousedown", function (ereignis) {
  ereignis.preventDefault();
  if (!aktuelleKorrektur) return;

  eingabeFeld.setRangeText(
    aktuelleKorrektur.vorschlag,
    aktuelleKorrektur.start,
    aktuelleKorrektur.ende,
    "end"
  );
  versteckeTooltip();
  eingabeFeld.focus();
  // Alles aktualisieren (Färbung, Vorschau, Speichern …)
  eingabeFeld.dispatchEvent(new Event("input", { bubbles: true }));
});

// Escape drückt den Vorschlag weg
eingabeFeld.addEventListener("keydown", function (ereignis) {
  if (ereignis.key === "Escape" && aktuelleKorrektur) {
    verworfenesWort = eingabeFeld.value.slice(aktuelleKorrektur.start, aktuelleKorrektur.ende);
    versteckeTooltip();
  }
});

// Auch beim Bewegen des Cursors (Pfeiltasten, Klick) neu prüfen
eingabeFeld.addEventListener("keyup", function (ereignis) {
  if (ereignis.key.startsWith("Arrow")) pruefeTippfehler();
});
eingabeFeld.addEventListener("click", pruefeTippfehler);
