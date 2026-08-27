let currentField = "field-1";
let chart;

const $ = id => document.getElementById(id);

async function api(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

async function init() {
  const fields = await api("/api/fields");
  $("field").innerHTML = fields.map(f => `<option value="${f.id}">${f.name} · ${f.crop}</option>`).join("");
  $("field").addEventListener("change", async e => {
    currentField = e.target.value;
    await refresh();
  });
  addMessage("bot", "Hello! Ask me about irrigation, temperature, rainfall or field health.");
  await refresh();
  setInterval(refresh, 8000);
}

async function refresh() {
  try {
    const [{ field, reading }, recommendation, history] = await Promise.all([
      api(`/api/sensors/latest?fieldId=${currentField}`),
      api(`/api/recommendations?fieldId=${currentField}`),
      api(`/api/sensors/history?fieldId=${currentField}`)
    ]);

    $("soil").textContent = reading.soilMoisture;
    $("temp").textContent = reading.temperature;
    $("humidity").textContent = reading.humidity;
    $("light").textContent = reading.light;
    $("soilStatus").textContent = reading.soilMoisture < 35 ? "Low" : "Healthy range";

    $("action").textContent = recommendation.action;
    $("priority").textContent = recommendation.priority;
    $("confidence").textContent = `${recommendation.confidence}%`;
    $("confidenceBar").style.width = `${recommendation.confidence}%`;
    $("health").textContent = `${recommendation.health}/100`;
    $("reasons").innerHTML = recommendation.reasons.map(r => `<li>${r}</li>`).join("");

    $("fieldName").textContent = field.name;
    $("location").textContent = field.location;
    $("crop").textContent = field.crop[0].toUpperCase() + field.crop.slice(1);
    $("area").textContent = field.area;
    $("rain").textContent = `${reading.rainfall} mm`;
    $("updated").textContent = new Date(reading.timestamp).toLocaleTimeString();

    drawChart(history.readings);
  } catch (err) {
    console.error(err);
  }
}

function drawChart(readings) {
  const labels = readings.map(r => new Date(r.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  const values = readings.map(r => r.soilMoisture);

  if (chart) chart.destroy();

  chart = new Chart($("moistureChart"), {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Soil moisture %",
        data: values,
        tension: .35,
        borderWidth: 2,
        pointRadius: 2
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { suggestedMin: 0, suggestedMax: 100 },
        x: { grid: { display: false } }
      }
    }
  });
}

function addMessage(type, text) {
  const div = document.createElement("div");
  div.className = `msg ${type}`;
  div.textContent = text;
  $("chat").appendChild(div);
  $("chat").scrollTop = $("chat").scrollHeight;
}

$("assistantForm").addEventListener("submit", async e => {
  e.preventDefault();
  const input = $("question");
  const message = input.value.trim();
  if (!message) return;

  addMessage("user", message);
  input.value = "";

  try {
    const result = await api("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fieldId: currentField, message })
    });
    addMessage("bot", result.answer);
  } catch {
    addMessage("bot", "I could not reach the assistant service. Please try again.");
  }
});

init();
