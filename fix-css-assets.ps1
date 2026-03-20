$cssFiles = @(
    'c:\LOAN OFFICER DIGITAL FEILD\loan-field-system\frontend\src\pages\auth\AuthPage.css',
    'c:\LOAN OFFICER DIGITAL FEILD\loan-field-system\frontend\src\pages\dashboards\Dashboard.css'
)
foreach ($f in $cssFiles) {
    if (Test-Path $f) {
        $content = Get-Content $f -Raw
        $content = $content -replace [regex]::Escape("'../assets/"), "'../../assets/"
        $content = $content -replace [regex]::Escape('"../assets/'), '"../../assets/'
        Set-Content $f $content -NoNewline
        Write-Host "Fixed CSS: $f"
    }
}
Write-Host "Done"
