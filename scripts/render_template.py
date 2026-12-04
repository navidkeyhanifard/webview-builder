#!/usr/bin/env python3
import os
import re
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "android-template"
values = {
    "APP_NAME": os.environ["APP_NAME"],
    "VERSION_NAME": os.environ["VERSION_NAME"],
    "VERSION_CODE": os.environ["VERSION_CODE"],
    "PACKAGE_NAME": os.environ["PACKAGE_NAME"],
    "START_URL": os.environ["START_URL"],
    "OPEN_EXTERNALLY_FLAG": os.environ["OPEN_EXTERNALLY_FLAG"],
}
if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+", values["PACKAGE_NAME"]):
    raise SystemExit("invalid package name")
u = urlparse(values["START_URL"])
if u.scheme != "https" or not u.netloc:
    raise SystemExit("START_URL must be HTTPS")
for path in TEMPLATE.rglob("*"):
    if not path.is_file() or path.suffix not in {".kt", ".xml", ".gradle", ".properties", ".txt"}:
        continue
    text = path.read_text(encoding="utf-8")
    for key, value in values.items():
        text = text.replace(key, value)
    path.write_text(text, encoding="utf-8")
