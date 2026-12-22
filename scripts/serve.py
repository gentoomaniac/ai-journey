"""Serve the deck folder with caching turned off.

Plain `python -m http.server` sends no Cache-Control, so phones keep old scripts and styles
after an update (a new index.html with a stale deck.js can hide controls). `no-cache` makes the
browser check each file again; unchanged files still come back as a cheap 304.
"""
import functools
import http.server

import click


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


@click.command()
@click.argument("port", type=int)
@click.option("--bind", required=True, help="Address to listen on.")
@click.option("--directory", required=True, type=click.Path(exists=True, file_okay=False), help="Folder to serve.")
def main(port, bind, directory):
    """Serve DIRECTORY on BIND:PORT with caching turned off."""
    handler = functools.partial(NoCacheHandler, directory=directory)
    with http.server.ThreadingHTTPServer((bind, port), handler) as server:
        server.serve_forever()


if __name__ == "__main__":
    main()
