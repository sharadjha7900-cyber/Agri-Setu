const { cropProfiles } = require("./data");

function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}

function recommend(sensor, cropId) {
  const crop = cropProfiles[cropId] || cropProfiles.wheat;
  const reasons = [];
  let score = 82;
  let action = "No immediate irrigation";
  let priority = "NORMAL";

  if (sensor.rainfall >= 8) {
    action = "Delay irrigation";
    priority = "LOW";
    reasons.push("Recent rainfall is reducing the immediate water requirement.");
    score += 8;
  } else if (sensor.soilMoisture < crop.min) {
    action = "Irrigate soon";
    priority = "HIGH";
    reasons.push(`Soil moisture is ${sensor.soilMoisture}%, below the ${crop.name} minimum of ${crop.min}%.`);
    score -= 22;
  } else if (sensor.soilMoisture < crop.target) {
    action = "Plan light irrigation";
    priority = "MEDIUM";
    reasons.push(`Soil moisture is below the preferred ${crop.name} target of ${crop.target}%.`);
    score -= 9;
  } else {
    reasons.push(`Soil moisture is within the preferred ${crop.name} range.`);
  }

  if (sensor.temperature > crop.tMax) {
    reasons.push(`Temperature is high at ${sensor.temperature}°C; evaporation risk may increase.`);
    score -= 7;
  } else if (sensor.temperature < crop.tMin) {
    reasons.push(`Temperature is below the preferred ${crop.name} range.`);
    score -= 4;
  } else {
    reasons.push("Temperature is suitable for the selected crop.");
  }

  if (sensor.humidity < 35) {
    reasons.push("Low humidity can increase water demand.");
    score -= 4;
  }

  if (sensor.light > 900) {
    reasons.push("High light intensity may increase evaporation.");
    score -= 3;
  }

  const health = clamp(
    Math.round(
      100
      - Math.max(0, crop.min - sensor.soilMoisture) * 1.1
      - Math.max(0, sensor.temperature - crop.tMax) * 1.2
      - Math.max(0, 30 - sensor.humidity) * 0.4
    ),
    35,
    98
  );

  return {
    crop: crop.name,
    action,
    priority,
    confidence: clamp(Math.round(score), 45, 96),
    health,
    reasons
  };
}

module.exports = { recommend };
