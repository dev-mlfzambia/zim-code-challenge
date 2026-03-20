$base = 'c:\LOAN OFFICER DIGITAL FEILD\loan-field-system\frontend\src'

function Fix-File($path, $replacements) {
    if (-not (Test-Path $path)) { Write-Host "MISSING: $path"; return }
    $content = Get-Content $path -Raw
    foreach ($kv in $replacements.GetEnumerator()) {
        $content = $content -replace [regex]::Escape($kv.Key), $kv.Value
    }
    Set-Content $path $content -NoNewline
    Write-Host "Fixed: $path"
}

# ---- AUTH ----
$authPath = "$base\pages\auth"
Fix-File "$authPath\LoginPage.js" @{
    "'./AuthPage.css'" = "'./AuthPage.css'"
    '"../api/api"' = '"../../api/api"'
    '"../context/AuthContext"' = '"../../context/AuthContext"'
}
Fix-File "$authPath\RegisterPage.js" @{
    '"../api/api"' = '"../../api/api"'
    '"../context/AuthContext"' = '"../../context/AuthContext"'
}

# ---- DASHBOARDS ----
$dashPath = "$base\pages\dashboards"
foreach ($name in @('AdminDashboard','BranchManagerDashboard','LoanOfficerDashboard')) {
    Fix-File "$dashPath\$name.js" @{
        '"./Dashboard.css"' = '"./Dashboard.css"'
        '"./AdminDashboard.css"' = '"./AdminDashboard.css"'
        '"./BranchManagerDashboard.css"' = '"./BranchManagerDashboard.css"'
        '"../api/api"' = '"../../api/api"'
        '"../context/AuthContext"' = '"../../context/AuthContext"'
    }
}

# ---- CLIENTS ----
$clientPath = "$base\pages\clients"
foreach ($name in @('Clients','RegisterClient','Assessment','BusinessValuation')) {
    Fix-File "$clientPath\$name.js" @{
        '"./Forms.css"' = '"../Forms.css"'
        '"../api/api"' = '"../../api/api"'
        '"../context/AuthContext"' = '"../../context/AuthContext"'
        '"../components/SignatureField"' = '"../../components/shared/SignatureField"'
    }
}

# ---- GROUPS ----
$groupPath = "$base\pages\groups"
foreach ($name in @('Groups','GroupRegistration')) {
    Fix-File "$groupPath\$name.js" @{
        '"./Forms.css"' = '"../Forms.css"'
        '"../api/api"' = '"../../api/api"'
        '"../context/AuthContext"' = '"../../context/AuthContext"'
        '"../components/SignatureField"' = '"../../components/shared/SignatureField"'
    }
}

# ---- LOANS ----
$loanPath = "$base\pages\loans"
foreach ($name in @('IndividualLoanApplication','GroupLoanApplication','LoanUtilisationCheck','RecordPayment')) {
    Fix-File "$loanPath\$name.js" @{
        '"./Forms.css"' = '"../Forms.css"'
        '"./Dashboard.css"' = '"../dashboards/Dashboard.css"'
        '"../api/api"' = '"../../api/api"'
        '"../context/AuthContext"' = '"../../context/AuthContext"'
        '"../components/SignatureField"' = '"../../components/shared/SignatureField"'
        'API from "../api/api"' = 'API from "../../api/api"'
        'import API from "../api/api"' = 'import API from "../../api/api"'
    }
}

# ---- FIELD ----
$fieldPath = "$base\pages\field"
foreach ($name in @('FieldVisitReport','SyncQueue')) {
    Fix-File "$fieldPath\$name.js" @{
        '"./Forms.css"' = '"../Forms.css"'
        '"../api/api"' = '"../../api/api"'
        '"../context/AuthContext"' = '"../../context/AuthContext"'
    }
}

# ---- LAYOUT (uses ../context/AuthContext) ----
Fix-File "$base\components\layout\Layout.js" @{
    '"../context/AuthContext"' = '"../../context/AuthContext"'
}

Write-Host "All imports fixed!"
