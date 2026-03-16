# RoadRescue – Real-Time Vehicle Breakdown Assistance System

## Architecture

```
api-gateway        (port 8080) – Spring Cloud Gateway + JWT filter
auth-service       (port 8081) – User/Mechanic auth, JWT, MongoDB
booking-service    (port 8082) – Bookings, Cloudinary image upload, Kafka
tracking-service   (port 8083) – Real-time GPS via WebSocket + Redis
chat-service       (port 8084) – Real-time chat via WebSocket, MongoDB
payment-service    (port 8085) – Razorpay integration, MongoDB
notification-service (port 8086) – Kafka consumer, push via WebSocket
admin-service      (port 8087) – Aggregates all services via RestTemplate
frontend           (port 3000) – React + Tailwind + Framer Motion
```

## Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- MongoDB, Redis, Kafka (or use Docker Compose)

## Quick Start with Docker

```bash
docker-compose up --build
```

Then open http://localhost:3000

## Manual Start

### 1. Start Infrastructure
```bash
# MongoDB
mongod --dbpath /data/db

# Redis
redis-server

# Kafka (with Zookeeper)
zookeeper-server-start.sh config/zookeeper.properties
kafka-server-start.sh config/server.properties
```

### 2. Start Each Service
```bash
cd auth-service && mvn spring-boot:run
cd booking-service && mvn spring-boot:run
cd tracking-service && mvn spring-boot:run
cd chat-service && mvn spring-boot:run
cd payment-service && mvn spring-boot:run
cd notification-service && mvn spring-boot:run
cd admin-service && mvn spring-boot:run
cd api-gateway && mvn spring-boot:run
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm start
```

## Configuration

### Required API Keys (set in each service's application.yml)

| Service | Key | Where to get |
|---------|-----|--------------|
| booking-service | Cloudinary credentials | cloudinary.com |
| payment-service | Razorpay key/secret | razorpay.com |
| frontend/.env | Google Maps API key | console.cloud.google.com |
| frontend/.env | Razorpay key ID | razorpay.com |

### frontend/.env
```
REACT_APP_API_URL=http://localhost:8080
REACT_APP_GOOGLE_MAPS_KEY=your-google-maps-api-key
REACT_APP_RAZORPAY_KEY=your-razorpay-key-id
```

## API Endpoints

### Auth Service (via Gateway)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user/mechanic |
| POST | /api/auth/login | Login |
| GET | /api/auth/mechanics?vehicleType=CAR | Get mechanics by vehicle type |
| PUT | /api/auth/location/{userId} | Update mechanic location |

### Booking Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/bookings | Create booking |
| PUT | /api/bookings/{id}/accept | Mechanic accepts |
| PUT | /api/bookings/{id}/complete | Mark complete |
| GET | /api/bookings/user | User's bookings |
| GET | /api/bookings/mechanic | Mechanic's bookings |

### Payment Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/payments/create-order | Create Razorpay order |
| POST | /api/payments/verify | Verify payment signature |

### WebSocket Endpoints
| Service | Endpoint | Topic |
|---------|----------|-------|
| tracking-service | ws://localhost:8083/ws/tracking | /topic/tracking/{bookingId} |
| chat-service | ws://localhost:8084/ws/chat | /topic/chat/{bookingId} |
| notification-service | ws://localhost:8086/ws/notifications | /topic/notifications/{userId} |

## Vehicle Types
`BIKE` · `CAR` · `AUTO` · `LORRY` · `TRUCK` · `ALL`

## Problem Categories
`ENGINE` · `TIRE` · `BATTERY` · `BRAKE` · `FUEL` · `OTHER`

## User Roles
- `USER` – Can book mechanics, track, chat, pay
- `MECHANIC` – Can accept/reject requests, navigate, complete jobs
- `ADMIN` – Full system management
