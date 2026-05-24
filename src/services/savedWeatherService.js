const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

function buildApiUrl(path) {
    return `${API_BASE_URL}${path}`
}

async function requestJson(path, options = {}) {
    const response = await fetch(buildApiUrl(path), {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    })

    if (!response.ok) {
        let message = 'Could not complete the saved weather request.'

        try {
            const errorBody = await response.json()
            message = errorBody.error || errorBody.errors?.join(', ') || message
        } catch {
            // Keep the fallback message when the API does not return JSON.
        }

        throw new Error(message)
    }

    if (response.status === 204) {
        return null
    }

    return response.json()
}

function getTodayDate() {
    return new Date().toISOString().slice(0, 10)
}

export function getExportUrl(format) {
    return buildApiUrl(`/api/weather-requests/export/${format}`)
}

export function getSavedWeatherRequests() {
    return requestJson('/api/weather-requests')
}

export function createSavedWeatherRequest(weather, dateRange = {}) {
    const location = [weather.city, weather.country].filter(Boolean).join(', ')
    const startDate = dateRange.startDate || getTodayDate()
    const endDate = dateRange.endDate || null

    return requestJson('/api/weather-requests', {
        method: 'POST',
        body: JSON.stringify({
            location,
            start_date: startDate,
            end_date: endDate,
            temperature: weather.temperature,
            condition: weather.condition,
            humidity: weather.humidity,
            wind_speed: weather.windSpeed,
            source: 'Open-Meteo',
        }),
    })
}

export function updateSavedWeatherRequest(id, updates) {
    return requestJson(`/api/weather-requests/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
            location: updates.location,
            start_date: updates.start_date || null,
            end_date: updates.end_date || null,
        }),
    })
}

export function deleteSavedWeatherRequest(id) {
    return requestJson(`/api/weather-requests/${id}`, {
        method: 'DELETE',
    })
}
