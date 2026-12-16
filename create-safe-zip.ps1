param(
  [string]$ProjectRoot = $PSScriptRoot,
  [string]$Output = (Join-Path $PSScriptRoot ("ritvya-safe-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".zip"))
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$rootFull = ([System.IO.Path]::GetFullPath($ProjectRoot)).TrimEnd('\','/') + [System.IO.Path]::DirectorySeparatorChar
$outputFull = [System.IO.Path]::GetFullPath($Output)
$excludedDirs = @(".git", "node_modules", "dist", "build", "coverage", "uploads")

if (Test-Path -LiteralPath $outputFull) { throw "Refusing to overwrite an existing file: $outputFull" }
$parent = Split-Path -Parent $outputFull
if ($parent -and -not (Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Path $parent | Out-Null }

function Test-ExcludedFile([System.IO.FileInfo]$File) {
  $rel = $File.FullName.Substring($rootFull.Length).Replace('\','/')
  $parts = $rel -split "/"
  $dirs = if ($parts.Count -gt 1) { $parts[0..($parts.Count - 2)] } else { @() }
  foreach ($dir in $dirs) { if ($excludedDirs -contains $dir) { return $true } }

  $name = $File.Name
  if ($name -eq ".env") { return $true }
  if ($name -like ".env.*" -and $name -ne ".env.example") { return $true }
  if ($name -like "*.env") { return $true }
  return $false
}

$files = @(Get-ChildItem -LiteralPath $rootFull -Recurse -Force -File | Where-Object { -not (Test-ExcludedFile $_) })
$zip = [System.IO.Compression.ZipFile]::Open($outputFull, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($file in $files) {
    $rel = $file.FullName.Substring($rootFull.Length).Replace('\','/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally {
  $zip.Dispose()
}

Write-Host ("Created {0} with {1} files." -f $outputFull, $files.Count)
