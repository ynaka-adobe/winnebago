"""Local-only preview: local code/content, existing EDS chrome, live same-origin catalog."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import argparse

ROOT = Path(__file__).resolve().parents[1]
EDS = "https://main--winnebago--ynaka-adobe.aem.page"
CDN = "https://winnebago.xsc.demo.adobe.com"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path in ("/inventory", "/inventory.html"):
            self.path = "/content/inventory.html"
            return super().do_GET()
        local = (ROOT / path.lstrip("/")).resolve()
        if not local.is_relative_to(ROOT) or any(part.startswith(".") for part in Path(path).parts):
            return self.send_error(404)
        if local.is_file():
            return super().do_GET()
        if path.startswith("/winnebago/inventory/"):
            origin = CDN
        elif path in ("/nav.plain.html", "/footer.plain.html") or path.startswith("/media_"):
            origin = EDS
        else:
            return self.send_error(404)
        try:
            request = Request(origin + self.path, headers={"User-Agent": "Mozilla/5.0 (Winnebago local preview)"})
            with urlopen(request, timeout=30) as response:
                body = response.read()
                self.send_response(response.status)
                self.send_header("Content-Type", response.headers.get("Content-Type", "application/octet-stream"))
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
        except HTTPError as error:
            self.send_error(error.code)
        except URLError as error:
            self.log_error("Upstream unavailable: %s", error.reason)
            self.send_error(502, "Preview upstream unavailable")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3000)
    args = parser.parse_args()
    server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    print(f"Preview ready: http://localhost:{args.port}/inventory?UserLocation=94121", flush=True)
    server.serve_forever()
