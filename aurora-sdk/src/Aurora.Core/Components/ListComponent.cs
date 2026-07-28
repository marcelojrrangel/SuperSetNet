namespace Aurora.Core.Components;

public class ListComponent : AuroraComponent
{
    public List<string> Items { get; } = new();

    private ListComponent() { }

    public static ListComponent Create() => new();

    public ListComponent Item(string item)
    {
        Items.Add(item);
        return this;
    }

    public override object Render() => $"List[{string.Join(", ", Items)}]";
}
