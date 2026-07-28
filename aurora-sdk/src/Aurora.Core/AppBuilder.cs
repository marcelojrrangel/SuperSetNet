namespace Aurora.Core;

public class AppBuilder
{
    private readonly List<AuroraComponent> _components = new();

    public AppBuilder Add(AuroraComponent component)
    {
        _components.Add(component);
        return this;
    }

    public void Run()
    {
        foreach (var component in _components)
        {
            Console.WriteLine(component.Render());
        }
    }
}