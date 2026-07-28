namespace Aurora.Core.Components;

public class Text : AuroraComponent
{
    public string Content { get; set; }

    private Text(string content) => Content = content;

    public static Text Create(string content) => new(content);

    public override object Render() => $"Text[{Content}]";
}