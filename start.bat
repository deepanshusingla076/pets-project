@echo off
echo Starting PetConnect Application...

echo Starting Backend Service...
start cmd /k "cd backend && npm install && npm run dev"

echo Starting Frontend Service...
start cmd /k "cd frontend && npm install && npm run dev"

echo PetConnect services are starting in separate windows.
echo You can close this window now.
pause