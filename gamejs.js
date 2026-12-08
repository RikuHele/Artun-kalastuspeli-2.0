const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const FISH = [
  { name: "Ahven", img: "assets/ahven.png", min: 0.1, max: 0.8, pricePerKg: 10 },
  { name: "Hauki", img: "assets/hauki.png", min: 0.8, max: 6.0, pricePerKg: 7.5 },
  { name: "Kuha", img: "assets/kuha.png", min: 0.6, max: 3.5, pricePerKg: 20 },
  { name: "Ankerias", img: "assets/ankerias.png", min: 0.4, max: 2.0, pricePerKg: 10 },
  { name: "Särki", img: "assets/särki.png", min: 0.05, max: 0.4, pricePerKg: 5 },
];

const TRASH = [
  { name: "Muovipussi", img: "assets/roska.png" },
  { name: "Saapas", img: "assets/saapas.png" },
];

const get = (id) => document.getElementById(id);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const euro = (cents) => (cents / 100).toFixed(2).replace(".", ",") + "€";

let money = Number(sessionStorage.getItem("moneyCents")) || 0;
let nature = Number(sessionStorage.getItem("nature")) || 0;
let caught = null;

function saveCounters() {
  get("money").textContent = euro(money);
  get("nature").textContent = `${nature}/3`;
  sessionStorage.setItem("moneyCents", money);
  sessionStorage.setItem("nature", nature);
}

function rollCatch() {
  const r = Math.random() * 100;
  if (r < 45) {
    const f = pick(FISH);
    const kg = +(f.min + Math.random() * (f.max - f.min)).toFixed(2);
    const price = Math.round(kg * f.pricePerKg * 100);
    const kgText = kg.toFixed(2).replace(".", ",");
    return { name: f.name, img: f.img, price, btn: "Myy kala", text: `Sait: ${f.name} (${kgText} kg - ${euro(price)})!` };
  }
  if (r < 90) {
    const t = pick(TRASH);
    return { name: t.name, img: t.img, isTrash: true, btn: "Heitä roskiin", text: `Sait: ${t.name}!` };
  }
  return { name: "Timberland", img: "assets/timberland.png", price: 5000, btn: "Myy", text: "Sait: Timberland (50,00€)!" };
}

function showResult(text) {
  caught = null;
  get("qte").hidden = !text;
  get("qte-text").textContent = text;
  get("qte-img").hidden = true;
  get("qte-actions").hidden = true;
  get("fish-button").disabled = false;
}

get("keep-button").onclick = () => {
  if (!caught) return;
  if (caught.isTrash) {
    nature++;
    if (nature >= 3) {
      nature = 0;
      money += 50;
      saveCounters();
      return showResult("Luonto kiittää! +0,50€");
    }
    saveCounters();
    return showResult("Heitit roskan roskiin!");
  }
  money += caught.price;
  saveCounters();
  showResult(`Myit: ${caught.name} (+${euro(caught.price)})!`);
};

get("release-button").onclick = () => {
  if (!caught) return;
  if (caught.isTrash) {
    caught = null;
    get("qte").hidden = true;
    get("trash-warning").hidden = false;
  } else {
    showResult("Heitit sen takaisin veteen.");
  }
};

get("warning-close").onclick = () => {
  get("trash-warning").hidden = true;
  get("fish-button").disabled = false;
};

get("fish-button").onclick = () => {
  get("fish-button").disabled = true;
  get("fish-button").blur();
  get("qte").hidden = false;
  get("qte-img").hidden = true;
  get("qte-actions").hidden = true;
  get("qte-text").textContent = "Odotetaan kalaa...";

  setTimeout(() => {
    const key = pick(LETTERS);
    get("qte-text").textContent = `Paina: ${key}`;

    const timer = setTimeout(() => {
      window.removeEventListener("keydown", onKey);
      showResult("Aika loppui!");
    }, 3000);

    function onKey(e) {
      if (e.repeat || !/^[a-z]$/i.test(e.key)) return;
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);

      if (e.key.toUpperCase() !== key) return showResult("Väärä näppäin!");

      caught = rollCatch();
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
