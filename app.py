from flask import Flask, render_template, send_from_directory
from flask_socketio import SocketIO, emit
import json
import os
from datetime import datetime

app = Flask(__name__)
app.config["SECRET_KEY"] = "aps"

socketio = SocketIO(app, max_http_buffer_size=100000000)

UPLOAD_FOLDER = "uploads"

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# ---------------- HISTÓRICO ----------------

def load_messages():
    try:
        with open("messages.json","r",encoding="utf-8") as f:
            return json.load(f)
    except:
        return []

def save_messages(msgs):
    with open("messages.json","w",encoding="utf-8") as f:
        json.dump(msgs,f,indent=4,ensure_ascii=False)

messages = load_messages()

# ---------------- ROTAS ----------------

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/uploads/<filename>")
def uploaded_file(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)

# ---------------- SOCKET ----------------

@socketio.on("connect")
def handle_connect():
    emit("load_messages", messages)

@socketio.on("send_message")
def handle_message(data):

    user = data.get("user","Anon")
    message = data.get("message","")
    file = data.get("file")

    filename = None

    if file:

        filename = str(datetime.now().timestamp()).replace(".","") + "_" + file["name"]

        path = os.path.join(UPLOAD_FOLDER, filename)

        file_bytes = bytearray(file["data"])

        with open(path,"wb") as f:
            f.write(file_bytes)

    msg = {
        "user": user,
        "message": message,
        "file": filename,
        "time": datetime.now().strftime("%H:%M")
    }

    messages.append(msg)

    save_messages(messages)

    emit("receive_message", msg, broadcast=True)

# ---------------- START ----------------

if __name__ == "__main__":
    socketio.run(app, debug=True)