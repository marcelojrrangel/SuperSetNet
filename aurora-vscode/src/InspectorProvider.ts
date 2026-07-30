import * as vscode from 'vscode';
import { PropertyItem } from './PropertyItem';

export class AuroraInspectorProvider implements vscode.TreeDataProvider<PropertyItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<PropertyItem | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    private currentProperties: PropertyItem[] = [];
    private currentComponentType: string | undefined;

    refresh(componentType: string | undefined, properties: PropertyItem[]): void {
        this.currentComponentType = componentType;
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
