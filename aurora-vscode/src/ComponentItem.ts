import * as vscode from 'vscode';

export class ComponentItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly componentType: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState = vscode.TreeItemCollapsibleState.None
    ) {
        super(label, collapsibleState);
        this.tooltip = `${this.label} - ${this.componentType}`;
        this.iconPath = new vscode.ThemeIcon('symbol-class');
        this.contextValue = componentType;
    }
}