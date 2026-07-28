using Aurora.Core;
using Aurora.Core.Components;

// Demo Aurora Builder rendering for Web/WASM
new AppBuilder()
    .Add(Container.Create()
        .Child(Text.Create("Aurora Builder Web Demo"))
        .Child(Button.Create("Tap Me"))
        .Child(Button.Create("Cancel")))
    .Run();
