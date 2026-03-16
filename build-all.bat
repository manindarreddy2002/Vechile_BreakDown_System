@echo off
set MVN=powershell -Command "& 'C:\maven\apache-maven-3.9.6\bin\mvn.cmd'"
set JAVA_HOME=C:\Program Files\Java\jdk-25.0.2

echo ============================================
echo  RoadRescue - Building all microservices
echo ============================================

echo [1/8] Building auth-service...
cd auth-service
powershell -Command "& 'C:\maven\apache-maven-3.9.6\bin\mvn.cmd' clean package -DskipTests -q"
if %errorlevel% neq 0 ( echo FAILED: auth-service & exit /b 1 )
cd ..

echo [2/8] Building booking-service...
cd booking-service
powershell -Command "& 'C:\maven\apache-maven-3.9.6\bin\mvn.cmd' clean package -DskipTests -q"
if %errorlevel% neq 0 ( echo FAILED: booking-service & exit /b 1 )
cd ..

echo [3/8] Building tracking-service...
cd tracking-service
powershell -Command "& 'C:\maven\apache-maven-3.9.6\bin\mvn.cmd' clean package -DskipTests -q"
if %errorlevel% neq 0 ( echo FAILED: tracking-service & exit /b 1 )
cd ..

echo [4/8] Building chat-service...
cd chat-service
powershell -Command "& 'C:\maven\apache-maven-3.9.6\bin\mvn.cmd' clean package -DskipTests -q"
if %errorlevel% neq 0 ( echo FAILED: chat-service & exit /b 1 )
cd ..

echo [5/8] Building payment-service...
cd payment-service
powershell -Command "& 'C:\maven\apache-maven-3.9.6\bin\mvn.cmd' clean package -DskipTests -q"
if %errorlevel% neq 0 ( echo FAILED: payment-service & exit /b 1 )
cd ..

echo [6/8] Building notification-service...
cd notification-service
powershell -Command "& 'C:\maven\apache-maven-3.9.6\bin\mvn.cmd' clean package -DskipTests -q"
if %errorlevel% neq 0 ( echo FAILED: notification-service & exit /b 1 )
cd ..

echo [7/8] Building admin-service...
cd admin-service
powershell -Command "& 'C:\maven\apache-maven-3.9.6\bin\mvn.cmd' clean package -DskipTests -q"
if %errorlevel% neq 0 ( echo FAILED: admin-service & exit /b 1 )
cd ..

echo [8/8] Building api-gateway...
cd api-gateway
powershell -Command "& 'C:\maven\apache-maven-3.9.6\bin\mvn.cmd' clean package -DskipTests -q"
if %errorlevel% neq 0 ( echo FAILED: api-gateway & exit /b 1 )
cd ..

echo ============================================
echo  All services built successfully!
echo ============================================
