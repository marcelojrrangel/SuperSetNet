using Aurora.Core;
using Aurora.Core.Components;

namespace Aurora.Core.Tests;

public class ContainerTests
{
    [Fact]
    public void Container_Renders_Children_To_String()
    {
        var container = Container.Create()
            .Child(Button.Create("OK"))
            .Child(Text.Create("Welcome"));

        var result = container.Render();
        Assert.Contains("Container", result.ToString());
        Assert.Contains("Button", result.ToString());
        Assert.Contains("Text", result.ToString());
        Assert.Equal(2, container.Children.Count);
    }
}