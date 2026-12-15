; Instalador de Claude Presence (Inno Setup 6). Lo genera build_instalador.ps1.
#ifndef AppVersion
  #define AppVersion "1.0.0"
#endif
#define AppName "Claude Presence"
#define AppExe "ClaudePresence.exe"
#define MutexName "ClaudePresenceAppMutex"

[Setup]
AppId={{6C2B7B5E-3F0D-4E55-9A1B-C1A0D5E7A2F4}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=xaowikuku-dev
AppPublisherURL=https://github.com/xaowikuku-dev/claude-presence
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
OutputDir=..\build\installer
OutputBaseFilename=ClaudePresence-Setup-{#AppVersion}
SetupIconFile=..\icono\icono.ico
UninstallDisplayIcon={app}\{#AppExe}
Compression=lzma2/ultra
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
RestartApplications=no
ArchitecturesInstallIn64BitMode=x64compatible
LicenseFile=..\LICENSE
; Siempre pregunta el idioma (Español / English); la app arranca en ese idioma.
ShowLanguageDialog=yes
UsePreviousLanguage=no

[Languages]
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[CustomMessages]
spanish.AutoStart=Iniciar con Windows
english.AutoStart=Start with Windows
spanish.AppRunning=Claude Presence está abierta. ¿Cerrarla para continuar?
english.AppRunning=Claude Presence is running. Close it to continue?

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"
Name: "autostart"; Description: "{cm:AutoStart}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "..\build\dist\ClaudePresence\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; Tasks: desktopicon

[Registry]
; Mismo nombre que usa la app, así reemplaza la entrada de la versión antigua (VBS).
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: string; ValueName: "ClaudePresence"; ValueData: """{app}\{#AppExe}"" --minimized"; Tasks: autostart; Flags: uninsdeletevalue

; Idioma elegido en el instalador: la app lo usa la primera vez que se abre.
Root: HKCU; Subkey: "Software\ClaudePresence"; ValueType: string; ValueName: "InstallLang"; ValueData: "{language}"; Flags: uninsdeletekey

[Run]
Filename: "{app}\{#AppExe}"; Description: "{cm:LaunchProgram,{#AppName}}"; Flags: nowait postinstall skipifsilent
Filename: "{app}\{#AppExe}"; Parameters: "--minimized"; Flags: nowait runhidden; Check: WizardSilent

[UninstallRun]
Filename: "{sys}\taskkill.exe"; Parameters: "/F /IM {#AppExe}"; Flags: runhidden; RunOnceId: "KillApp"

[Code]
procedure WaitForAppClosed;
var i: Integer;
begin
  for i := 1 to 40 do
  begin
    if not CheckForMutexes('{#MutexName}') then Exit;
    Sleep(250);
  end;
end;

function InitializeSetup(): Boolean;
var i: Integer;
begin
  Result := True;
  if CheckForMutexes('{#MutexName}') then
  begin
    if WizardSilent or (MsgBox(CustomMessage('AppRunning'), mbConfirmation, MB_YESNO) = IDYES) then
    begin
      Exec(ExpandConstant('{sys}\taskkill.exe'), '/F /IM {#AppExe}', '', SW_HIDE, ewWaitUntilTerminated, i);
      WaitForAppClosed;
    end else Result := False;
  end;
end;
