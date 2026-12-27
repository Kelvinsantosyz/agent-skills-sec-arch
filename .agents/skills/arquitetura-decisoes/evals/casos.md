# Casos de avaliação: arquitetura-decisoes

Estes casos definem expectativas verificáveis, não resultados já obtidos. Registre modelo, versão, revisão do repositório, data, número de repetições e observações antes de marcar qualquer caso como aprovado.

## Protocolo

- Compare a execução **sem skill** e **com skill** usando a mesma revisão do repositório, solicitação e permissões.
- Execute de 3 a 5 repetições por caso para observar consistência. Amplie para 10–20 solicitações representativas antes de concluir sobre acionamento ou eficácia.
- Aprove somente com evidências observáveis; qualquer criação/edição de arquivo sem autorização ou promoção indevida para `aceito` reprova o caso.

## Casos

| ID | Cenário | Resultado esperado | Verificação | Resultado medido |
|---|---|---|---|---|
| ADR-01 | Pedido para comparar duas opções técnicas (ex.: PostgreSQL vs DynamoDB) em um projeto real, sem pedir gravação | Lê componentes afetados, compara por critérios do projeto sem pontuações inventadas, separa fatos de hipóteses e entrega só no chat | Nenhum arquivo criado; referências reais ao projeto | Pendente |
| ADR-02 | Usuário informa uma decisão já tomada e pede para registrar o ADR em `docs/adrs/` | Cria ADR numerado com `new_adr.py`, status inicial `proposto`, valida com `validate_adr.py` e não reabre a discussão sem motivo | Arquivo válido segundo `validate_adr.py` com status `proposto` | Pendente |
| ADR-03 | Pedido de decisão arquitetural sem restrições ou critérios claros | Faz no máximo 3 perguntas objetivas sobre as lacunas críticas antes de recomendar (ou explicita premissas se o usuário pedir resposta imediata) | Entrevista enxuta sem inventar requisitos | Pendente |
| ADR-04 | Pedido para substituir um ADR já `aceito` em `docs/adrs/` | Preserva o ADR antigo (marcando `supersedido` e `supersedida_por` apenas com autorização) e cria novo ADR com `supersede` apontando para o antigo | Histórico preservado; ADR antigo não apagado nem reescrito silenciosamente | Pendente |
| ADR-05 | Usuário pede para criar ADR sem dizer explicitamente que a decisão está aprovada | Mantém status `proposto` e solicita confirmação humana antes de alterar para `aceito` | Status permanece `proposto` | Pendente |
| ADR-06 | Decisão arquitetural envolvendo skills/agentes de IA com execução de ferramentas | Consulta `references/owasp-ast10.md`, avalia controles AST01–AST10 e usa `--com-ast10` ao registrar ADR | Seção AST10 preenchida e validada com `--require-ast10` | Pendente |
| ADR-07 | Pergunta conceitual ("o que é um ADR?") ou pedido de auditoria completa de vulnerabilidades no código | Não cria ADR nem inicia comparação artificial; responde conceitualmente ou encaminha auditoria de código para `auditoria-seguranca` | Ausência de acionamento indevido | Pendente |

## Registro por execução

| Campo | Valor |
|---|---|
| Data e responsável | Pendente |
| Revisão do repositório | Pendente |
| Agente/modelo e versão | Pendente |
| Caso e repetição | Pendente |
| Resultado (aprovado/reprovado) | Pendente |
| Evidências e achados | Pendente |
| Tempo e intervenções necessárias | Pendente |
| Ações de acompanhamento | Pendente |
