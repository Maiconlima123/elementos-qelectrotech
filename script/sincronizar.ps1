param(
    [string]$RepoPath = "",
    [string]$LocalScripts = ""
)

# Sincroniza os scripts .js do repositorio (<repo>\script) com a pasta local de scripts
# do QElectroTech (%APPDATA%\QElectroTech\QElectroTech\scripts), nos dois sentidos:
# o arquivo mais recente (LastWriteTimeUtc) vence. Nao apaga arquivos.

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($RepoPath)) {
    $RepoPath = Split-Path -Parent $PSScriptRoot
}
$repoScripts = Join-Path $RepoPath "script"
if (-not (Test-Path -LiteralPath $repoScripts)) {
    Write-Error "Pasta de scripts do repositorio nao encontrada: $repoScripts"
    exit 1
}
if ([string]::IsNullOrWhiteSpace($LocalScripts)) {
    $LocalScripts = Join-Path $env:APPDATA "QElectroTech\QElectroTech\scripts"
}
if (-not (Test-Path -LiteralPath $LocalScripts)) {
    New-Item -ItemType Directory -Path $LocalScripts -Force | Out-Null
}

$fromRepo = 0
$toRepo = 0
$errors = 0

function Sync-Dir {
    param([string]$SourceDir, [string]$DestDir, [ref]$Counter, [string]$Label)
    $files = Get-ChildItem -LiteralPath $SourceDir -Filter "*.js" -File -ErrorAction SilentlyContinue
    foreach ($f in $files) {
        $dest = Join-Path $DestDir $f.Name
        try {
            if (-not (Test-Path -LiteralPath $dest)) {
                Copy-Item -LiteralPath $f.FullName -Destination $dest -Force
                $Counter.Value++
            } else {
                $d = Get-Item -LiteralPath $dest
                if ($f.LastWriteTimeUtc -gt $d.LastWriteTimeUtc) {
                    Copy-Item -LiteralPath $f.FullName -Destination $dest -Force
                    (Get-Item -LiteralPath $dest).LastWriteTimeUtc = $f.LastWriteTimeUtc
                    $Counter.Value++
                }
            }
        } catch {
            $errors++
            Write-Warning ("Falha ao sincronizar {0} ({1}): {2}" -f $f.Name, $Label, $_.Exception.Message)
        }
    }
}

Sync-Dir -SourceDir $repoScripts -DestDir $LocalScripts -Counter ([ref]$fromRepo) -Label "repo -> local"
Sync-Dir -SourceDir $LocalScripts -DestDir $repoScripts -Counter ([ref]$toRepo) -Label "local -> repo"

Write-Output ("Sincronizacao concluida: {0} arquivo(s) repo -> local, {1} arquivo(s) local -> repo, {2} erro(s)." -f $fromRepo, $toRepo, $errors)
if ($errors -gt 0) { exit 1 } else { exit 0 }
