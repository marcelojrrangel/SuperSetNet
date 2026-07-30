import * as vscode from 'vscode';

export class AuroraPaletteProvider implements vscode.TreeDataProvider<vscode.TreeItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<vscode.TreeItem | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    private components: vscode.TreeItem[] = [
        new vscode.TreeItem('Button', vscode.TreeItemCollapsibleState.None),
        new vscode.TreeItem('Text', vscode.TreeItemCollapsibleState.None),
        new vscode.TreeItem('Container', vscode.TreeItemCollapsibleState.None),
        new vscode.TreeItem('Input', vscode.TreeItemCollapsibleState.None),
        new vscode.TreeItem('Image', vscode.TreeItemCollapsibleState.None),
        new vscode.TreeItem('ListComponent', vscode.TreeItemCollapsibleState.None),
        new vscode.TreeItem('Spacer', vscode.TreeItemCollapsibleState.None)
    ];

    getTreeItem(element: vscode.TreeItem): vscode.TreeItem {
        return element;
    }

    getChildren(): Thenable<vscode.TreeItem[]> {
        return Promise.resolve(this.components);
    }
}
