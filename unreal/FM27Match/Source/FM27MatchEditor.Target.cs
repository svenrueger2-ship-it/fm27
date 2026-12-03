using UnrealBuildTool;
using System.Collections.Generic;

public class FM27MatchEditorTarget : TargetRules
{
	public FM27MatchEditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("FM27Match");
	}
}
