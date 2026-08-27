const cropProfiles = {
  wheat: { id: "wheat", name: "Wheat", min: 35, target: 55, max: 70, tMin: 10, tMax: 30 },
  rice: { id: "rice", name: "Rice", min: 55, target: 75, max: 90, tMin: 20, tMax: 35 },
  tomato: { id: "tomato", name: "Tomato", min: 40, target: 65, max: 80, tMin: 18, tMax: 30 },
  potato: { id: "potato", name: "Potato", min: 45, target: 65, max: 80, tMin: 15, tMax: 28 }
};

const fields = [
  { id: "field-1", name: "Main Field", location: "North Plot", crop: "wheat", area: "2.4 acres" },
  { id: "field-2", name: "Vegetable Field", location: "East Plot", crop: "tomato", area: "1.1 acres" },
  { id: "field-3", name: "Rice Field", location: "Lowland Plot", crop: "rice", area: "3.0 acres" }
];

function randomAround(value, spread, min, max) {
  const n = value + (Math.random() * 2 - 1) * spread;
  return Number(Math.min(Math.max(n, min), max).toFixed(1));
}

function generateReading(previous = {}) {
  return {
    soilMoisture: randomAround(previous.soilMoisture ?? 43, 5, 8, 92),
    temperature: randomAround(previous.temperature ?? 29, 2.2, 10, 45),
    humidity: randomAround(previous.humidity ?? 55, 5, 18, 95),
    light: Math.round(randomAround(previous.light ?? 650, 100, 0, 1200)),
    rainfall: Number(Math.max(0, randomAround(previous.rainfall ?? 1, 1.8, 0, 25)).toFixed(1)),
    timestamp: new Date().toISOString()
  };
}

const readings = {};

for (const field of fields) {
  const history = [];
  let previous = generateReading();
  for (let i = 11; i >= 0; i--) {
    previous = {
      ...generateReading(previous),
      timestamp: new Date(Date.now() - i * 15 * 60 * 1000).toISOString()
    };
    history.push(previous);
  }
  readings[field.id] = history;
}

function addReading(fieldId, reading) {
  if (!readings[fieldId]) readings[fieldId] = [];
  readings[fieldId].push(reading);
  if (readings[fieldId].length > 12) readings[fieldId].shift();
}

function latest(fieldId) {
  return readings[fieldId]?.at(-1);
}

module.exports = { cropProfiles, fields, readings, generateReading, addReading, latest };
