param(
    [string]$RepoPath = "",
    [string]$TaskName = "QET Sincronizar Scripts",
    [int]$IntervalMinutes = 1440,
    [switch]$SkipTask
)

# Configura o QElectroTech neste PC para usar a colecao de elementos e os scripts do repositorio:
# 1. registro elements-collections\custom-collection-path = <repo>\elements
# 2. registro scripting\enabled = true
# 3. roda a sincronizacao inicial dos scripts (.js)
# 4. registra tarefa agendada que repete a sincronizacao a cada N minutos (padrao: 1440 = 24 horas)
# Uso: powershell -ExecutionPolicy Bypass -File .\configurar-qet.ps1 [-RepoPath "C:\caminho\elementos-qelectrotech"]

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($RepoPath)) {
    $RepoPath = Split-Path -Parent $PSScriptRoot
}
if (-not (Test-Path -LiteralPath $RepoPath)) {
    Write-Error "Repositorio nao encontrado: $RepoPath"
    exit 1
}
$rp = Resolve-Path -LiteralPath $RepoPath
if ($rp.ProviderPath) { $RepoPath = $rp.ProviderPath } else { $RepoPath = $rp.Path }
$RepoPath = $RepoPath.TrimEnd('\', '/')
$elements = Join-Path $RepoPath "elements"
if (-not (Test-Path -LiteralPath $elements)) {
    Write-Error "Pasta elements nao encontrada em: $RepoPath"
    exit 1
}
$syncScript = Join-Path $RepoPath "script\sincronizar.ps1"
if (-not (Test-Path -LiteralPath $syncScript)) {
    Write-Error "sincronizar.ps1 nao encontrado em: $RepoPath\script"
    exit 1
}

$base = "HKCU:\Software\QElectroTech\QElectroTech"
New-Item -Path "$base\elements-collections" -Force | Out-Null
Set-ItemProperty -Path "$base\elements-collections" -Name "custom-collection-path" -Value $elements
New-Item -Path "$base\scripting" -Force | Out-Null
Set-ItemProperty -Path "$base\scripting" -Name "enabled" -Value "true"
Write-Output "Registro atualizado: custom-collection-path = $elements ; scripting\enabled = true"

& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $syncScript -RepoPath $RepoPath
if ($LASTEXITCODE -ne 0) { Write-Warning "A sincronizacao inicial retornou codigo $LASTEXITCODE." }

if (-not $SkipTask) {
    try {
        $vbsLauncher = Join-Path $RepoPath "script\executar-oculto.vbs"
        if (Test-Path -LiteralPath $vbsLauncher) {
            # wscript.exe e um executavel de interface grafica: nao cria janela de console.
            # O VBS roda o PowerShell com a janela oculta, evitando o "flash" do terminal.
            $actionObj = New-ScheduledTaskAction -Execute "wscript.exe" -Argument ('//B //Nologo "' + $vbsLauncher + '" "' + $syncScript + '" -RepoPath "' + $RepoPath + '"')
        } else {
            $actionObj = New-ScheduledTaskAction -Execute "powershell.exe" -Argument ('-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $syncScript + '"')
        }
        $trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes $IntervalMinutes)
        $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
        Register-ScheduledTask -TaskName $TaskName -Action $actionObj -Trigger $trigger -Settings $settings -Description "Sincroniza os scripts .js do repositorio com o QElectroTech" -Force | Out-Null
        $intervaloTxt = "$IntervalMinutes minuto(s)"
        if ($IntervalMinutes -ge 60 -and ($IntervalMinutes % 60) -eq 0) {
            $intervaloTxt = "$($IntervalMinutes / 60) hora(s) ($IntervalMinutes minuto(s))"
        }
        Write-Output "Tarefa agendada criada: '$TaskName' (a cada $intervaloTxt)."
    } catch {
        Write-Warning ("Nao foi possivel criar a tarefa agendada '{0}': {1}. Rode a sincronizacao manualmente com script\sincronizar.ps1." -f $TaskName, $_.Exception.Message)
    }
}

Write-Output "Pronto. Reinicie o QElectroTech se ele ja estava aberto, para carregar a colecao custom."
exit 0
