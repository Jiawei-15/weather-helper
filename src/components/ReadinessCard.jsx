export function ReadinessCard({ travelReadiness }) {
    if (!travelReadiness) {
        return (
            <article className="info-card readiness-card">
                <p className="section-label">Travel Readiness</p>
                <div className="readiness-header">
                    <div>
                        <h2>Unknown</h2>
                    </div>

                    <div className="score-circle">
                        <strong>0</strong>
                        <span>/100</span>
                    </div>
                </div>

                <div className="readiness-section">
                    <h3>Warnings</h3>
                    <ul>
                        <li>No weather data available yet.</li>
                    </ul>
                </div>
            </article>
        )
    }

    return (
        <article className="info-card readiness-card">
            <p className="section-label">Travel Readiness</p>

            <div className="readiness-header">
                <div>
                    <h2>{travelReadiness.level}</h2>
                </div>

                <div className="score-circle">
                    <strong>{travelReadiness.score}</strong>
                    <span>/100</span>
                </div>
            </div>

            <div className="readiness-section">
                <h3>Warnings</h3>
                <ul>
                    {travelReadiness.warnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                    ))}
                </ul>
            </div>

            <div className="readiness-section">
                <h3>Checklist</h3>
                <ul>
                    {travelReadiness.checklist.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            </div>
        </article>
    )
}