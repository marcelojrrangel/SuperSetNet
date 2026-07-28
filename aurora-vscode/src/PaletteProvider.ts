import * as vscode from 'vscode';
import { ComponentItem } from './ComponentItem';

export class AuroraPaletteProvider implements vscode.TreeDataProvider<ComponentItem> {
    private readonly components: ComponentItem[] = [
        new ComponentItem('Button', 'Button'),
        new ComponentItem('Text', 'Text'),
        new ComponentItem('Container', 'Container'),
        new ComponentItem('Input', 'Input'),
        new ComponentItem('Image', 'Image'),
        new ComponentItem('List', 'List'),
        new ComponentItem('Spacer', 'Spacer'),
    ];

    private _onDidChangeTreeData = new vscode.EventEmitter<ComponentItem | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    refresh(): void {
        this._onDidChangeTreeData.fire(undefined);
    }

    getTreeItem(element: ComponentItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: ComponentItem): Thenable<ComponentItem[]> {
        if (!element) {
            return Promise.resolve(this.components);
        }
        return Promise.resolve([]);
    }
}