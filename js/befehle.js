/* ============================================================
   befehle.js — Die Befehls-Übersicht (das 📖-Panel)

   Zeigt alle Befehle der gerade gewählten Sprache an,
   mit Erklärung und Beispiel. Man kann suchen, und ein Klick
   auf eine Karte fügt das Beispiel in den Editor ein.
   ============================================================ */

const befehlsPanel = document.getElementById("befehls-panel");
const befehleListe = document.getElementById("befehle-liste");
const sucheFeld    = document.getElementById("befehle-suche");

function renderBefehlsListe() {
  const suche = sucheFeld.value.trim().toLowerCase();
  const eintraege = DATEN[aktiverTab]; // aktiverTab kommt aus app.js

  befehleListe.innerHTML = "";

  for (const eintrag of eintraege) {
    const beschreibung = eintrag[uiSprache]; // "de" oder "en", aus app.js

    // Suchfilter: Name ODER Beschreibung muss passen
    if (
      suche &&
      !eintrag.name.toLowerCase().includes(suche) &&
      !beschreibung.toLowerCase().includes(suche)
    ) {
      continue;
    }

    // Eine Karte pro Befehl bauen
    const karte = document.createElement("div");
    karte.className = "befehl";

    const name = document.createElement("div");
    name.className = "befehl-name";
    // HTML-Tags mit spitzen Klammern anzeigen: <button>
    name.textContent = aktiverTab === "html" ? "<" + eintrag.name + ">" : eintrag.name;

    const text = document.createElement("div");
    text.className = "befehl-text";
    text.textContent = beschreibung;

    const beispiel = document.createElement("code");
    beispiel.textContent = eintrag.beispiel;

    karte.appendChild(name);
    karte.appendChild(text);
    karte.appendChild(beispiel);

    // Klick auf die Karte: Beispiel in den Editor einfügen
    karte.addEventListener("click", function () {
      fuegeTextEin(eintrag.beispiel);
    });

    befehleListe.appendChild(karte);
  }
}

// Beim Tippen im Suchfeld die Liste sofort filtern
sucheFeld.addEventListener("input", renderBefehlsListe);

// Panel öffnen und schließen
document.getElementById("befehle-knopf").addEventListener("click", function () {
  befehlsPanel.classList.toggle("offen");
});
document.getElementById("panel-zu").addEventListener("click", function () {
  befehlsPanel.classList.remove("offen");
});
