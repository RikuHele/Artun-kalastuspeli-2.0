const menu = document.getElementById("menu");
const help = document.getElementById("help");
const ageCheck = document.getElementById("age-check");

if (menu) {
  const ageInput = document.getElementById("age-input");

  document.getElementById("start-button").addEventListener("click", () => {
    menu.hidden = true;
    ageCheck.hidden = false;
    ageInput.focus();
  });

  document.getElementById("age-form").addEventListener("submit", (e) => {
    e.preventDefault();
    sessionStorage.setItem("playerAge", ageInput.value);
    window.location.href = "game.html";
  });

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

const playerAge = Number(sessionStorage.getItem("playerAge"));
const isOfAge = !Number.isNaN(playerAge) && playerAge >= 18;

const shopLink = document.getElementById("shop-link");
if (shopLink && !isOfAge) {
  shopLink.remove();
}

if (document.querySelector(".shop") && !isOfAge) {
  window.location.replace("game.html");
}

function updateHud() {
  const moneyDisplay = document.getElementById("money");
  if (moneyDisplay) {
    const savedMoney = Number(sessionStorage.getItem("moneyCents")) || 0;
    moneyDisplay.textContent = `${(savedMoney / 100).toFixed(2).replace(".", ",")}€`;
  }

  const natureDisplay = document.getElementById("nature");
  if (natureDisplay) {
    natureDisplay.textContent = `${Number(sessionStorage.getItem("nature")) || 0}/3`;
  }

  for (const [id, key] of [
    ["kalja-count", "kaljaCount"],
    ["tikkari-count", "tikkariCount"],
    ["soutuvene-count", "soutuveneCount"],
  ]) {
    const el = document.getElementById(id);
    if (el) el.textContent = Number(sessionStorage.getItem(key)) || 0;
  }
}

updateHud();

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
  slot.addEventListener("click", () => {
    const price = Number(slot.dataset.price);
    const key = slot.dataset.item;
    const money = Number(sessionStorage.getItem("moneyCents")) || 0;

    if (money < price) {
      showShopMessage("Ei tarpeeksi rahaa!");
      return;
    }

    sessionStorage.setItem("moneyCents", money - price);
    sessionStorage.setItem(key, (Number(sessionStorage.getItem(key)) || 0) + 1);
    updateHud();
    showShopMessage(`Ostit: ${slot.dataset.name}!`);
  });
});
