@echo off
echo 1. Correction firebase.ts...
powershell -Command "(Get-Content src/api/firebase.ts) -replace 'export type { User, DocumentData', 'export type { DocumentData' | Set-Content src/api/firebase.ts"

echo 2. Suppression dossiers en double...
rmdir /s /q src\components\Layouts 2>nul
rmdir /s /q src\components\Dashboard 2>nul
rmdir /s /q src\components\Auth 2>nul

echo 3. Test compilation...
npx tsc --noEmit
pause