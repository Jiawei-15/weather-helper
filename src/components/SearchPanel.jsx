export function SearchPanel({
    searchText,
    loading,
    errorMessage,
    onSearchTextChange,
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

            {errorMessage && <p className="error-message">{errorMessage}</p>}
        </>
    )
}