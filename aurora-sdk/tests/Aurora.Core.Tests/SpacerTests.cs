using Aurora.Core;
using Aurora.Core.Components;

namespace Aurora.Core.Tests;

public class SpacerTests
{
    [Fact]
    public void Spacer_Renders_With_Size_To_String()
    {
        var spacer = Spacer.Create(10);
        var result = spacer.Render();
        Assert.Contains("Spacer", result.ToString());
        Assert.Contains("10", result.ToString());
        Assert.Equal(10, spacer.Size);
    }

    [Fact]
    public void Spacer_Renders_Zero_Size()
    {
        var spacer = Spacer.Create(0);
        var result = spacer.Render();
        Assert.Contains("Spacer", result.ToString());
        Assert.Contains("0", result.ToString());
        Assert.Equal(0, spacer.Size);
    }
}
