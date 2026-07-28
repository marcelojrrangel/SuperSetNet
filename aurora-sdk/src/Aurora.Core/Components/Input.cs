namespace Aurora.Core.Components;

public class Input : AuroraComponent
{
    public string Placeholder { get; set; }
    public string Value { get; set; } = string.Empty;

    private Input(string placeholder) => Placeholder = placeholder;

    public static Input Create(string placeholder) => new(placeholder);

    public override object Render() => $"Input[{Placeholder}, {Value}]";
}
