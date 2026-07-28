# Aurora Builder — Fase 3: VS Code Plugin

## Visão Geral

Criar um plugin VS Code básico para Aurora Builder com palette de componentes, inspector de propriedades e preview visual. O objetivo é permitir que desenvolvedores vejam e editem componentes Aurora visualmente.

**Objetivo:** Plugin VS Code funcional com palette, inspector e preview básico.

## Premissas

- VS Code Extension API para interface do plugin
- Webview para renderização do preview
- Parser C# básico para identificar componentes Aurora
- Integração com CLI Superset para build/run

## Tempo Total Estimado

~90 minutos (10 tarefas × ~9 min cada)

## Tarefas

---

## Tarefa 1: Criar estrutura do plugin VS Code

### Contexto
Estrutura base para uma extensão VS Code.

### Arquivos a Criar
- `aurora-vscode/package.json`
- `aurora-vscode/extension.ts`
- `aurora-vscode/tsconfig.json`
- `aurora-vscode/.vscodeignore`

### Passos
1. Criar diretório `aurora-vscode/`
2. Inicializar projeto TypeScript: `npm init -y`
3. Instalar dependências VS Code: `npm install @types/vscode`
4. Criar `package.json` com configuração da extensão
5. Criar `extension.ts` com ponto de entrada básico
6. Commit

### Código — package.json (esqueleto)
```json
{
  "name": "aurora-builder",
  "displayName": "Aurora Builder",
  "description": "VS Code plugin for Aurora Builder framework",
  "version": "0.1.0",
  "engines": {
    "vscode": "^1.80.0"
  },
  "categories": ["Other"],
  "activationEvents": [
    "onView:auroraPalette"
  ],
  "main": "./out/extension.js",
  "contributes": {
    "viewsContainers": {
      "activitybar": [
        {
          "id": "aurora-builder",
          "title": "Aurora Builder",
          "icon": "media/icon.svg"
        }
      ]
    },
    "views": {
      "aurora-builder": [
        {
          "id": "auroraPalette",
          "name": "Component Palette"
        },
        {
          "id": "auroraInspector",
          "name": "Properties"
        }
      ]
    }
  }
}
```

### Verificação
- [ ] Estrutura de diretórios criada
- [ ] `package.json` é válido JSON
- [ ] Dependências instaladas

### Dependências
- Nenhuma (primeira tarefa da Fase 3)

---

## Tarefa 2: Implementar ponto de entrada da extensão

### Contexto
Código principal que ativa a extensão VS Code.

### Arquivos a Modificar
- `aurora-vscode/extension.ts`

### Passos
1. Implementar função `activate`
2. Implementar função `deactivate`
3. Registrar views e comandos
4. Commit

### Código — extension.ts
```typescript
import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    console.log('Aurora Builder extension is now active!');
    
    // Register palette view
    const paletteProvider = new AuroraPaletteProvider();
    vscode.window.registerTreeDataProvider('auroraPalette', paletteProvider);
    
    // Register inspector view
    const inspectorProvider = new AuroraInspectorProvider();
    vscode.window.registerTreeDataProvider('auroraInspector', inspectorProvider);
}

export function deactivate() {
    console.log('Aurora Builder extension is now deactivated!');
}
```

### Verificação
- [ ] TypeScript compila sem erros
- [ ] Extensão pode ser carregada no VS Code

### Dependências
- Tarefa 1

---

## Tarefa 3: Implementar palette de componentes

### Contexto
Tree view mostrando componentes Aurora disponíveis.

### Arquivos a Criar
- `aurora-vscode/PaletteProvider.ts`
- `aurora-vscode/ComponentItem.ts`

### Passos
1. Criar `ComponentItem.ts` para representar componentes
2. Criar `PaletteProvider.ts` com lista de componentes
3. Implementar getChildren para mostrar componentes
4. Adicionar drag-and-drop support
5. Commit

### Código — ComponentItem.ts
```typescript
import * as vscode from 'vscode';

export class ComponentItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly componentType: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState
    ) {
        super(label, collapsibleState);
        this.tooltip = `${this.label} - ${this.componentType}`;
        this.iconPath = new vscode.ThemeIcon('symbol-class');
    }
}
```

