"""Check Quarto's static publication under the configured project URL path."""

import argparse
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urljoin, urlsplit
import json


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if value := attrs.get("id"):
            self.ids.add(value)
        properties = {"a": "href", "img": "src", "link": "href", "script": "src",
                      "iframe": "src", "object": "data", "video": "src", "source": "src"}
        if (prop := properties.get(tag)) and (value := attrs.get(prop)):
            self.links.append((self.getpos()[0], tag, value))


def check(root, subpath):
    origin = "https://samsteprojects.github.io"
    mount = f"/{subpath.strip('/')}/"
    pages = {path.relative_to(root).as_posix(): Page(path)
             for path in sorted(root.rglob("*.html"))}
    errors = []
    count = 0
    for source, page in pages.items():
        for line, tag, target in page.links:
            url = urlsplit(urljoin(f"{origin}{mount}{source}", target))
            where = f"{source}:{line}"
            if url.scheme == "file":
                errors.append(f"{where}: local file URI")
                continue
            if url.scheme not in {"http", "https"} or url.netloc.casefold() != "samsteprojects.github.io":
                continue
            path = unquote(url.path)
            if not path.startswith(mount):
                errors.append(f"{where}: outside publication subpath: {target}")
                continue
            count += 1
            rel = path.removeprefix(mount)
            if not rel or rel.endswith("/"):
                rel = f"{rel}index.html"
            if not (root / PurePosixPath(rel)).is_file():
                errors.append(f"{where}: missing {target}")
            elif url.fragment and rel in pages and unquote(url.fragment) not in pages[rel].ids:
                errors.append(f"{where}: missing anchor {target}")
    required = (
        "index.html", "search.json", "labs.html",
        "chapters/research-limitations.html", "chapters/edition-disclosure.html",
        "the-political-economy-of-bitcoin-monograph.pdf",
        "the-political-economy-of-bitcoin-monograph.epub",
        "downloads/expanded-sector-replication.zip",
        "downloads/final-development-replication.zip",
    )
    errors.extend(f"missing required output: {file}" for file in required if not (root / file).is_file())
    return {"subpath": mount, "pages": len(pages), "checked_local_links": count, "errors": errors}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("--subpath", default="ThePoliticalEconomyOfBitcoin")
    parser.add_argument("--receipt", type=Path)
    args = parser.parse_args()
    report = check(args.root, args.subpath)
    rendered = json.dumps(report, indent=2) + "\n"
    if args.receipt:
        args.receipt.write_text(rendered, encoding="utf-8")
    print(rendered)
    return int(bool(report["errors"]))


if __name__ == "__main__":
    raise SystemExit(main())
