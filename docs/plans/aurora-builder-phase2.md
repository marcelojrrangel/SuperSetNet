# Aurora Builder — Fase 2: CLI + Templates

## Visão Geral

Criar ferramentas de linha de comando e templates para facilitar a criação de projetos Aurora Builder. O objetivo é permitir que desenvolvedores criem um novo projeto Aurora com um único comando.

**Objetivo:** `dotnet new aurora` e `superset init` funcionais para scaffolding de projetos.

## Premissas

- Usar .NET template engine para `dotnet new aurora`
- CLI `superset` como wrapper para comandos específicos do Aurora
- Templates devem incluir configuração básica de Android + Web
- Zero boilerplate: convenção sobre configuração

## Tempo Total Estimado

~60 minutos (8 tarefas × ~7 min cada)

## Tarefas

---

## Tarefa 1: Criar projeto CLI (superset)

### Contexto
CLI principal para comandos Aurora Builder (init, build, run, etc).

### Arquivos a Criar
- `aurora-sdk/cli/Superset.Cli/Superset.Cli.csproj`
- `aurora-sdk/cli/Superset.Cli/Program.cs`
- `aurora-sdk/cli/Superset.Cli/Commands/`

### Passos
1. Criar projeto console: `dotnet new console -n Superset.Cli -o aurora-sdk/cli/Superset.Cli`
2. Adicionar System.CommandLine para parsing de comandos
3. Criar estrutura de comandos básica
4. Implementar comando `--version` e `--help`
5. Testar CLI básica
6. Commit

### Código — Program.cs (esqueleto)
```csharp
using System.CommandLine;

var rootCommand = new RootCommand("Superset CLI - Aurora Builder tooling")
{
    new Command("--version", "Show version"),
    new Command("--help", "Show help")
};

rootCommand.Invoke(args);
```

### Verificação
- [ ] `dotnet run --project cli/Superset.Cli -- --help` mostra help
- [ ] `dotnet run --project cli/Superset.Cli -- --version` mostra versão

### Dependências
- Nenhuma (primeira tarefa da Fase 2)

---

## Tarefa 2: Implementar comando `superset init`

### Contexto
Comando principal para criar novos projetos Aurora.

### Arquivos a Modificar/Criar
- `aurora-sdk/cli/Superset.Cli/Commands/InitCommand.cs`
- `aurora-sdk/cli/Superset.Cli/Program.cs`

### Passos
1. Criar `InitCommand.cs` com lógica de scaffolding
2. Implementar parsing de argumentos (nome do projeto, diretório)
3. Criar estrutura de diretórios do projeto
4. Copiar template base para novo projeto
5. Commit

### Código — InitCommand.cs
```csharp
using System.CommandLine;

public class InitCommand : Command
{
    public InitCommand() : base("init", "Create a new Aurora Builder project")
    {
        var nameArgument = new Argument<string>("name", "Project name");
        var directoryOption = new Option<DirectoryInfo?>("--directory", "Output directory");
        
        AddArgument(nameArgument);
        AddOption(directoryOption);
        
        this.SetHandler((name, directory) => 
        {
            // TODO: Implement scaffolding logic
            Console.WriteLine($"Creating Aurora project: {name}");
        }, nameArgument, directoryOption);
    }
}
```

### Verificação
- [ ] `superset init MyApp` cria estrutura básica
- [ ] `superset init MyApp --directory ./temp` cria no diretório especificado

### Dependências
- Tarefa 1

---

## Tarefa 3: Criar template base para projetos Aurora

### Contexto
Template que será usado pelo `dotnet new aurora` e pelo `superset init`.

### Arquivos a Criar
- `templates/aurora/aurora.template.json`
- `templates/aurora/content/` (estrutura do projeto template)

### Passos
1. Criar diretório `templates/aurora/`
2. Criar `aurora.template.json` com configuração do template
3. Criar estrutura de conteúdo do template:
   - `content/MyApp.csproj` (projeto principal)
   - `content/Program.cs` (entry point)
   - `content/Components/` (diretório para componentes)
4. Commit

### Código — aurora.template.json
```json
{
  "$schema": "https://json.schemastore.org/template.json",
  "author": "Aurora Builder",
  "classifications": ["Aurora", "Mobile", "Web"],
  "identity": "Aurora.Builder.Template",
  "name": "Aurora Builder App",
  "shortName": "aurora",
  "tags": {
    "language": "C#",
    "type": "project"
  },
  "sourceName": "MyApp",
  "preferNameDirectory": true
}
```

### Verificação
- [ ] Arquivo `aurora.template.json` é válido JSON
- [ ] Estrutura de diretórios `content/` existe

### Dependências
- Tarefa 2

---

## Tarefa 4: Implementar conteúdo do template

### Contexto
Preencher o template com arquivos reais de um projeto Aurora.

