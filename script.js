const apiKey = "e3f1cb35ab59a19f0a17f371182c2b90"; 

const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const cityInput = document.getElementById("cityInput");
const output = document.getElementById("output");
const statusEl = document.getElementById("status");
const forecastToggle = document.getElementById("forecastToggle");
 
function setStatus(msg, isError=false) {
  statusEl.textContent = msg;
  statusEl.style.color = isError ? "red" : "black";
}

function kelvinToCelsius(k) {
  return (k - 273.15).toFixed(1);
}

async function fetchWeatherByCity(city) {
  setStatus("Fetching weather for " + city + "…");
  try {
    const currentResp = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`
    );
    if (!currentResp.ok) throw new Error("City not found");
    const currentData = await currentResp.json();

    let forecastData = null;
    if (forecastToggle.checked) {
      const forecastResp = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}`
      );
      if (forecastResp.ok) forecastData = await forecastResp.json();
    }

    render(currentData, forecastData);
  } catch (err) {
    setStatus("Error: " + err.message, true);
  }
}

async function fetchWeatherByCoords(lat, lon) {
  setStatus("Fetching weather…");
  try {
    const currentResp = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}`
    );
    if (!currentResp.ok) throw new Error("Failed to fetch weather");
    const currentData = await currentResp.json();

    let forecastData = null;
    if (forecastToggle.checked) {
      const forecastResp = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}`
      );
      if (forecastResp.ok) forecastData = await forecastResp.json();
    }

    render(currentData, forecastData);
  } catch (err) {
    setStatus("Error: " + err.message, true);
  }
}

function render(current, forecast) {
  setStatus(""); // clear
  output.innerHTML = "";

  // Current weather card
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h2>${current.name}, ${current.sys.country}</h2>
    <p class="temp">${kelvinToCelsius(current.main.temp)}°C</p>
    <p>${current.weather[0].description}</p>
    <p>Humidity: ${current.main.humidity}%</p>
    <p>Wind: ${current.wind.speed} m/s</p>
  `;
  output.appendChild(card);

  // Forecast
  if (forecast && forecast.list) {
    const fcCard = document.createElement("div");
    fcCard.className = "card";
    fcCard.innerHTML = `<h3>5-Day Forecast</h3>`;
    const container = document.createElement("div");
    container.className = "forecast";

    // every 8th item = one day (3h steps * 8 = 24h)
    for (let i = 0; i < forecast.list.length; i += 8) {
      const entry = forecast.list[i];
      const date = new Date(entry.dt * 1000);
      const dayDiv = document.createElement("div");
      dayDiv.className = "day";
      dayDiv.innerHTML = `
        <div><strong>${date.toLocaleDateString(undefined,{weekday:'short'})}</strong></div>
        <img src="https://openweathermap.org/img/wn/${entry.weather[0].icon}.png" alt="" />
        <div>${kelvinToCelsius(entry.main.temp)}°C</div>
      `;
      container.appendChild(dayDiv);
    }

    fcCard.appendChild(container);
    output.appendChild(fcCard);
  }
}

// Event listeners
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) fetchWeatherByCity(city);
});

geoBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
      () => setStatus("Location access denied", true)
    );
  } else {
    setStatus("Geolocation not supported", true);
  }
});
