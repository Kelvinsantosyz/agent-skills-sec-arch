#!/usr/bin/env python3
"""Triagem textual preliminar contra OWASP AST10 (somente leitura)."""

import argparse
import json
import re
import sys
from pathlib import Path

IGNORED_DIRS = {
    ".git",
    "__pycache__",
    "node_modules",
    ".venv",
    "venv",
    "dist",
    "build",
    ".mypy_cache",
    ".pytest_cache",
}

MAX_FILE_BYTES = 1_000_000

# Padrões com foco em sinais concretos de segurança (reduz ruído de palavras genéricas).
PATTERNS: dict[str, tuple[str, str]] = {
    "AST01": (
        "distribuição, assinatura, procedência, malware, verificação de pacote",
        r"(?i)\b(malware|malicious|malicios[oa]|checksum|sha256|gpg|sigstore|cosign|provenance|proveni[eê]ncia|assinatur[as]?|verify[_ -]?signature|package[_ -]?registry)\b",
    ),
    "AST02": (
        "supply chain, lockfile, SBOM, pinagem/integridade de dependências",
        r"(?i)\b(supply[- ]chain|cadeia de suprimentos|sbom|lockfile|package-lock|poetry\.lock|cargo\.lock|go\.sum|integrity|hash[- ]pin|pinning|depend[eê]ncias?)\b",
    ),
    "AST03": (
        "privilégios, permissões, execução de shell/comandos, acesso privilegiado",
        r"(?i)\b(least[- ]privilege|menor privil[eé]gio|sudo|chmod|chown|root|privileged|subprocess|os\.system|shell\s*=\s*true|exec\(|spawn\(|allowed[- ]tools|iam|rbac|acl)\b",
    ),
    "AST04": (
        "parsing inseguro, validação de schema/metadados, desserialização",
        r"(?i)\b(yaml\.load|unsafe_load|pickle\.loads?|marshal\.loads?|eval\(|exec\(|json[- ]?schema|deseriali[sz]|frontmatter|schema[- ]?validat|metadados?)\b",
    ),
    "AST05": (
        "instruções remotas, fetch externo, prompt injection, pipe para shell",
        r"(?i)(curl\s+[^|\n]*\|\s*(sh|bash)|wget\s+[^|\n]*\|\s*(sh|bash)|\b(prompt[- ]injection|untrusted[- ]url|remote[- ]instruction|instru[cç][aã]o remota|indirect[- ]injection|ssrf|external[- ]fetch)\b)",
    ),
    "AST06": (
        "isolamento, sandbox, container, separação de tenants/segredos",
        r"(?i)\b(sandbox|seccomp|apparmor|selinux|namespace|chroot|container|dockerfile|multi[- ]?tenant|tenant[- ]isolation|isolamento|read_only_root_filesystem)\b",
    ),
    "AST07": (
        "drift, atualização automática, versão flutuante, rollback",
        r"(?i)(:latest\b|\b(auto[- ]?update|self[- ]?update|drift|rollback|revers[aã]o|immutable|imut[aá]vel|version[- ]?pin)\b)",
    ),
    "AST08": (
        "análise estática/comportamental, SAST/DAST, scanner de segurança",
        r"(?i)\b(sast|dast|semgrep|bandit|codeql|trivy|gitleaks|scanner|an[aá]lise est[aá]tica|an[aá]lise comportamental|security[- ]?test|regress[aã]o de seguran[cç]a)\b",
    ),
    "AST09": (
        "governança, trilha de auditoria, aprovação humana, inventário",
        r"(?i)\b(audit[- ]?log|audit[- ]?trail|trilha de auditoria|governan[cç]a|governance|aprova[cç][aã]o humana|human[- ]in[- ]the[- ]loop|invent[aá]rio|rbac|sso|oidc)\b",
    ),
    "AST10": (
        "portabilidade multiplataforma, diferenças de OS/agente",
        r"(?i)\b(cross[- ]?platform|multiplataforma|portabilidade|portability|os\.name|sys\.platform|win32|powershell|cmd\.exe|symlink)\b",
    ),
}


