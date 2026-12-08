import os
from flask import Flask, request, send_from_directory, session
import gamepy


app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-secret-key")


# Flask tallentaa pelaajan tiedot ja tallennuskoodin
@app.post("/api/start")
def api_start():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    try:
        age = int(data.get("age", 0))
    except (TypeError, ValueError):
        return {"error": "Virheellinen ikä!"}, 400

    if not name or age < 1 or age > 120:
        return {"error": "Syötä nimi ja ikä!"}, 400

    # Uusi koodi ei korvaa ladattua tallennusta
    code = str(data.get("code", "")).strip().upper()
    saves = gamepy.load_saves()
    while len(code) != 8 or code in saves:
        code = gamepy.make_code()

    session.clear()
    session["code"] = code
    session["name"] = name
    session["age"] = age
    gamepy.save_player(session)
    return gamepy.state(session)


# Vanhan tallennuksen lataaminen koodilla
@app.post("/api/load")
def api_load():
    code = str((request.get_json(silent=True) or {}).get("code", "")).strip().upper()
    player = gamepy.load_saves().get(code)
    if not player:
        return {"error": "Koodia ei löytynyt!"}, 404

    session.clear()
    session["code"] = code
    session.update(player)
    return gamepy.state(session)


@app.get("/api/state")
def api_state():
    return gamepy.state(session)


# Palauttaa top 10 -tulostaulukon
@app.get("/api/leaderboard")
def api_leaderboard():
    return {"players": gamepy.leaderboard()}


# Arpoo saaliin QTE:n onnistuttua
@app.post("/api/catch")
def api_catch():
    session["caught"] = gamepy.roll_catch()
    return session["caught"]


# Saaliin myynti / roskan heitto roskiin (+ luontopalkkio)
@app.post("/api/keep")
def api_keep():
    caught = session.pop("caught", None)
    if not caught:
        return {"error": "No catch"}, 400

    if caught["isTrash"]:
        nature = session.get("nature", 0) + 1
        if nature >= 3:
            session["nature"] = 0
            session["money"] = session.get("money", 0) + 5000
            text = "Luonto kiittää! +50€"
        else:
            session["nature"] = nature
            text = "Heitit roskan roskiin!"
    else:
        session["money"] = session.get("money", 0) + caught["price"]
        text = f"Myit: {caught['name']} (+{gamepy.euro(caught['price'])})!"

    gamepy.save_player(session)
    return gamepy.state(session, text)


# Saaliin heittäminen veteen
@app.post("/api/release")
def api_release():
    caught = session.pop("caught", None)
    if not caught:
        return {"error": "No catch"}, 400

    if caught["isTrash"]:
        return {"isTrash": True}
    return {"isTrash": False, "text": "Heitit sen takaisin veteen."}


# Kaupan ostamisen toiminta
@app.post("/api/buy")
def api_buy():
    key = (request.get_json(silent=True) or {}).get("item")
    item = gamepy.SHOP.get(key)
    if not item:
        return {"error": "Unknown item"}, 400

    money = session.get("money", 0)
    if money < item["price"]:
        return gamepy.state(session, "Ei tarpeeksi rahaa!")

    session["money"] = money - item["price"]
    session[key] = session.get(key, 0) + 1
    gamepy.save_player(session)
    return gamepy.state(session, f"Ostit: {item['name']}!")


# Etusivu
@app.route("/")
def home():
    return send_from_directory(".", "index.html")

# Muut sivut
@app.route("/<path:filename>")
def serve_static(filename):
    if not filename.endswith((".html", ".css", ".js", ".png", ".ttf")):
        return "Not found", 404
    return send_from_directory(".", filename)


# Flask palvelimen automaattinen käynnistys
if __name__ == "__main__":
    app.run(use_reloader=True, host="127.0.0.1", port=3000)
