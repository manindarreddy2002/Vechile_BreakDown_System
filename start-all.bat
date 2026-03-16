@echo off
echo ============================================
echo  RoadRescue - Starting all services
echo ============================================
echo NOTE: Make sure MongoDB is running on port 27017
echo NOTE: Make sure Redis is running on port 6379
echo NOTE: Make sure Kafka is running on port 9092
echo.

echo Starting auth-service on port 8081...
start "auth-service" cmd /k "java -jar auth-service\target\auth-service-1.0.0.jar"

timeout /t 5 /nobreak >nul

echo Starting booking-service on port 8082...
start "booking-service" cmd /k "java -jar booking-service\target\booking-service-1.0.0.jar"

echo Starting tracking-service on port 8083...
start "tracking-service" cmd /k "java -jar tracking-service\target\tracking-service-1.0.0.jar"

echo Starting chat-service on port 8084...
start "chat-service" cmd /k "java -jar chat-service\target\chat-service-1.0.0.jar"

echo Starting payment-service on port 8085...
start "payment-service" cmd /k "java -jar payment-service\target\payment-service-1.0.0.jar"

echo Starting notification-service on port 8086...
start "notification-service" cmd /k "java -jar notification-service\target\notification-service-1.0.0.jar"

echo Starting admin-service on port 8087...
start "admin-service" cmd /k "java -jar admin-service\target\admin-service-1.0.0.jar"

timeout /t 10 /nobreak >nul

echo Starting api-gateway on port 8080...
start "api-gateway" cmd /k "java -jar api-gateway\target\api-gateway-1.0.0.jar"

echo.
echo ============================================
echo  All services started!
echo  Frontend: cd frontend && npm start
echo ============================================
