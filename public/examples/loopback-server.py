#!/usr/bin/env python3
"""Serve one fixed HTTP response on IPv4 loopback for the KTN TCP demo."""

from http.server import BaseHTTPRequestHandler, HTTPServer


class DemoHandler(BaseHTTPRequestHandler):
    server_version = "KTN-Loopback-Demo"
    sys_version = ""
    protocol_version = "HTTP/1.0"

    def do_GET(self):
        if self.path != "/demo":
            self.send_error(404)
            return

        body = b"KTN loopback TCP demo\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, _format, *_args):
        pass


if __name__ == "__main__":
    address = ("127.0.0.1", 18080)
    with HTTPServer(address, DemoHandler) as server:
        print("KTN-Demo lauscht auf http://127.0.0.1:18080/demo (nur Loopback).", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("KTN-Demo beendet.")
