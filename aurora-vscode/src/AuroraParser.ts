export interface ComponentInfo {
    type: string;
    arguments: string;
    line: number;
}

export interface Property {
    name: string;
    value: string;
    type: string;
}

export class AuroraParser {
    static parseComponents(code: string): ComponentInfo[] {
        const components: ComponentInfo[] = [];
        
        // Regex para encontrar componentes Aurora
        const componentRegex = /(\w+)\.Create\(([^)]*)\)/g;
        let match;
        
        while ((match = componentRegex.exec(code)) !== null) {
            const componentType = match[1];
            const args = match[2];
            
            // Filter for Aurora components
            if (this.isAuroraComponent(componentType)) {
                components.push({
                    type: componentType,
                    arguments: args,
                    line: this.getLineNumber(code, match.index)
                });
            }
        }
        
        return components;
    }
    
    static getProperties(componentType: string, args: string): Property[] {
        const properties: Property[] = [];
        
        switch (componentType) {
            case 'Button':
                properties.push({ name: 'Label', value: this.cleanString(args), type: 'string' });
                properties.push({ name: 'OnTap', value: 'null', type: 'action' });
                break;
            case 'Text':
                properties.push({ name: 'Content', value: this.cleanString(args), type: 'string' });
                break;
            case 'Container':
                properties.push({ name: 'Children', value: '[]', type: 'array' });
                break;
            case 'Input':
                properties.push({ name: 'Placeholder', value: this.cleanString(args), type: 'string' });
                properties.push({ name: 'Value', value: '', type: 'string' });
                break;
            case 'Image':
                properties.push({ name: 'Source', value: this.cleanString(args), type: 'string' });
                break;
            case 'List':
                properties.push({ name: 'Items', value: '[]', type: 'array' });
                break;
            case 'Spacer':
                properties.push({ name: 'Size', value: '10', type: 'number' });
                break;
        }
        
        return properties;
    }
    
    private static isAuroraComponent(type: string): boolean {
        const auroraComponents = ['Button', 'Text', 'Container', 'Input', 'Image', 'List', 'Spacer'];
        return auroraComponents.includes(type);
    }
    
    private static cleanString(input: string): string {
        // Remove quotes and clean up the string
        return input.replace(/"/g, '').replace(/'/g, '').trim();
    }
    
    private static getLineNumber(code: string, index: number): number {
        return code.substring(0, index).split('\n').length;
    }

    static updateProperty(code: string, componentType: string, index: number, property: string, newValue: string): string {
        const lines = code.split('\n');
        const componentRegex = new RegExp(`(${componentType}\\.Create\\([^)]*)`);
        let found = 0;
        for (let i = 0; i < lines.length; i++) {
            const match = lines[i].match(componentRegex);
            if (match) {
                if (found === index) {
                    const currentArgs = match[1];
                    const propRegex = new RegExp(`${property}\\s*=\\s*"[^"]*"`);
                    if (propRegex.test(currentArgs)) {
                        lines[i] = lines[i].replace(propRegex, `${property}="${newValue}"`);
                    } else {
                        lines[i] = lines[i].replace(componentType, `${property}="${newValue}", ${componentType}`);
                    }
                    break;
                }
                found++;
            }
        }
        return lines.join('\n');
    }

    static addComponent(code: string, componentType: string, lineNumber: number): string {
        const lines = code.split('\n');
        const indent = this.detectIndent(code);
        const newLine = `${indent}${indent}.${componentType}.Create("new ${componentType}")`;
        lines.splice(lineNumber, 0, newLine);
        return lines.join('\n');
    }

    static removeComponent(code: string, componentType: string, index: number): string {
        const lines = code.split('\n');
        let found = 0;
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes(`${componentType}.Create(`)) {
                if (found === index) {
                    lines.splice(i, 1);
                    break;
                }
                found++;
            }
        }
        return lines.join('\n');
    }

    static detectIndent(code: string): string {
        const lines = code.split('\n');
        for (const line of lines) {
            const match = line.match(/^(\s+)/);
            if (match) {
                return match[1];
            }
        }
        return '    ';
    }
}