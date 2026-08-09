import * as vscode from 'vscode';
import { AuroraParser, ComponentInfo } from './AuroraParser';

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
            AuroraPreviewPanel.currentPanel.update();
            return;
        }
        
        const panel = vscode.window.createWebviewPanel(
            AuroraPreviewPanel.viewType,
            'Aurora Preview',
            column || vscode.ViewColumn.Two,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: []
            }
        );
        
        AuroraPreviewPanel.currentPanel = new AuroraPreviewPanel(panel);
    }
    
    private constructor(panel: vscode.WebviewPanel) {
        this._panel = panel;
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        
        this._panel.webview.onDidReceiveMessage(
            message => {
                switch (message.command) {
                    case 'selectComponent':
                        this.onComponentSelected(message.componentId, message.line);
                        break;
                    case 'editProperty':
                        this.onPropertyEdited(message.componentId, message.property, message.value);
                        break;
                    case 'alert':
                        vscode.window.showWarningMessage(message.message);
                        break;
                    case 'moveComponent':
                        this.onComponentMoved(message.componentId, message.newIndex);
                        break;
                    case 'deleteComponent':
                        this.onComponentDeleted(message.componentId);
                        break;
                    case 'addComponent':
                        this.onAddComponent(message.componentType, message.line);
                        break;
                }
            },
            undefined,
            this._disposables
        );
        
        this.update();
    }
    
    public update() {
        const webview = this._panel.webview;
        this._panel.title = 'Aurora Preview';
        
        const editor = vscode.window.activeTextEditor;
        const code = editor?.document.getText() || '';
        
        const components = AuroraParser.parseComponents(code);
        
        this._panel.webview.html = this.getHtmlForWebview(webview, components);
    }
    
    private onComponentSelected(componentId: string, line: number) {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;
        
        const range = new vscode.Range(line - 1, 0, line - 1, 100);
        editor.selection = new vscode.Selection(range.start, range.end);
        editor.revealRange(range);

        vscode.commands.executeCommand('aurora.selectComponent', componentId, line);
    }
    
    private onPropertyEdited(componentId: string, property: string, value: string) {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;
        
        const [, type, indexStr] = componentId.match(/^(\w+)-(\d+)$/) || [];
        const index = parseInt(indexStr);
        if (!type || isNaN(index)) return;
        
        const code = editor.document.getText();
        const updatedCode = AuroraParser.updateProperty(code, type, index, property, value);
        
        if (updatedCode !== code) {
            const edit = new vscode.WorkspaceEdit();
            const fullRange = new vscode.Range(
                editor.document.positionAt(0),
                editor.document.positionAt(code.length)
            );
            edit.replace(editor.document.uri, fullRange, updatedCode);
            
            vscode.workspace.applyEdit(edit).then(success => {
                if (success) {
                    this.update();
                }
            });
        }
    }

    private onComponentMoved(componentId: string, newIndex: number) {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        const code = editor.document.getText();
        const components = AuroraParser.parseComponents(code);
        
        const [, type, indexStr] = componentId.match(/^(\w+)-(\d+)$/) || [];
        const indexInType = parseInt(indexStr);
        if (!type || isNaN(indexInType)) return;

        let matches = 0;
        let globalSourceIndex = -1;
        for (let i = 0; i < components.length; i++) {
            if (components[i].type === type) {
                if (matches === indexInType) {
                    globalSourceIndex = i;
                    break;
                }
                matches++;
            }
        }
        if (globalSourceIndex === -1) return;

        const updatedCode = AuroraParser.reorderComponents(code, globalSourceIndex, newIndex);

        if (updatedCode !== code) {
            const edit = new vscode.WorkspaceEdit();
            const fullRange = new vscode.Range(
                editor.document.positionAt(0),
                editor.document.positionAt(code.length)
            );
            edit.replace(editor.document.uri, fullRange, updatedCode);
            vscode.workspace.applyEdit(edit).then(success => {
                if (success) this.update();
            });
        }
    }

    private onComponentDeleted(componentId: string) {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        const [, type, indexStr] = componentId.match(/^(\w+)-(\d+)$/) || [];
        const index = parseInt(indexStr);
        if (!type || isNaN(index)) return;

        const code = editor.document.getText();
        const updatedCode = AuroraParser.removeComponent(code, type, index);

        const edit = new vscode.WorkspaceEdit();
        const fullRange = new vscode.Range(
            editor.document.positionAt(0),
            editor.document.positionAt(code.length)
        );
        edit.replace(editor.document.uri, fullRange, updatedCode);
        vscode.workspace.applyEdit(edit).then(success => {
            if (success) this.update();
        });
    }

    private onAddComponent(componentType: string, line: number) {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        const code = editor.document.getText();
        const updatedCode = AuroraParser.addComponent(code, componentType, line);

        const edit = new vscode.WorkspaceEdit();
        const fullRange = new vscode.Range(
            editor.document.positionAt(0),
            editor.document.positionAt(code.length)
        );
        edit.replace(editor.document.uri, fullRange, updatedCode);
        vscode.workspace.applyEdit(edit).then(success => {
            if (success) this.update();
        });
    }
    
    private getHtmlForWebview(webview: vscode.Webview, components: ComponentInfo[]): string {
        const componentsHtml = components.map((comp, index) =>
            this.renderComponent(comp, index)
        ).join('\n');
        
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Aurora Preview</title>
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            padding: 20px; 
            margin: 0; 
            background: #1e1e1e; 
            color: #d4d4d4;
        }
        .preview-container {
            max-width: 400px;
            margin: 0 auto;
            background: #252526;
            border-radius: 8px;
            box-shadow: 0 4px 16px rgba(0,0,0,0.4);
            overflow: hidden;
            min-height: 200px;
            border: 1px solid #3e3e42;
        }
        .preview-container.drag-over {
            border: 2px dashed #007acc;
            background: #2d2d30;
        }
        .component { 
            margin: 8px 0; 
            padding: 12px; 
            border: 1px solid #3e3e42; 
            border-radius: 4px; 
            cursor: pointer; 
            transition: border-color 0.2s, background 0.2s; 
            position: relative; 
            background: #2d2d30;
        }
        .component:hover {
            border-color: #007acc;
        }
        .component.selected {
            border-color: #007acc; 
            background: #094771;
            box-shadow: 0 0 0 2px #007acc;
        }
        .component.drag-over {
            border-top: 3px solid #007acc;
        }
        .component.dragging {
            opacity: 0.5;
        }
        .delete-btn {
            position: absolute;
            top: 4px;
            right: 4px;
            background: #e74c3c;
            color: white; 
            border: none; 
            border-radius: 50%; 
            width: 20px; 
            height: 20px; 
            font-size: 12px; 
            line-height: 20px; 
            text-align: center; 
            cursor: pointer; 
            display: none;
        }
        .component:hover .delete-btn {
            display: block;
        }
        .delete-btn:hover {
            background: #c0392b;
        }
        .button { 
            background: #007acc; 
            color: white; 
            padding: 10px 20px; 
            border: none; 
            border-radius: 4px; 
            cursor: pointer; 
            font-size: 14px;
        }
        .text { 
            font-size: 16px; 
            color: #d4d4d4;
        }
        .container { 
            border: 2px dashed #666; 
            padding: 10px; 
            background: #1e1e1e;
            min-height: 40px;
        }
        .input {
            width: 100%;
            padding: 8px;
            border: 1px solid #3e3e42;
            border-radius: 4px;
            font-size: 14px;
            box-sizing: border-box;
            background: #3c3c3c;
            color: #d4d4d4;
        }
        .image {
            background: #333;
            height: 100px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #aaa;
            border-radius: 4px;
        }
        .list {
            background: #1e1e1e;
            padding: 8px;
        }
        .list-item {
            padding: 8px;
            border-bottom: 1px solid #3e3e42;
        }
        .spacer {
            height: 10px;
            background: #3e3e42;
            border-radius: 4px;
        }
        .label {
            font-size: 10px;
            color: #888;
            margin-bottom: 4px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .empty {
            text-align: center;
            padding: 40px;
            color: #888;
        }
        .editable-property {
            border: 1px solid #3e3e42;
            padding: 2px 4px;
            border-radius: 2px;
            background: #3c3c3c;
            color: #d4d4d4;
        }
    </style>
</head>
<body>
    <div class="preview-container" id="preview-container">
        ${components.length > 0 ? componentsHtml : '<div class="empty">No Aurora components found in current file</div>'}
    </div>
    <script>
        const vscode = acquireVsCodeApi();
        
        // Component selection - Visual feedback + sync with inspector
        document.querySelectorAll('.component').forEach(el => {
            el.addEventListener('click', (e) => {
                if (e.target.classList.contains('delete-btn')) return;
                document.querySelectorAll('.component').forEach(c => c.classList.remove('selected'));
                el.classList.add('selected');
                
                const componentId = el.dataset.componentId;
                const line = el.dataset.line;
                vscode.postMessage({
                    command: 'selectComponent',
                    componentId: componentId,
                    line: parseInt(line)
                });
            });
        });
        
        // Delete buttons
        document.querySelectorAll('.delete-btn').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                const componentId = el.dataset.componentId;
                vscode.postMessage({
                    command: 'deleteComponent',
                    componentId: componentId
                });
            });
        });
        
        // Property editing
        document.querySelectorAll('.editable-property').forEach(el => {
            el.addEventListener('change', (e) => {
                const componentId = el.dataset.componentId;
                const property = el.dataset.property;
                const value = e.target.value;
                vscode.postMessage({
                    command: 'editProperty',
                    componentId: componentId,
                    property: property,
                    value: value
                });
            });
        });
        
        // Drag and drop from palette (external)
        const previewContainer = document.getElementById('preview-container');
        
        previewContainer.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            previewContainer.classList.add('drag-over');
        });
        
        previewContainer.addEventListener('dragleave', (e) => {
            e.preventDefault();
            previewContainer.classList.remove('drag-over');
        });
        
        previewContainer.addEventListener('drop', (e) => {
            e.preventDefault();
            previewContainer.classList.remove('drag-over');
            const componentType = e.dataTransfer.getData('componentType');
            if (componentType) {
                const dropIndex = Math.floor(e.clientY / 80);
                vscode.postMessage({
                    command: 'addComponent',
                    componentType: componentType,
                    line: dropIndex
                });
            }
        });
        
        // Internal drag and drop for reordering
        let dragSource = null;
        
        document.querySelectorAll('.component').forEach(el => {
            el.setAttribute('draggable', 'true');
            
            el.addEventListener('dragstart', (e) => {
                dragSource = el;
                el.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', el.dataset.componentId);
            });
            
            el.addEventListener('dragend', (e) => {
                el.classList.remove('dragging');
                document.querySelectorAll('.component').forEach(c => c.classList.remove('drag-over'));
                dragSource = null;
            });
            
            el.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                document.querySelectorAll('.component').forEach(c => c.classList.remove('drag-over'));
                if (el !== dragSource) {
                    el.classList.add('drag-over');
                }
            });
            
            el.addEventListener('dragleave', (e) => {
                el.classList.remove('drag-over');
            });
            
            el.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();
                document.querySelectorAll('.component').forEach(c => c.classList.remove('drag-over'));
                
                if (dragSource && el !== dragSource) {
                    const sourceId = dragSource.dataset.componentId;
                    const targetIndex = Array.from(document.querySelectorAll('.component')).indexOf(el);
                    vscode.postMessage({
                        command: 'moveComponent',
                        componentId: sourceId,
                        newIndex: targetIndex
                    });
                }
            });
        });
    </script>
