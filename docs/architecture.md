# Arquitectura

## Fonte e destinos

O directório "skills/" contém as skills canónicas, seguindo a especificação Agent Skills. O adaptador transforma essa fonte em destinos reconhecidos pelo OpenCode. Guidelines são seleccionadas por perfil e instaladas num ficheiro de instruções separado, nunca fundidas com um "AGENTS.md" escrito à mão.

## Segurança de sincronização

A sincronização global em modo de cópia valida a fonte e calcula todo o plano antes de escrever. O manifesto fora do Git é a única prova de propriedade. Destinos sem entrada gerida são colisões; cópias geridas cujo hash diverge são alterações locais e bloqueiam a sincronização.

Os destinos são preparados ao lado da pasta final e substituídos sob lock; uma falha durante a execução tenta restaurar os destinos anteriores. A recuperação após interrupção, rollback a pedido, desinstalação, modo symlink e sincronização de projecto ainda não estão implementados. A configuração OpenCode ("opencode.json") não é alterada automaticamente.

## Adaptadores

O ficheiro "adapters/opencode.ts" concentra a resolução dos caminhos OpenCode e as particularidades da versão. Skills canónicas não devem conter comportamento específico de outro agente.
