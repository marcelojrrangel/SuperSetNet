import * as vscode from 'vscode';
import { AuroraPaletteProvider } from './PaletteProvider';
import { AuroraInspectorProvider } from './InspectorProvider';
import { AuroraPreviewPanel } from './PreviewPanel';
import { SupersetCLI } from './SupersetCLI';
import { AuroraParser } from './AuroraParser';
import { PropertyItem } from './PropertyItem';

let inspectorProvider: AuroraInspectorProvider;
let previewUpdateTimeout: NodeJS.Timeout;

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

    const paletteProvider = new AuroraPaletteProvider();
    vscode.window.registerTreeDataProvider('auroraPalette', paletteProvider);

    inspectorProvider = new AuroraInspectorProvider();
    vscode.window.registerTreeDataProvider('auroraInspector', inspectorProvider);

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

    const selectComponentCommand = vscode.commands.registerCommand('aurora.selectComponent', (componentId: string, line: number) => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        const code = editor.document.getText();
        const components = AuroraParser.parseComponents(code);

        const selected = components.find(c => {
            const matches = code.match(new RegExp(c.type + '\\\\.Create\\\\(', 'g'));
            const firstMatch = matches ? code.indexOf(matches[0]) : -1;
            return firstMatch !== -1 && firstMatch <= code.indexOf(c.type + '.Create');
        });

        const comp = selected || components[0];
        if (comp) {
            showComponentProperties(comp.type, comp.arguments);

            const range = new vscode.Range(line - 1, 0, line - 1, 100);
            editor.selection = new vscode.Selection(range.start, range.end);
            editor.revealRange(range);
        }
    });

    const debouncedUpdate = debounce(() => {
        const editor = vscode.window.activeTextEditor;
        if (editor && editor.document.languageId === 'csharp') {
            AuroraPreviewPanel.currentPanel?.update();
            updateInspector(editor.document.getText());
        }
    }, 300);

    const documentChangeDisposable = vscode.workspace.onDidChangeTextDocument(event => {
        if (event.document.languageId === 'csharp') {
            debouncedUpdate();
        }
    });

    const cursorChangeDisposable = vscode.window.onDidChangeTextEditorSelection(event => {
        if (event.textEditor.document.languageId === 'csharp') {
            updateInspectorForSelection(event.textEditor.document, event.selections[0]);
        }
    });

    context.subscriptions.push(
        showPreviewCommand,
        buildCommand,
        runCommand,
        initCommand,
        selectComponentCommand,
        documentChangeDisposable,
        cursorChangeDisposable
    );
}

function updateInspector(code: string) {
    const components = AuroraParser.parseComponents(code);
    if (components.length > 0) {
        showComponentProperties(components[0].type, components[0].arguments);
    } else {
        inspectorProvider.refresh(undefined, []);
    }
}

function showComponentProperties(componentType: string, argumentsStr: string) {
    const properties = AuroraParser.getProperties(componentType, argumentsStr);
    const propertyItems = properties.map(prop =>
        new PropertyItem(prop.name, prop.value, prop.type !== 'readonly')
    );
    inspectorProvider.refresh(componentType, propertyItems);
}

function updateInspectorForSelection(document: vscode.TextDocument, selection: vscode.Selection) {
    const code = document.getText();
    const cursorLine = selection.active.line + 1;
    const components = AuroraParser.parseComponents(code);

    const selectedComponent = components.find(comp => comp.line === cursorLine) || components[0];

    if (selectedComponent) {
        showComponentProperties(selectedComponent.type, selectedComponent.arguments);
    }
}

export function deactivate() {
    console.log('Aurora Builder extension is now deactivated!');
    AuroraPreviewPanel.currentPanel?.dispose();
}