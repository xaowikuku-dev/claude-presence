; Instalador de FreePresence (Inno Setup 6). Lo genera build_instalador.ps1.
#ifndef AppVersion
  #define AppVersion "1.0.0"
#endif
#define AppName "FreePresence"
#define AppExe "FreePresence.exe"
; Nombres hasta la 1.2.1 (Claude Presence): se limpian al actualizar.
#define OldAppExe "ClaudePresence.exe"
#define OldAppName "Claude Presence"
#define OldRunName "ClaudePresence"
#define RunName "FreePresence"
#define RunKey "Software\Microsoft\Windows\CurrentVersion\Run"
; AppId, MutexName, la clave Software\ClaudePresence (idioma) y la carpeta de datos NO cambian: así actualiza encima.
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
OutputBaseFilename=FreePresence-Setup-{#AppVersion}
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
spanish.AppRunning=FreePresence está abierta. ¿Cerrarla para continuar?
english.AppRunning=FreePresence is running. Close it to continue?

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"
Name: "autostart"; Description: "{cm:AutoStart}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "..\build\dist\FreePresence\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[InstallDelete]
; Restos de la versión anterior (ClaudePresence): exe, accesos directos y carpeta del menú Inicio.
Type: files; Name: "{app}\{#OldAppExe}"
Type: files; Name: "{autoprograms}\{#OldAppName}.lnk"
Type: files; Name: "{autodesktop}\{#OldAppName}.lnk"
Type: filesandordirs; Name: "{autoprograms}\{#OldAppName}"

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; Tasks: desktopicon

[Registry]
; Inicio con Windows si se marca la tarea. Si venía de la 1.2.1 con la entrada antigua (ClaudePresence),
; MigrateOldAutostart (en [Code]) la pasa a FreePresence aunque la tarea no esté marcada: queda como estaba.
Root: HKCU; Subkey: "{#RunKey}"; ValueType: string; ValueName: "{#RunName}"; ValueData: """{app}\{#AppExe}"" --minimized"; Tasks: autostart; Flags: uninsdeletevalue

; Idioma elegido en el instalador: la app lo usa la primera vez que se abre.
Root: HKCU; Subkey: "Software\ClaudePresence"; ValueType: string; ValueName: "InstallLang"; ValueData: "{language}"; Flags: uninsdeletekey

[Run]
Filename: "{app}\{#AppExe}"; Description: "{cm:LaunchProgram,{#AppName}}"; Flags: nowait postinstall skipifsilent
Filename: "{app}\{#AppExe}"; Parameters: "--after-update"; Flags: nowait; Check: WizardSilent

[UninstallRun]
Filename: "{sys}\taskkill.exe"; Parameters: "/F /IM {#AppExe}"; Flags: runhidden; RunOnceId: "KillApp"
Filename: "{sys}\taskkill.exe"; Parameters: "/F /IM {#OldAppExe}"; Flags: runhidden; RunOnceId: "KillOldApp"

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
      Exec(ExpandConstant('{sys}\taskkill.exe'), '/F /IM {#OldAppExe}', '', SW_HIDE, ewWaitUntilTerminated, i);
      WaitForAppClosed;
    end else Result := False;
  end;
end;

// Actualización desde la 1.2.1: si existía la entrada de inicio antigua, crea la nueva con el exe nuevo
// y borra la antigua (apuntaba a ClaudePresence.exe, que [InstallDelete] ya eliminó).
procedure MigrateOldAutostart;
begin
  if RegValueExists(HKEY_CURRENT_USER, '{#RunKey}', '{#OldRunName}') then
  begin
    RegWriteStringValue(HKEY_CURRENT_USER, '{#RunKey}', '{#RunName}',
      '"' + ExpandConstant('{app}\{#AppExe}') + '" --minimized');
    RegDeleteValue(HKEY_CURRENT_USER, '{#RunKey}', '{#OldRunName}');
  end;
end;

// «Invitar y ganar»: el instalador descargado desde un enlace de invitación lleva el código en su nombre
// (FreePresence-Setup_inv-CODIGO.exe). Se anota para que la bienvenida lo muestre ya puesto.
procedure SaveInviteCode;
var
  Name, Code, Dir: String;
  i: Integer;
begin
  Name := Lowercase(ExtractFileName(ExpandConstant('{srcexe}')));
  i := Pos('_inv-', Name);
  if i = 0 then Exit;
  i := i + 5;
  Code := '';
  while (i <= Length(Name)) and (Length(Code) < 20) and (((Name[i] >= 'a') and (Name[i] <= 'z')) or ((Name[i] >= '0') and (Name[i] <= '9'))) do
  begin
    Code := Code + Name[i];
    i := i + 1;
  end;
  if Code = '' then Exit;
  Dir := ExpandConstant('{userappdata}\Claude Presence');
  ForceDirectories(Dir);
  SaveStringToFile(Dir + '\invite.txt', Code, False);
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    MigrateOldAutostart;
    SaveInviteCode;
  end;
end;

// Al desinstalar no deja entradas de inicio apuntando a un exe borrado (la app también las crea por su cuenta).
procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usUninstall then
  begin
    RegDeleteValue(HKEY_CURRENT_USER, '{#RunKey}', '{#RunName}');
    RegDeleteValue(HKEY_CURRENT_USER, '{#RunKey}', '{#OldRunName}');
  end;
end;
