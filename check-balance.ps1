$url = "http://localhost:8888/api/version"
$totalRequests = 200
$countV1 = 0
$countV2 = 0

for ($i = 1; $i -le $totalRequests; $i++) {
    $response = curl.exe -s $url
    $version = $response
    Write-Host $version
    
    if ($response -match "v1.0.0") {
        $countV1++
    } elseif ($response -match "v2.0.0") {
        $countV2++
    }
}

$percentV1 = [math]::Round(($countV1 / $totalRequests) * 100, 1)
$percentV2 = [math]::Round(($countV2 / $totalRequests) * 100, 1)

Write-Host ""
Write-Host "Total requests: $totalRequests"
Write-Host "v1.0.0: $countV1 ($percentV1%)"
Write-Host "v2.0.0: $countV2 ($percentV2%)"