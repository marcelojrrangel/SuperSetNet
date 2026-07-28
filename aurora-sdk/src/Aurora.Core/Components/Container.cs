namespace Aurora.Core.Components;

public class Container : AuroraComponent
{
    public List<AuroraComponent> Children { get; } = new();

    private Container() { }

    public static Container Create() => new();

    public Container Child(AuroraComponent component)
    {
        Children.Add(component);
        return this;
    }

    public override object Render() =>
        $"Container[{string.Join(", ", Children.Select(c => c.Render().ToString()))}]";
}