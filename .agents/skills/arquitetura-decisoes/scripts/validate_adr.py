#!/usr/bin/env python3
"""Valida a estrutura mínima de um ADR."""

import argparse
import re
import sys
from pathlib import Path

VALID_STATUSES = {"proposto", "aceito", "rejeitado", "obsoleto", "supersedido"}
REQUIRED_SECTIONS = [
    "Contexto",
    "Requisitos e restrições",
    "Alternativas consideradas",
    "Decisão",
    "Consequências",
    "Segurança e riscos",
    "Validação e reversão",
]


def frontmatter(text: str) -> dict[str, str]:
    if not text.startswith("---\n"):
        return {}
    end = text.find("\n---", 4)
    if end == -1:
        return {}
    fields = {}
    for line in text[4:end].splitlines():
        if ":" in line:
            key, value = line.split(":", 1)
            fields[key.strip()] = value.strip().strip('"\'')
    return fields


def main() -> int:
    parser = argparse.ArgumentParser(description="Valida estrutura mínima de um ADR.")
    parser.add_argument("file", type=Path)
    parser.add_argument(
        "--require-ast10",
        action="store_true",
        help="Exige seção ## OWASP AST10 completa com códigos AST01–AST10.",
    )
    args = parser.parse_args()

    if not args.file.exists():
        print(f"Erro: arquivo não encontrado: {args.file}", file=sys.stderr)
        return 1

    text = args.file.read_text(encoding="utf-8")
    fields = frontmatter(text)
    errors = []

    for field in ("title", "date", "status"):
        if not fields.get(field):
            errors.append(f"frontmatter ausente: {field}")

    status = fields.get("status", "")
    if status and status not in VALID_STATUSES:
        errors.append(f"status inválido: {status}; use {', '.join(sorted(VALID_STATUSES))}")

    if fields.get("date") and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", fields["date"]):
        errors.append("date deve usar o formato YYYY-MM-DD")

    for section in REQUIRED_SECTIONS:
        if not re.search(rf"^##\s+{re.escape(section)}\s*$", text, re.MULTILINE):
            errors.append(f"seção ausente: ## {section}")

    has_ast10_section = bool(re.search(r"^##\s+OWASP AST10\s*$", text, re.MULTILINE))
    if args.require_ast10 and not has_ast10_section:
        errors.append("seção ausente: ## OWASP AST10")
    if has_ast10_section or args.require_ast10:
        missing = [f"AST{i:02d}" for i in range(1, 11) if f"AST{i:02d}" not in text]
        if missing:
            errors.append("códigos AST10 ausentes: " + ", ".join(missing))

    if errors:
        print(f"Falhas em {args.file}:")
        for error in errors:
            print(f"- {error}")
        return 1

    print(f"OK: {args.file}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
