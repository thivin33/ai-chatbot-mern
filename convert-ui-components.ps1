# TypeScript to JavaScript Conversion Script
# This script converts .tsx and .ts files to .jsx and .js by removing type annotations

$srcDir = "d:\chatbot ai\src"

# Function to convert a single file
function Convert-TSFile {
    param (
        [string]$filePath
    )
    
    $content = Get-Content $filePath -Raw
    $fileName = [System.IO.Path]::GetFileNameWithoutExtension($filePath)
    $extension = [System.IO.Path]::GetExtension($filePath)
    $directory = [System.IO.Path]::GetDirectoryName($filePath)
    
    # Determine new extension
    $newExtension = if ($extension -eq ".tsx") { ".jsx" } else { ".js" }
    $newPath = Join-Path $directory "$fileName$newExtension"
    
    # Skip if already converted
    if (Test-Path $newPath) {
        Write-Host "Skipping $fileName (already exists)" -ForegroundColor Yellow
        return
    }
    
    # Remove TypeScript-specific syntax
    # Remove type imports
    $content = $content -replace 'import\s+type\s+\{[^}]+\}\s+from\s+[^;]+;', ''
    $content = $content -replace ',\s*type\s+(\w+)', ', $1'
    
    # Remove interface/type definitions (simple patterns)
    $content = $content -replace '(?m)^interface\s+\w+\s*\{[^}]*\}\s*$', ''
    $content = $content -replace '(?m)^type\s+\w+\s*=\s*[^;]+;\s*$', ''
    $content = $content -replace '(?m)^export\s+interface\s+\w+\s*\{[^}]*\}\s*$', ''
    $content = $content -replace '(?m)^export\s+type\s+\w+\s*=\s*[^;]+;\s*$', ''
    
    # Remove type annotations from function parameters
    $content = $content -replace ':\s*React\.FC<[^>]+>', ''
    $content = $content -replace ':\s*React\.ReactNode', ''
    $content = $content -replace ':\s*React\.ReactElement', ''
    $content = $content -replace ':\s*React\.KeyboardEvent', ''
    $content = $content -replace ':\s*React\.MouseEvent', ''
    $content = $content -replace ':\s*React\.FormEvent', ''
    $content = $content -replace ':\s*React\.ChangeEvent<[^>]+>', ''
    $content = $content -replace ':\s*HTMLElement', ''
    $content = $content -replace ':\s*HTMLDivElement', ''
    $content = $content -replace ':\s*HTMLInputElement', ''
    $content = $content -replace ':\s*HTMLTextAreaElement', ''
    $content = $content -replace ':\s*HTMLButtonElement', ''
    $content = $content -replace ':\s*string', ''
    $content = $content -replace ':\s*number', ''
    $content = $content -replace ':\s*boolean', ''
    $content = $content -replace ':\s*void', ''
    $content = $content -replace ':\s*any', ''
    $content = $content -replace ':\s*unknown', ''
    $content = $content -replace ':\s*never', ''
    
    # Remove generic type parameters
    $content = $content -replace '<[^>]+>\s*\(', '('
    $content = $content -replace 'React\.useState<[^>]+>', 'React.useState'
    $content = $content -replace 'React\.useRef<[^>]+>', 'React.useRef'
    $content = $content -replace 'React\.useCallback<[^>]+>', 'React.useCallback'
    $content = $content -replace 'React\.useMemo<[^>]+>', 'React.useMemo'
    $content = $content -replace 'useState<[^>]+>', 'useState'
    $content = $content -replace 'useRef<[^>]+>', 'useRef'
    $content = $content -replace 'useCallback<[^>]+>', 'useCallback'
    $content = $content -replace 'useMemo<[^>]+>', 'useMemo'
    
    # Remove 'as const'
    $content = $content -replace '\s+as\s+const', ''
    
    # Remove TypeScript non-null assertions
    $content = $content -replace '!\.', '?.'
    $content = $content -replace '!\)', ')'
    $content = $content -replace '!;', ';'
    $content = $content -replace '!,', ','
    
    # Update import extensions
    $content = $content -replace '\.tsx"', '.jsx"'
    $content = $content -replace "\.tsx'", ".jsx'"
    $content = $content -replace '\.ts"', '.js"'
    $content = $content -replace "\.ts'", ".js'"
    
    # Clean up multiple empty lines
    $content = $content -replace '(?m)^\s*$\n\s*$', "`n"
    
    # Write the converted file
    Set-Content -Path $newPath -Value $content -NoNewline
    Write-Host "Converted: $fileName$extension -> $fileName$newExtension" -ForegroundColor Green
}

# Find and convert all .tsx and .ts files in components/ui
$uiDir = Join-Path $srcDir "components\ui"
if (Test-Path $uiDir) {
    Write-Host "`nConverting UI components..." -ForegroundColor Cyan
    Get-ChildItem -Path $uiDir -Filter "*.tsx" | ForEach-Object {
        Convert-TSFile $_.FullName
    }
    Get-ChildItem -Path $uiDir -Filter "*.ts" | ForEach-Object {
        Convert-TSFile $_.FullName
    }
}

Write-Host "`nConversion complete!" -ForegroundColor Green
Write-Host "Note: Some complex type annotations may need manual review." -ForegroundColor Yellow
