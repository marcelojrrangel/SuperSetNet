# Aurora Builder — Design Document

## Declaração do Problema

Desenvolvedores mobile que querem usar C#/.NET em vez de Kotlin/Swift enfrentam dois problemas:

1. **Complexidade do tooling**: .NET MAUI exige configuration manual extensa, XAML verboso, gerenciamento de platform-specific code (`#if ANDROID`), e build pipelines fragmentados.
2. **Sem preview visual**: Não existe um designer WYSIWYG para .NET mobile que permita arrastar-e-soltar, ver o resultado em tempo real no emulador e no navegador, e gerar código limpo.

O Kotlin Multiplatform (KMP) provou que é possível compartilhar lógica de negócio cross-platform no ecossistema JVM. Mas para UI, ainda depende de toolkits nativos por plataforma. Aurora Builder propõe um framework que eleva isso para a UI inteira — com um rendering engine próprio baseado em Skia (como o Flutter faz), garantindo UI consistente entre Android e Web.

## Abordagem Escolhida

### Opção C: Framework unificado sobre Avalonia + SkiaSharp

Não reinventar a roda. Construir um SDK (Aurora Builder) que:

- Usa **Avalonia** como engine de renderização Skia (já suporta Android via Skia e Web via WebAssembly)
- Expose uma **API fluente em C#** que esconde a complexidade do .NET subjacente
- Inclui um **designer WYSIWYG** como plugin para VS Code
- Distribui como **NuGet packages** + **CLI template** (`dotnet new aurora`)
- Foca em **Android + Web** como targets MVP

### Por que esta abordagem?

| Critério | Justificativa |
|----------|---------------|
| Não reinventar o motor de renderização | Avalonia já usa Skia, já faz Android + WASM |
| VS Code plugin | Máxima acessibilidade, não depende de IDE cara |
| C# fluent DSL | Zero XAML, código limpo, gerável por tools |
| Hot Reload | Preview instantâneo entre editor ↔ emulador ↔ browser |
| Designer Nível 2 (WYSIWYG) | Arrastar-e-soltar como Delphi/VB6, mas gerando código C# |
| Distribuição via NuGet | Integração natural com o ecossistema .NET |

## Alternativas Consideradas

### Opção A — Motor de Renderização Skia em C# do zero
- Criar um rendering engine próprio tipo Flutter
- **Rejeitada**: custo altíssimo de desenvolvimento; manter um motor de renderização é caríssimo; há opções melhores disponíveis (Avalonia)

### Opção B — Extensão do MAUI para renderização custom (Skia)
- Manter MAUI mas adicionar modo de renderização Skia alternativo
- **Rejeitada**: MAUI tem arquitetura profundamente acoplada a controles nativos; retrofit de Skia é tecnicamente difícil; upstream pode não aceitar mudanças drásticas

### Opção C (Escolhida) — Framework unificado sobre Avalonia + SkiaSharp
- Unificar frameworks .NET cross-platform existentes (Avalonia, Uno, SkiaSharp) sob um SDK com tooling simplificado
- **Escolhida**: não reinventa a roda; base sólida; comunidade ativa; caminho de migração suave

## Diagrama de Componentes Principais

