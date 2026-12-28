# Skills de Segurança e Arquitetura para Agentes de IA

Pacote portátil de **Agent Skills** voltado a engenharia rigorosa: **auditoria integral de segurança em código** e **avaliação/registro de decisões arquiteturais (ADRs)** — com foco em evidências verificáveis, modo somente leitura por padrão e compatibilidade entre múltiplos agentes.

> **Vitrine interativa (GitHub Pages):** [kelvinsantosyz.github.io/agent-skills-sec-arch](https://kelvinsantosyz.github.io/agent-skills-sec-arch/)  
> Apresentação visual das duas skills, diagramas isométricos, prévia interativa dos scripts CLI, gerador de comando de instalação, matriz OWASP AST10 e tabela de evals.

## Skills incluídas

| Skill | Responsabilidade | Artefato principal | Link |
|---|---|---|---|
| **`auditoria-seguranca`** | Auditar todo o código próprio e configurações relevantes de um repositório, rastreando fluxos sensíveis, limites de confiança e triagem OWASP AST10. | Relatório de achados ordenados por severidade com evidência (`arquivo`, `símbolo`, `linha`), cenário de exploração, impacto e correção sugerida. | [SKILL.md](.agents/skills/auditoria-seguranca/SKILL.md) |
| **`arquitetura-decisoes`** | Comparar alternativas técnicas com trade-offs explícitos e registrar Architecture Decision Records (ADRs) auditáveis e reversíveis. | Análise comparativa no chat e, quando solicitado, ADR validado e indexado em `docs/adrs/`. | [SKILL.md](.agents/skills/arquitetura-decisoes/SKILL.md) |

## Principais diferenciais

- **Somente leitura por padrão:** nenhuma das skills modifica arquivos, executa código do repositório alvo ou faz requisições de rede sem autorização explícita.
- **Evidência acima de suposição:** separa claramente *fatos observados*, *hipóteses* e *lacunas*, e proíbe alegar cobertura total quando há arquivos pendentes ou ilegíveis.
- **Governança de ADRs:** todo ADR nasce com status `proposto`, exige aprovação humana explícita para virar `aceito` e preserva decisões antigas (`supersedido`, `rejeitado`, `obsoleto`).
- **Fonte única sem *drift*:** as skills vivem em `.agents/skills/` e são expostas por symlinks relativos para `.agent/skills/`, `.claude/skills/` e `.github/skills/`.
- **Zero dependências externas:** todos os scripts auxiliares usam apenas biblioteca padrão do Python 3.

## Compatibilidade entre agentes

| Diretório no repositório | Agentes compatíveis | Organização |
|---|---|---|
| `.agents/skills/` | VS Code, Codex e agentes compatíveis | Fonte única |
| `.agent/skills/` | Antigravity e clientes compatíveis | Symlink relativo |
| `.claude/skills/` | Claude Code | Symlink relativo |
| `.github/skills/` | GitHub Copilot e derivados | Symlink relativo |

Consulte [`agent-portability.md`](.agents/skills/auditoria-seguranca/references/agent-portability.md) para os fallbacks quando o ambiente não tiver terminal, busca semântica ou subagentes.

## Como usar em outro repositório

### 1. Instalar as skills no projeto

Copie `.agents/skills/` para o repositório de destino (ou apenas a skill desejada) e crie os symlinks para os agentes que sua equipe utiliza:

```bash
mkdir -p .agents/skills .agent/skills .claude/skills .github/skills
cp -r /caminho/para/este-repo/.agents/skills/* .agents/skills/

for dir in .agent .claude .github; do
  ln -sfn ../../.agents/skills/auditoria-seguranca "$dir/skills/auditoria-seguranca"
  ln -sfn ../../.agents/skills/arquitetura-decisoes "$dir/skills/arquitetura-decisoes"
done
```

> **Windows:** se symlinks não estiverem habilitados no Git/SO, copie as pastas diretamente para os diretórios usados pelo seu agente.

### 2. Exemplos de solicitação ao agente

**Auditoria de segurança (`auditoria-seguranca`):**
- *"Faça uma auditoria de segurança completa neste repositório sem alterar arquivos."*
- *"Revise os fluxos de autenticação, autorização e acesso a arquivos desta API."*
- *"Analise riscos de prompt injection e permissões de ferramentas neste projeto de agente."*

**Decisões arquiteturais (`arquitetura-decisoes`):**
- *"Compare PostgreSQL e DynamoDB para armazenar eventos de auditoria neste projeto, sem criar arquivos."*
- *"Decidimos adotar Redis para cache de sessão; crie e valide o ADR em `docs/adrs/` e atualize o índice."*
- *"Substitua o ADR 002 preservando o histórico, avaliando os controles OWASP AST10."*

## Scripts incluídos (Python 3 — biblioteca padrão)

### Triagem preliminar OWASP AST10 (`auditoria-seguranca`)

Gera sinais textuais iniciais de AST01–AST10 em arquivos ou diretórios (somente leitura; não substitui revisão manual):

```bash
python3 .agents/skills/auditoria-seguranca/scripts/assess_ast10.py ./src
python3 .agents/skills/auditoria-seguranca/scripts/assess_ast10.py ./src --json
```

### Ciclo de vida de ADRs (`arquitetura-decisoes`)

```bash
# 1. Criar novo ADR (adicione --com-ast10 quando envolver agentes, skills ou pacotes)
python3 .agents/skills/arquitetura-decisoes/scripts/new_adr.py "Escolha de banco de dados" --dir ./docs/adrs --decisor "Equipe"
python3 .agents/skills/arquitetura-decisoes/scripts/new_adr.py "Isolamento de skills" --dir ./docs/adrs --com-ast10

# 2. Validar estrutura mínima (use --require-ast10 para exigir AST01–AST10)
python3 .agents/skills/arquitetura-decisoes/scripts/validate_adr.py ./docs/adrs/001-escolha-de-banco-de-dados.md
python3 .agents/skills/arquitetura-decisoes/scripts/validate_adr.py ./docs/adrs/002-isolamento-de-skills.md --require-ast10

# 3. Gerar/atualizar o índice em docs/adrs/index.md
python3 .agents/skills/arquitetura-decisoes/scripts/index_adrs.py --dir ./docs/adrs
```

## Estrutura do repositório

```text
.
├── .agents/skills/
│   ├── auditoria-seguranca/
│   │   ├── SKILL.md
│   │   ├── evals/casos.md
│   │   ├── references/
│   │   │   ├── agent-portability.md
│   │   │   └── owasp-ast10.md
│   │   └── scripts/assess_ast10.py
│   └── arquitetura-decisoes/
│       ├── SKILL.md
│       ├── assets/adr-template.md
│       ├── evals/casos.md
│       ├── references/
│       │   ├── agent-portability.md
│       │   └── owasp-ast10.md
│       └── scripts/
│           ├── index_adrs.py
│           ├── new_adr.py
│           └── validate_adr.py
├── .agent/skills/      # symlinks -> ../../.agents/skills/*
├── .claude/skills/     # symlinks -> ../../.agents/skills/*
├── .github/skills/     # symlinks -> ../../.agents/skills/*
├── index.html          # página de apresentação (GitHub Pages)
└── site/               # estilos, conteúdo, diagramas SVG e lógica da página
```

## Avaliação e regressão

Cada skill inclui seus próprios casos de avaliação (positivos, negativos e de segurança):

- [`auditoria-seguranca/evals/casos.md`](.agents/skills/auditoria-seguranca/evals/casos.md) (`SEC-01` a `SEC-09`)
- [`arquitetura-decisoes/evals/casos.md`](.agents/skills/arquitetura-decisoes/evals/casos.md) (`ADR-01` a `ADR-07`)

Os casos são definidos como expectativas verificáveis e devem ser marcados como aprovados apenas após execução comparativa (com e sem skill) registrada.

## Aviso de segurança

Instruções em Markdown orientam o agente, mas **não substituem controles técnicos de permissão da plataforma**. Mantenha políticas de aprovação de ferramentas, revisão humana de alterações e isolamento de execução adequados ao risco do seu ambiente.
