$page = Invoke-WebRequest -Uri 'http://localhost:3000/calculator/rule-of-72-calculator' -UseBasicParsing
$html = $page.Content
$text = $html -replace '<[^>]+>',' ' -replace '\s+',' '
$matches = [regex]::Matches($text, 'nan', 'IgnoreCase')
foreach ($m in $matches) {
  $start = [math]::max(0, $m.Index - 30)
  $end = [math]::min($text.Length, $m.Index + 30)
  Write-Output ('...' + $text.Substring($start, $end - $start) + '...')
}
Write-Output ("---FOURIER---")
$page2 = Invoke-WebRequest -Uri 'http://localhost:3000/calculator/fourier-transform-calculator' -UseBasicParsing
$html2 = $page2.Content
$text2 = $html2 -replace '<[^>]+>',' ' -replace '\s+',' '
$matches2 = [regex]::Matches($text2, 'NAN', 'IgnoreCase')
foreach ($m in $matches2) {
  $start = [math]::max(0, $m.Index - 30)
  $end = [math]::min($text2.Length, $m.Index + 30)
  Write-Output ('...' + $text2.Substring($start, $end - $start) + '...')
}
Write-Output ("---AVOGADROS---")
$page3 = Invoke-WebRequest -Uri 'http://localhost:3000/calculator/avogadros-number-calculator' -UseBasicParsing
$html3 = $page3.Content
$text3 = $html3 -replace '<[^>]+>',' ' -replace '\s+',' '
$matches3 = [regex]::Matches($text3, 'error', 'IgnoreCase')
foreach ($m in $matches3) {
  $start = [math]::max(0, $m.Index - 30)
  $end = [math]::min($text3.Length, $m.Index + 30)
  Write-Output ('...' + $text3.Substring($start, $end - $start) + '...')
}
