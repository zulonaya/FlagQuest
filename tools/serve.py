"""Local test server for FlagQuest: python3 tools/serve.py [port]

Python's own `http.server` drops connections when a page requests many files at
once, which can leave the app half-loaded. This allows a longer queue, and tells
the browser to check for changes so edits show up on refresh.
"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Server(ThreadingHTTPServer):
    request_queue_size = 128


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8081
    root = Path(__file__).resolve().parent.parent
    print(f"FlagQuest is running at http://localhost:{port}", flush=True)
    try:
        Server(("127.0.0.1", port), partial(Handler, directory=str(root))).serve_forever()
    except KeyboardInterrupt:
        pass
