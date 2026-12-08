from flask import Flask, send_from_directory
import gamepy

app = Flask(__name__)

@app.route('/')
def home():
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory('.', filename)

if __name__ == '__main__':
    app.run(use_reloader=True, host='127.0.0.1', port=3000)