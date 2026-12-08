# Lädt nachträglich gesetzte Windows-Benutzervariablen nur in diesen Prozess.
# Zugangsdaten werden weder ausgegeben noch in Dateien geschrieben.
$ErrorActionPreference = 'Stop'
foreach ($variableName in @(
    'OPENAI_API_KEY', 'ELEVENLABS_API_KEY', 'ELEVENLABS_VOICE_ID',
    'SPEECH_PROVIDER', 'OPENAI_TTS_MODEL', 'OPENAI_TTS_VOICE',
    'PIPER_MODEL', 'FFMPEG_PATH', 'FFPROBE_PATH'
)) {
    if ([string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($variableName, 'Process'))) {
        $userValue = [Environment]::GetEnvironmentVariable($variableName, 'User')
        if (-not [string]::IsNullOrWhiteSpace($userValue)) {
            [Environment]::SetEnvironmentVariable($variableName, $userValue, 'Process')
        }
    }
}
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    & node (Join-Path $PSScriptRoot 'studio.mjs') @args
    $resultCode = $LASTEXITCODE
} finally {
    Pop-Location
}
exit $resultCode

