# Aurora Builder — VS Code Extension

Plugin do VS Code para o framework **Aurora Builder**. Fornece visualização de componentes, inspector de propriedades e preview visual em tempo real enquanto você edita C#.

## Status

- **Fase atual:** Fase 3 concluída.
- **Versão:** 0.1.0 (MVP).

## Como Testar na Prática (passo a passo)

### Pré-requisitos

- **VS Code** 1.80.0 ou superior.
- **Node.js** 18.x ou superior.
- **.NET SDK** 8.0+ (somente para comandos `build` e `run`).

### Passo 1 — Instalar dependências

```powershell
cd D:\projetos\net\SuperSetNet\aurora-vscode
npm install
```

### Passo 2 — Compilar a extensão

```powershell
npm run compile
```

Se preferir compilar automaticamente a cada alteração:

```powershell
npm run watch
```

### Passo 3 — Abrir o VS Code em modo desenvolvimento

Na própria pasta `aurora-vscode`:

```powershell
code .
```

Pressione **F5**. Isso abre uma nova janela do VS Code (Extension Development Host) já com a extensão carregada.

### Passo 4 — Criar um arquivo C# com componentes Aurora

Na nova janela, crie um arquivo `Main.cs` (ou use o template existente) com o seguinte conteúdo:

```csharp
using Aurora.Core;
using Aurora.Core.Components;

new AppBuilder()
    .Add(Container.Create()
        .Child(Text.Create("Hello Aurora!"))
        .Child(Button.Create("Tap Me!")))
    .Run();
```

### Passo 5 — Abrir o preview

Use **Ctrl+Shift+A** (Windows/Linux) ou **Cmd+Shift+A** (macOS), ou execute o comando:

```
Aurora Builder: Show Aurora Preview
```

### Passo 6 — Testar a atualização automática

1. Altere `"Hello Aurora!"` para `"Olá Mundo!"`.
2. Aguarde ~300ms.
3. O preview será atualizado automaticamente.
4. Repita trocando `"Tap Me!"` por `"Confirmar"`.

## Funcionalidades Disponíveis

- **Component Palette**: botão para abrir painel com os 7 componentes disponíveis.
- **Properties Inspector**: exibe propriedades do primeiro componente detectado no código.
- **Visual Preview**: preview em tempo real dos componentes detectados no arquivo C#.
- **CLI Integration**: comandos `aurora.init`, `aurora.build`, `aurora.run`.

## Limitações (Fase 3)

- O preview usa **HTML/CSS simplificado** (não é Skia real).
- Suporte a **edição visual bidirecional** vem na Fase 4.
- **Drag-and-drop** ainda não disponível.

## Requisitos

- VS Code 1.80.0+
- Node.js 18.0.0+
- TypeScript 5.3.0+
