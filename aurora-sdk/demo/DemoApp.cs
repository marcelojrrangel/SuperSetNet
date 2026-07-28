using Aurora.Core;
using Aurora.Core.Components;

new AppBuilder()
    .Add(Container.Create()
        .Child(Text.Create("Aurora Builder Demo"))
        .Child(Button.Create("Tap Me"))
        .Child(Button.Create("Cancel")))
    .Run();