### Arquivos a Criar
- `templates/aurora/content/MyApp.csproj`
- `templates/aurora/content/Program.cs`
- `templates/aurora/content/Components/AppComponent.cs`

### Passos
1. Criar `MyApp.csproj` referenciando Aurora.Core
2. Criar `Program.cs` com AppBuilder básico
3. Criar `AppComponent.cs` como exemplo de componente customizado
4. Commit

### Código — MyApp.csproj
```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Aurora.Core" Version="0.1.0" />
  </ItemGroup>
</Project>
```

### Código — Program.cs
```csharp
using Aurora.Core;
using Aurora.Core.Components;

var app = new AppBuilder()
    .Add(Container.Create()
        .Child(Text.Create("Hello from Aurora!"))
        .Child(Button.Create("Click me")))
    .Run();
```

### Verificação
- [ ] Template tem arquivos .csproj e .cs válidos
- [ ] Referência a Aurora.Core está configurada

### Dependências
- Tarefa 3

---

## Tarefa 5: Instalar template localmente

### Contexto
Tornar o template disponível via `dotnet new`.

### Arquivos a Modificar
- Nenhum (comando de sistema)

### Passos
1. `dotnet new install templates/aurora/`
2. Verificar se template aparece em `dotnet new list`
3. Testar criação de projeto: `dotnet new aurora -n TestApp`
4. Commit

### Verificação
- [ ] `dotnet new list` mostra "Aurora Builder App"
- [ ] `dotnet new aurora -n TestApp` cria projeto funcional
- [ ] Projeto criado compila com `dotnet build`

### Dependências
- Tarefa 4

---

## Tarefa 6: Integrar template com `superset init`

### Contexto
Fazer `superset init` usar o template local em vez de implementação customizada.

### Arquivos a Modificar
- `aurora-sdk/cli/Superset.Cli/Commands/InitCommand.cs`

### Passos
1. Modificar `InitCommand` para chamar `dotnet new aurora`
2. Passar argumentos do usuário para o comando dotnet
3. Adicionar tratamento de erros
4. Commit

### Código — InitCommand.cs (modificado)
```csharp
this.SetHandler(async (name, directory) => 
{
    var args = $"new aurora -n {name}";
    if (directory != null)
    {
        args += $" -o {directory}";
    }
    
    var process = System.Diagnostics.Process.Start("dotnet", args);
    await process.WaitForExitAsync();
    
    Console.WriteLine($"Aurora project '{name}' created successfully!");
}, nameArgument, directoryOption);
```

### Verificação
- [ ] `superset init MyApp` cria projeto usando template
- [ ] Projeto criado é idêntico ao de `dotnet new aurora`

### Dependências
- Tarefa 5

---

## Tarefa 7: Adicionar comando `superset build`

### Contexto
Comando para build Android + Web de um projeto Aurora.

### Arquivos a Criar
- `aurora-sdk/cli/Superset.Cli/Commands/BuildCommand.cs`

### Passos
1. Criar `BuildCommand.cs`
2. Implementar lógica para build multi-platform
3. Chamar `dotnet build` para cada target
4. Commit

### Código — BuildCommand.cs
```csharp
public class BuildCommand : Command
{
    public BuildCommand() : base("build", "Build Aurora project for all platforms")
    {
        this.SetHandler(async () => 
        {
            Console.WriteLine("Building Aurora project...");
            
            // Build Android
            var androidBuild = System.Diagnostics.Process.Start("dotnet", "build -f net10.0-android");
            await androidBuild.WaitForExitAsync();
            
            // Build Web
            var webBuild = System.Diagnostics.Process.Start("dotnet", "build -f net10.0");
            await webBuild.WaitForExitAsync();
            
            Console.WriteLine("Build complete!");
        });
    }
}
```

### Verificação
- [ ] `superset build` executa build para ambos os targets
- [ ] Comando reporta sucesso/erro adequadamente

### Dependências
- Tarefa 6

---

## Tarefa 8: Adicionar comando `superset run`

### Contexto
Comando para executar projeto Aurora na plataforma atual.

### Arquivos a Criar
- `aurora-sdk/cli/Superset.Cli/Commands/RunCommand.cs`

### Passos
1. Criar `RunCommand.cs`
2. Detectar plataforma atual
3. Executar `dotnet run` com target apropriado
4. Commit

### Código — RunCommand.cs
```csharp
public class RunCommand : Command
{
    public RunCommand() : base("run", "Run Aurora project")
    {
        var platformOption = new Option<string>("--platform", "Target platform (android/web/desktop)");
        AddOption(platformOption);
        
        this.SetHandler(async (platform) => 
        {
            var target = platform switch
            {
                "android" => "-f net10.0-android",
                "web" => "-f net10.0",
                _ => ""
            };
            
            var run = System.Diagnostics.Process.Start("dotnet", $"run {target}");
            await run.WaitForExitAsync();
        }, platformOption);
    }
}
```

