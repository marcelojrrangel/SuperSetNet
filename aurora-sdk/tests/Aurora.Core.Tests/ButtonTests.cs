using Aurora.Core;
using Aurora.Core.Components;

namespace Aurora.Core.Tests;

public class ButtonTests
{
    [Fact]
    public void Button_Renders_With_Label_To_String()
    {
        var button = Button.Create("OK");
        var result = button.Render();
        Assert.Contains("Button", result.ToString());
        Assert.Contains("OK", result.ToString());
        Assert.Equal("OK", button.Label);
    }

    [Fact]
    public void Button_Renders_Empty_Label_Empty()
    {
        var button = Button.Create("");
        var result = button.Render();
        Assert.Contains("Button", result.ToString());
        Assert.Contains("", result.ToString());
    }
}