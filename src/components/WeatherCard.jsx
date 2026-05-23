export function WeatherCard({ weather, loading }) {
    if (loading && !weather) {
        return (
            <section className="weather-card">
                <div className="empty-state">Loading weather data...</div>
            </section>
        )
    }

    if (!weather) {
        return (
            <section className="weather-card">
                <div className="empty-state">Search a city to begin.</div>
            </section>
        )
    }

    return (
        <section className="weather-card">
            <div className="weather-card-header">
                <div>
                    <p className="small-label">Current Weather</p>
                    <h2>
                        {weather.city}, {weather.country}
                    </h2>
                </div>

                <span className="weather-icon">{weather.icon}</span>
            </div>

            <div className="temperature-block">
                <span className="temperature">{weather.temperature}°C</span>

                <div>
                    <strong>{weather.condition}</strong>
                    <p>Feels like {weather.feelsLike}°C</p>
                </div>
            </div>

            <div className="weather-stats">
                <div>
                    <span>Humidity</span>
                    <strong>{weather.humidity}%</strong>
                </div>

                <div>
                    <span>Wind</span>
                    <strong>{weather.windSpeed} km/h</strong>
                </div>

                <div>
                    <span>Visibility</span>
                    <strong>{weather.visibility}</strong>
                </div>

                <div>
                    <span>UV Index</span>
                    <strong>{weather.uvIndex}</strong>
                </div>
            </div>
        </section>
    )
}