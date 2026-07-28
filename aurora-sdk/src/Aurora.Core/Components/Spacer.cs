namespace Aurora.Core.Components;

public class Spacer : AuroraComponent
{
    public int Size { get; set; }

    private Spacer(int size) => Size = size;

    public static Spacer Create(int size) => new(size);

    public override object Render() => $"Spacer[{Size}]";
}
