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
