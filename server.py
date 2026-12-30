"""Lightweight Python HTTP server for PLANT 'EM.

Serves the static HTML5/Canvas game, provides POST /api/simulate backed by
simulation.py, and handles Gmail / Google OAuth authentication & per-player
level progress persistence using only the Python standard library.
"""

import hashlib
import json
import os
import secrets
import sqlite3
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from simulation import simulate_monsoon

PORT = int(os.environ.get("PORT", "8000"))
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "").strip()
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "players.db")
SESSION_TTL_SECONDS = 60 * 60 * 24 * 30  # 30 days


def init_db() -> None:
    """Initialize SQLite tables for players and sessions."""
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS players (
                google_id TEXT PRIMARY KEY,
                email TEXT NOT NULL,
                player_name TEXT NOT NULL,
                picture TEXT DEFAULT '',
                current_region_id TEXT DEFAULT 'monsoon-hillside',
                level_progress TEXT DEFAULT '{}',
                updated_at INTEGER NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                google_id TEXT NOT NULL,
                expires_at INTEGER NOT NULL
            )
            """
        )
        conn.commit()


def _row_to_player(row: tuple) -> dict:
    return {
        "googleId": row[0],
        "email": row[1],
        "playerName": row[2],
        "picture": row[3] or "",
        "currentRegionId": row[4] or "monsoon-hillside",
        "levelProgress": json.loads(row[5] or "{}"),
        "updatedAt": row[6],
    }


def upsert_player(google_id: str, email: str, default_name: str, picture: str = "") -> dict:
    """Create a player if new, or return existing player (preserving custom name & progress)."""
    now = int(time.time())
    with sqlite3.connect(DB_PATH) as conn:
        cur = conn.execute(
            "SELECT google_id, email, player_name, picture, current_region_id, level_progress, updated_at "
            "FROM players WHERE google_id = ?",
            (google_id,),
        )
        row = cur.fetchone()
        if row:
            if picture and picture != row[3]:
                conn.execute(
                    "UPDATE players SET picture = ?, updated_at = ? WHERE google_id = ?",
                    (picture, now, google_id),
                )
                conn.commit()
            return _row_to_player(row)

        clean_name = (default_name or email.split("@")[0] or "Planter").strip()[:24]
        conn.execute(
            """
            INSERT INTO players (google_id, email, player_name, picture, current_region_id, level_progress, updated_at)
            VALUES (?, ?, ?, ?, 'monsoon-hillside', '{}', ?)
            """,
            (google_id, email, clean_name, picture, now),
        )
        conn.commit()
        return {
            "googleId": google_id,
            "email": email,
            "playerName": clean_name,
            "picture": picture,
            "currentRegionId": "monsoon-hillside",
            "levelProgress": {},
            "updatedAt": now,
        }


def create_session(google_id: str) -> str:
    token = secrets.token_urlsafe(32)
    expires_at = int(time.time()) + SESSION_TTL_SECONDS
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            "INSERT INTO sessions (token, google_id, expires_at) VALUES (?, ?, ?)",
            (token, google_id, expires_at),
        )
        conn.commit()
    return token


def get_player_by_token(token: str) -> dict | None:
    if not token:
        return None
    now = int(time.time())
    with sqlite3.connect(DB_PATH) as conn:
        cur = conn.execute(
            """
            SELECT p.google_id, p.email, p.player_name, p.picture, p.current_region_id, p.level_progress, p.updated_at
            FROM sessions s
            JOIN players p ON p.google_id = s.google_id
            WHERE s.token = ? AND s.expires_at > ?
            """,
            (token, now),
        )
        row = cur.fetchone()
        return _row_to_player(row) if row else None


def verify_google_id_token(credential: str) -> dict:
    """Verify a Google Identity Services ID token via Google's tokeninfo endpoint."""
    url = "https://oauth2.googleapis.com/tokeninfo?" + urllib.parse.urlencode({"id_token": credential})
    req = urllib.request.Request(url, method="GET")
    with urllib.request.urlopen(req, timeout=8) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    if GOOGLE_CLIENT_ID and data.get("aud") != GOOGLE_CLIENT_ID:
        raise ValueError("Token audience does not match GOOGLE_CLIENT_ID")
    if data.get("email_verified") not in ("true", True):
        raise ValueError("Google email is not verified")
    if not data.get("sub") or not data.get("email"):
        raise ValueError("Invalid Google token payload")
    return data


