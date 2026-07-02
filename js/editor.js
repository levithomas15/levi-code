/* ============================================================
   editor.js — Der selbstgebaute Editor

   Der Trick: Man tippt in ein unsichtbares Textfeld (#eingabe).
   GENAU dahinter liegt eine bunte Kopie des Codes (#highlight).
   Bei jeder Eingabe wird die bunte Kopie neu gebaut — so sieht
   es aus, als würde man direkt in bunten Code tippen!
   ============================================================ */

const eingabeFeld = document.getElementById("eingabe");
const bunteBox    = document.getElementById("highlight");
const bunterCode  = document.getElementById("highlight-code");
const zeilenSpalte = document.getElementById("zeilennummern");

// Welche Sprache gerade im Editor ist (html, css oder js)
let editorSprache = "html";

/* ------------------------------------------------------------
   Die Färbe-Regeln: EIN großes Suchmuster pro Sprache.
   Jede Klammer-Gruppe im Muster bekommt eine eigene Farbe
   (die Klassen stehen in style.css, z.B. .tok-str = grün).
   ------------------------------------------------------------ */
const FAERBE_REGELN = {
  html: {
    muster: /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z][\w-]*|\/?>)|("[^"]*"|'[^']*')|([a-zA-Z-]+(?==))/g,
    klassen: ["tok-kom", "tok-tag", "tok-str", "tok-attr"],
  },
  css: {
    muster: /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|([.#]?[a-zA-Z][\w-]*(?=[^{};]*\{))|([a-zA-Z-]+(?=\s*:))|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?[a-z%]*)/g,
    klassen: ["tok-kom", "tok-str", "tok-sel", "tok-prop", "tok-zahl"],
  },
  js: {
    muster: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:[^`\\]|\\[\s\S])*`|"(?:[^"\n\\]|\\.)*"|'(?:[^'\n\\]|\\.)*')|\b(function|const|let|var|if|else|for|while|do|switch|case|default|break|continue|return|true|false|null|undefined|new|class|extends|super|this|typeof|instanceof|try|catch|finally|throw|async|await|import|export|of|in)\b|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*(?=\s*\())/g,
    klassen: ["tok-kom", "tok-str", "tok-schl", "tok-zahl", "tok-funk"],
  },
};

// Macht Text sicher für die Anzeige: aus < wird &lt; usw.
// Sonst würde der Browser getippte Tags als echtes HTML ausführen!
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Baut aus normalem Code den bunten Code
function faerbeEin(code, sprache) {
  const regel = FAERBE_REGELN[sprache];
  let bunt = "";
  let letztesEnde = 0;

  regel.muster.lastIndex = 0;
  let treffer;
  while ((treffer = regel.muster.exec(code)) !== null) {
    // Alles VOR dem Treffer bleibt normal
    bunt += escapeHtml(code.slice(letztesEnde, treffer.index));

    // Welche Klammer-Gruppe hat getroffen? Die bestimmt die Farbe.
    let klasse = "";
    for (let i = 1; i < treffer.length; i++) {
      if (treffer[i] !== undefined) {
        klasse = regel.klassen[i - 1];
        break;
      }
    }
    bunt += '<span class="' + klasse + '">' + escapeHtml(treffer[0]) + "</span>";

    letztesEnde = treffer.index + treffer[0].length;
    // Sicherheits-Bremse gegen Endlos-Schleifen
    if (treffer[0].length === 0) regel.muster.lastIndex++;
  }

  // Der Rest hinter dem letzten Treffer
  return bunt + escapeHtml(code.slice(letztesEnde));
}

/* ------------------------------------------------------------
   Editor aktualisieren: bunte Kopie + Zeilennummern neu bauen
   ------------------------------------------------------------ */
function aktualisiereEditor() {
  // Das "\n" am Ende sorgt dafür, dass die letzte (leere) Zeile
  // beim Scrollen genauso hoch ist wie im Textfeld
  bunterCode.innerHTML = faerbeEin(eingabeFeld.value, editorSprache) + "\n";
  aktualisiereZeilennummern();
  synchronisiereScroll();
}

function aktualisiereZeilennummern() {
  const anzahl = eingabeFeld.value.split("\n").length;
  let nummern = "";
  for (let i = 1; i <= anzahl; i++) {
    nummern += i + "\n";
  }
  zeilenSpalte.textContent = nummern;
}

// Wenn man im Textfeld scrollt, müssen die bunte Kopie
// und die Zeilennummern exakt mitwandern
function synchronisiereScroll() {
  bunteBox.scrollTop = eingabeFeld.scrollTop;
  bunteBox.scrollLeft = eingabeFeld.scrollLeft;
  zeilenSpalte.scrollTop = eingabeFeld.scrollTop;
}

eingabeFeld.addEventListener("scroll", synchronisiereScroll);

// Die Tab-Taste soll 2 Leerzeichen einfügen
// (normalerweise würde sie zum nächsten Knopf springen)
eingabeFeld.addEventListener("keydown", function (ereignis) {
  if (ereignis.key === "Tab") {
    ereignis.preventDefault();
    fuegeTextEin("  ");
  }
});

// Fügt Text an der Cursor-Position ein (benutzt auch das Befehls-Panel)
function fuegeTextEin(text) {
  eingabeFeld.setRangeText(text, eingabeFeld.selectionStart, eingabeFeld.selectionEnd, "end");
  eingabeFeld.focus();
  // "input" auslösen, damit Färbung, Vorschau usw. mitbekommen,
  // dass sich der Text geändert hat
  eingabeFeld.dispatchEvent(new Event("input", { bubbles: true }));
}

function setzeEditorSprache(sprache) {
  editorSprache = sprache;
}
