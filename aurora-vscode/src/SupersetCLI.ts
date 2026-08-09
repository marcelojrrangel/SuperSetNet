import * as vscode from 'vscode';

export class SupersetCLI {
    static async build(target: string = 'all', configuration: string = 'Release'): Promise<void> {
        const terminal = vscode.window.createTerminal('Aurora Build');
        terminal.sendText(`superset build --target ${target} --configuration ${configuration}`);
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
