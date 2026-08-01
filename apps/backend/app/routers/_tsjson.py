"""Minimal TS-literal-to-Python parser used by the _dataset bootstrap.

Handles only the constructs used in packages/data/*:
  - object literals (with string keys, optional shorthand like `x,` → `x: x`)
  - arrays
  - strings (single, double, template with no expressions)
  - numbers (int, float, neg, 5e3)
  - booleans / null / undefined → None
  - `[ ... as const ]`, `{ ... as X }` cast suffixes (stripped)
  - trailing commas
  - `/* */` and `//` comments

NOT a full TypeScript parser. Do not use for user input.
"""
from __future__ import annotations

import re


def ts_to_python(text: str, start: int) -> tuple[object, int]:
    i = start
    i = _skip_ws(text, i)
    if i >= len(text):
        raise SyntaxError("Unexpected end of TS literal")
    c = text[i]
    if c == "[":
        return _parse_array(text, i)
    if c == "{":
        return _parse_object(text, i)
    if c in ('"', "'", "`"):
        return _parse_string(text, i)
    if c.isdigit() or c == "-":
        return _parse_number(text, i)
    # identifier (true/false/null/undefined/enum value / reference)
    m = re.match(r"[A-Za-z_$][\w$]*", text[i:])
    if m:
        token = m.group(0)
        i2 = i + len(token)
        value: object
        if token in ("true", "True"):
            value = True
        elif token in ("false", "False"):
            value = False
        elif token in ("null", "undefined", "None"):
            value = None
        else:
            # String enum values are used as keys/types — preserve as string.
            value = token
        i2 = _skip_ws(text, i2)
        if text[i2:i2 + 2] == "as":
            i2 = _skip_ws(text, i2 + 2)
            # Skip `as TypeName<Generic>` until the next comma, brace, or bracket
            depth = 0
            while i2 < len(text):
                ch = text[i2]
                if ch == "<":
                    depth += 1
                elif ch == ">":
                    depth -= 1
                if depth <= 0 and ch in (",", "}", "]", ")", "\n"):
                    break
                i2 += 1
        return value, i2
    raise SyntaxError(f"Unexpected character {c!r} at offset {i}")


def _skip_ws(text: str, i: int) -> int:
    n = len(text)
    while i < n:
        c = text[i]
        if c.isspace():
            i += 1
        elif text[i:i + 2] == "//":
            i += 2
            while i < n and text[i] != "\n":
                i += 1
        elif text[i:i + 2] == "/*":
            i += 2
            while i < n - 1 and text[i:i + 2] != "*/":
                i += 1
            i = min(n, i + 2)
        else:
            break
    return i


def _parse_string(text: str, i: int) -> tuple[str, int]:
    quote = text[i]
    i += 1
    out = []
    n = len(text)
    while i < n:
        c = text[i]
        if c == "\\":
            i += 1
            esc = text[i] if i < n else ""
            mapping = {"n": "\n", "r": "\r", "t": "\t", "\\": "\\", "'": "'", '"': '"', "`": "`", "0": "\0"}
            out.append(mapping.get(esc, esc))
            i += 1
        elif c == quote:
            i += 1
            # Skip ` as Literal<X>` suffix cast
            i = _skip_ws(text, i)
            if text[i:i + 2] == "as":
                i = _skip_ws(text, i + 2)
                while i < n and text[i] not in (",", "]", "}", ")", "\n"):
                    i += 1
            return "".join(out), i
        else:
            out.append(c)
            i += 1
    raise SyntaxError("Unterminated string literal")


def _parse_number(text: str, i: int) -> tuple[object, int]:
    m = re.match(r"-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?", text[i:])
    if not m:
        raise SyntaxError(f"Invalid number at {i}: {text[i:i + 20]!r}")
    token = m.group(0)
    num: object
    if "." in token or "e" in token or "E" in token:
        num = float(token)
    else:
        num = int(token)
    return num, i + len(token)


def _parse_array(text: str, i: int) -> tuple[list, int]:
    items: list = []
    i += 1  # [
    n = len(text)
    i = _skip_ws(text, i)
    while i < n and text[i] != "]":
        item, i = ts_to_python(text, i)
        items.append(item)
        i = _skip_ws(text, i)
        if text[i] == ",":
            i += 1
            i = _skip_ws(text, i)
    if i >= n:
        raise SyntaxError("Unterminated array")
    i += 1  # ]
    i = _skip_ws(text, i)
    if text[i:i + 2] == "as":
        i = _skip_ws(text, i + 2)
        while i < n and text[i] not in (",", "]", "}", "\n"):
            i += 1
    return items, i


def _parse_object(text: str, i: int) -> tuple[dict, int]:
    obj: dict = {}
    i += 1  # {
    n = len(text)
    i = _skip_ws(text, i)
    while i < n and text[i] != "}":
        # Shorthand property: identifier followed directly by , or }
        m = re.match(r"[A-Za-z_$][\w$]*", text[i:])
        if not m:
            raise SyntaxError(f"Expected object key at offset {i}: {text[i:i + 40]!r}")
        key_token = m.group(0)
        j = i + len(key_token)
        j = _skip_ws(text, j)
        if text[j:j + 1] == ":":
            key = key_token
            j = _skip_ws(text, j + 1)
            value, j = ts_to_python(text, j)
            obj[key] = value
        elif text[j:j + 1] in (",", "}") or text[j] == "\n":
            # Shorthand: store as key → key (string enum)
            obj[key_token] = key_token
            i = j
            if text[i:i + 1] == ",":
                i += 1
            i = _skip_ws(text, i)
            continue
        else:
            # key might be a quoted string — fallback: reparse manually as string key
            # (key_token matched only identifiers, so this branch is rare)
            raise SyntaxError(f"Unexpected object syntax after key {key_token!r}")
        i = _skip_ws(text, j)
        if text[i] == ",":
            i += 1
            i = _skip_ws(text, i)
    if i >= n:
        raise SyntaxError("Unterminated object literal")
    i += 1  # }
    i = _skip_ws(text, i)
    if text[i:i + 2] == "as":
        i = _skip_ws(text, i + 2)
        while i < n and text[i] not in (",", "]", "}", "\n"):
            i += 1
    return obj, i
