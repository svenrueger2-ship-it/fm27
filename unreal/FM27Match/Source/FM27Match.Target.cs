using UnrealBuildTool;
using System.Collections.Generic;

public class FM27MatchTarget : TargetRules
{
	public FM27MatchTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Game;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("FM27Match");
	}
}
