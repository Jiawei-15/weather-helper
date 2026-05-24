export function ForecastSection({ forecast }) {
    return (
        <section className="forecast-section">
            <div className="section-header">
                <div>
                    <p className="small-label">Forecast</p>
                    <h2>5-day outlook</h2>
                </div>
            </div>

            <div className="forecast-grid">
                {forecast.map((item) => (
                    <article className="forecast-card" key={`${item.day}-${item.high}`}>
                        <span className="forecast-icon">{item.icon}</span>
                        <h3>{item.day}</h3>
                        <p>{item.condition}</p>

                        <div className="forecast-temp">
                            <strong>{item.high}°</strong>
                            <span>{item.low}°</span>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    )
}