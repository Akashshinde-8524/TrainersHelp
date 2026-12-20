@echo off
echo ====================================================
echo Starting TrainersHelp Full Platform (Backend + Frontend)
echo ====================================================
start "TrainersHelp Backend (Spring Boot 8085)" cmd /k "cd /d "%~dp0backend" && set SPRING_PROFILES_ACTIVE=dev && "C:\Users\ASUS TUF F17\AppData\Local\Programs\Maven\apache-maven-3.9.9\bin\mvn.cmd" spring-boot:run"
start "TrainersHelp Frontend (Vite React 5173)" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"
echo Both services have launched in new windows!
echo Backend API: http://127.0.0.1:8085
echo Frontend App: http://localhost:5173
pause
