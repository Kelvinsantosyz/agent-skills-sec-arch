#!/usr/bin/env python3
"""Cria um novo ADR numerado a partir do template da skill."""

import argparse
import datetime
import re
import sys
import unicodedata
from pathlib import Path

AST10_SECTION = """
## OWASP AST10

| Código | Aplicável | Evidência ou controle |
|---|---|---|
| AST01 | Não avaliado | |
| AST02 | Não avaliado | |
| AST03 | Não avaliado | |
| AST04 | Não avaliado | |
| AST05 | Não avaliado | |
| AST06 | Não avaliado | |
| AST07 | Não avaliado | |
| AST08 | Não avaliado | |
| AST09 | Não avaliado | |
| AST10 | Não avaliado | |
"""


def slug(value: str) -> str:
    value = value.lower().strip()
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "decisao"


def main() -> int:
    parser = argparse.ArgumentParser(description="Cria um novo ADR a partir do template.")
    parser.add_argument("titulo", help="Título da decisão")
    parser.add_argument("--dir", default="docs/adrs", help="Diretório dos ADRs")
    parser.add_argument("--decisor", default="Equipe", help="Responsável ou decisor")
    parser.add_argument(
        "--com-ast10",
        action="store_true",
        help="Inclui a tabela de revisão OWASP AST10 (recomendado para agentes, skills e pacotes).",
    )
    args = parser.parse_args()

    adrs = Path(args.dir)
    adrs.mkdir(parents=True, exist_ok=True)

    numbers = []
    for path in adrs.glob("*.md"):
        match = re.match(r"^(\d+)-", path.name)
        if match:
            numbers.append(int(match.group(1)))
    number = max(numbers, default=0) + 1

    output = adrs / f"{number:03d}-{slug(args.titulo)}.md"
    if output.exists():
        print(f"Erro: já existe {output}", file=sys.stderr)
        return 1

    template_path = Path(__file__).resolve().parent.parent / "assets" / "adr-template.md"
    template = template_path.read_text(encoding="utf-8")
    today = datetime.date.today().isoformat()
    content = template.replace("{{TITULO}}", args.titulo)
    content = content.replace("{{DATA}}", today)
    content = content.replace("{{DECISOR}}", args.decisor)
    content = content.replace("{{SECAO_AST10}}", AST10_SECTION if args.com_ast10 else "")

    output.write_text(content, encoding="utf-8")
    print(output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
