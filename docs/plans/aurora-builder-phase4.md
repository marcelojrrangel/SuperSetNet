# Aurora Builder — Fase 4: Hot Reload + WYSIWYG Completo

## Visão Geral

Implementar hot reload em tempo real e edição visual bidirecional (WYSIWYG) para Aurora Builder. O objetivo é permitir que desenvolvedores possam editar componentes visualmente no preview e ver as mudanças refletidas no código instantaneamente, e vice-versa.

**Objetivo:** Sincronização bidirecional perfeita entre código C# e preview visual com hot reload < 1s.

## Premissas

- Webview VS Code suporta comunicação bidirecional
- Parser C# precisa ser robusto para edição bidirecional
- Formatação de código deve ser mantida durante edição visual
- Debouncing necessário para performance

## Tempo Total Estimado

~120 minutos (12 tarefas × ~10 min cada)

## Tarefas

---

## Tarefa 1: Implementar debouncing para hot reload

### Contexto
Evitar parsing excessivo durante digitação rápida.

### Arquivos a Modificar
- `aurora-vscode/src/extension.ts`
- `aurora-vscode/src/PreviewPanel.ts`

### Passos
1. Implementar debounce function
2. Aplicar debounce no listener de mudanças de documento
3. Configurar delay ótimo (300-500ms)
4. Commit

### Código — Debounce function
```typescript
function debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}
```

### Verificação
- [ ] Preview não atualiza durante digitação rápida
- [ ] Preview atualiza após pausa de 500ms
- [ ] Performance melhor sem excesso de parsing

### Dependências
- Nenhuma (primeira tarefa da Fase 4)

---

## Tarefa 2: Implementar comunicação webview bidirecional

### Contexto
Permitir que preview envie mensagens de volta para a extensão.

### Arquivos a Modificar
- `aurora-vscode/src/PreviewPanel.ts`

### Passos
1. Registrar message listener no webview
2. Implementar tipos de mensagens (select, edit, move, delete)
3. Criar sistema de callbacks para ações
4. Commit

### Código — Message listener
```typescript
this._panel.webview.onDidReceiveMessage(
    message => {
        switch (message.command) {
            case 'selectComponent':
                this.onComponentSelected(message.componentId);
                break;
            case 'editProperty':
                this.onPropertyEdited(message.componentId, message.property, message.value);
                break;
            case 'moveComponent':
                this.onComponentMoved(message.componentId, message.newPosition);
                break;
            case 'deleteComponent':
                this.onComponentDeleted(message.componentId);
                break;
        }
    },
    undefined,
    this._disposables
);
```

### Verificação
- [ ] Webview pode enviar mensagens para extensão
- [ ] Extensão recebe e processa mensagens corretamente
- [ ] Sistema de callbacks funciona

### Dependências
- Tarefa 1

---

## Tarefa 3: Implementar edição de propriedades no preview

### Contexto
Permitir edição de propriedades diretamente no preview visual.

### Arquivos a Modificar/Criar
- `aurora-vscode/src/PreviewPanel.ts`
- `aurora-vscode/webview/preview.html` (atualizar)
- `aurora-vscode/webview/preview.js` (novo)

### Passos
1. Adicionar inputs editáveis no preview HTML
2. Implementar JavaScript para capturar mudanças
3. Enviar mensagens de volta para extensão
4. Atualizar código C# baseado nas mudanças
5. Commit

### Código — preview.js (esqueleto)
```javascript
function sendEditMessage(componentId, property, value) {
    vscode.postMessage({
        command: 'editProperty',
        componentId: componentId,
        property: property,
        value: value
    });
}

// Adicionar event listeners aos inputs editáveis
document.querySelectorAll('.editable').forEach(el => {
    el.addEventListener('change', (e) => {
        const componentId = e.target.dataset.componentId;
        const property = e.target.dataset.property;
        const value = e.target.value;
        sendEditMessage(componentId, property, value);
    });
});
```

