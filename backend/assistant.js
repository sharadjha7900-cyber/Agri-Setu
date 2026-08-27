const { latest, fields, cropProfiles } = require("./data");
const { recommend } = require("./recommendationEngine");

function answer(fieldId, message) {
  const field = fields.find(f => f.id === fieldId) || fields[0];
  const sensor = latest(field.id);
  const rec = recommend(sensor, field.crop);
  const q = message.toLowerCase();

  if (q.includes("irrigat") || q.includes("water")) {
    return `${field.name}: ${rec.action}. Current soil moisture is ${sensor.soilMoisture}%. ${rec.reasons[0]}`;
  }

  if (q.includes("temperature") || q.includes("hot")) {
    return `The current temperature is ${sensor.temperature}°C. ${sensor.temperature > cropProfiles[field.crop].tMax ? "It is above the preferred range, so monitor water stress." : "It is currently within the preferred crop range."}`;
  }

  if (q.includes("health") || q.includes("condition")) {
    return `The current field health score is ${rec.health}/100. Priority is ${rec.priority.toLowerCase()}.`;
  }

  if (q.includes("rain")) {
    return `Recent rainfall reading is ${sensor.rainfall} mm. ${sensor.rainfall >= 8 ? "Avoid unnecessary irrigation for now." : "Rainfall is not currently high enough to replace irrigation if soil moisture is low."}`;
  }

  if (q.includes("crop")) {
    return `This field is configured for ${cropProfiles[field.crop].name}. Crop-aware thresholds are used when generating the recommendation.`;
  }

  return `For ${field.name}, soil moisture is ${sensor.soilMoisture}%, temperature is ${sensor.temperature}°C and humidity is ${sensor.humidity}%. My current recommendation is: ${rec.action}.`;
}

module.exports = { answer };
