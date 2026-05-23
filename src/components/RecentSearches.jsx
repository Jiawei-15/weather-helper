export function RecentSearches({
    recentSearches,
    loading,
    onCityClick,
    onClear,
}) {
    if (recentSearches.length === 0) {
        return null
    }

    return (
        <div className="recent-searches">
            <div className="recent-searches-header">
                <p>Recent searches</p>
                <button type="button" onClick={onClear}>
                    Clear
                </button>
            </div>

            <div className="recent-search-list">
                {recentSearches.map((city) => (
                    <button
                        key={city}
                        type="button"
                        onClick={() => onCityClick(city)}
                        disabled={loading}
                    >
                        {city}
                    </button>
                ))}
            </div>
        </div>
    )
}