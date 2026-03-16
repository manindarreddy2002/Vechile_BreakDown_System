$mvn = "C:\maven\apache-maven-3.9.6\bin\mvn.cmd"
$services = @("auth-service","booking-service","tracking-service","chat-service","payment-service","notification-service","admin-service","api-gateway")
$root = "C:\Users\chall\Downloads\Vechile_BreakDown_System"

foreach ($svc in $services) {
    Write-Host "Building $svc..." -ForegroundColor Cyan
    $result = & $mvn -f "$root\$svc\pom.xml" clean package -DskipTests 2>&1
    if ($LASTEXITCODE -ne 0) {
        $result | Select-String "ERROR" | Write-Host -ForegroundColor Red
        Write-Host "FAILED: $svc" -ForegroundColor Red
    } else {
        Write-Host "OK: $svc" -ForegroundColor Green
    }
}
Write-Host "All builds done!" -ForegroundColor Yellow
