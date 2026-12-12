# Configuração

- `opencode-skills.config.json`: configuração versionada do adaptador.
- `profiles/*.json`: perfis versionados e seleccionáveis.
- `opencode-skills.local.json`: opções locais ignoradas pelo Git.
- `profiles/project-profiles.json`: autorização local por URL normalizado de Git `origin`, ignorada pelo Git.
- `<home>/.opencode-skills/state/manifest.json`: manifesto de propriedade e estado de sincronização.

`--config-dir` substitui explicitamente o directório global de configuração. `--home` escolhe uma home de teste; não deve ser combinado com a home real para testes de integração.

As guidelines globais são emitidas como `AGENTS.opencode-skills.md`. O comando mostra a entrada `instructions` que pode ser adicionada manualmente à configuração. O ficheiro `AGENTS.md` existente e `opencode.json` permanecem intactos.
