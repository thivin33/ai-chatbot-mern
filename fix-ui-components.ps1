# Enhanced TypeScript to JavaScript Conversion Script
# This script more thoroughly removes TypeScript syntax

$srcDir = "d:\chatbot ai\src\components\ui"

function Fix-JSXFile {
    param (
        [string]$filePath
    )
    
    $fileName = [System.IO.Path]::GetFileName($filePath)
    $content = Get-Content $filePath -Raw
    
    # Remove export interface blocks (multi-line)
    $content = $content -replace '(?s)export interface \w+[^{]*\{[^}]*\}', ''
    
    # Remove interface blocks (multi-line)
    $content = $content -replace '(?s)interface \w+[^{]*\{[^}]*\}', ''
    
    # Remove type exports from export statements
    $content = $content -replace 'export \{\s*type\s+\w+,', 'export {'
    $content = $content -replace ',\s*type\s+\w+,', ','
    $content = $content -replace ',\s*type\s+\w+\s*\}', '}'
    
    # Remove React.forwardRef generic types (complex pattern)
    $content = $content -replace 'React\.forwardRef<[^>]+,\s*[^>]+>', 'React.forwardRef'
    
    # Remove VariantProps import type
    $content = $content -replace ',\s*VariantProps\s*\}', '}'
    $content = $content -replace 'import\s*\{\s*cva,\s*VariantProps\s*\}', 'import { cva }'
    
    # Remove extends clauses with types
    $content = $content -replace '\s*extends\s+React\.\w+<[^>]+>', ''
    $content = $content -replace '\s*extends\s+React\.\w+<[^>]+>,\s*VariantProps<[^>]+>', ''
    $content = $content -replace '\s*&\s*VariantProps<[^>]+>', ''
    
    # Clean up empty lines
    $content = $content -replace '(?m)^\s*$\n\s*$\n', "`n"
    $content = $content -replace '(?m)^\s*$\n\s*$\n', "`n"
    
    Set-Content -Path $filePath -Value $content -NoNewline
    Write-Host "Fixed: $fileName" -ForegroundColor Green
}

# Fix all .jsx files in components/ui
if (Test-Path $srcDir) {
    Write-Host "Fixing UI components..." -ForegroundColor Cyan
    Get-ChildItem -Path $srcDir -Filter "*.jsx" | ForEach-Object {
        Fix-JSXFile $_.FullName
    }
}

Write-Host "`nFix complete!" -ForegroundColor Green
