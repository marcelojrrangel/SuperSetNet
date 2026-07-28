// Aurora Builder App
// Note: Aurora.Core components are included in this project
// For production, use NuGet package: Aurora.Core

using Aurora.Core;
using Aurora.Core.Components;

new AppBuilder()
    .Add(Container.Create()
        .Child(Text.Create("Hello Aurora!"))
        .Child(Button.Create("Tap Me!")))
    .Run();