# Agri-Setu v2 🌱

**Smart Agriculture Intelligence Platform — internship demonstration prototype**

Agri-Setu is a full-stack prototype that turns field sensor readings into simple, explainable recommendations for farmers. It includes a responsive dashboard, crop-aware irrigation logic, historical readings, a farmer assistant, field management, and a REST API that can accept data from an ESP32/Arduino device.

## ⚠️ Important project-integrity note

This repository is a **recreated/extended prototype**, not a copy of the original code held by another team member. Do not claim that every line is the original team's implementation. The project can be used to demonstrate your own development work and product understanding.

## Features

- 🌾 Crop and field selection
- 📡 Simulated live IoT readings
- 💧 Soil moisture monitoring
- 🌡️ Temperature and humidity monitoring
- ☀️ Light and rainfall readings
- 📈 12-point historical chart
- 🤖 Explainable recommendation engine
- 💬 Farmer assistant with rule-based responses
- 🔌 REST endpoint for real sensor ingestion
- 🩺 Field health score
- 📱 Responsive farmer-friendly UI
- 🧪 Demo mode without physical hardware
- 🗂️ Clean full-stack repository structure

## Architecture

```text
ESP32 / Sensor Simulator
        |
        | POST /api/sensors
        v
Express REST API
        |
        +---- validation
        +---- in-memory field data
        +---- recommendation engine
        |
        v
Responsive Web Dashboard
        |
        +---- live metrics
        +---- charts
        +---- assistant
        +---- recommendations
```

## Tech stack

- Frontend: HTML, CSS, JavaScript, Chart.js
- Backend: Node.js, Express
- API: REST
- Data: in-memory demo store
- AI-assisted layer: explainable crop-aware decision engine
- IoT: simulator + REST ingestion endpoint

## Run locally

Requirements: Node.js 18+

```bash
cd backend
npm install
npm start
```

Open:

`http://localhost:3000`

## API

### Latest reading

`GET /api/sensors/latest?fieldId=field-1`

### Historical readings

`GET /api/sensors/history?fieldId=field-1`

### Recommendation

`GET /api/recommendations?fieldId=field-1`

### Crops

`GET /api/crops`

### Fields

`GET /api/fields`

### Farmer assistant

`POST /api/assistant`

Example body:

```json
{
  "fieldId": "field-1",
  "message": "Should I irrigate today?"
}
```

### IoT ingestion

`POST /api/sensors`

Example body:

```json
{
  "fieldId": "field-1",
  "soilMoisture": 29,
  "temperature": 34,
  "humidity": 47,
  "light": 810,
  "rainfall": 0
}
```

## Connecting ESP32 later

The dashboard does not require hardware because it includes a simulator. For a real deployment, configure an ESP32 to send JSON readings to:

`POST /api/sensors`

with the fields shown above.

## What is prototype vs production

**Prototype:** in-memory storage, simulated sensor data, deterministic recommendation engine.

**Production roadmap:** PostgreSQL/MongoDB, authentication, MQTT, real weather API, trained ML models, multilingual voice assistant, notifications, and cloud deployment.

## Suggested demo flow

1. Select a field and crop.
2. Show live sensor cards.
3. Explain the recommendation and its reasons.
4. Show historical graph.
5. Ask the farmer assistant a question.
6. Demonstrate the REST API using Postman/curl.
7. Explain how an ESP32 can replace the simulator.

## License

For educational/demo use.
