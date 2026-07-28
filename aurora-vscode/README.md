# Aurora Builder VS Code Extension

VS Code plugin for Aurora Builder framework - cross-platform mobile development with Skia rendering.

## Features

- **Component Palette**: Tree view showing available Aurora components (Button, Text, Container, Input, Image, List, Spacer)
- **Properties Inspector**: View and edit component properties
- **Visual Preview**: Live preview of Aurora components with webview rendering
- **CLI Integration**: Direct access to Superset CLI commands (init, build, run)
- **Auto-sync**: Preview updates automatically when code changes

## Installation

### Development Mode

1. Clone this repository
2. Navigate to `aurora-vscode/`
3. Install dependencies: `npm install`
4. Compile TypeScript: `npm run compile`
5. Press F5 in VS Code to launch Extension Development Host

### Production Mode

```bash
# Install vsce if not already installed
npm install -g @vscode/vsce

# Package the extension
vsce package

# Install the .vsix file in VS Code
```

## Usage

### Component Palette

The Aurora Builder sidebar shows all available components:
- **Button**: Clickable button component
- **Text**: Text display component  
- **Container**: Layout container for child components
- **Input**: Text input field
- **Image**: Image display component
- **List**: Scrollable list component
- **Spacer**: Vertical/horizontal spacing component

### Visual Preview

Open the Aurora Preview panel:
- Press `Ctrl+Shift+A` (or `Cmd+Shift+A` on Mac)
- Or use Command Palette: `Aurora Builder: Show Aurora Preview`

The preview shows a visual representation of Aurora components detected in the current C# file.

### CLI Commands

Access Superset CLI commands from the command palette:
- **Aurora Builder: Create New Aurora Project**: Initialize a new Aurora project
- **Aurora Builder: Build Aurora Project**: Build the current project
- **Aurora Builder: Run Aurora Project**: Run the current project

## Component Syntax

The extension recognizes Aurora components in this format:

```csharp
using Aurora.Core;
using Aurora.Core.Components;

var app = new AppBuilder()
    .Add(Container.Create()
        .Child(Text.Create("Hello Aurora!"))
        .Child(Button.Create("Click Me")))
    .Run();
```

## Development

### Project Structure

```
aurora-vscode/
├── src/
│   ├── extension.ts          # Main extension entry point
│   ├── PaletteProvider.ts    # Component palette tree view
│   ├── InspectorProvider.ts  # Properties inspector tree view
│   ├── PreviewPanel.ts       # Visual preview webview
│   ├── AuroraParser.ts       # C# parser for Aurora components
│   ├── SupersetCLI.ts        # CLI integration
│   ├── ComponentItem.ts      # Tree item for components
│   └── PropertyItem.ts       # Tree item for properties
├── media/
│   └── icon.svg              # Extension icon
├── out/                      # Compiled JavaScript
├── package.json              # Extension manifest
└── tsconfig.json             # TypeScript configuration
```

### Compiling

```bash
npm run compile
```

### Watch Mode

```bash
npm run watch
```

## Limitations

- **Basic Parser**: Uses regex for component detection (MVP implementation)
- **Preview Style**: Simplified visual representation (not pixel-perfect Skia rendering)
- **No Drag-and-Drop**: Components must be added via code editing
- **Property Editing**: View-only in current version

## Future Enhancements

- [ ] Drag-and-drop component insertion
- [ ] Property editing with live preview updates
- [ ] Advanced C# parsing with Roslyn
- [ ] Pixel-perfect Skia rendering in preview
- [ ] Hot reload integration
- [ ] Component templates and snippets

## Requirements

- VS Code 1.80.0 or higher
- Node.js 18.0.0 or higher
- TypeScript 5.3.0 or higher

## License

MIT License - see LICENSE file for details

## Aurora Builder

For more information about Aurora Builder framework, visit the main repository.