# Compatibilidade OpenCode

## Verificação local

- Versão: OpenCode `1.19.5`
- Sistema: Windows
- Data da verificação: 2026-12-11
- Comando: `opencode debug paths`
- Caminho de configuração observado: `%USERPROFILE%\.config\opencode`

## Comportamento confirmado na documentação V2

- Skills globais: `~/.config/opencode/skills`; skills de projecto: `.opencode/skills`.
- Skills são descobertas por `SKILL.md` em pastas de skill. `name` é um nome apresentado; o ID resulta do caminho.
- A documentação recomenda IDs lowercase kebab-case; não valida a correspondência pasta/nome nem limites de comprimento.
- Regras de ferramentas usam `permissions` com `action`, `resource` e `effect`. Para skills, `action` é `skill`; os efeitos incluem `allow`, `ask` e `deny`.
- A documentação suporta `metadata.opencode/autoinvoke: false`, mas isso oculta a skill da lista automática e não impede o carregamento explícito por ID.
- Guidelines persistentes usam `AGENTS.md`; instruções adicionais podem ser listadas em `instructions`.
- Comandos globais ficam em `~/.config/opencode/commands`; comandos de projecto em `.opencode/commands`.
- As configurações OpenCode usam `permissions` (plural); `permission.skill` da especificação original não corresponde à sintaxe V2 documentada.

## Limitações e diferenças

- O caminho Windows foi confirmado no host local com `opencode debug paths`; não se presume visibilidade em WSL, contentores ou hosts remotos.
- A CLI exige `--config-dir` explícito para caminhos personalizados. Não tenta inferir `OPENCODE_CONFIG_DIR` ou `OPENCODE_CONFIG` sem suporte documental confirmado.
- Não foi feita uma sessão de host para provar a descoberta/carregamento de cada skill. A existência dos ficheiros não é prova de descoberta pelo OpenCode.
- A gestão de políticas de invocação é advisory até ser implementada e autorizada; a CLI não altera `opencode.json`.

## Fontes

- https://opencode.ai/docs/skills/
- https://opencode.ai/docs/permissions/
- https://opencode.ai/docs/instructions/
- https://opencode.ai/docs/commands/
- https://opencode.ai/docs/config/
- https://agentskills.io/specification
