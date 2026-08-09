# Aurora Builder

Framework para desenvolvimento mobile cross-platform com **C#/.NET + Avalonia + SkiaSharp** e um **designer WYSIWYG no VS Code**.

## Status Atual

| Fase | Status |
|------|--------|
| Fase 1 - Prototipo do Runtime | ? Concluida |
| Fase 2 - CLI + Templates | ? Concluida |
| Fase 3 - VS Code Plugin | ? Concluida |
| Fase 4 - Hot Reload + WYSIWYG Completo | ?? Planejada |
| Fase 5 - Build Pipeline Android + Web | ?? Planejada |

O plugin VS Code ja pode ser **testado na pratica** (palette, inspector e preview visual).

## Documentacao

- `docs/designs/aurora-builder.md` - documento de design
- `docs/plans/aurora-builder-phase1.md` - detalhes da Fase 1
- `docs/plans/aurora-builder-phase2.md` - detalhes da Fase 2
- `docs/plans/aurora-builder-phase3.md` - detalhes da Fase 3
- `docs/plans/aurora-builder-phase4.md` - detalhes da Fase 4
- `aurora-vscode/README.md` - guia rapido do plugin
- `templates/aurora/README.md` - guia do template de projeto

## Estrutura do Repositorio

```
SuperSetNet/
+-- aurora-sdk/                 # SDK .NET do framework
¦   +-- src/
¦   +-- cli/                    # CLI Superset
+-- aurora-vscode/              # Plugin VS Code (TypeScript)
¦   +-- src/
¦   +-- out/
+-- templates/
¦   +-- aurora/                 # Template dotnet new aurora
+-- docs/
¦   +-- designs/
¦   +-- plans/
+-- README.md
```

## Licenca

MIT.
