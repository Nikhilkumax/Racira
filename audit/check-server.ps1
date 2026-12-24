try {
  $r = Invoke-WebRequest -Uri 'http://localhost:3000' -UseBasicParsing -TimeoutSec 3
  $s = $r.StatusCode
  Write-Output ("SERVER RUNNING: " + $s)
} catch {
  Write-Output ("SERVER NOT RUNNING: " + $_.Exception.Message)
}