### Verificação
- [ ] `superset run` executa projeto
- [ ] `superset run --platform android` usa target Android
- [ ] `superset run --platform web` usa target Web

### Dependências
- Tarefa 7

---

## Resumo de Dependências

```
Tarefa 1 → Tarefa 2 → Tarefa 3 → Tarefa 4 → Tarefa 5 → Tarefa 6 → Tarefa 7 → Tarefa 8
```

## Estratégia de Rollback

Se qualquer fase falhar irreversivelmente:
1. Fases 1-2 (CLI básica): remover diretório `cli/`
2. Fases 3-5 (Templates): remover diretório `templates/aurora/`
3. Fases 6-8 (Comandos avançados): reverter arquivos de comandos

## Riscos

|| Risco | Mitigação |
||-------|-----------|
|| System.CommandLine não compatível com .NET 10 | Usar parsing manual de argumentos se necessário |
|| Template installation falha em diferentes OSs | Testar em Windows e fornecer instruções alternativas |
|| `dotnet new` não suporta templates locais | Usar nuget.org para distribuição do template |

## Critérios de Sucesso

1. **Produtividade**: `superset init MyApp` cria projeto funcional em < 30s
2. **Zero boilerplate**: Template inclui tudo necessário, sem configuração manual
3. **Compatibilidade**: Template funciona com `dotnet new` nativo
4. **CLI completa**: `init`, `build`, `run` funcionam corretamente

## Próxima Fase

**Fase 3** — VS Code Plugin: Designer básico (palette + inspector + preview).

## Progresso da Fase 2

✅ **Completado em 2026-07-27**

### Tarefas Realizadas
- ✅ Tarefa 1: Criar projeto CLI (superset)
- ✅ Tarefa 2: Implementar comando `superset init`
- ✅ Tarefa 3: Criar template base para projetos Aurora
- ✅ Tarefa 4: Implementar conteúdo do template
- ✅ Tarefa 5: Instalar template localmente
- ✅ Tarefa 6: Integrar template com `superset init`
- ✅ Tarefa 7: Adicionar comando `superset build`
- ✅ Tarefa 8: Adicionar comando `superset run`

### Modificações Realizadas

#### CLI (Superset.Cli)
- Criado projeto console em `aurora-sdk/cli/Superset.Cli/`
- Adicionado System.CommandLine para parsing de comandos
- Implementados comandos: `init`, `build`, `run`
- Integração com template `dotnet new aurora`

#### Template Aurora
- Configurado template em `templates/aurora/`
- Criado `template.json` com configuração do template
- Incluídos arquivos base: `Main.cs`, `MyApp.csproj`, `README.md`
- Adicionados componentes Aurora.Core diretamente no template
- Criado diretório `Components/` com exemplo de componente customizado
- Adicionado `Aurora.Core/` com código fonte dos componentes

### Funcionalidades Implementadas

#### CLI Commands
- `superset init <name>`: Cria novo projeto Aurora usando template
- `superset build`: Compila projeto Aurora (usa `dotnet build`)
- `superset run --platform <android|web|desktop>`: Executa projeto com target específico

#### Template Features
- `dotnet new aurora -n <ProjectName>`: Cria projeto funcional
- Inclui código fonte Aurora.Core diretamente no projeto
- Configuração pronta com Avalonia e SkiaSharp
- Exemplo de componente customizado
- README com instruções de uso

### Testes Realizados
- ✅ Template instalado localmente com sucesso
- ✅ `dotnet new aurora -n TestApp` cria projeto funcional
- ✅ Projeto criado compila sem erros
- ✅ `superset init TestApp` cria projeto via CLI
- ✅ `superset build` compila projeto dentro do diretório
- ✅ Projeto criado inclui todos os componentes Aurora.Core

### Notas Técnicas
- **Aurora.Core**: Incluído diretamente no template em vez de depender de NuGet (para desenvolvimento)
- **Template Config**: `preferNameDirectory: true` para criar subdiretório com nome do projeto
- **CLI Integration**: Comando `init` chama `dotnet new aurora` internamente
- **Build Command**: Funciona apenas quando executado dentro do diretório do projeto
- **Plataformas**: Run command suporta seleção de plataforma (android/web/desktop)

### Limitações Conhecidas
- **Aurora.Core**: Ainda não publicado como NuGet package (desenvolvimento local)
- **WASM**: Target WASM não implementado nesta fase (previsto para Fase 5)
- **Build Multi-platform**: Build command atualmente apenas compila target padrão
- **Hot Reload**: Não implementado nesta fase (Fase 4)

### Status da Fase 2
**CONCLUÍDO** - CLI e templates funcionais. Desenvolvedores podem criar projetos Aurora com `superset init` ou `dotnet new aurora`, compilar com `superset build`, e executar com `superset run`.
