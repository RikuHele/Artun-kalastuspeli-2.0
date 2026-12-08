const menu = document.getElementById("menu");
const help = document.getElementById("help");
const ageCheck = document.getElementById("age-check");

// Arpoo 8-merkkisen tallennuskoodin pelaajalle
const CODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function makeCode() {
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

// Valikoiden tapahtumat
if (menu) {
  const nameInput = document.getElementById("name-input");
  const ageInput = document.getElementById("age-input");
  const generatedCode = document.getElementById("generated-code");
  const codeInput = document.getElementById("code-input");
  const loadError = document.getElementById("load-error");
  let newCode = "";

  // Aloittaa uuden pelin ja arpoo koodin tai lataa vanhan tallennuksen
  document.getElementById("start-button").addEventListener("click", () => {
    newCode = makeCode();
    generatedCode.textContent = newCode;
    loadError.hidden = true;
    menu.hidden = true;
    ageCheck.hidden = false;
    nameInput.focus();
  });

  // Uuden pelaajan tiedot flaskiin ja siirtyminen valikoista peliin
  document.getElementById("age-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!nameInput.value.trim()) return nameInput.focus();

    const res = await fetch("/api/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nameInput.value,
        age: ageInput.value,
        code: newCode,
      }),
    });
    if (res.ok) window.location.href = "game.html";
  });

  // Lataa vanhan tallennuksen syötetyllä koodilla
  document.getElementById("load-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    loadError.hidden = true;
    const res = await fetch("/api/load", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: codeInput.value }),
    });
    if (!res.ok) {
      const data = await res.json();
      loadError.textContent = data.error;
      loadError.hidden = false;
      return;
    }
    window.location.href = "game.html";
  });

  // Takaisin ja ohjeet painikkeet
  document.getElementById("age-back-button").addEventListener("click", () => {
    ageCheck.hidden = true;
    menu.hidden = false;
    document.getElementById("start-button").focus();
  });

  document.getElementById("help-button").addEventListener("click", () => {
    menu.hidden = true;
    help.hidden = false;
    document.getElementById("back-button").focus();
  });

  document.getElementById("back-button").addEventListener("click", () => {
    help.hidden = true;
    menu.hidden = false;
    document.getElementById("help-button").focus();
  });
}

// Päivittää laskurit ja näyttää kauppanapin vain täysi-ikäisille pelaajille
function renderHud(state) {
  const shopLink = document.getElementById("shop-link");
  if (shopLink) shopLink.hidden = state.age < 18;

  const moneyDisplay = document.getElementById("money");
  if (moneyDisplay) moneyDisplay.textContent = state.moneyText;

  const natureDisplay = document.getElementById("nature");
  if (natureDisplay) natureDisplay.textContent = state.natureText;

  for (const [id, key] of [
    ["kalja-count", "kaljaCount"],
    ["tikkari-count", "tikkariCount"],
    ["soutuvene-count", "soutuveneCount"],
  ]) {
    const el = document.getElementById(id);
    if (el) el.textContent = state[key] || 0;
  }
}

// Tarkistaa flaskilta pelaajan tilan sivun ladatessa
async function updateHud() {
  if (!document.querySelector(".hud") && !document.getElementById("shop-link")) return;
  const res = await fetch("/api/state", { cache: "no-store" });
  if (res.ok) renderHud(await res.json());
}

window.addEventListener("pageshow", updateHud);
updateHud();

// Kaupan ostotoiminto ja ilmoituspalkit
const shopMessage = document.getElementById("shop-message");
let msgTimer = null;

function showShopMessage(text) {
  if (!shopMessage) return;
  shopMessage.textContent = text;
  shopMessage.hidden = false;
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => {
    shopMessage.hidden = true;
  }, 1500);
}

document.querySelectorAll(".shop-slot[data-item]").forEach((slot) => {
  slot.addEventListener("click", async () => {
    const res = await fetch("/api/buy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item: slot.dataset.item }),
    });
    if (!res.ok) return;

    const data = await res.json();
    renderHud(data);
    showShopMessage(data.text);
  });
});

// Hakee ja näyttää top 10 -tulostaulukon tulostaulukkosivulla
async function loadLeaderboard() {
  const body = document.getElementById("leaderboard-body");
  if (!body) return;

  const res = await fetch("/api/leaderboard", { cache: "no-store" });
  if (!res.ok) return;
  const { players } = await res.json();

  body.textContent = "";
  if (!players.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "Ei vielä pelaajia.";
    tr.appendChild(td);
    body.appendChild(tr);
    return;
  }

  players.forEach((p, i) => {
    const tr = document.createElement("tr");
    for (const val of [`${i + 1}.`, p.name, p.kaljaCount, p.tikkariCount, p.soutuveneCount]) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    }
    body.appendChild(tr);
  });
}

loadLeaderboard();