```
┌──────────────────────────────────────────────────────────┐
│              Aurora Builder SDK                         │
│                                                        │
│  ┌─────────────────┐  ┌─────────────────────────────┐  │
│  │  Aurora CLI     │  │  Aurora VS Code Plugin      │  │
│  │  (templates,    │  │  (designer WYSIWYG,         │  │
│  │   scaffolding,  │  │   preview, inspector,       │  │
│  │   deploy)       │  │   code sync)                │  │
│  └────────┬────────┘  └──────────────┬──────────────┘  │
│           │                          │                   │
│  ┌────────▼──────────────────────────▼──────────────┐   │
│  │          Aurora Runtime (Avalonia + Skia)        │   │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────────┐ │   │
│  │  │ Renderer │  │ Layout   │  │ Component Lib │ │   │
│  │  │  (Skia)  │  │ Engine   │  │ (Button,      │ │   │
│  │  │          │  │          │  │  Text, Input,  │ │   │
│  │  │          │  │          │  │  List, ...)    │ │   │
│  │  └──────────┘  └──────────┘  └───────────────┘ │   │
│  └─────────────────────────────────────────────────┘   │
│           │                                           │
│  ┌────────▼────────┐  ┌────────────────────────────┐  │
│  │  Hot Reload     │  │  Build Pipeline            │  │
│  │  (editor ↔      │  │  (superset build → APK +  │  │
│  │   emulator +    │  │   Web WASM)                │  │
│  │   browser)      │  │                            │  │
│  └─────────────────┘  └────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┼─────────────┐
                ▼             ▼               ▼
          ┌───────────┐ ┌───────────┐ ┌───────────┐
          │ Android   │ │ Web       │ │ Desktop   │
          │ (Skia     │ │ (WASM)    │ │ ( futuro) │
          │  Nativo)  │ │           │ │           │
          └───────────┘ └───────────┘ └───────────┘
```

## Fluxo de Desenvolvimento (Vivido)

1. `superset init MyApp` → cria projeto com template pronto
2. Abre no VS Code com plugin Aurora Builder ativo
3. Designer WYSIWYG: arrasta componentes na palette, configura propriedades no inspector
4. Preview em tempo real: canvas Skia no plugin atualiza instantaneamente
5. Hot Reload: salva arquivo → atualiza no emulador Android e no browser automaticamente
6. Código C# DSL gerado é 100% editável; alterações no código atualizam o visual
7. `superset build` → gera APK (Android) e bundle WASM (Web)

## Componentes do MVP

| Componente | Status MVP |
|------------|-----------|
| Skia Renderer (via Avalonia) | Existente |
| 8 Componentes base (Button, Text, Input, List, Image, Container, Layout, Spacer) | Novos (wrappers) |
| C# Fluent DSL | Novos |
| Hot Reload Android + Web | Configurar (já existe em Avalonia) |
| VS Code Plugin (designer + inspector + code preview) | Novo |
| CLI (`superset` / `dotnet new aurora`) | Novo |
| WYSIWYG bidirecional (visual ↔ código) | Novo |
| Build pipeline Android + Web | Novo (wrapper) |

## Critérios de Sucesso

1. **Produtividade**: Um developer consegue criar um app funcional para Android + Web em menos de 1 hora, do zero até deploy
2. **Zero boilerplate**: Sem XAML, sem `#if PLATFORM`, sem DI manual — convenção sobre configuração
3. **Preview instantâneo**: Hot reload < 1s entre salvar arquivo e ver atualização no emulador/navegador
4. **Designer funcional**: Arrastar-e-soltar gera código C# válido e editável
5. **Consistência de UI**: Mesma aparência em Android e Web (renderização Skia)
6. **Integração .NET nativa**: Usa .NET 8/9 como runtime, NuGet como distribuição, sem fork do ecossistema

## Próximos Passos

1. **Fase 1 — Protótipo do runtime**: Validar Avalonia + Skia em Android + WASM com 3 componentes simples
2. **Fase 2 — CLI + Templates**: `dotnet new aurora` funcional
3. **Fase 3 — VS Code Plugin**: Designer básico (palette + inspector + preview)
4. **Fase 4 — Hot Reload + WYSIWYG completo**: Sincronização bidirecional visual ↔ código
5. **Fase 5 — Build pipeline**: `superset build` para Android + Web
6. **Fase 6 — Scaling**: Adicionar componentes avançados, Desktop support, comunidade

## Revisões

| Versão | Data | Alterações |
|--------|------|-----------|
| 0.1 | 2026-07-27 | V1 — brainstorming inicial, 3 alternativas, escolha da Opção C |