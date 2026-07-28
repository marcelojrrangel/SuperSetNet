namespace Aurora.Core.Components;

public class Button : AuroraComponent
{
    public string Label { get; set; }
    public Action? OnTap { get; set; }

    private Button(string label) => Label = label;

    public static Button Create(string label) => new(label);

    public override object Render() => $"Button[{Label}]";
}