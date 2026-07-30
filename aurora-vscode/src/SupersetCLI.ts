import * as vscode from 'vscode';

export class SupersetCLI {
    static async build(): Promise<void> {
        const terminal = vscode.window.createTerminal('Aurora Build');
        terminal.sendText('superset build');
        terminal.show();
    }
    
    static async run(platform?: string): Promise<void> {
        const terminal = vscode.window.createTerminal('Aurora Run');
        const command = platform ? `superset run --platform ${platform}` : 'superset run';
        terminal.sendText(command);
        terminal.show();
    }
    
    static async init(name: string): Promise<void> {
        const terminal = vscode.window.createTerminal('Aurora Init');
        terminal.sendText(`superset init ${name}`);
        terminal.show();
    }
}
