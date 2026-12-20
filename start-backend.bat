@echo off
echo ====================================================
echo Starting TrainersHelp Spring Boot Backend API (Port 8085)...
echo ====================================================
cd /d "%~dp0backend"
set SPRING_PROFILES_ACTIVE=dev
"C:\Users\ASUS TUF F17\AppData\Local\Programs\Maven\apache-maven-3.9.9\bin\mvn.cmd" spring-boot:run
pause
