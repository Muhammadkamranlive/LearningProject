# AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software.
#
# The author's tool for licences. Nobody can use Diagram Studio without a code made here.
#
#   One time:   .\New-StudioLicense.ps1 -InitKeys
#               Makes the signing key pair. The PRIVATE key stays on this Windows account (protected by Windows, never in the repository).
#               The PUBLIC key is written to ..\js\core\license-key.js (the tool can check codes with it, but cannot make them).
#
#   Each licence:  .\New-StudioLicense.ps1 -Licensee "Name" [-Organization "Company"] [-Days 365]
#               Writes a .license file (and prints its path). Give that file, or the code inside it, to the person.
#               Leave -Days out (or 0) for a licence that does not expire.
#
# BACK UP  %USERPROFILE%\.autosoft\diagramstudio-signing.key  (it only opens on this Windows account). Without it you cannot issue
# new licences; if you make new keys, every licence issued before stops working.
param(
    [switch]$InitKeys,
    [switch]$Force,
    [string]$Licensee,
    [string]$Organization = '',
    [int]$Days = 0,
    [string]$OutFile
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Security

$product  = 'AutoSoft Diagram Studio'
$keyDir   = Join-Path $env:USERPROFILE '.autosoft'
$keyFile  = Join-Path $keyDir 'diagramstudio-signing.key'
$toolRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$pubFile  = Join-Path $toolRoot 'js\core\license-key.js'

function ConvertTo-Base64Url([byte[]]$bytes) {
    [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
}

function Write-Utf8NoBom([string]$path, [string]$text) {
    [System.IO.File]::WriteAllText($path, $text, (New-Object System.Text.UTF8Encoding($false)))
}

if ($InitKeys) {
    if ((Test-Path $keyFile) -and -not $Force) {
        throw "A signing key already exists at $keyFile. Making a new one would invalidate every licence issued so far. Use -Force only if that is what you want."
    }
    if (-not (Test-Path $keyDir)) { New-Item -ItemType Directory -Path $keyDir | Out-Null }

    $params = New-Object System.Security.Cryptography.CngKeyCreationParameters
    $params.ExportPolicy = [System.Security.Cryptography.CngExportPolicies]::AllowPlaintextExport
    $key = [System.Security.Cryptography.CngKey]::Create([System.Security.Cryptography.CngAlgorithm]::ECDsaP256, $null, $params)

    $private = $key.Export([System.Security.Cryptography.CngKeyBlobFormat]::EccPrivateBlob)
    $public  = $key.Export([System.Security.Cryptography.CngKeyBlobFormat]::EccPublicBlob)   # 8 byte header + X (32) + Y (32)
    $key.Dispose()

    $protected = [System.Security.Cryptography.ProtectedData]::Protect($private, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
    Write-Utf8NoBom $keyFile ([Convert]::ToBase64String($protected))

    $point = New-Object byte[] 65                      # uncompressed EC point: 0x04 + X + Y
    $point[0] = 4
    [Array]::Copy($public, 8, $point, 1, 64)
    $js = "/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */`r`n" +
          "/* The public half of the licence key. Written by License/New-StudioLicense.ps1 -InitKeys. Only the author holds the private half. */`r`n" +
          "window.AD = window.AD || {};`r`n" +
          "window.AD.LICENSE_PUBLIC_KEY = '" + [Convert]::ToBase64String($point) + "';`r`n"
    Write-Utf8NoBom $pubFile $js

    Write-Host "Signing key created (private key stays on this Windows account): $keyFile"
    Write-Host "Public key written to: $pubFile"
    Write-Host 'Back up the private key file. Now issue a licence with -Licensee "Name".'
    return
}

if ([string]::IsNullOrWhiteSpace($Licensee)) { throw 'Give -Licensee "Name" (or run once with -InitKeys).' }
if (-not (Test-Path $keyFile)) { throw "No signing key at $keyFile. Run once with -InitKeys." }

$protectedBytes = [Convert]::FromBase64String((Get-Content $keyFile -Raw).Trim())
$privateBlob = [System.Security.Cryptography.ProtectedData]::Unprotect($protectedBytes, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
$cng = [System.Security.Cryptography.CngKey]::Import($privateBlob, [System.Security.Cryptography.CngKeyBlobFormat]::EccPrivateBlob)
$ecdsa = New-Object System.Security.Cryptography.ECDsaCng($cng)

$payload = [ordered]@{
    v            = 1
    product      = $product
    licensee     = $Licensee
    organization = $Organization
    issued       = (Get-Date).ToString('yyyy-MM-dd')
    expires      = $(if ($Days -gt 0) { (Get-Date).AddDays($Days).ToString('yyyy-MM-dd') } else { '' })
    id           = [guid]::NewGuid().ToString()
}
$payloadBytes = [System.Text.Encoding]::UTF8.GetBytes(($payload | ConvertTo-Json -Compress))
$signature    = $ecdsa.SignData($payloadBytes, [System.Security.Cryptography.HashAlgorithmName]::SHA256)   # r||s, 64 bytes: what WebCrypto checks
$ecdsa.Dispose(); $cng.Dispose()

$token = 'ASDS1.' + (ConvertTo-Base64Url $payloadBytes) + '.' + (ConvertTo-Base64Url $signature)

if (-not $OutFile) {
    $dir = Join-Path $keyDir 'licenses'
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
    $safe = ($Licensee -replace '[^a-zA-Z0-9]+', '-').Trim('-').ToLower()
    $OutFile = Join-Path $dir ($safe + '.license')
}
Write-Utf8NoBom $OutFile $token

Write-Host "Licence for '$Licensee' written to: $OutFile"
Write-Host $(if ($Days -gt 0) { "Expires: $($payload.expires)" } else { 'Does not expire.' })
Write-Host 'Give that file (or the code inside it) to the person. Do not put it in the repository.'
