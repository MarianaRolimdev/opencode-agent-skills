# Criar skills

1. Criar `skills/<id>/SKILL.md`.
2. Usar apenas `name` e `description` no frontmatter YAML.
3. Garantir que o nome corresponde à pasta e segue `^[a-z0-9]+(-[a-z0-9]+)*$`.
4. Explicar o que a skill faz e quando deve ser usada; manter o ficheiro curto.
5. Mover detalhe opcional para `references/`, `scripts/` ou `assets/` e ligar com caminhos relativos.
6. Evitar dados de clientes, políticas confidenciais e segredos.
7. Executar `npm run validate` e `npm test`.

Comportamento OpenCode-specific, incluindo políticas de invocação, pertence ao adaptador/configuração e não ao frontmatter canónico.
