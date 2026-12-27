#!/usr/bin/env python3
import argparse
import re
from pathlib import Path


def read_field(text: str, name: str) -> str:
    if not text.startswith("---\n"):
        return ""
    end = text.find("\n---", 4)
    if end == -1:
        return ""
    for line in text[4:end].splitlines():
        if line.startswith(name + ":"):
            return line.split(":", 1)[1].strip().strip('"\'')
    return ""


def main() -> int:
    parser = argparse.ArgumentParser(description="Gera índice Markdown dos ADRs.")
    parser.add_argument("--dir", default="docs/adrs", help="Diretório dos ADRs")
    parser.add_argument("--output", help="Arquivo de saída; padrão: docs/adrs/index.md")
    args = parser.parse_args()

    adrs = Path(args.dir)
    adrs.mkdir(parents=True, exist_ok=True)
    output = Path(args.output) if args.output else adrs / "index.md"

    rows = []
    for path in sorted(adrs.glob("*.md"), key=lambda p: p.name):
        if path.name.lower() == "index.md":
            continue
        text = path.read_text(encoding="utf-8")
        title = read_field(text, "title")
        if not title:
            match = re.search(r"^#\s+(.+)$", text, re.MULTILINE)
            title = match.group(1).strip() if match else path.stem
        status = read_field(text, "status") or "indefinido"
        date = read_field(text, "date")
        title = title.replace("|", "\\|")
        rows.append((path.name, title, status, date))

    lines = ["# Índice de ADRs", "", "| Data | ADR | Status |", "|---|---|---|"]
    for name, title, status, date in rows:
        lines.append(f"| {date or '-'} | [{title}]({name}) | {status} |")
    if not rows:
        lines.append("| - | *(nenhuma decisão registrada)* | - |")

    output.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
