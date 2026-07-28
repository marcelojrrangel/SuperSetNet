import * as vscode from 'vscode';
import { AuroraPaletteProvider } from './PaletteProvider';
import { AuroraInspectorProvider } from './InspectorProvider';
import { AuroraPreviewPanel } from './PreviewPanel';
import { SupersetCLI } from './SupersetCLI';
import { AuroraParser } from './AuroraParser';
import { PropertyItem } from './PropertyItem';

let inspectorProvider: AuroraInspectorProvider;
let previewUpdateTimeout: NodeJS.Timeout;

// Debounce function to prevent excessive parsing during typing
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

export function activate(context: vscode.ExtensionContext) {
    console.log('Aurora Builder extension is now active!');
    
    // Register palette view
    const paletteProvider = new AuroraPaletteProvider();
    vscode.window.registerTreeDataProvider('auroraPalette', paletteProvider);
    
    // Register inspector view
    inspectorProvider = new AuroraInspectorProvider();
    vscode.window.registerTreeDataProvider('auroraInspector', inspectorProvider);
    
    // Register commands
    const showPreviewCommand = vscode.commands.registerCommand('aurora.showPreview', () => {
        AuroraPreviewPanel.createOrShow();
    });
    
    const buildCommand = vscode.commands.registerCommand('aurora.build', () => {
        SupersetCLI.build();
    });
    
    const runCommand = vscode.commands.registerCommand('aurora.run', () => {
        SupersetCLI.run();
    });
    
    const initCommand = vscode.commands.registerCommand('aurora.init', async () => {
        const name = await vscode.window.showInputBox({
            prompt: 'Enter project name',
            placeHolder: 'MyAuroraApp'
        });
        
        if (name) {
            SupersetCLI.init(name);
        }
    });
    
    // Debounced update function for better performance
    const debouncedUpdate = debounce(() => {
        const editor = vscode.window.activeTextEditor;
        if (editor && editor.document.languageId === 'csharp') {
            AuroraPreviewPanel.currentPanel?.update();
            updateInspector(editor.document.getText());
        }
    }, 300); // 300ms debounce delay
    
    // Register document change listener for preview updates with debouncing
    const documentChangeDisposable = vscode.workspace.onDidChangeTextDocument(event => {
        if (event.document.languageId === 'csharp') {
            debouncedUpdate();
        }
    });
    
    // Register cursor change listener for component selection
    const cursorChangeDisposable = vscode.window.onDidChangeTextEditorSelection(event => {
        if (event.textEditor.document.languageId === 'csharp') {
            updateInspectorForSelection(event.textEditor.document, event.selections[0]);
        }
    });
    
    // Add disposables to context
    context.subscriptions.push(
        showPreviewCommand,
        buildCommand,
        runCommand,
        initCommand,
        documentChangeDisposable,
        cursorChangeDisposable
    );
}

function updateInspector(code: string) {
    const components = AuroraParser.parseComponents(code);
    if (components.length > 0) {
        const firstComponent = components[0];
        const properties = AuroraParser.getProperties(firstComponent.type, firstComponent.arguments);
        const propertyItems = properties.map(prop => 
            new PropertyItem(prop.name, prop.value, prop.type !== 'readonly')
        );
        inspectorProvider.refresh(propertyItems);
    } else {
        inspectorProvider.refresh([]);
    }
}

function updateInspectorForSelection(document: vscode.TextDocument, selection: vscode.Selection) {
    const code = document.getText();
    const offset = document.offsetAt(selection.active);
    const components = AuroraParser.parseComponents(code);
    
    // Find component at cursor position
    const selectedComponent = components.find(comp => {
        const componentStart = code.indexOf(`${comp.type}.Create`, Math.max(0, offset - 100));
        return componentStart !== -1 && componentStart <= offset;
    });
    
    if (selectedComponent) {
        const properties = AuroraParser.getProperties(selectedComponent.type, selectedComponent.arguments);
        const propertyItems = properties.map(prop => 
            new PropertyItem(prop.name, prop.value, prop.type !== 'readonly')
        );
        inspectorProvider.refresh(propertyItems);
    }
}

export function deactivate() {
    console.log('Aurora Builder extension is now deactivated!');
    AuroraPreviewPanel.currentPanel?.dispose();
}