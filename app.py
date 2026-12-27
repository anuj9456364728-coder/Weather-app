
from flask import Flask, render_template, request, jsonify
import requests

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/weather")
def weather():

    city = request.args.get("city", "").strip()

    if not city:
        return jsonify({"error": "Please enter a city name"}), 400

    try:
        # Find city coordinates
        geo_url = "https://geocoding-api.open-meteo.com/v1/search"

        geo_response = requests.get(
            geo_url,
            params={"name": city, "count": 1, "language": "en"},
            timeout=10
        )

        geo_response.raise_for_status()
        geo_data = geo_response.json()

        if not geo_data.get("results"):
            return jsonify({"error": "City not found"}), 404

        location = geo_data["results"][0]

        # Fetch current weather and forecast
        weather_url = "https://api.open-meteo.com/v1/forecast"

        weather_response = requests.get(
            weather_url,
            params={
                "latitude": location["latitude"],
                "longitude": location["longitude"],
                "current": (
                    "temperature_2m,"
                    "relative_humidity_2m,"
                    "apparent_temperature,"
                    "weather_code,"
                    "wind_speed_10m"
                ),
                "daily": (
                    "weather_code,"
                    "temperature_2m_max,"
                    "temperature_2m_min,"
                    "sunrise,"
                    "sunset"
                ),
                "forecast_days": 7,
                "timezone": "auto"
            },
            timeout=10
        )

        weather_response.raise_for_status()
        data = weather_response.json()

        return jsonify({
            "city": location["name"],
            "country": location.get("country", ""),
            "current": data["current"],
            "daily": data["daily"]
        })

    except requests.exceptions.RequestException:
        return jsonify({"error": "Unable to connect to weather service"}), 503


if __name__ == "__main__":
    app.run(debug=True)
