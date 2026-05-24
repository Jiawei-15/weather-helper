export function SearchPanel({
    searchText,
    startDate,
    endDate,
    loading,
    errorMessage,
    onSearchTextChange,
    onStartDateChange,
    onEndDateChange,
    onUseCurrentLocation,
    onSubmit,
}) {
    return (
        <>
            <form className="search-panel" onSubmit={onSubmit}>
                <input
                    type="text"
                    value={searchText}
                    onChange={(event) => onSearchTextChange(event.target.value)}
                    placeholder="Try Toronto, Vancouver, London..."
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Loading...' : 'Search'}
                </button>
            </form>

            <div className="search-options">
                <button
                    className="location-button"
                    type="button"
                    onClick={onUseCurrentLocation}
                    disabled={loading}
                >
                    Use My Location
                </button>

                <div className="date-range-fields">
                    <label>
                        <span>Start Date</span>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(event) =>
                                onStartDateChange(event.target.value)
                            }
                        />
                    </label>

                    <label>
                        <span>End Date</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(event) =>
                                onEndDateChange(event.target.value)
                            }
                        />
                    </label>
                </div>
            </div>

            {errorMessage && <p className="error-message">{errorMessage}</p>}
        </>
    )
}
