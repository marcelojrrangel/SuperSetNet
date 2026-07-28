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
        this.contextValue = editable ? 'editable' : 'readonly';
    }
}