class PlantGameHandler(SimpleHTTPRequestHandler):
    """Serves game files and handles /api/* requests."""

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict:
        content_length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(content_length) if content_length > 0 else b"{}"
        return json.loads(raw_body.decode("utf-8"))

    def _get_bearer_token(self) -> str:
        auth = self.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            return auth[7:].strip()
        return ""

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()

    def do_GET(self) -> None:
        if self.path == "/api/auth/config":
            self._send_json(200, {"googleClientId": GOOGLE_CLIENT_ID})
            return

        if self.path == "/api/player":
            player = get_player_by_token(self._get_bearer_token())
            if not player:
                self._send_json(401, {"error": "Not authenticated"})
                return
            self._send_json(200, {"player": player})
            return

        super().do_GET()

    def do_POST(self) -> None:
        try:
            if self.path == "/api/simulate":
                payload = self._read_json_body()
                plants = payload.get("plants", [])
                region_id = payload.get("regionId", "monsoon-hillside")
                result = simulate_monsoon(plants, region_id)
                self._send_json(200, result)
                return

            if self.path == "/api/auth/google":
                payload = self._read_json_body()
                credential = payload.get("credential", "")
                if not credential:
                    self._send_json(400, {"error": "Missing Google credential"})
                    return
                info = verify_google_id_token(credential)
                player = upsert_player(
                    google_id=f"google:{info['sub']}",
                    email=info["email"],
                    default_name=info.get("name", ""),
                    picture=info.get("picture", ""),
                )
                token = create_session(player["googleId"])
                self._send_json(200, {"token": token, "player": player})
                return

            if self.path == "/api/auth/dev-gmail":
                payload = self._read_json_body()
                email = str(payload.get("email", "")).strip().lower()
                if "@" not in email or "." not in email.split("@")[-1]:
                    self._send_json(400, {"error": "Please enter a valid Gmail address"})
                    return
                default_name = str(payload.get("playerName", "")).strip()
                google_id = "local:" + hashlib.sha256(email.encode("utf-8")).hexdigest()[:24]
                player = upsert_player(google_id=google_id, email=email, default_name=default_name)
                token = create_session(player["googleId"])
                self._send_json(200, {"token": token, "player": player})
                return

            if self.path == "/api/player/profile":
                player = get_player_by_token(self._get_bearer_token())
                if not player:
                    self._send_json(401, {"error": "Not authenticated"})
                    return
                payload = self._read_json_body()
                new_name = payload.get("playerName")
                new_region = payload.get("currentRegionId")
                new_progress = payload.get("levelProgress")

                player_name = (
                    str(new_name).strip()[:24] if isinstance(new_name, str) and new_name.strip() else player["playerName"]
                )
                current_region_id = (
                    str(new_region).strip() if isinstance(new_region, str) and new_region.strip() else player["currentRegionId"]
                )
                level_progress = (
                    new_progress if isinstance(new_progress, dict) else player["levelProgress"]
                )
                now = int(time.time())
                with sqlite3.connect(DB_PATH) as conn:
                    conn.execute(
                        """
                        UPDATE players
                        SET player_name = ?, current_region_id = ?, level_progress = ?, updated_at = ?
                        WHERE google_id = ?
                        """,
                        (player_name, current_region_id, json.dumps(level_progress), now, player["googleId"]),
                    )
                    conn.commit()
                updated = {
                    **player,
                    "playerName": player_name,
                    "currentRegionId": current_region_id,
                    "levelProgress": level_progress,
                    "updatedAt": now,
                }
                self._send_json(200, {"player": updated})
                return

            if self.path == "/api/auth/logout":
                token = self._get_bearer_token()
                if token:
                    with sqlite3.connect(DB_PATH) as conn:
                        conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                        conn.commit()
                self._send_json(200, {"ok": True})
                return

            self.send_error(404, "Endpoint not found")
        except (json.JSONDecodeError, ValueError, TypeError, urllib.error.URLError) as exc:
            self._send_json(400, {"error": str(exc)})


def main() -> None:
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), PlantGameHandler)
    print(f"PLANT 'EM server running at http://127.0.0.1:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")
        server.server_close()


if __name__ == "__main__":
    main()
