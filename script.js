
const form = document.getElementById("search-form");

const weatherSection = document.getElementById("weather-section");
const message = document.getElementById("message");

const weatherDescriptions = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Fog", "🌫️"],
    48: ["Fog", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy Drizzle", "🌧️"],
    61: ["Light Rain", "🌧️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    71: ["Snow", "❄️"],
    73: ["Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Rain Showers", "🌧️"],
    82: ["Heavy Showers", "🌧️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm", "⛈️"],
    99: ["Thunderstorm", "⛈️"]
};

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    const city = document.getElementById("city-input").value.trim();

    message.textContent = "Loading weather...";
    weatherSection.classList.add("hidden");

    try {

        const response = await fetch(
            `/weather?city=${encodeURIComponent(city)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        const current = data.current;
        const daily = data.daily;

        document.getElementById("city-name").textContent = data.city;
        document.getElementById("country-name").textContent = data.country;

        document.getElementById("temperature").textContent =
            current.temperature_2m + "°C";

        document.getElementById("feels-like").textContent =
            current.apparent_temperature + "°C";

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        const condition =
            weatherDescriptions[current.weather_code] ||
            ["Weather condition unavailable", "🌍"];

        document.getElementById("condition").textContent = condition[0];
        document.getElementById("weather-icon").textContent = condition[1];

        const forecast = document.getElementById("forecast");

        forecast.innerHTML = "";

        daily.time.forEach((date, index) => {

            const code = daily.weather_code[index];

            const info = weatherDescriptions[code] ||
                ["Unknown", "🌍"];

            const card = document.createElement("div");

            card.className = "forecast-card";

            const day = new Date(date + "T12:00:00").toLocaleDateString(
                "en-US",
                { weekday: "short" }
            );

            card.innerHTML = `
                <h3>${day}</h3>
                <p>${info[1]}</p>
                <p>${daily.temperature_2m_max[index]}° / 
                   ${daily.temperature_2m_min[index]}°</p>
                <p>${info[0]}</p>
            `;

            forecast.appendChild(card);

        });

        message.textContent = "";
        weatherSection.classList.remove("hidden");

    } catch (error) {

        message.textContent = error.message;
    }

});
