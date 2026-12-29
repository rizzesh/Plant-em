"""Lightweight Python HTTP server for PLANT 'EM.

Serves the static HTML5/Canvas game and provides POST /api/simulate
backed by simulation.py using only the Python standard library.
"""

import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from simulation import simulate_monsoon

PORT = int(os.environ.get("PORT", "8000"))


class PlantGameHandler(SimpleHTTPRequestHandler):
    """Serves game files and handles /api/simulate requests."""

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_POST(self) -> None:
        if self.path != "/api/simulate":
            self.send_error(404, "Endpoint not found")
            return

        content_length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(content_length) if content_length > 0 else b"{}"

        try:
            payload = json.loads(raw_body.decode("utf-8"))
            plants = payload.get("plants", [])
            region_id = payload.get("regionId", "monsoon-hillside")
            result = simulate_monsoon(plants, region_id)
            body = json.dumps(result).encode("utf-8")

            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (json.JSONDecodeError, ValueError, TypeError) as exc:
            err = json.dumps({"error": str(exc)}).encode("utf-8")
            self.send_response(400)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(err)))
            self.end_headers()
            self.wfile.write(err)


def main() -> None:
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    server = ThreadingHTTPServer(("127.0.0.1", PORT), PlantGameHandler)
    print(f"PLANT 'EM server running at http://127.0.0.1:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")
        server.server_close()


if __name__ == "__main__":
    main()
