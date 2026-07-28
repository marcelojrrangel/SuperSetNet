using Aurora.Core;
using Aurora.Core.Components;

namespace MyApp.Components;

// Example custom component
public class CustomComponent : AuroraComponent
{
    public string Title { get; set; } = "Custom Component";

    public override object Render() => $"CustomComponent[{Title}]";
}