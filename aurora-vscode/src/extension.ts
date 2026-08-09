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

    const buildAndroidCommand = vscode.commands.registerCommand('aurora.buildAndroid', () => {
        SupersetCLI.build('android');
    });

    const buildWebCommand = vscode.commands.registerCommand('aurora.buildWeb', () => {
        SupersetCLI.build('web');
    });

    const buildAllCommand = vscode.commands.registerCommand('aurora.buildAll', () => {
        SupersetCLI.build('all');
    });

    const runCommand = vscode.commands.registerCommand('aurora.run', () => {
        SupersetCLI.run();
    });

    const runPlatformCommand = vscode.commands.registerCommand('aurora.runPlatform', async () => {
        const platform = await vscode.window.showQuickPick(['android', 'web', 'desktop'], {
            placeHolder: 'Select target platform to run'
        });
        if (platform) {
            SupersetCLI.run(platform);
        }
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

    const selectComponentCommand = vscode.commands.registerCommand('aurora.selectComponent', (componentId: string, line?: number) => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        const code = editor.document.getText();
        const components = AuroraParser.parseComponents(code);

        let comp: any = undefined;
        if (componentId) {
            const [, type, indexStr] = componentId.match(/^(\w+)-(\d+)$/) || [];
            const index = parseInt(indexStr);
            if (type && !isNaN(index)) {
                const matches = components.filter(c => c.type === type);
                comp = matches[index];
            }
        }
        if (!comp && line) {
            comp = components.find(c => c.line === line);
        }

        if (comp) {
            showComponentProperties(comp.type, comp.arguments);

            const targetLine = Math.max(0, comp.line - 1);
            if (targetLine < editor.document.lineCount) {
                const range = new vscode.Range(targetLine, 0, targetLine, editor.document.lineAt(targetLine).text.length);
                editor.selection = new vscode.Selection(range.start, range.end);
                editor.revealRange(range, vscode.TextEditorRevealType.InCenter);
            }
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
        buildAndroidCommand,
        buildWebCommand,
        buildAllCommand,
        runCommand,
        runPlatformCommand,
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

    const selectedComponent = components.find(comp => comp.line === cursorLine);

    if (selectedComponent) {
        showComponentProperties(selectedComponent.type, selectedComponent.arguments);
    }
}

export function deactivate() {
    console.log('Aurora Builder extension is now deactivated!');
    AuroraPreviewPanel.currentPanel?.dispose();
}