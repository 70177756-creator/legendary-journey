import json
import os
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")

# Load .env if available
env_file = os.path.join(BASE_DIR, ".env")
if os.path.exists(env_file):
    with open(env_file, "r", encoding="utf-8") as f:
        for line in f:
            s = line.strip()
            if s and not s.startswith("#") and "=" in s:
                k, v = s.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())

PORT = int(os.environ.get("PORT") or 3000)


class PortfolioHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PUBLIC_DIR, **kwargs)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/profile":
            data = {
                "name": "Muhammad Saim",
                "role": "Robotics, Embedded Systems & AI Engineering Undergraduate",
                "university": "The University of Lahore (UOL)",
                "degree": "BS in Robotics and Artificial Intelligence",
                "cgpa": "3.87 / 4.00",
                "semestersCompletedBySummer2027": 6,
                "honors": ["100% Full Merit Scholarship", "Dean's Honor List"],
                "location": "Lahore, Pakistan",
                "email": "saimsandhu132@gmail.com",
                "phone": "+92 328 8537102",
                "github": "https://github.com/70177756-creator",
                "customDomain": os.environ.get("CUSTOM_DOMAIN", ""),
            }
            body = json.dumps(data).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if parsed.path in ("/cv", "/cv/"):
            self.path = "/cv.html"
        elif parsed.path == "/index":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/contact":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length).decode("utf-8") if length else "{}"
            try:
                payload = json.loads(raw)
                name = (payload.get("name") or "").strip()
                email = (payload.get("email") or "").strip()
                org = (payload.get("organization") or "").strip()
                msg = (payload.get("message") or "").strip()
                if not name or not email or not msg:
                    resp = {"ok": False, "error": "Please provide your name, email, and message."}
                    code = 400
                else:
                    resp = {
                        "ok": True,
                        "timestamp": datetime.now(timezone.utc).isoformat(),
                        "recipient": "saimsandhu132@gmail.com",
                        "summary": f"Thank you, {name}. Your message{f' from {org}' if org else ''} has been prepared for Muhammad Saim.",
                    }
                    code = 200
            except Exception:
                resp = {"ok": False, "error": "Invalid JSON payload."}
                code = 400

            body = json.dumps(resp).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        self.send_response(404)
        self.end_headers()


if __name__ == "__main__":
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), PortfolioHandler)
    print(f"Local preview server running at http://localhost:{PORT}")
    httpd.serve_forever()
