import React, { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:5000";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("tts_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [text, setText] = useState("");
  const [language, setLanguage] = useState("en-IN");
  const [voice, setVoice] = useState("priya");
  const [languages, setLanguages] = useState([]);
  const [voices, setVoices] = useState([]);

  const [audioUrl, setAudioUrl] = useState("");
  const [filename, setFilename] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [history, setHistory] = useState([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/voices`)
      .then((res) => res.json())
      .then((data) => {
        setLanguages(data.languages || []);
        setVoices(data.voices || []);
      })
      .catch(() => setError("Failed to connect to backend server."));
  }, []);

  useEffect(() => {
    if (user) {
      loadHistory();
    }
  }, [user]);

  const loadHistory = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/api/history/${user.user_id}`);
      const data = await res.json();
      setHistory(data.history || []);
    } catch {
      // ignore
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    const route = isRegister ? "/api/register" : "/api/login";

    try {
      const res = await fetch(`${API_URL}${route}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }

      localStorage.setItem("tts_user", JSON.stringify(data));
      setUser(data);
      setUsername("");
      setPassword("");
    } catch {
      setAuthError("Unable to reach server.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("tts_user");
    setUser(null);
    setHistory([]);
    setAudioUrl("");
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError("");
    setAudioUrl("");

    if (!text.trim()) {
      setError("Enter text before generating speech.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          language,
          voice,
          user_id: user.user_id,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Error generating audio.");
      } else {
        setAudioUrl(data.audio_url);
        setFilename(data.filename);
        loadHistory();
      }
    } catch {
      setError("Network error while calling TTS API.");
    } finally {
      setLoading(false);
    }
  };

  const handleFavorite = async (id) => {
    await fetch(`${API_URL}/api/history/${id}/favorite`, {
      method: "PATCH",
    });
    loadHistory();
  };

  const handleDelete = async (id) => {
    await fetch(`${API_URL}/api/history/${id}`, {
      method: "DELETE",
    });
    loadHistory();
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const visibleHistory = showFavoritesOnly
    ? history.filter((item) => item.is_favorite)
    : history;

  if (!user) {
    return (
      <div className="auth-container">
        <h2>{isRegister ? "Register" : "Login"}</h2>
        {authError && <div className="error-msg">{authError}</div>}
        <form onSubmit={handleAuthSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" style={{ width: "100%" }}>
            {isRegister ? "Register" : "Login"}
          </button>
        </form>
        <p style={{ fontSize: "13px", marginTop: "14px" }}>
          {isRegister ? "Already registered? " : "Need an account? "}
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setIsRegister(!isRegister);
              setAuthError("");
            }}
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="main-container">
      <div className="top-bar">
        <h2>Text-to-Speech</h2>
        <div>
          <span style={{ fontSize: "14px", marginRight: "12px" }}>
            {user.username}
          </span>
          <button className="btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <form onSubmit={handleGenerate}>
        <div className="form-group">
          <label>Text</label>
          <textarea
            maxLength={500}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text..."
          />
          <div className="counts">
            <span>Words: {words}</span>
            <span>Characters: {text.length}/500</span>
          </div>
        </div>

        <div className="grid-two form-group">
          <div>
            <label>Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Voice</label>
            <select value={voice} onChange={(e) => setVoice(e.target.value)}>
              {voices.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="button-row">
          <button type="submit" disabled={loading}>
            {loading ? "Generating..." : "Generate Speech"}
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              setText("");
              setAudioUrl("");
              setError("");
            }}
          >
            Clear
          </button>
        </div>
      </form>

      {audioUrl && (
        <div className="audio-box">
          <strong>Generated Audio</strong>
          <audio controls src={audioUrl} />
          <a href={audioUrl} download={filename || "speech.wav"}>
            <button type="button" className="btn-outline">
              Download Audio
            </button>
          </a>
        </div>
      )}

      <div className="tab-bar">
        <button
          type="button"
          className={!showFavoritesOnly ? "" : "btn-outline"}
          onClick={() => setShowFavoritesOnly(false)}
        >
          History ({history.length})
        </button>
        <button
          type="button"
          className={showFavoritesOnly ? "" : "btn-outline"}
          onClick={() => setShowFavoritesOnly(true)}
        >
          Favorites ({history.filter((h) => h.is_favorite).length})
        </button>
      </div>

      {visibleHistory.length === 0 ? (
        <p style={{ fontSize: "14px", color: "#555" }}>No items found.</p>
      ) : (
        visibleHistory.map((item) => (
          <div key={item.id} className="card">
            <div className="card-header">
              <span>
                {item.language} - {item.voice}
              </span>
              <span>{item.created_at}</span>
            </div>
            <div className="card-text">{item.text}</div>
            <audio controls src={item.audio_url} />
            <div className="card-actions">
              <button
                type="button"
                className="btn-outline"
                onClick={() => handleFavorite(item.id)}
              >
                {item.is_favorite ? "Unfavorite" : "Favorite"}
              </button>
              <a href={item.audio_url} download={item.filename}>
                <button type="button" className="btn-outline">
                  Download
                </button>
              </a>
              <button
                type="button"
                className="btn-outline"
                onClick={() => handleDelete(item.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
