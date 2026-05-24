import { buildTravelAdvice } from '../utils/travelAdvisor'

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast'

const weatherCodeMap = {
    0: { condition: 'Clear sky', icon: '☀️' },
    1: { condition: 'Mainly clear', icon: '🌤️' },
    2: { condition: 'Partly cloudy', icon: '⛅' },
    3: { condition: 'Cloudy', icon: '☁️' },
    45: { condition: 'Foggy', icon: '🌫️' },
    48: { condition: 'Depositing rime fog', icon: '🌫️' },
    51: { condition: 'Light drizzle', icon: '🌦️' },
    53: { condition: 'Moderate drizzle', icon: '🌦️' },
    55: { condition: 'Dense drizzle', icon: '🌧️' },
    61: { condition: 'Light rain', icon: '🌧️' },
    63: { condition: 'Rain', icon: '🌧️' },
    65: { condition: 'Heavy rain', icon: '🌧️' },
    71: { condition: 'Light snow', icon: '🌨️' },
    73: { condition: 'Snow', icon: '🌨️' },
    75: { condition: 'Heavy snow', icon: '❄️' },
    80: { condition: 'Rain showers', icon: '🌦️' },
    81: { condition: 'Rain showers', icon: '🌧️' },
    82: { condition: 'Heavy rain showers', icon: '⛈️' },
    95: { condition: 'Thunderstorm', icon: '⛈️' },
}

function getWeatherDescription(code) {
    return (
        weatherCodeMap[code] || {
            condition: 'Unknown weather',
            icon: '🌡️',
        }
    )
}

function formatForecast(weatherData) {
    const daily = weatherData.daily

    return daily.time.slice(0, 5).map((date, index) => {
        const description = getWeatherDescription(daily.weather_code[index])

        return {
            day:
                index === 0
                    ? 'Today'
                    : new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
                        weekday: 'short',
                    }),
            icon: description.icon,
            condition: description.condition,
            high: Math.round(daily.temperature_2m_max[index]),
            low: Math.round(daily.temperature_2m_min[index]),
        }
    })
}

function buildForecastUrl(latitude, longitude) {
    return (
        `${FORECAST_BASE_URL}?latitude=${latitude}` +
        `&longitude=${longitude}` +
        '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
        '&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max' +
        '&forecast_days=5' +
        '&timezone=auto'
    )
}

async function fetchForecast(latitude, longitude) {
    const forecastResponse = await fetch(buildForecastUrl(latitude, longitude))

    if (!forecastResponse.ok) {
        throw new Error('Could not load weather data.')
    }

    return forecastResponse.json()
}

function formatWeather(location, forecastData) {
    const current = forecastData.current
    const description = getWeatherDescription(current.weather_code)

    const weather = {
        city: location.city,
        country: location.country,
        temperature: Math.round(current.temperature_2m),
        condition: description.condition,
        icon: description.icon,
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
        visibility: 'N/A',
        uvIndex: Math.round(forecastData.daily.uv_index_max[0]),
        forecast: formatForecast(forecastData),
    }

    return {
        ...weather,
        advice: buildTravelAdvice(weather),
    }
}

export async function fetchWeatherByCity(cityName) {
    const trimmedCity = cityName.trim()

    if (!trimmedCity) {
        throw new Error('Please enter a city name.')
    }

    const geoUrl = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(
        trimmedCity,
    )}&count=1&language=en&format=json`

    const geoResponse = await fetch(geoUrl)

    if (!geoResponse.ok) {
        throw new Error('Could not search for this city.')
    }

    const geoData = await geoResponse.json()

    if (!geoData.results || geoData.results.length === 0) {
        throw new Error('City not found. Try another city name.')
    }

    const location = geoData.results[0]
    const forecastData = await fetchForecast(location.latitude, location.longitude)

    return formatWeather({
        city: location.name,
        country: location.country,
    }, forecastData)
}

export async function fetchWeatherByCoordinates(latitude, longitude) {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error('Could not read your current location.')
    }

    const forecastData = await fetchForecast(latitude, longitude)

    return formatWeather({
        city: 'Current Location',
        country: 'GPS',
    }, forecastData)
}
