export function TravelAdvice({ advice }) {
    if (!advice) {
        return (
            <article className="info-card travel-advice-card">
                <p className="section-label">Travel Suggestion</p>
                <h2>What should you prepare?</h2>
                <p>
                    Search for a city to get a practical travel suggestion based on the
                    current weather.
                </p>
            </article>
        )
    }

    return (
        <article className="info-card travel-advice-card">
            <p className="section-label">Travel Suggestion</p>
            <h2>{advice.title || 'What should you prepare?'}</h2>
            <p>
                {advice.message ||
                    'Check the weather before leaving and prepare based on the current conditions.'}
            </p>
        </article>
    )
}