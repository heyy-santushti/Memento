@echo off
cd /d "%~dp0"
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit((a==20&&b>=19)||(a==22&&b>=12)||a>22?0:1)"
if errorlevel 1 (
  echo Node.js nahi mila ya purana hai. https://nodejs.org se LTS version install karein.
  pause
  exit /b 1
)
echo Packages install ho rahe hain, pehli baar thoda time lagega...
call npm install
if errorlevel 1 (
  echo Install fail hua. Upar ka error dekhein.
  pause
  exit /b 1
)
set OPEN_BROWSER=1
call npm run dev
pause
