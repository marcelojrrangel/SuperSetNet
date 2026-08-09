using System.CommandLine;
using System.Diagnostics;

var rootCommand = new RootCommand("Superset CLI - Aurora Builder tooling")
{
    Description = "Aurora Builder CLI tool for creating and managing projects"
};

// Init command
var nameArgument = new Argument<string>("name", "Project name");
var directoryOption = new Option<DirectoryInfo?>("--directory", "Output directory");

var initCommand = new Command("init", "Create a new Aurora Builder project")
{
    nameArgument,
    directoryOption
};

initCommand.SetHandler(async (name, directory) =>
{
    Console.WriteLine($"Creating Aurora project: {name}");
    
    var args = $"new aurora -n {name}";
    if (directory != null)
    {
        args += $" -o {directory.FullName}";
    }
    
    var process = Process.Start("dotnet", args);
    if (process != null)
    {
        await process.WaitForExitAsync();
        
        if (process.ExitCode == 0)
        {
            Console.WriteLine($"Aurora project '{name}' created successfully!");
        }
        else
        {
            Console.WriteLine($"Failed to create Aurora project '{name}'");
            Console.WriteLine("Make sure the Aurora template is installed with: dotnet new install ../templates/aurora");
        }
    }
    else
    {
        Console.WriteLine("Failed to start dotnet process");
    }
}, nameArgument, directoryOption);

// Build command
var targetOption = new Option<string>(new[] { "--target", "-t" }, () => "all", "Target platform to build (android, web, all)");
var configOption = new Option<string>(new[] { "--configuration", "-c" }, () => "Release", "Build configuration (Release, Debug)");
var outputOption = new Option<string>(new[] { "--output", "-o" }, () => "dist", "Output directory for published artifacts");

var buildCommand = new Command("build", "Build and publish Aurora project for target platforms")
{
    targetOption,
    configOption,
    outputOption
};

buildCommand.SetHandler(async (target, configuration, output) =>
{
    Console.WriteLine($"[Aurora Build Pipeline] Starting build (Target: {target}, Configuration: {configuration}, Output: {output})");

    var targetsToBuild = target.ToLower() switch
    {
        "android" => new[] { "android" },
        "web" => new[] { "web" },
        "all" => new[] { "android", "web" },
        _ => new[] { target.ToLower() }
    };

    Directory.CreateDirectory(output);

    foreach (var t in targetsToBuild)
    {
        Console.WriteLine($"\n--- Building for {t.ToUpper()} ---");
        var targetOutputDir = Path.Combine(output, t);
        Directory.CreateDirectory(targetOutputDir);

        string publishArgs = t switch
        {
            "android" => $"publish -f net10.0-android -c {configuration} -o \"{targetOutputDir}\"",
            "web" => $"publish -c {configuration} -o \"{targetOutputDir}\"",
            _ => $"build -c {configuration}"
        };

        Console.WriteLine($"Executing: dotnet {publishArgs}");
        var process = Process.Start("dotnet", publishArgs);
        if (process != null)
        {
            await process.WaitForExitAsync();
            if (process.ExitCode == 0)
            {
                Console.WriteLine($"[Success] {t.ToUpper()} build published to: {targetOutputDir}");
            }
            else
            {
                Console.WriteLine($"[Warning] {t.ToUpper()} build completed with exit code {process.ExitCode}");
            }
        }
        else
        {
            Console.WriteLine($"[Error] Failed to launch dotnet publish for {t}");
        }
    }

    Console.WriteLine("\n[Aurora Build Pipeline] Build sequence completed.");
}, targetOption, configOption, outputOption);

// Run command
var platformOption = new Option<string>("--platform", "Target platform (android/web/desktop)");

var runCommand = new Command("run", "Run Aurora project")
{
    platformOption
};

runCommand.SetHandler(async (platform) =>
{
    var target = platform switch
    {
        "android" => "-f net10.0-android",
        "web" => "-f net10.0",
        _ => ""
    };
    
    Console.WriteLine($"Running Aurora project with target: {platform ?? "default"}");
    
    var run = Process.Start("dotnet", $"run {target}");
    if (run != null)
    {
        await run.WaitForExitAsync();
    }
    else
    {
        Console.WriteLine("Failed to start run process");
    }
}, platformOption);

// Watch command
var watchCommand = new Command("watch", "Watch for C# changes and trigger hot reload");

watchCommand.SetHandler(async () =>
{
    Console.WriteLine("Watching for C# changes in Aurora Builder project...");

    using var watcher = new FileSystemWatcher(Directory.GetCurrentDirectory())
    {
        Filter = "*.cs",
        IncludeSubdirectories = true,
        EnableRaisingEvents = true
    };

    watcher.Changed += async (sender, e) =>
    {
        Console.WriteLine($"[Hot Reload] File changed: {e.Name}");
        var build = Process.Start("dotnet", "build");
        if (build != null)
        {
            await build.WaitForExitAsync();
            Console.WriteLine(build.ExitCode == 0 ? "[Hot Reload] Rebuild complete." : "[Hot Reload] Rebuild failed.");
        }
    };

    var cts = new CancellationTokenSource();
    Console.CancelKeyPress += (sender, e) => { e.Cancel = true; cts.Cancel(); };
    try { await Task.Delay(Timeout.Infinite, cts.Token); } catch (TaskCanceledException) { }
});

rootCommand.AddCommand(initCommand);
rootCommand.AddCommand(buildCommand);
rootCommand.AddCommand(runCommand);
rootCommand.AddCommand(watchCommand);

rootCommand.SetHandler(() =>
{
    Console.WriteLine("Superset CLI - Aurora Builder tooling");
    Console.WriteLine();
    Console.WriteLine("Commands:");
    Console.WriteLine("  init <name>     Create a new Aurora Builder project");
    Console.WriteLine("  build           Build Aurora project for all platforms");
    Console.WriteLine("  run             Run Aurora project");
    Console.WriteLine("  watch           Watch for C# changes and trigger hot reload");
    Console.WriteLine();
    Console.WriteLine("Use --help for more information");
});

return await rootCommand.InvokeAsync(args);
