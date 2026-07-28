namespace Aurora.Core.Components;

public class Image : AuroraComponent
{
    public string Source { get; set; }

    private Image(string source) => Source = source;

    public static Image Create(string source) => new(source);

    public override object Render() => $"Image[{Source}]";
}