### Verificação
- [ ] Inputs editáveis aparecem no preview
- [ ] Mudanças são enviadas para extensão
- [ ] Código C# é atualizado corretamente

### Dependências
- Tarefa 2

---

## Tarefa 4: Implementar parser robusto para edição

### Contexto
Parser capaz de reconstruir código C# após edição visual.

### Arquivos a Modificar
- `aurora-vscode/src/AuroraParser.ts`

### Passos
1. Melhorar parser para lidar com formatação complexa
2. Implementar função para atualizar propriedade específica
3. Implementar função para adicionar componente
4. Implementar função para remover componente
5. Commit

### Código — Update property function
```typescript
static updateProperty(code: string, componentId: string, property: string, newValue: string): string {
    const componentRegex = new RegExp(`(${componentId}\\.Create\\([^)]*${property}\\s*=\\s*)[^,)]+`);
    return code.replace(componentRegex, `$1"${newValue}"`);
}

static addComponent(code: string, componentType: string, parentLine: number, args: string): string {
    const lines = code.split('\n');
    const indent = '    '; // Detectar indent real
    const newLine = `${indent}.${componentType}.Create(${args})`;
    lines.splice(parentLine + 1, 0, newLine);
    return lines.join('\n');
}

static removeComponent(code: string, componentId: string): string {
    const componentRegex = new RegExp(`\\.\\s*${componentId}\\.Create\\([^)]*\\)[,\\s]*`, 'g');
    return code.replace(componentRegex, '');
}
```

### Verificação
- [ ] Parser atualiza propriedades sem quebrar código
- [ ] Parser adiciona componentes mantendo formatação
- [ ] Parser remove componentes corretamente

### Dependências
- Tarefa 3

---

## Tarefa 5: Implementar seleção visual de componentes

### Contexto
Clique no preview seleciona componente correspondente no código.

### Arquivos a Modificar
- `aurora-vscode/src/PreviewPanel.ts`
- `aurora-vscode/webview/preview.js`

### Passos
1. Adicionar event listeners de clique nos componentes
2. Enviar mensagem de seleção para extensão
3. Destacar componente no código (TextEditor decoration)
4. Scroll para componente no editor
5. Commit

### Código — Component selection
```typescript
// Na extensão
function highlightComponent(line: number) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;
    
    const range = new vscode.Range(line - 1, 0, line - 1, 100);
    editor.selection = new vscode.Selection(range.start, range.end);
    editor.revealRange(range);
}
```

### Verificação
- [ ] Clique no preview seleciona componente no código
- [ ] Cursor vai para linha correta
- [ ] Componente fica destacado no editor

### Dependências
- Tarefa 4

---

## Tarefa 6: Implementar drag-and-drop no preview

### Contexto
Arrastar componentes da palette para o preview.

### Arquivos a Modificar
- `aurora-vscode/src/PaletteProvider.ts`
- `aurora-vscode/webview/preview.js`

### Passos
1. Implementar drag start na palette
2. Implementar drop zone no preview
3. Processar drop no preview
4. Adicionar componente ao código C#
5. Commit

### Código — Drag and drop
```javascript
// No preview.js
const previewContainer = document.getElementById('preview-container');

previewContainer.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
});

previewContainer.addEventListener('drop', (e) => {
    e.preventDefault();
    const componentType = e.dataTransfer.getData('componentType');
    const dropPosition = { x: e.clientX, y: e.clientY };
    
    vscode.postMessage({
        command: 'addComponent',
        componentType: componentType,
        position: dropPosition
    });
});
```

### Verificação
- [ ] Componentes podem ser arrastados da palette
- [ ] Preview aceita drop
- [ ] Componente é adicionado ao código

### Dependências
- Tarefa 5

---

## Tarefa 7: Implementar reordenação de componentes

### Contexto
Arrastar componentes dentro do preview para reordenar.

### Arquivos a Modificar
- `aurora-vscode/webview/preview.js`
- `aurora-vscode/src/AuroraParser.ts`

