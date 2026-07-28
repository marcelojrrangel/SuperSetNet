using Aurora.Core;
using Aurora.Core.Components;

namespace Aurora.Core.Tests;

public class ImageTests
{
    [Fact]
    public void Image_Renders_With_Source_To_String()
    {
        var image = Image.Create("https://example.com/photo.png");
        var result = image.Render();
        Assert.Contains("Image", result.ToString());
        Assert.Contains("https://example.com/photo.png", result.ToString());
        Assert.Equal("https://example.com/photo.png", image.Source);
    }

    [Fact]
    public void Image_Renders_Empty_Source()
    {
        var image = Image.Create("");
        var result = image.Render();
        Assert.Contains("Image", result.ToString());
        Assert.Equal("", image.Source);
    }
}
