@echo off
echo Starting MongoDB...
start "MongoDB" /MIN cmd /c "C:\tools\mongodbfull\mongodb-win32-x86_64-windows-7.0.4\bin\mongod.exe --dbpath C:\tools\mongodata --port 27017 --logpath C:\tools\mongodata\mongo.log"

echo Starting Redis...
start "Redis" /MIN cmd /c "C:\tools\redis\redis-server.exe --port 6379"

timeout /t 5 /nobreak >nul

echo Starting auth-service...
start "auth-service" /MIN cmd /c "java -jar C:\Users\chall\Downloads\Vechile_BreakDown_System\auth-service\target\auth-service-1.0.0.jar > C:\tools\logs\auth.log 2>&1"

timeout /t 5 /nobreak >nul

echo Starting booking-service...
start "booking-service" /MIN cmd /c "java -DSPRING_KAFKA_BOOTSTRAP_SERVERS=localhost:9092 -jar C:\Users\chall\Downloads\Vechile_BreakDown_System\booking-service\target\booking-service-1.0.0.jar > C:\tools\logs\booking.log 2>&1"

echo Starting tracking-service...
start "tracking-service" /MIN cmd /c "java -jar C:\Users\chall\Downloads\Vechile_BreakDown_System\tracking-service\target\tracking-service-1.0.0.jar > C:\tools\logs\tracking.log 2>&1"

echo Starting chat-service...
start "chat-service" /MIN cmd /c "java -jar C:\Users\chall\Downloads\Vechile_BreakDown_System\chat-service\target\chat-service-1.0.0.jar > C:\tools\logs\chat.log 2>&1"

echo Starting payment-service...
start "payment-service" /MIN cmd /c "java -jar C:\Users\chall\Downloads\Vechile_BreakDown_System\payment-service\target\payment-service-1.0.0.jar > C:\tools\logs\payment.log 2>&1"

echo Starting notification-service...
start "notification-service" /MIN cmd /c "java -jar C:\Users\chall\Downloads\Vechile_BreakDown_System\notification-service\target\notification-service-1.0.0.jar > C:\tools\logs\notification.log 2>&1"

echo Starting admin-service...
start "admin-service" /MIN cmd /c "java -jar C:\Users\chall\Downloads\Vechile_BreakDown_System\admin-service\target\admin-service-1.0.0.jar > C:\tools\logs\admin.log 2>&1"

timeout /t 10 /nobreak >nul

echo Starting api-gateway...
start "api-gateway" /MIN cmd /c "java -jar C:\Users\chall\Downloads\Vechile_BreakDown_System\api-gateway\target\api-gateway-1.0.0.jar > C:\tools\logs\gateway.log 2>&1"

timeout /t 10 /nobreak >nul

echo Starting frontend...
start "frontend" /MIN cmd /c "cd C:\Users\chall\Downloads\Vechile_BreakDown_System\frontend && npm start"

echo.
echo ============================================
echo  ALL SERVICES STARTED!
echo  Open: http://localhost:3000
echo ============================================
