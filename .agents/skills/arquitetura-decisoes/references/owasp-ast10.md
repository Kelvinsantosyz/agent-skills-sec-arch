# Triagem complementar OWASP AST10

Consulte esta referência quando a decisão arquitetural envolver agentes de IA, skills, plugins, ferramentas automatizadas ou cadeia de suprimentos de pacotes.

> **Importante:** OWASP AST10 é uma triagem complementar para decisões de arquitetura, não certificação de segurança. Para revisão completa do código-fonte, use a skill `auditoria-seguranca`.

| Código | Pergunta-chave | O que considerar na decisão |
|---|---|---|
| **AST01** | A entrega ou distribuição pode aceitar conteúdo malicioso? | Procedência, verificação de assinatura/checksum e revisão antes da publicação. |
| **AST02** | Dependências e artefatos possuem versão, procedência e integridade verificáveis? | Lockfiles, hashes/digests, SBOM e política de pinagem. |
| **AST03** | A solução usa o menor privilégio necessário? | Escopo mínimo de rede, shell, sistema de arquivos, IAM e ferramentas de agentes. |
| **AST04** | Metadados, YAML/JSON e configuração são validados e carregados com segurança? | Parsers seguros, validação de schema e rejeição de desserialização insegura. |
| **AST05** | Links externos ou instruções remotas podem mudar ou ser manipuladas? | Evitar instruções remotas não verificadas e mitigar *prompt injection* indireto. |
| **AST06** | Há isolamento suficiente entre componentes e dados sensíveis? | Sandboxing, isolamento entre processos/containers/tenants e separação de segredos. |
| **AST07** | Atualizações são pinadas e o *drift* é detectável? | Versões fixas, detecção de divergência e plano de rollback. |
| **AST08** | Há análise estática, semântica e comportamental suficiente? | SAST, testes de segurança automatizados e validação comportamental em CI. |
| **AST09** | Inventário, aprovação, identidade e auditoria estão definidos? | Catálogo de componentes, aprovação humana para ações sensíveis e trilha de auditoria. |
| **AST10** | A solução funciona em diferentes plataformas sem portar risco não avaliado? | Diferenças entre OS/agentes, caminhos, shells e permissões com fallbacks seguros. |
