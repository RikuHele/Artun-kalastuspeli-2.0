import json
import os
import random

# saves.json polku, tallennuskoodin mahdolliset merkit
SAVE_FILE = os.path.join(os.path.dirname(__file__), "saves.json")
CODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

# Kalalajit + kuvat, koot ja kilohinnat
FISH = [
    {"name": "Ahven", "img": "assets/ahven.png", "min": 0.1, "max": 0.8, "price": 10},
    {"name": "Hauki", "img": "assets/hauki.png", "min": 0.8, "max": 6.0, "price": 7.5},
    {"name": "Kuha", "img": "assets/kuha.png", "min": 0.6, "max": 3.5, "price": 20},
    {"name": "Ankerias", "img": "assets/ankerias.png", "min": 0.4, "max": 2.0, "price": 10},
    {"name": "Särki", "img": "assets/särki.png", "min": 0.05, "max": 0.4, "price": 5},
]

# Roskat
TRASH = [
    {"name": "Muovipussi", "img": "assets/roska.png"},
    {"name": "Saapas", "img": "assets/saapas.png"},
]

# Kaupan tuotteet ja hinnat (sentteinä)
SHOP = {
    "kaljaCount": {"name": "Kalja", "price": 199},
    "tikkariCount": {"name": "Tikkari", "price": 90},
    "soutuveneCount": {"name": "Soutuvene", "price": 9999999},
}


# Muuttaa sentit euroiksi
def euro(cents):
    return f"{cents / 100:.2f}".replace(".", ",") + "€"


# Luo tallennuskoodin
def make_code():
    return "".join(random.choices(CODE_CHARS, k=8))


# Tarkistaa saves.json
def load_saves():
    if not os.path.exists(SAVE_FILE):
        return {}
    try:
        with open(SAVE_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (OSError, json.JSONDecodeError):
        return {}


# Tallentaa pelaajan tiedot saves.json tiedostoon
def save_player(session):
    code = session.get("code")
    if not code:
        return
    saves = load_saves()
    saves[code] = {
        "name": session.get("name", ""),
        "age": session.get("age", 0),
        "money": session.get("money", 0),
        "nature": session.get("nature", 0),
        "kaljaCount": session.get("kaljaCount", 0),
        "tikkariCount": session.get("tikkariCount", 0),
        "soutuveneCount": session.get("soutuveneCount", 0),
    }
    with open(SAVE_FILE, "w", encoding="utf-8") as f:
        json.dump(saves, f, indent=2, ensure_ascii=False)


# Laskee pelaajan kaikkien ostosten kokonaisarvon sentteinä
def spent(player):
    return sum(player.get(key, 0) * item["price"] for key, item in SHOP.items())


# Palauttaa top 10 pelaajaa ostosten kokonaisarvon mukaan
def leaderboard():
    players = sorted(load_saves().values(), key=spent, reverse=True)
    return [
        {
            "name": p.get("name", ""),
            "kaljaCount": p.get("kaljaCount", 0),
            "tikkariCount": p.get("tikkariCount", 0),
            "soutuveneCount": p.get("soutuveneCount", 0),
        }
        for p in players[:10]
    ]


# Lataa pelaajan tiedot näytölle
def state(session, text=""):
    money = session.get("money", 0)
    nature = session.get("nature", 0)
    return {
        "code": session.get("code", ""),
        "name": session.get("name", ""),
        "age": session.get("age", 0),
        "money": money,
        "moneyText": euro(money),
        "nature": nature,
        "natureText": f"{nature}/3",
        "kaljaCount": session.get("kaljaCount", 0),
        "tikkariCount": session.get("tikkariCount", 0),
        "soutuveneCount": session.get("soutuveneCount", 0),
        "text": text,
    }


# Arpoo saaliin, todennäköisyydet ovat 50% kala, 45% roska ja 5% timberland
def roll_catch():
    r = random.random() * 100
    if r < 50:
        f = random.choice(FISH)
        kg = round(random.uniform(f["min"], f["max"]), 2)
        price = round(kg * f["price"] * 100)
        kg_text = f"{kg:.2f}".replace(".", ",")
        return {
            "name": f["name"],
            "img": f["img"],
            "price": price,
            "isTrash": False,
            "btn": "Myy kala",
            "text": f"Sait: {f['name']} ({kg_text} kg - {euro(price)})!",
        }
    if r < 95:
        t = random.choice(TRASH)
        return {
            "name": t["name"],
            "img": t["img"],
            "isTrash": True,
            "btn": "Heitä roskiin",
            "text": f"Sait: {t['name']}!",
        }
    return {
        "name": "Timberland",
        "img": "assets/timberland.png",
        "price": 5000,
        "isTrash": False,
        "btn": "Myy",
        "text": "Sait: Timberland (50,00€)!",
    }