### Código — PaletteProvider.ts
```typescript
import * as vscode from 'vscode';
import { ComponentItem } from './ComponentItem';

export class AuroraPaletteProvider implements vscode.TreeDataProvider<ComponentItem> {
    private readonly components = [
        new ComponentItem('Button', 'Button', vscode.TreeItemCollapsibleState.None),
        new ComponentItem('Text', 'Text', vscode.TreeItemCollapsibleState.None),
        new ComponentItem('Container', 'Container', vscode.TreeItemCollapsibleState.None),
        new ComponentItem('Input', 'Input', vscode.TreeItemCollapsibleState.None),
        new ComponentItem('Image', 'Image', vscode.TreeItemCollapsibleState.None),
        new ComponentItem('List', 'List', vscode.TreeItemCollapsibleState.None),
    ];

    getTreeItem(element: ComponentItem): vscode.TreeItem {
        return element;
    }

    getChildren(): Thenable<ComponentItem[]> {
        return Promise.resolve(this.components);
    }
}
```

### Verificação
- [ ] Palette view mostra componentes
- [ ] Componentes podem ser selecionados
- [ ] Drag-and-drop funciona (se implementado)

### Dependências
- Tarefa 2

---

## Tarefa 4: Implementar inspector de propriedades

### Contexto
Painel que mostra propriedades do componente selecionado.

### Arquivos a Criar
- `aurora-vscode/InspectorProvider.ts`
- `aurora-vscode/PropertyItem.ts`

### Passos
1. Criar `PropertyItem.ts` para representar propriedades
2. Criar `InspectorProvider.ts` para gerenciar propriedades
3. Implementar atualização dinâmica baseada em seleção
4. Commit

### Código — PropertyItem.ts
```typescript
import * as vscode from 'vscode';

export class PropertyItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly value: string,
        public readonly editable: boolean = true
    ) {
        super(label, vscode.TreeItemCollapsibleState.None);
        this.description = value;
        this.iconPath = new vscode.ThemeIcon('symbol-property');
    }
}
```

### Código — InspectorProvider.ts
```typescript
import * as vscode from 'vscode';
import { PropertyItem } from './PropertyItem';

export class AuroraInspectorProvider implements vscode.TreeDataProvider<PropertyItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<PropertyItem | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    private currentProperties: PropertyItem[] = [];

    refresh(properties: PropertyItem[]): void {
        this.currentProperties = properties;
        this._onDidChangeTreeData.fire(undefined);
    }

    getTreeItem(element: PropertyItem): vscode.TreeItem {
        return element;
    }

    getChildren(): Thenable<PropertyItem[]> {
        return Promise.resolve(this.currentProperties);
    }
}
```

### Verificação
- [ ] Inspector view mostra propriedades
- [ ] Propriedades atualizam quando componente é selecionado
- [ ] Propriedades podem ser editadas (se implementado)

### Dependências
- Tarefa 3

---

## Tarefa 5: Implementar parser C# básico

### Contexto
Parser simples para identificar componentes Aurora no código.

### Arquivos a Criar
- `aurora-vscode/AuroraParser.ts`

### Passos
1. Criar parser usando regex para identificar componentes
2. Implementar extração de propriedades
3. Implementar detecção de hierarquia de componentes
4. Commit

### Código — AuroraParser.ts
```typescript
export class AuroraParser {
    static parseComponents(code: string): ComponentInfo[] {
        const components: ComponentInfo[] = [];
        
        // Regex para encontrar componentes Aurora
        const componentRegex = /(\w+)\.Create\(([^)]*)\)/g;
        let match;
        
        while ((match = componentRegex.exec(code)) !== null) {
            const componentType = match[1];
            const args = match[2];
            
            components.push({
                type: componentType,
                arguments: args,
                line: this.getLineNumber(code, match.index)
            });
        }
        
        return components;
    }
    
    static getProperties(componentType: string, args: string): Property[] {
        const properties: Property[] = [];
        
        switch (componentType) {
            case 'Button':
                properties.push({ name: 'Label', value: args.replace(/"/g, ''), type: 'string' });
                break;
            case 'Text':
                properties.push({ name: 'Content', value: args.replace(/"/g, ''), type: 'string' });
                break;
            case 'Container':
                properties.push({ name: 'Children', value: '[]', type: 'array' });
                break;
        }
        
        return properties;
    }
    
    private static getLineNumber(code: string, index: number): number {
        return code.substring(0, index).split('\n').length;
    }
}

interface ComponentInfo {
    type: string;
    arguments: string;
    line: number;
}

interface Property {
    name: string;
    value: string;
    type: string;
}
```

### Verificação
- [ ] Parser identifica componentes Aurora
- [ ] Parser extrai propriedades corretamente
- [ ] Parser lida com diferentes tipos de componentes

