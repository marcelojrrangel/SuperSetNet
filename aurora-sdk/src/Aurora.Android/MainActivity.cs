using Android.App;
using Android.OS;
using Aurora.Core;
using AuroraButton = Aurora.Core.Components.Button;
using AuroraText = Aurora.Core.Components.Text;
using AuroraContainer = Aurora.Core.Components.Container;

namespace Aurora.Android;

[Activity(Label = "@string/app_name", MainLauncher = true)]
public class MainActivity : Activity
{
    protected override void OnCreate(Bundle? savedInstanceState)
    {
        base.OnCreate(savedInstanceState);

        // Demo Aurora Builder rendering (console output for MVP)
        // Real Skia rendering will be implemented in Phase 2
        new AppBuilder()
            .Add(AuroraContainer.Create()
                .Child(AuroraText.Create("Aurora Builder Android Demo"))
                .Child(AuroraButton.Create("Tap Me"))
                .Child(AuroraButton.Create("Cancel")))
            .Run();
    }
}