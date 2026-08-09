# Aurora Builder — Fase 5: Build Pipeline Android + Web

## Visão Geral

Implementar a pipeline de compilação e empacotamento em produção (`superset build`) para alvos **Android** (APK/AAB) e **Web** (WebAssembly / Web Bundle), integrada com a CLI do Superset e a extensão VS Code.

**Objetivo:** Permitir que desenvolvedores executem um único comando (`superset build`) ou acionem o VS Code para gerar os artefatos de publicação prontos para distribuição em Android e Web.

---

## Tempo Total Estimado

~60 minutos

---

## Tarefas

### Tarefa 1: Expandir o CLI do Superset com opções de Target e Configuration
- Atualizar `aurora-sdk/cli/Superset.Cli/Program.cs`.
- Adicionar opção `--target` / `-t` (`android`, `web`, `all`).
- Adicionar opção `--configuration` / `-c` (`Release`, `Debug`).
- Adicionar opção `--output` / `-o` para diretório de saída dos artefatos.

### Tarefa 2: Implementar Pipeline de Publicação no CLI (`dotnet publish`)
- Para Android: disparar compilação com suporte a Android SDK (`dotnet publish -f net10.0-android -c Release`).
- Para Web: disparar compilação WebAssembly (`dotnet publish -c Release`).
- Organizar os artefatos gerados na pasta de distribuição `./dist/android` e `./dist/web`.

### Tarefa 3: Adicionar Verificação de Pré-requisitos e Diagnósticos
- Validar presença de dependências do SDK .NET / Workloads.
- Exibir mensagens amigáveis em caso de falha de dependência.

### Tarefa 4: Expandir o VS Code Extension (`aurora-vscode`)
- Atualizar `SupersetCLI.ts` para suportar seleção de plataforma no build e no run.
- Registrar os comandos:
  - `aurora.buildAndroid`
  - `aurora.buildWeb`
  - `aurora.buildAll`
  - `aurora.runPlatform`
- Adicionar QuickPick de seleção de plataforma ao acionar build/run via VS Code.

### Tarefa 5: Testes e Validação Completa do Build Pipeline
- Testar compilação do CLI Superset.
- Executar `npm test` na extensão VS Code.
- Verificar execução do `superset build --target all`.

---

## Critérios de Sucesso

1. **Comando Unificado**: `superset build --target android|web|all` funciona via terminal CLI.
2. **Integração VS Code**: Ações de build e run disponíveis no Command Palette do VS Code.
3. **Organização de Saída**: Artefatos publicados organizados na pasta `./dist`.
