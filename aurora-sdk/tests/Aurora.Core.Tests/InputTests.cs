using Aurora.Core;
using Aurora.Core.Components;

namespace Aurora.Core.Tests;

public class InputTests
{
    [Fact]
    public void Input_Renders_With_Placeholder_To_String()
    {
        var input = Input.Create("Enter name");
        var result = input.Render();
        Assert.Contains("Input", result.ToString());
        Assert.Contains("Enter name", result.ToString());
        Assert.Equal("Enter name", input.Placeholder);
        Assert.Equal("", input.Value);
    }

    [Fact]
    public void Input_Renders_With_Value_And_Placeholder()
    {
        var input = Input.Create("Type here");
        input.Value = "Hello";
        var result = input.Render();
        Assert.Contains("Input", result.ToString());
        Assert.Contains("Type here", result.ToString());
        Assert.Contains("Hello", result.ToString());
        Assert.Equal("Hello", input.Value);
    }
}
