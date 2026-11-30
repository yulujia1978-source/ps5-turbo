#!/usr/bin/env python3
import base64
import json
import re
import sys
from pathlib import Path

source = Path(sys.argv[1])
page = source.read_text(encoding="utf-8")
header = Path(__file__).resolve().parent.parent / "payload/version.h"
version = re.search(
    r'^#define TURBO_VERSION "([^"]+)"', header.read_text(encoding="utf-8"), re.M
).group(1)
hero = base64.b64encode(source.with_name("hero.webp").read_bytes()).decode("ascii")
page = page.replace("{{TURBO_VERSION}}", version)
page = page.replace('src="hero.webp"', f'src="data:image/webp;base64,{hero}"')
literals = (
    json.dumps(line[start:start + 512], ensure_ascii=False) + "\n"
    for line in page.splitlines(keepends=True)
    for start in range(0, len(line), 512)
)
Path(sys.argv[2]).write_bytes(
    ("/* Generated from web/portal.html and web/hero.webp */\n"
     "static const char turbo_page[] =\n" + "".join(literals) + ";\n").encode("utf-8")
)
