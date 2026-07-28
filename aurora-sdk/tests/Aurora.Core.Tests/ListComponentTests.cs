using Aurora.Core;
using Aurora.Core.Components;

namespace Aurora.Core.Tests;

public class ListComponentTests
{
    [Fact]
    public void ListComponent_Renders_With_Items_To_String()
    {
        var list = ListComponent.Create()
            .Item("Apple")
            .Item("Banana")
            .Item("Cherry");
        var result = list.Render();
        Assert.Contains("List", result.ToString());
        Assert.Contains("Apple", result.ToString());
        Assert.Contains("Banana", result.ToString());
        Assert.Contains("Cherry", result.ToString());
        Assert.Equal(3, list.Items.Count);
    }

    [Fact]
    public void ListComponent_Renders_Empty()
    {
        var list = ListComponent.Create();
        var result = list.Render();
        Assert.Contains("List", result.ToString());
        Assert.Empty(list.Items);
    }
}
