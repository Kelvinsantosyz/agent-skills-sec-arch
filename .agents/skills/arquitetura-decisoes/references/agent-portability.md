# Portabilidade de Skills entre Agentes

Esta referência define convenções e fallbacks para executar esta skill em diferentes agentes sem assumir APIs proprietárias.

## Convenções de descoberta

| Convenção | Agentes compatíveis | Uso |
|---|---|---|
| `.agents/skills/<nome>/` | VS Code, Codex e agentes compatíveis | Fonte única recomendada no workspace |
| `.agent/skills/<nome>/` | Antigravity e clientes compatíveis | Symlink para `.agents/skills/<nome>` |
| `.claude/skills/<nome>/` | Claude Code | Symlink para `.agents/skills/<nome>` |
| `.github/skills/<nome>/` | GitHub Copilot e derivados | Symlink para `.agents/skills/<nome>` |
| `~/.agents/skills/<nome>/` | Perfil do usuário | Disponível entre projetos |
| `~/.claude/skills/<nome>/` | Claude no perfil do usuário | Disponível entre projetos |

Mantenha uma única fonte em `.agents/skills/<nome>/` e use symlinks relativos nas demais pastas para evitar *drift* entre cópias.

## Núcleo portátil

```text
<skill>/
├── SKILL.md
├── assets/
├── evals/
├── references/
└── scripts/
```

Use Markdown padrão, frontmatter mínimo, nomes em minúsculas separados por hífen, caminhos relativos e scripts somente com biblioteca padrão.

## Interfaces agnósticas e fallbacks

| Capacidade indisponível | Fallback portátil |
|---|---|
| Busca semântica | Listar arquivos por extensão e usar busca textual (`rg`/`grep`) |
| Terminal | Gerar o Markdown do ADR diretamente a partir do template e informar comandos de validação ao usuário |
| Subagentes | Executar etapas sequencialmente |
| Memória persistente | Gravar decisões aprovadas em `docs/adrs/` somente quando autorizado |
| Navegação web | Trabalhar com documentação local ou fontes fornecidas pelo usuário |

## Requisitos de scripts

- Usar apenas biblioteca padrão Python (`argparse`, `pathlib`, `re`, `datetime`, `unicodedata`).
- Aceitar caminhos explícitos via CLI (`--dir`); nunca pressupor que o diretório atual é a raiz do projeto.
- Nunca executar código do repositório analisado, nunca ler segredos de ambiente e nunca alterar arquivos fora do destino autorizado.
