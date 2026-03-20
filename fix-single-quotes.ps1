$pagesDir = 'c:\LOAN OFFICER DIGITAL FEILD\loan-field-system\frontend\src\pages'

$files = Get-ChildItem -Recurse $pagesDir -Filter '*.js'
foreach ($f in $files) {
    # Skip root-level files (already at correct depth)
    if ($f.Directory.FullName -eq $pagesDir) { continue }
    
    $content = Get-Content $f.FullName -Raw
    $changed = $false

    # Fix single-quoted paths that are still 1 level deep (../api, ../context, ../components)
    $patterns = @{
        "'../api/api'" = "'../../api/api'"
        "'../context/AuthContext'" = "'../../context/AuthContext'"
        "'../components/SignatureField'" = "'../../components/shared/SignatureField'"
        "'./Forms.css'" = "'../Forms.css'"
        "'./Dashboard.css'" = "'../dashboards/Dashboard.css'"
    }

    foreach ($kv in $patterns.GetEnumerator()) {
        if ($content -like "*$($kv.Key)*") {
            $content = $content.Replace($kv.Key, $kv.Value)
            $changed = $true
        }
    }

    if ($changed) {
        Set-Content $f.FullName $content -NoNewline
        Write-Host "Fixed single-quotes: $($f.FullName)"
    }
}
Write-Host "Scan complete."