### Passos
1. Implementar drag-and-drop interno no preview
2. Detectar nova posição do componente
3. Reordenar no código C#
4. Atualizar preview
5. Commit

### Código — Reorder components
```typescript
static reorderComponent(code: string, componentId: string, newPosition: number): string {
    const components = this.parseComponents(code);
    const componentIndex = components.findIndex(c => c.type === componentId);
    
    if (componentIndex === -1 || componentIndex === newPosition) return code;
    
    // Remover da posição antiga e inserir na nova
    const [movedComponent] = components.splice(componentIndex, 1);
    components.splice(newPosition, 0, movedComponent);
    
    // Reconstruir código com nova ordem
    return this.rebuildCode(code, components);
}
```

### Verificação
- [ ] Componentes podem ser reordenados via drag
- [ ] Código C# reflete nova ordem
- [ ] Preview atualiza corretamente

### Dependências
- Tarefa 6

---

## Tarefa 8: Implementar detecção de conflitos de edição

### Contexto
Evitar conflitos quando código é editado manualmente durante edição visual.

### Arquivos a Modificar
- `aurora-vscode/src/extension.ts`

### Passos
1. Detectar mudanças manuais no editor
2. Pausar sincronização visual durante edição manual
3. Reconciliar mudanças após edição manual
4. Mostrar alerta se houver conflito
5. Commit

### Código — Conflict detection
```typescript
let isManualEdit = false;

const textEditorChangeDisposable = vscode.workspace.onDidChangeTextDocument(event => {
    if (event.contentChanges.length > 0 && !isManualEdit) {
        // Mudança via preview
        isManualEdit = true;
        // Atualizar preview
        setTimeout(() => isManualEdit = false, 100);
    }
});
```

### Verificação
- [ ] Edições manuais não causam conflitos
- [ ] Preview não sobrescreve edições manuais
- [ ] Sistema recupera de conflitos

### Dependências
- Tarefa 7

---

## Tarefa 9: Implementar undo/redo para edições visuais

### Contexto
Suportar undo/redo do VS Code para edições visuais.

### Arquivos a Modificar
- `aurora-vscode/src/extension.ts`

### Passos
1. Usar WorkspaceEdit para mudanças no código
2. Agrupar mudanças relacionadas em um único edit
3. Suportar undo/redo nativo do VS Code
4. Commit

### Código — WorkspaceEdit
```typescript
const edit = new vscode.WorkspaceEdit();
const document = vscode.window.activeTextEditor?.document;
if (!document) return;

const range = new vscode.Range(line, 0, line, lineLength);
edit.replace(document.uri, range, newLine);

await vscode.workspace.applyEdit(edit);
```

### Verificação
- [ ] Edições visuais podem ser desfeitas
- [ ] Undo/redo funciona nativamente
- [ ] Múltiplas edições são agrupadas corretamente

### Dependências
- Tarefa 8

---

## Tarefa 10: Implementar formatação de código automática

### Contexto
Manter formatação consistente após edições visuais.

### Arquivos a Modificar
- `aurora-vscode/src/AuroraParser.ts`

### Passos
1. Implementar formatação para código gerado
2. Respeitar indentação existente
3. Manter estilo de código do projeto
4. Commit

### Código — Code formatting
```typescript
static formatComponentLine(componentType: string, args: string, indent: string): string {
    return `${indent}.${componentType}.Create(${args})`;
}

static detectIndent(code: string): string {
    const lines = code.split('\n');
    for (const line of lines) {
        const match = line.match(/^(\s*)/);
        if (match && match[1].length > 0) {
            return match[1];
        }
    }
    return '    '; // Default 4 spaces
}
```

### Verificação
- [ ] Código gerado segue formatação existente
- [ ] Indentação é consistente
- [ ] Estilo de código é mantido

### Dependências
- Tarefa 9

---

## Tarefa 11: Implementar hot reload para emulador

### Contexto
Integrar hot reload com emulador Android e browser.

### Arquivos a Modificar
- `aurora-vscode/src/SupersetCLI.ts`
- `aurora-sdk/cli/Superset.Cli/Program.cs`

