from flask import Flask
from flask_cors import CORS
from db import init_db
from routes.auth_routes import auth_bp
from routes.tts_routes import tts_bp

app = Flask(__name__)
CORS(app)

init_db()

app.register_blueprint(auth_bp)
app.register_blueprint(tts_bp)

if __name__ == "__main__":
    app.run(debug=True, port=5000)
