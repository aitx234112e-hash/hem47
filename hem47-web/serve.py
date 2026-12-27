"""Local preview server for the site that tells the browser not to cache anything,
so edited images, CSS and JS show up on a normal reload.

Run:  python serve.py [port]      (default 8047; serves this folder)
Not copied by build_deploy.py.
"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8047
handler = partial(NoCacheHandler, directory=str(Path(__file__).resolve().parent))
print(f"Serving on http://localhost:{port}", flush=True)
ThreadingHTTPServer(("", port), handler).serve_forever()
