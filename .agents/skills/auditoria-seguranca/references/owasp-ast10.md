# Triagem complementar OWASP AST10

Use esta referência na etapa de triagem complementar da auditoria ou quando uma decisão arquitetural envolver agentes, skills, plugins ou cadeia de suprimentos de automação.

> **Importante:** OWASP AST10 é uma triagem complementar, nunca certificação nem substituto da revisão completa de segurança do código.

| Código | Pergunta-chave | O que verificar no código e na configuração |
|---|---|---|
| **AST01** | A entrega ou distribuição pode aceitar conteúdo malicioso? | Origem de pacotes/skills, verificação de assinatura/checksum, controle de publicação e revisão de conteúdo recebido. |
| **AST02** | Dependências e artefatos possuem versão, procedência e integridade verificáveis? | Lockfiles completos, hashes/digests, SBOM, pinagem de dependências e ausência de downloads dinâmicos sem verificação. |
| **AST03** | A solução usa o menor privilégio necessário? | Permissões de shell, rede, sistema de arquivos, IAM/tokens, ferramentas de agentes e escopos de credenciais. |
| **AST04** | Metadados, YAML/JSON e configuração são validados e carregados com segurança? | Parsers seguros (ex.: `yaml.safe_load`), validação de schema, rejeição de campos inesperados e proteção contra desserialização insegura. |
| **AST05** | Links externos ou instruções remotas podem mudar ou ser manipuladas? | Busca remota de instruções/prompts, URLs mutáveis sem integridade, `curl \| bash`, *indirect prompt injection* via conteúdo externo. |
| **AST06** | Há isolamento suficiente entre componentes e dados sensíveis? | Sandboxing, isolamento de processos/containers/tenants, separação de segredos e restrições de acesso entre contextos. |
| **AST07** | Atualizações são pinadas e o *drift* é detectável? | Versões fixadas (sem `latest`/ranges abertos em pontos críticos), detecção de divergência, estratégia de atualização e rollback. |
| **AST08** | Há análise estática, semântica e comportamental suficiente? | Controles de SAST, revisão de fluxo de dados, testes de segurança/regressão e validação comportamental em CI. |
| **AST09** | Inventário, aprovação, identidade e auditoria estão definidos? | Registro de componentes/ferramentas, aprovação humana para ações sensíveis, identidade atribuível e trilha de auditoria. |
| **AST10** | A solução funciona em diferentes plataformas sem portar risco não avaliado? | Diferenças de path/shell/permissões entre OS ou agentes, pressupostos implícitos de plataforma e fallbacks seguros. |