def iter_files(targets: list[Path]) -> tuple[list[Path], list[str]]:
    files: list[Path] = []
    skipped: list[str] = []
    for target in targets:
        if not target.exists():
            skipped.append(f"{target} (não encontrado)")
            continue
        if target.is_file():
            files.append(target)
            continue
        for path in sorted(target.rglob("*")):
            if any(part in IGNORED_DIRS for part in path.parts):
                continue
            if not path.is_file():
                continue
            try:
                if path.stat().st_size > MAX_FILE_BYTES:
                    skipped.append(f"{path} (> {MAX_FILE_BYTES} bytes)")
                    continue
            except OSError as exc:
                skipped.append(f"{path} ({exc})")
                continue
            files.append(path)
    return files, skipped


def scan_text(label: str, text: str, results: dict[str, dict]) -> None:
    for code, (_, pattern) in PATTERNS.items():
        found = re.findall(pattern, text)
        if not found:
            continue
        terms = []
        for item in found:
            token = item[0] if isinstance(item, tuple) else item
            token = token.strip()
            if token and token.lower() not in {t.lower() for t in terms}:
                terms.append(token)
        entry = results[code]
        entry["matches"] += len(found)
        entry["sources"].append({"source": label, "count": len(found), "sample_terms": terms[:5]})


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Triagem textual preliminar contra OWASP AST10 (somente leitura)."
    )
    parser.add_argument(
        "targets",
        nargs="*",
        type=Path,
        help="Arquivos ou diretórios a analisar (omitir para ler de stdin).",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Emite a saída em JSON estruturado.",
    )
    args = parser.parse_args()

    results: dict[str, dict] = {
        code: {"description": desc, "matches": 0, "sources": []}
        for code, (desc, _) in PATTERNS.items()
    }
    skipped: list[str] = []
    scanned_count = 0

    if args.targets:
        files, skipped = iter_files(args.targets)
        for path in files:
            try:
                raw = path.read_bytes()
                if b"\x00" in raw[:4096]:
                    skipped.append(f"{path} (binário)")
                    continue
                text = raw.decode("utf-8")
            except (UnicodeDecodeError, OSError):
                skipped.append(f"{path} (não legível em UTF-8)")
                continue
            scanned_count += 1
            scan_text(str(path), text, results)
    else:
        scanned_count = 1
        scan_text("<stdin>", sys.stdin.read(), results)

    if args.json:
        payload = {
            "scanned_sources": scanned_count,
            "skipped": skipped,
            "ast10": {
                code: {
                    "status": "REVISAR" if data["matches"] > 0 else "SEM_SINAL_TEXTUAL",
                    "description": data["description"],
                    "matches": data["matches"],
                    "sources": data["sources"][:10],
                }
                for code, data in results.items()
            },
            "note": "Triagem preliminar baseada em texto; revisão manual obrigatória.",
        }
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 0

    print(f"OWASP AST10 — triagem preliminar ({scanned_count} fonte(s) lida(s))")
    for code, data in results.items():
        if data["matches"] > 0:
            samples = []
            for src in data["sources"][:3]:
                samples.append(f"{src['source']} ({', '.join(src['sample_terms'])})")
            extra = f" (+{len(data['sources']) - 3} fonte(s))" if len(data["sources"]) > 3 else ""
            print(f"- {code}: REVISAR ({data['matches']} sinal(is)) — {'; '.join(samples)}{extra}")
        else:
            print(f"- {code}: SEM SINAL TEXTUAL — foco: {data['description']}")

    if skipped:
        print(f"Ignorados/não lidos ({len(skipped)}): {', '.join(skipped[:10])}")
    print("Nota: triagem preliminar; correspondência textual não prova presença ou ausência de controles.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
