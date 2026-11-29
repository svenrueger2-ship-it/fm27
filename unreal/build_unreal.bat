@echo off
setlocal
title FM27 - Unreal-3D bauen
echo.
echo  FUSSBALL MANAGER 2027 - Unreal-3D-Client bauen
echo  ==============================================
echo.
rem v2.9: Unreal-Ordner automatisch finden (5.5 bevorzugt, sonst die neueste installierte 5.x-Version)
if defined FM27_UE (set "UE=%FM27_UE%") else (set "UE=%ProgramFiles%\Epic Games\UE_5.5")
if not exist "%UE%\Engine\Build\BatchFiles\RunUAT.bat" (
  for /d %%D in ("%ProgramFiles%\Epic Games\UE_5.*" "C:\Epic Games\UE_5.*" "D:\Epic Games\UE_5.*" "D:\Program Files\Epic Games\UE_5.*") do (
    if exist "%%~D\Engine\Build\BatchFiles\RunUAT.bat" set "UE=%%~D"
  )
)
if not exist "%UE%\Engine\Build\BatchFiles\RunUAT.bat" (
  echo  Keine Unreal Engine 5 gefunden.
  echo  Bitte im Epic Games Launcher unter "Unreal Engine - Bibliothek" eine Version 5.x installieren
  echo  ^(empfohlen 5.5^). Anderer Ordner? Vorher eingeben:  set FM27_UE=D:\Pfad\UE_5.5
  pause
  exit /b 1
)
echo  Unreal Engine: %UE%
set "VSW=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
set "VSOK="
if exist "%VSW%" for /f "usebackq delims=" %%V in (`"%VSW%" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do set "VSOK=1"
if not defined VSOK (
  echo.
  echo  Visual Studio 2022 mit C++ fehlt - ohne den C++-Compiler kann Unreal nichts bauen.
  echo  Kostenlos laden: https://visualstudio.microsoft.com/de/vs/community/
  echo  Im Installer ankreuzen: "Spieleentwicklung mit C++" ^(inkl. Windows 10/11 SDK^).
  echo  Danach dieses Fenster schliessen und den Bau im Spiel erneut starten.
  pause
  exit /b 1
)
set "PROJ=%~dp0FM27Match\FM27Match.uproject"
set "OUT=%LOCALAPPDATA%\FM27\unreal"
echo  Projekt:  %PROJ%
echo  Ziel:     %OUT%\Windows\FM27Match.exe
echo.
echo  Der erste Build dauert 20-60 Minuten (Shader werden kompiliert).
echo.
call "%UE%\Engine\Build\BatchFiles\RunUAT.bat" BuildCookRun -project="%PROJ%" -noP4 -platform=Win64 -clientconfig=Shipping -build -cook -stage -pak -archive -archivedirectory="%OUT%" -utf8output
if errorlevel 1 (
  echo.
  echo  FEHLER beim Bauen. Bitte das Fenster mit dem Fehlertext als Screenshot schicken.
  pause
  exit /b 1
)
echo.
echo  FERTIG! Im Spiel: Einstellungen - 3D-Spiel - 3D-Engine: "Unreal Engine 5 (Windows, Beta)"
pause
