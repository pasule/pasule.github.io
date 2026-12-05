# Commit and push; the VPS self-hosted runner builds and deploys automatically.
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$Message,
    [switch]$SkipDeploy,
    [switch]$LocalDeploy,
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
& (Join-Path $PSScriptRoot "scripts\push.ps1") @PSBoundParameters
