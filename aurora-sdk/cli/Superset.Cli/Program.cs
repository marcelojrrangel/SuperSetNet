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
var buildCommand = new Command("build", "Build Aurora project for all platforms");

buildCommand.SetHandler(async () =>
{
    Console.WriteLine("Building Aurora project...");
    
    // Build default platform
    var build = Process.Start("dotnet", "build");
    if (build != null)
    {
        await build.WaitForExitAsync();
        
        if (build.ExitCode == 0)
        {
            Console.WriteLine("Build complete!");
        }
        else
        {
            Console.WriteLine("Build failed");
        }
    }
    else
    {
        Console.WriteLine("Failed to start build process");
    }
});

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

rootCommand.AddCommand(initCommand);
rootCommand.AddCommand(buildCommand);
rootCommand.AddCommand(runCommand);

rootCommand.SetHandler(() =>
{
    Console.WriteLine("Superset CLI - Aurora Builder tooling");
    Console.WriteLine();
    Console.WriteLine("Commands:");
    Console.WriteLine("  init <name>     Create a new Aurora Builder project");
    Console.WriteLine("  build           Build Aurora project for all platforms");
    Console.WriteLine("  run             Run Aurora project");
    Console.WriteLine();
    Console.WriteLine("Use --help for more information");
});

return await rootCommand.InvokeAsync(args);
