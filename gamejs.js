// Pelinäkymän käyttöliittymä
// Mahdolliset QTE näppäimet
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const get = (id) => document.getElementById(id);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Varmistetaan ettei saalista ole pelin alussa
let hasCaught = false;

// Päivittää laskurit
function updateCounters(state) {
  get("money").textContent = state.moneyText;
  get("nature").textContent = state.natureText;
}

// Näyttää saaliin ja palauttaa kalastusnapin toimivaksi
function showResult(text) {
  hasCaught = false;
  get("qte").hidden = !text;
  get("qte-text").textContent = text;
  get("qte-img").hidden = true;
  get("qte-actions").hidden = true;
  get("fish-button").disabled = false;
}

// Saaliin myyminen tai roskan laittaminen roskiin
get("keep-button").onclick = async () => {
  if (!hasCaught) return;
  hasCaught = false;

  const res = await fetch("/api/keep", { method: "POST" });
  if (!res.ok) return showResult("Toiminto epäonnistui!");

  const data = await res.json();
  updateCounters(data);
  showResult(data.text);
};

// Saaliin heittäminen takaisin veteen + varoitus
get("release-button").onclick = async () => {
  if (!hasCaught) return;
  hasCaught = false;

  const res = await fetch("/api/release", { method: "POST" });
  if (!res.ok) return showResult("Toiminto epäonnistui!");

  const data = await res.json();
  if (data.isTrash) {
    get("qte").hidden = true;
    get("trash-warning").hidden = false;
  } else {
    showResult(data.text);
  }
};

// Varoituksen sulkeminen
get("warning-close").onclick = () => {
  get("trash-warning").hidden = true;
  get("fish-button").disabled = false;
};

// Kalastusnapin painallus, QTE aloitus
get("fish-button").onclick = () => {
  get("fish-button").disabled = true;
  get("fish-button").blur();
  get("qte").hidden = false;
  get("qte-img").hidden = true;
  get("qte-actions").hidden = true;
  get("qte-text").textContent = "Odotetaan että kala nappaa...";

  setTimeout(() => {
    const key = pick(LETTERS);
    get("qte-text").textContent = `Paina: ${key}`;

    // QTE ajastin 3s
    const timer = setTimeout(() => {
      window.removeEventListener("keydown", onKey);
      showResult("Aika loppui!");
    }, 3000);

    // Lukee pelaajan painalluksen ja hakee saaliin flaskilta
    async function onKey(e) {
      if (e.repeat || !/^[a-z]$/i.test(e.key)) return;
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);

      if (e.key.toUpperCase() !== key) return showResult("Väärä näppäin!");

      const res = await fetch("/api/catch", { method: "POST" });
      if (!res.ok) return showResult("Yhteysvirhe palvelimeen!");

      const caught = await res.json();
      hasCaught = true;
      get("qte-text").textContent = caught.text;
      get("qte-img").src = caught.img;
      get("qte-img").alt = caught.name;
      get("qte-img").hidden = false;
      get("keep-button").textContent = caught.btn;
      get("qte-actions").hidden = false;
    }

    window.addEventListener("keydown", onKey);
  }, 2000 + Math.random() * 3000);
};
