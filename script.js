
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const weatherCard = document.getElementById("weatherCard");
const errorMessage = document.getElementById("error");

async function getWeather() {

    const city = cityInput.value.trim();

    errorMessage.textContent = "";

    if (city === "") {
        errorMessage.textContent = "Please enter a city name!";
        return;
    }

    try {
        searchBtn.disabled = true;
        searchBtn.textContent = "Loading...";

        // Step 1: Get city coordinates
        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Try another city.");
        }

        const location = geoData.results[0];

        // Step 2: Get weather information
        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Extract weather details
        const current = weatherData.current;

        // Step 4: Display weather information
        document.getElementById("cityName").textContent =
            location.name + ", " + location.country;

        document.getElementById("temperature").textContent =
            current.temperature_2m + "°C";

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        document.getElementById("description").textContent =
            getWeatherDescription(current.weather_code);

    } catch (error) {

        errorMessage.textContent = error.message;

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}

// Convert weather codes into descriptions
function getWeatherDescription(code) {

    if (code === 0) return "Clear Sky ☀️";
    if (code <= 3) return "Partly Cloudy ☁️";
    if (code === 45 || code === 48) return "Foggy 🌫️";
    if (code >= 51 && code <= 67) return "Drizzle / Rain 🌧️";
    if (code >= 71 && code <= 77) return "Snowfall ❄️";
    if (code >= 80 && code <= 82) return "Rain Showers 🌦️";
    if (code >= 85 && code <= 86) return "Snow Showers ❄️";
    if (code >= 95) return "Thunderstorm ⛈️";

    return "Weather Information";
}

// Search button click
searchBtn.addEventListener("click", getWeather);

// Search using Enter key
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