### Passos
1. Adicionar modo watch ao CLI
2. Implementar file watcher no CLI
3. Rebuild e reload em mudanças
4. Comunicar com VS Code via plugin
5. Commit

### Código — Watch mode CLI
```csharp
var watchCommand = new Command("watch", "Watch for changes and hot reload");

watchCommand.SetHandler(async () =>
{
    Console.WriteLine("Watching for changes...");
    
    using var watcher = new FileSystemWatcher(".");
    watcher.Filter = "*.cs";
    watcher.IncludeSubdirectories = true;
    watcher.EnableRaisingEvents = true;
    
    watcher.Changed += async (sender, e) =>
    {
        Console.WriteLine($"File changed: {e.Name}");
        // Rebuild and reload
        await BuildAndReload();
    };
    
    // Keep running
    await Task.Delay(-1);
});
```

### Verificação
- [ ] CLI detecta mudanças de arquivo
- [ ] Rebuild automático funciona
- [ ] Hot reload em emulador funciona

### Dependências
- Tarefa 10

---

## Tarefa 12: Testar hot reload e WYSIWYG completo

### Contexto
Teste completo de todas as funcionalidades de hot reload e edição visual.

### Arquivos a Modificar
- Nenhum (teste manual)

### Passos
1. Testar debouncing durante digitação
2. Testar edição de propriedades no preview
3. Testar drag-and-drop da palette
4. Testar reordenação de componentes
5. Testar seleção visual
6. Testar undo/redo
7. Testar conflitos de edição
8. Testar hot reload em emulador
9. Testar formatação de código
10. Commit

### Verificação
- [ ] Hot reload funciona sem lag
- [ ] Edição visual bidirecional funciona
- [ ] Drag-and-drop funciona
- [ ] Reordenação funciona
- [ ] Seleção visual funciona
- [ ] Undo/redo funciona
- [ ] Conflitos são tratados
- [ ] Hot reload em emulador funciona
- [ ] Formatação é mantida

### Dependências
- Tarefa 11

---

## Resumo de Dependências

```
Tarefa 1 → Tarefa 2 → Tarefa 3 → Tarefa 4 → Tarefa 5 → Tarefa 6 → Tarefa 7 → Tarefa 8 → Tarefa 9 → Tarefa 10 → Tarefa 11 → Tarefa 12
```

## Estratégia de Rollback

Se qualquer fase falhar irreversivelmente:
1. Fases 1-2 (debouncing e comunicação): reverter extension.ts e PreviewPanel.ts
2. Fases 3-4 (edição visual e parser): reverter preview.js e AuroraParser.ts
3. Fases 5-6 (seleção e drag-drop): remover interatividade do preview
4. Fases 7-8 (reordenação e conflitos): reverter lógica de sincronização
5. Fases 9-10 (undo/redo e formatação): reverter WorkspaceEdit e formatting
6. Fases 11-12 (hot reload emulador e testes): remover watch mode do CLI

## Riscos

|| Risco | Mitigação |
||-------|-----------|
|| Parser não consegue reconstruir código complexo | Manter parser simples para MVP, usar Roslyn para versão completa |
|| Performance de hot reload com código grande | Implementar parsing incremental e cache |
|| Conflitos entre edição manual e visual | Sistema de detecção de conflitos com alertas |
|| Drag-and-drop webview limitado | Fallback para click-to-add se drag não funcionar |
|| Hot reload em emulador instável | Implementar sistema de retry e fallback |

## Critérios de Sucesso

1. **Hot Reload < 1s**: Preview atualiza em menos de 1 segundo após mudança no código
2. **Edição Bidirecional**: Mudanças no preview refletem no código instantaneamente
3. **Zero Conflitos**: Sistema detecta e resolve conflitos de edição automaticamente
4. **Formatação Mantida**: Código gerado segue formatação existente do projeto

## Próxima Fase

**Fase 5** — Build pipeline: `superset build` para Android + Web com otimizações.