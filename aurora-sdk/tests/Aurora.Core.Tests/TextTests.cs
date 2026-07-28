using Aurora.Core;
using Aurora.Core.Components;

namespace Aurora.Core.Tests;

public class TextTests
{
    [Fact]
    public void Text_Renders_With_Content_To_String()
    {
        var text = Text.Create("Hello Aurora");
        Assert.Equal("Hello Aurora", text.Content);
        var result = text.Render();
        Assert.Contains("Text", result.ToString());
        Assert.Contains("Hello Aurora", result.ToString());
    }
}