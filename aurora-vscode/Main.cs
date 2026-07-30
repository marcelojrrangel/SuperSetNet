using Aurora.Core;
using Aurora.Core.Components;
using Aurora.Core.Rendering;

new AppBuilder()
    .Add(Container.Create()
        .Child(Text.Create("Hello Aurora!"))
        .Child(Button.Create("Tap Me!"))
        .Child(Spacer.Create(20))
        .Child(Input.Create("Digite algo..."))
        .Child(Image.Create("https://exemplo.com/imagem.png"))
        .Child(ListComponent.Create(new[] { "Item 1", "Item 2", "Item 3" })))
    .Build()
    .Run();