</body>
</html>`;
    }
    
    private renderComponent(component: ComponentInfo, index: number): string {
        const properties = AuroraParser.getProperties(component.type, component.arguments);
        const mainProperty = properties.find(p => p.type === 'string')?.value || component.type;
        
        let html = '';
        
        switch (component.type) {
            case 'Button':
                html = `<div class="component" data-component-id="${component.type}-${index}" data-line="${component.line}">
                    <button class="delete-btn" data-component-id="${component.type}-${index}">×</button>
                    <div class="label">Button</div>
                    <button class="button">${mainProperty}</button>
                </div>`;
                break;
            case 'Text':
                html = `<div class="component" data-component-id="${component.type}-${index}" data-line="${component.line}">
                    <button class="delete-btn" data-component-id="${component.type}-${index}">×</button>
                    <div class="label">Text</div>
                    <div class="text editable-property" contenteditable="true" data-component-id="${component.type}-${index}" data-property="Content">${mainProperty}</div>
                </div>`;
                break;
            case 'Container':
                html = `<div class="component" data-component-id="${component.type}-${index}" data-line="${component.line}">
                    <button class="delete-btn" data-component-id="${component.type}-${index}">×</button>
                    <div class="label">Container</div>
                    <div class="container">
                        <span style="color: #999; font-style: italic;">Children components</span>
                    </div>
                </div>`;
                break;
            case 'Input':
                html = `<div class="component" data-component-id="${component.type}-${index}" data-line="${component.line}">
                    <button class="delete-btn" data-component-id="${component.type}-${index}">×</button>
                    <div class="label">Input</div>
                    <input class="input" type="text" placeholder="${mainProperty}" />
                </div>`;
                break;
            case 'Image':
                html = `<div class="component" data-component-id="${component.type}-${index}" data-line="${component.line}">
                    <button class="delete-btn" data-component-id="${component.type}-${index}">×</button>
                    <div class="label">Image</div>
                    <div class="image">${mainProperty || 'Image'}</div>
                </div>`;
                break;
            case 'List':
                html = `<div class="component" data-component-id="${component.type}-${index}" data-line="${component.line}">
                    <button class="delete-btn" data-component-id="${component.type}-${index}">×</button>
                    <div class="label">List</div>
                    <div class="list">
                        <div class="list-item">Item 1</div>
                        <div class="list-item">Item 2</div>
                        <div class="list-item">Item 3</div>
                    </div>
                </div>`;
                break;
            case 'Spacer':
                html = `<div class="component" data-component-id="${component.type}-${index}" data-line="${component.line}">
                    <button class="delete-btn" data-component-id="${component.type}-${index}">×</button>
                    <div class="label">Spacer</div>
                    <div class="spacer"></div>
                </div>`;
                break;
            default:
                html = `<div class="component" data-component-id="${component.type}-${index}" data-line="${component.line}">
                    <button class="delete-btn" data-component-id="${component.type}-${index}">×</button>
                    <div class="label">${component.type}</div>
                    <div>${mainProperty}</div>
                </div>`;
        }
        
        return html;
    }
    
    public dispose() {
        AuroraPreviewPanel.currentPanel = undefined;
        this._panel.dispose();
        this._disposables.forEach(d => d.dispose());
    }
}