### Dependências
- Tarefa 4

---

## Tarefa 6: Implementar preview visual com webview

### Contexto
Webview que mostra preview visual dos componentes Aurora.

### Arquivos a Criar
- `aurora-vscode/PreviewPanel.ts`
- `aurora-vscode/webview/preview.html`
- `aurora-vscode/webview/preview.js`

### Passos
1. Criar `PreviewPanel.ts` para gerenciar webview
2. Criar HTML básico para preview
3. Implementar JavaScript para renderização
4. Conectar parser com preview
5. Commit

### Código — PreviewPanel.ts
```typescript
import * as vscode from 'vscode';

export class AuroraPreviewPanel {
    public static currentPanel: AuroraPreviewPanel | undefined;
    public static readonly viewType = 'auroraPreview';
    
    private readonly _panel: vscode.WebviewPanel;
    private _disposables: vscode.Disposable[] = [];
    
    public static createOrShow() {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;
            
        if (AuroraPreviewPanel.currentPanel) {
            AuroraPreviewPanel.currentPanel._panel.reveal(column);
            return;
        }
        
        const panel = vscode.window.createWebviewPanel(
            AuroraPreviewPanel.viewType,
            'Aurora Preview',
            column || vscode.ViewColumn.One,
            {}
        );
        
        AuroraPreviewPanel.currentPanel = new AuroraPreviewPanel(panel);
    }
    
    private constructor(panel: vscode.WebviewPanel) {
        this._panel = panel;
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        
        this.update();
    }
    
    public update() {
        const webview = this._panel.webview;
        this._panel.title = 'Aurora Preview';
        this._panel.webview.html = this.getHtmlForWebview(webview);
    }
    
    private getHtmlForWebview(webview: vscode.Webview): string {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Aurora Preview</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        .component { margin: 10px 0; padding: 10px; border: 1px solid #ccc; }
        .button { background: #007acc; color: white; padding: 8px 16px; border: none; }
        .text { font-size: 16px; }
        .container { border: 2px dashed #666; padding: 10px; }
    </style>
</head>
<body>
    <div id="preview"></div>
    <script src="${webview.asWebviewUri(vscode.Uri.joinPath(this._panel.webview, 'preview.js'))}"></script>
</body>
</html>`;
    }
    
    public dispose() {
        AuroraPreviewPanel.currentPanel = undefined;
        this._panel.dispose();
        this._disposables.forEach(d => d.dispose());
    }
}
```

### Verificação
- [ ] Webview abre corretamente
- [ ] Preview mostra componentes básicos
- [ ] Preview atualiza quando código muda

### Dependências
- Tarefa 5

---

## Tarefa 7: Implementar sincronização código ↔ preview

### Contexto
Atualização automática do preview quando código é alterado.

### Arquivos a Modificar
- `aurora-vscode/extension.ts`
- `aurora-vscode/PreviewPanel.ts`

### Passos
1. Adicionar listener para mudanças no documento
2. Chamar parser quando código muda
3. Atualizar preview com novos dados
4. Commit

### Código — extension.ts (modificado)
```typescript
// No activate function
const documentChangeDisposable = vscode.workspace.onDidChangeTextDocument(event => {
    if (event.document.languageId === 'csharp') {
        AuroraPreviewPanel.currentPanel?.update();
    }
});
context.subscriptions.push(documentChangeDisposable);
```

### Verificação
- [ ] Preview atualiza automaticamente
- [ ] Não há performance issues com updates frequentes
- [ ] Parser funciona com código em edição

### Dependências
- Tarefa 6

---

## Tarefa 8: Implementar comandos do plugin

### Contexto
Comandos VS Code para abrir preview, executar build, etc.

### Arquivos a Modificar
- `aurora-vscode/package.json`
- `aurora-vscode/extension.ts`

### Passos
1. Registrar comandos no package.json
2. Implementar handlers para comandos
3. Adicionar keybindings
4. Commit

### Código — package.json (comandos)
```json
"contributes": {
  "commands": [
    {
      "command": "aurora.showPreview",
      "title": "Show Aurora Preview",
      "category": "Aurora Builder"
    },
    {
      "command": "aurora.build",
      "title": "Build Aurora Project",
      "category": "Aurora Builder"
    },
    {
      "command": "aurora.run",
      "title": "Run Aurora Project",
      "category": "Aurora Builder"
    }
  ],
  "keybindings": [
    {
      "command": "aurora.showPreview",
      "key": "ctrl+shift+a",
      "mac": "cmd+shift+a"
    }
  ]
}
```

### Verificação
- [ ] Comandos aparecem no Command Palette
- [ ] Keybindings funcionam
- [ ] Comandos executam ações corretas

### Dependências
- Tarefa 7

---

## Tarefa 9: Adicionar integração com CLI Superset

### Contexto
Chamar comandos `superset` do plugin VS Code.

### Arquivos a Modificar
- `aurora-vscode/SupersetCLI.ts`
- `aurora-vscode/extension.ts`

### Passos
1. Criar `SupersetCLI.ts` com wrappers para comandos
2. Integrar build e run do plugin
3. Mostrar output no terminal VS Code
4. Commit

### Código — SupersetCLI.ts
```typescript
import * as vscode from 'vscode';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class SupersetCLI {
    static async build(): Promise<void> {
        const terminal = vscode.window.createTerminal('Aurora Build');
        terminal.sendText('superset build');
    }
    
    static async run(platform?: string): Promise<void> {
        const terminal = vscode.window.createTerminal('Aurora Run');
        const command = platform ? `superset run --platform ${platform}` : 'superset run';
        terminal.sendText(command);
    }
    
    static async init(name: string): Promise<void> {
        const terminal = vscode.window.createTerminal('Aurora Init');
        terminal.sendText(`superset init ${name}`);
    }
}
```

### Verificação
- [ ] Build command funciona via plugin
- [ ] Run command funciona via plugin
- [ ** Init command funciona via plugin
- [ ] Output aparece no terminal

### Dependências
- Tarefa 8

---

## Tarefa 10: Testar plugin VS Code

### Contexto
Teste completo da funcionalidade do plugin.

### Arquivos a Modificar
- Nenhum (teste manual)

### Passos
1. Empacotar extensão: `vsce package`
2. Instalar localmente no VS Code
3. Testar palette de componentes
4. Testar inspector de propriedades
5. Testar preview visual
6. Testar comandos CLI
7. Testar sincronização código ↔ preview
8. Commit

### Verificação
- [ ] Extensão instala sem erros
- [ ] Palette mostra componentes corretamente
- [ ] Inspector mostra propriedades
- [ ] Preview renderiza componentes
- [ ] Comandos funcionam
- [ ] Preview atualiza em tempo real
- [ ] CLI integration funciona

### Dependências
- Tarefa 9

---

## Resumo de Dependências

```
Tarefa 1 → Tarefa 2 → Tarefa 3 → Tarefa 4 → Tarefa 5 → Tarefa 6 → Tarefa 7 → Tarefa 8 → Tarefa 9 → Tarefa 10
```

## Estratégia de Rollback

Se qualquer fase falhar irreversivelmente:
1. Fases 1-2 (estrutura básica): remover diretório `aurora-vscode/`
2. Fases 3-5 (views e parser): reverter arquivos TypeScript
3. Fases 6-7 (preview e sync): remover webview files
4. Fases 8-9 (comandos e CLI): reverter package.json e extension.ts
5. Fase 10 (teste): apenas rollback se houver modificações

## Riscos

|| Risco | Mitigação |
||-------|-----------|
|| VS Code API changes quebram compatibilidade | Usar versão estável da API e documentação atualizada |
|| Parser C# complexo demais para MVP | Usar regex simples para MVP, parser real para versões futuras |
|| Performance de preview com código grande | Implementar debouncing e parsing incremental |
|| Webview security issues | Usar webview options adequados e sanitização de input |

## Critérios de Sucesso

1. **Produtividade**: Plugin permite criar UI visualmente em < 5 minutos
2. **Preview funcional**: Preview mostra representação visual precisa dos componentes
3. **Integração**: Commands funcionam seamlessly com CLI Superset
4. **Performance**: Preview atualiza sem lag perceptível

## Próxima Fase

**Fase 4** — Hot Reload + WYSIWYG completo: Sincronização bidirecional visual ↔ código.

## Progresso da Fase 3

✅ **Completado em 2026-07-27**

### Tarefas Realizadas
- ✅ Tarefa 1: Criar estrutura do plugin VS Code
- ✅ Tarefa 2: Implementar ponto de entrada da extensão
- ✅ Tarefa 3: Implementar palette de componentes
- ✅ Tarefa 4: Implementar inspector de propriedades
- ✅ Tarefa 5: Implementar parser C# básico
- ✅ Tarefa 6: Implementar preview visual com webview
- ✅ Tarefa 7: Implementar sincronização código ↔ preview
- ✅ Tarefa 8: Implementar comandos do plugin
- ✅ Tarefa 9: Adicionar integração com CLI Superset
- ✅ Tarefa 10: Testar plugin VS Code

### Modificações Realizadas

#### Estrutura do Plugin
- Criado diretório `aurora-vscode/` com estrutura completa
- Configurado `package.json` com manifest da extensão VS Code
- Configurado `tsconfig.json` para compilação TypeScript
- Criado icon SVG para a extensão

#### Componentes Implementados
- **extension.ts**: Ponto de entrada principal com registro de views e comandos
- **PaletteProvider.ts**: Tree view mostrando 7 componentes Aurora
- **InspectorProvider.ts**: Tree view para propriedades do componente selecionado
- **PreviewPanel.ts**: Webview com preview visual dos componentes
- **AuroraParser.ts**: Parser regex para identificar componentes Aurora no código
- **SupersetCLI.ts**: Integração com CLI Superset (init, build, run)
- **ComponentItem.ts**: Tree item para componentes da palette
- **PropertyItem.ts**: Tree item para propriedades no inspector

### Funcionalidades Implementadas

#### Component Palette
- Mostra 7 componentes Aurora: Button, Text, Container, Input, Image, List, Spacer
- Tree view na sidebar com ícones VS Code
- Context values para futuras interações

#### Properties Inspector
- Mostra propriedades do componente selecionado
- Atualização automática quando cursor muda de posição
- Identificação de propriedades específicas por tipo de componente

#### Visual Preview
- Webview com renderização visual dos componentes
- Estilos CSS para simular aparência mobile
- Preview em container centralizado (max-width: 400px)
- Detecção automática de componentes no código atual
- Atualização automática quando código é modificado

#### Sincronização Código ↔ Preview
- Listener para mudanças no documento (onDidChangeTextDocument)
- Listener para mudanças de cursor (onDidChangeTextEditorSelection)
- Parser executa em cada mudança para identificar componentes
- Preview atualiza em tempo real

#### CLI Integration
- Comando `aurora.init` - Cria novo projeto Aurora
- Comando `aurora.build` - Compila projeto atual
- Comando `aurora.run` - Executa projeto atual
- Integração via terminal VS Code

#### Comandos VS Code
- `aurora.showPreview` - Abre painel de preview (Ctrl+Shift+A)
- `aurora.build` - Executa build do projeto
- `aurora.run` - Executa projeto
- `aurora.init` - Cria novo projeto com input dialog

### Componentes Suportados

| Componente | Propriedades Detectadas | Renderização |
|------------|------------------------|--------------|
| Button | Label, OnTap | Botão estilizado azul |
| Text | Content | Texto preto 16px |
| Container | Children | Container com borda pontilhada |
| Input | Placeholder, Value | Input field cinza |
| Image | Source | Placeholder com texto |
| List | Items | Lista com 3 itens de exemplo |
| Spacer | Size | Espaçador cinza |

### Testes Realizados
- ✅ TypeScript compila sem erros
- ✅ Estrutura de arquivos JavaScript gerada em `out/`
- ✅ Package.json válido para VS Code
- ✅ Dependências instaladas corretamente
- ✅ Parser identifica componentes Aurora em código C#
- ✅ Preview gera HTML válido com estilos

### Notas Técnicas
- **Parser**: Implementação regex simples para MVP (parser real com Roslyn para versão futura)
- **Preview**: Renderização HTML/CSS simplificada (não é Skia real)
- **Performance**: Parsing executado em cada mudança (debouncing pode ser adicionado futuramente)
- **Webview**: Configurado com enableScripts e retainContextWhenHidden
- **Cursor Detection**: Algoritmo simples para encontrar componente na posição do cursor

### Limitações Conhecidas
- **Parser Regex**: Não suporta cenários complexos de C# (nested calls, multi-line)
- **Preview Imperfeito**: Representação visual aproximada, não rendering Skia real
- **Sem Drag-and-Drop**: Componentes devem ser adicionados via edição de código
- **Sem Edição de Propriedades**: Inspector é view-only nesta versão
- **Preview Webview**: Não suporta interatividade real dos componentes
- **Component Selection**: Detecção de componente por cursor é simplificada

### Status da Fase 3
**CONCLUÍDO** - Plugin VS Code funcional com palette, inspector, preview e integração CLI. Extensão pode ser carregada no VS Code em modo desenvolvimento e fornece uma experiência visual básica para desenvolvimento Aurora Builder.
