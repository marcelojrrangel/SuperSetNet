# Aurora Builder - Contexto para continuar amanha

## Status atual (30/07/2026)

- Plugin do VS Code (`aurora-vscode`) compila e abre na "Extension Development Host"
- Preview com tema escuro funciona
- Selecao visual no preview ja funciona
- Inspector esta conectado a selecao do preview, mas ainda nao mostra propriedades corretas do componente clicado
- Testes do plugin: 14 testes aprovados (Vitest)
- Testes SDK .NET: 12 testes aprovados (xUnit)
- Commit local feito: `master` com commit `dee9fad`
- Push/merge indisponivel: repositorio sem remote `origin` configurado

## Problema a amanecer

Ajustar a visualizacao das **properties de um componente quando selecionado**.

### Comportamento desejado
1. Usuario clica em um componente no preview
2. Inspector mostra:
   - Tipo do componente selecionado (ex: `Button`)
   - Propriedades daquele componente (ex: `Label`, `OnTap`)
   - Nao mostra sempre o primeiro componente

### Arquivos envolvidos
- `aurora-vscode/src/extension.ts` - logica de selecao e atualizacao do inspector
- `aurora-vscode/src/InspectorProvider.ts` - tree data provider do inspector
- `aurora-vscode/src/PreviewPanel.ts` - mensagens do preview para a extensao
- `aurora-vscode/src/AuroraParser.ts` - parser de componentes

### Estado atual do codigo
- `extension.ts`: registra comando `aurora.selectComponent` e chama `showComponentProperties()`
- `PreviewPanel.ts`: em `onComponentSelected`, chama `vscode.commands.executeCommand('aurora.selectComponent', ...)`
- `InspectorProvider.refresh(componentType, properties)` ja aceita o tipo, mas `extension.ts` precisa usar melhor o `componentId`


## Passos sugeridos para amanha

1. Abrir projeto: `code D:\projetos\net\SuperSetNet`
2. Rodar testes: `cd aurora-vscode && npm test`
3. F5 em `aurora-vscode` para testar plugin
4. Debugar sincronizacao preview -> inspector
5. Se necessario, reescrever `updateInspectorForSelection` para usar `componentId` ao inves de linha

## Comandos uteis

```powershell
# Testes plugin
cd aurora-vscode
npm test
npm run compile

# Testes SDK
cd aurora-sdk/tests/Aurora.Core.Tests
dotnet test

# Git
git status
git log --oneline -5
```

## Notas
- Nao mexer em `aurora-sdk` amanha a menos que necessario
- Manter tema escuro no preview
- Melhorias visuais extras ficam para depois do problema principal resolvido
```