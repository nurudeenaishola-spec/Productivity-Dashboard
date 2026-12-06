// WMO Weather Code Mapper for Lucide Icons & Descriptions
const weatherCodeMap = {
  0: { desc: "Clear Sky", icon: "sun", color: "text-amber-400" },
  1: { desc: "Mainly Clear", icon: "sun-medium", color: "text-amber-300" },
  2: { desc: "Partly Cloudy", icon: "cloud-sun", color: "text-amber-200" },
  3: { desc: "Overcast", icon: "cloud", color: "text-slate-300" },
  45: { desc: "Foggy", icon: "cloud-fog", color: "text-slate-400" },
  48: { desc: "Rime Fog", icon: "cloud-fog", color: "text-slate-400" },
  51: { desc: "Light Drizzle", icon: "cloud-drizzle", color: "text-blue-300" },
  53: { desc: "Drizzle", icon: "cloud-drizzle", color: "text-blue-400" },
  55: { desc: "Heavy Drizzle", icon: "cloud-rain", color: "text-blue-500" },
  61: { desc: "Slight Rain", icon: "cloud-rain", color: "text-blue-400" },
  63: { desc: "Moderate Rain", icon: "cloud-rain", color: "text-blue-500" },
  65: { desc: "Heavy Rain", icon: "cloud-lightning", color: "text-purple-400" },
  71: { desc: "Slight Snow", icon: "snowflake", color: "text-sky-200" },
  73: { desc: "Moderate Snow", icon: "snowflake", color: "text-sky-300" },
  75: { desc: "Heavy Snow", icon: "snowflake", color: "text-sky-400" },
  95: { desc: "Thunderstorm", icon: "cloud-lightning", color: "text-purple-500" }
};

// Default Fallback Coordinates (Ile-Ife, Nigeria) if Geolocation is Denied
const DEFAULT_LAT = 7.4905;
const DEFAULT_LON = 4.5521;

async function fetchLiveWeather(lat, lon) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
    const res = await fetch(url, { signal: controller.signal });
    const data = await res.json();

    if (data && data.current_weather) {
      updateWeatherUI(data);
    } else {
      applyOfflineWeatherFallback();
    }
  } catch (err) {
    console.warn("Using offline weather fallback:", err.message || err);
    applyOfflineWeatherFallback();
  } finally {
    clearTimeout(timer);
    const loader = document.getElementById('weather-loading');
    if (loader) loader.classList.add('hidden');
  }
}

function applyOfflineWeatherFallback() {
  updateWeatherUI({
    current_weather: { temperature: 28, weathercode: 2 },
    daily: {
      time: [
        '2026-12-06',
        '2026-12-07',
        '2026-12-08',
        '2026-12-09'
      ],
      temperature_2m_max: [31, 30, 29, 31],
      temperature_2m_min: [22, 22, 21, 22],
      weathercode: [2, 1, 2, 0]
    }
  });
}

function updateWeatherUI(data) {
  const current = data.current_weather;
  const daily = data.daily;

  const temp = Math.round(current.temperature);
  const codeInfo = weatherCodeMap[current.weathercode] || { desc: "Clear", icon: "sun", color: "text-amber-400" };
  const high = Math.round(daily.temperature_2m_max[0]);
  const low = Math.round(daily.temperature_2m_min[0]);

  const tempEl = document.getElementById('weather-temp');
  const condEl = document.getElementById('weather-condition');
  const highEl = document.getElementById('weather-high');
  const lowEl = document.getElementById('weather-low');
  const iconContainer = document.getElementById('weather-icon-container');

  if (tempEl) tempEl.innerText = temp;
  if (condEl) condEl.innerText = codeInfo.desc;
  if (highEl) highEl.innerText = high;
  if (lowEl) lowEl.innerText = low;

  if (iconContainer) {
    iconContainer.className = `mb-1 ${codeInfo.color}`;
    iconContainer.innerHTML = `<i data-lucide="${codeInfo.icon}" class="w-12 h-12"></i>`;
  }

  const forecastContainer = document.getElementById('weather-forecast');
  if (forecastContainer && daily.time) {
    forecastContainer.innerHTML = '';
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    for (let i = 1; i <= 3; i++) {
      if (!daily.time[i]) break;

      const dateObj = new Date(daily.time[i] + 'T00:00:00');
      const dayLabel = dayNames[dateObj.getDay()];
      const dayCode = daily.weathercode[i];
      const dayCodeInfo = weatherCodeMap[dayCode] || { icon: "sun", color: "text-amber-400" };
      const dayHigh = Math.round(daily.temperature_2m_max[i]);

      const col = document.createElement('div');
      col.className = 'flex flex-col items-center gap-1';
      col.innerHTML = `
        <span class="text-[10px] text-slate-400">${dayLabel}</span>
        <i data-lucide="${dayCodeInfo.icon}" class="w-4 h-4 ${dayCodeInfo.color}"></i>
        <span class="text-xs font-semibold text-slate-200">${dayHigh}°</span>
      `;
      forecastContainer.appendChild(col);
    }
  }

  if (window.lucide) lucide.createIcons();
}

function initWeather() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchLiveWeather(pos.coords.latitude, pos.coords.longitude),
      () => fetchLiveWeather(DEFAULT_LAT, DEFAULT_LON),
      { timeout: 3500 }
    );
  } else {
    fetchLiveWeather(DEFAULT_LAT, DEFAULT_LON);
  }
}

document.addEventListener('DOMContentLoaded', initWeather);