const express = require("express");
const cors = require("cors");
const path = require("path");
const { fields, cropProfiles, readings, generateReading, addReading, latest } = require("./data");
const { recommend } = require("./recommendationEngine");
const { answer } = require("./assistant");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

function getField(id) {
  return fields.find(field => field.id === id) || fields[0];
}

app.get("/api/fields", (req, res) => res.json(fields));

app.get("/api/crops", (req, res) => res.json(Object.values(cropProfiles)));

app.get("/api/sensors/latest", (req, res) => {
  const field = getField(req.query.fieldId);
  res.json({ field, reading: latest(field.id) });
});

app.get("/api/sensors/history", (req, res) => {
  const field = getField(req.query.fieldId);
  res.json({ field, readings: readings[field.id] || [] });
});

app.get("/api/recommendations", (req, res) => {
  const field = getField(req.query.fieldId);
  const reading = latest(field.id);
  res.json(recommend(reading, field.crop));
});

app.post("/api/assistant", (req, res) => {
  const fieldId = req.body?.fieldId;
  const message = String(req.body?.message || "").trim();

  if (!message) return res.status(400).json({ error: "Message is required." });

  res.json({
    answer: answer(fieldId, message),
    mode: "explainable-prototype"
  });
});

app.post("/api/sensors", (req, res) => {
  const field = getField(req.body?.fieldId);
  const keys = ["soilMoisture", "temperature", "humidity", "light", "rainfall"];

  for (const key of keys) {
    if (typeof req.body[key] !== "number" || !Number.isFinite(req.body[key])) {
      return res.status(400).json({ error: `Invalid numeric field: ${key}` });
    }
  }

  const reading = {
    soilMoisture: req.body.soilMoisture,
    temperature: req.body.temperature,
    humidity: req.body.humidity,
    light: req.body.light,
    rainfall: req.body.rainfall,
    timestamp: new Date().toISOString()
  };

  addReading(field.id, reading);
  res.status(201).json({ message: "Sensor reading accepted.", field, reading });
});

setInterval(() => {
  for (const field of fields) {
    addReading(field.id, generateReading(latest(field.id)));
  }
}, 8000);

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.listen(PORT, () => {
  console.log(`Agri-Setu v2 running at http://localhost:${PORT}`);
});
