const API_KEY = '2c306e57a27a4d5096112645252502'; // Replace with your WeatherAPI key
let currentUnit = 'metric';

const elements = {
    cityInput: document.getElementById('city-input'),
    weatherBtn: document.getElementById('get-weather-btn'),
    currentWeather: document.getElementById('current-weather'),
    forecast: document.getElementById('forecast'),
    loading: document.querySelector('.loading'),
    error: document.querySelector('.error-message'),
    unitC: document.getElementById('unit-c'),
    unitF: document.getElementById('unit-f')
};

// Event Listeners
elements.weatherBtn.addEventListener('click', fetchWeather);
elements.cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchWeather();
});
elements.unitC.addEventListener('click', () => setUnit('metric'));
elements.unitF.addEventListener('click', () => setUnit('imperial'));

// Set temperature unit
function setUnit(unit) {
    currentUnit = unit;
    elements.unitC.classList.toggle('active', unit === 'metric');
    elements.unitF.classList.toggle('active', unit === 'imperial');
    const city = elements.cityInput.value.trim();
    if (city) fetchWeather();
}

async function fetchWeather() {
    const city = elements.cityInput.value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }

    try {
        elements.loading.style.display = 'block';
        elements.error.textContent = '';

        // Fetch current weather
        const currentResponse = await fetch(
            `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city}&aqi=no`
        );

        if (!currentResponse.ok) {
            const errorData = await currentResponse.json();
            throw new Error(errorData.error.message || 'City not found');
        }
        const currentData = await currentResponse.json();

        // Fetch 3-day forecast
        const forecastResponse = await fetch(
            `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=3&aqi=no&alerts=no`
        );

        if (!forecastResponse.ok) {
            const errorData = await forecastResponse.json();
            throw new Error(errorData.error.message || 'Forecast not available');
        }
        const forecastData = await forecastResponse.json();

        displayWeather(currentData);
        displayForecast(forecastData);
        localStorage.setItem('lastCity', city);
    } catch (error) {
        showError(error.message || 'Failed to fetch weather data');
        console.error('Error:', error);
    } finally {
        elements.loading.style.display = 'none';
    }
}

function displayWeather(data) {
    const tempUnit = currentUnit === 'metric' ? '°C' : '°F';
    const windUnit = currentUnit === 'metric' ? 'kph' : 'mph';
    const temp = currentUnit === 'metric' ? data.current.temp_c : data.current.temp_f;
    const windSpeed = currentUnit === 'metric' ? data.current.wind_kph : data.current.wind_mph;

    elements.currentWeather.innerHTML = `
        <div class="weather-card">
            <h2>${data.location.name}, ${data.location.country}</h2>
            <img class="weather-icon" src="${data.current.condition.icon}">
            <div class="temperature">${Math.round(temp)}${tempUnit}</div>
            <p class="description">${data.current.condition.text}</p>
        </div>
        <div class="weather-card">
            <h3>Details</h3>
            <p>Feels like: ${Math.round(currentUnit === 'metric' ? data.current.feelslike_c : data.current.feelslike_f)}${tempUnit}</p>
            <p>Humidity: ${data.current.humidity}%</p>
            <p>Wind: ${windSpeed} ${windUnit}</p>
            <p>Pressure: ${data.current.pressure_mb} hPa</p>
            <p>Visibility: ${data.current.vis_km} km</p>
        </div>
    `;
}

function displayForecast(data) {
    const tempUnit = currentUnit === 'metric' ? '°C' : '°F';
    const forecastDays = data.forecast.forecastday;

    elements.forecast.innerHTML = forecastDays.map(day => `
        <div class="weather-card">
            <h3>${new Date(day.date).toLocaleDateString('en', {weekday: 'short'})}</h3>
            <img class="weather-icon" src="${day.day.condition.icon}">
            <div class="temperature">${Math.round(currentUnit === 'metric' ? day.day.avgtemp_c : day.day.avgtemp_f)}${tempUnit}</div>
            <p>${day.day.condition.text}</p>
            <p>▼ ${Math.round(currentUnit === 'metric' ? day.day.mintemp_c : day.day.mintemp_f)}${tempUnit}</p>
            <p>▲ ${Math.round(currentUnit === 'metric' ? day.day.maxtemp_c : day.day.maxtemp_f)}${tempUnit}</p>
        </div>
    `).join('');
}

function showError(message) {
    elements.error.textContent = message;
    elements.currentWeather.innerHTML = '';
    elements.forecast.innerHTML = '';
}

// Load last searched city
const lastCity = localStorage.getItem('lastCity');
if (lastCity) {
    elements.cityInput.value = lastCity;
    fetchWeather();
}