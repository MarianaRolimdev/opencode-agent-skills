# OpenCode Agent Skills

Repositório pessoal para manter skills, guidelines e a integração OpenCode numa única fonte versionada. Edita os ficheiros aqui; as cópias instaladas são destinos geridos e não devem ser editadas manualmente.

## Requisitos

- Node.js 24 ou superior
- npm
- OpenCode (necessário apenas para usar os destinos por omissão)

## Começar

```sh
npm ci
npm run ai-skills -- validate
npm run ai-skills -- list
npm run ai-skills -- status
npm run ai-skills -- sync --dry-run
```

O comando `sync` sem `--dry-run` escreve nos destinos OpenCode. Fecha sessões OpenCode antes da sincronização e volta a abri-las depois. A CLI nunca altera `opencode.json`; as guidelines são instaladas num ficheiro separado e a entrada `instructions` necessária é apresentada ao utilizador.

## Estrutura

- `skills/`: fonte canónica das skills.
- `guidelines/`: regras seleccionáveis por perfil.
- `profiles/`: definição versionada dos perfis.
- `adapters/`: caminhos e integração específica do OpenCode.
- `scripts/`: CLI e operações de sincronização.
- `docs/`: arquitectura, compatibilidade e contributos.

As opções locais ignoradas pelo Git ficam em `opencode-skills.local.json`; os perfis de projecto autorizados ficam em `profiles/project-profiles.json`. Não coloques dados confidenciais nestes ficheiros versionados.

## Comandos

```sh
npm run ai-skills -- validate
npm run ai-skills -- list
npm run ai-skills -- status [--json]
npm run ai-skills -- sync [--dry-run] [--profile NAME] [--guidelines] [--mode copy|symlink]
npm test
```

Opções comuns: `--home PATH` usa uma home temporária; `--config-dir PATH` define explicitamente a pasta de configuração OpenCode; `--repo PATH` define a raiz canónica. A instalação por omissão é global.

Estado desta versão: a CLI suporta validação, listagem, estado e sincronização global em modo de cópia, com `--dry-run`, detecção de colisões e alterações locais e manifesto fora do Git. A sincronização de projecto, `symlink`, `uninstall`, `rollback`, `recover`, gestão de policies e edição de `opencode.json` ainda não estão activos; operações não suportadas falham sem tentar contornar as protecções.

## Estado

O estado e o manifesto são guardados fora do repositório, em `<home>/.opencode-skills/state/`. Uma pasta pré-existente sem entrada no manifesto é sempre uma colisão, mesmo que o conteúdo seja idêntico.

Ver `docs/compatibility.md` para diferenças entre esta implementação e a documentação instalada do OpenCode.
