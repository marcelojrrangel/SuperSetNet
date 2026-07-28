namespace Aurora.Core;

public abstract class AuroraComponent
{
    public string Key { get; set; } = Guid.NewGuid().ToString();
    public abstract object Render();
}