import { useCallback, useEffect, useState } from 'react'
import './App.css'
import { SearchPanel } from './components/SearchPanel'
import { WeatherCard } from './components/WeatherCard'
import { TravelAdvice } from './components/TravelAdvice'
import { ReadinessCard } from './components/ReadinessCard'
import { ForecastSection } from './components/ForecastSection'
import { RecentSearches } from './components/RecentSearches'
import { fetchWeatherByCity } from './services/weatherService'
import { buildTravelReadiness } from './utils/travelAdvisor'

const DEFAULT_CITY = "St. John's"
const popularCities = [DEFAULT_CITY, 'Toronto', 'Vancouver', 'London']
const RECENT_SEARCHES_KEY = 'weather-helper-recent-searches'

function getSavedRecentSearches() {
  const savedSearches = localStorage.getItem(RECENT_SEARCHES_KEY)

  if (!savedSearches) {
    return []
  }

  try {
    return JSON.parse(savedSearches)
  } catch {
    return []
  }
}

function App() {
  const [searchText, setSearchText] = useState(DEFAULT_CITY)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [recentSearches, setRecentSearches] = useState(getSavedRecentSearches)

  const travelReadiness = weather ? buildTravelReadiness(weather) : null

  const saveRecentSearch = useCallback((cityName) => {
    const cleanCity = cityName.trim()

    if (!cleanCity) {
      return
    }

    setRecentSearches((currentSearches) => {
      const updatedSearches = [
        cleanCity,
        ...currentSearches.filter(
          (city) => city.toLowerCase() !== cleanCity.toLowerCase(),
        ),
      ].slice(0, 5)

      localStorage.setItem(
        RECENT_SEARCHES_KEY,
        JSON.stringify(updatedSearches),
      )

      return updatedSearches
    })
  }, [])

  const loadWeather = useCallback(async (cityName) => {
    try {
      setLoading(true)
      setErrorMessage('')

      const weatherData = await fetchWeatherByCity(cityName)
      setWeather(weatherData)
      saveRecentSearch(weatherData.city)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setLoading(false)
    }
  }, [saveRecentSearch])

  useEffect(() => {
    let isCurrent = true

    async function loadDefaultWeather() {
      try {
        const weatherData = await fetchWeatherByCity(DEFAULT_CITY)

        if (!isCurrent) {
          return
        }

        setWeather(weatherData)
        saveRecentSearch(weatherData.city)
      } catch (error) {
        if (isCurrent) {
          setErrorMessage(error.message)
        }
      } finally {
        if (isCurrent) {
          setLoading(false)
        }
      }
    }

    loadDefaultWeather()

    return () => {
      isCurrent = false
    }
  }, [saveRecentSearch])

  function handleSearch(event) {
    event.preventDefault()

    if (!searchText.trim()) {
      setErrorMessage('Please enter a city name.')
      return
    }

    loadWeather(searchText)
  }

  function handleCityClick(city) {
    setSearchText(city)
    loadWeather(city)
  }

  function clearRecentSearches() {
    setRecentSearches([])
    localStorage.removeItem(RECENT_SEARCHES_KEY)
  }

  return (
    <main className="app-shell">
      <nav className="site-nav">
        <div className="brand">
          <span className="brand-mark">🌦️</span>
          <span>Weather Helper</span>
        </div>
        <span className="demo-badge">Live Weather API</span>
      </nav>

      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Weather Travel Assistant</p>
          <h1>Plan your day with confidence.</h1>
          <p className="hero-description">
            Live weather, travel readiness, and a simple checklist before you
            leave.
          </p>

          <div className="search-stack">
            <SearchPanel
              searchText={searchText}
              loading={loading}
              errorMessage={errorMessage}
              onSearchTextChange={setSearchText}
              onSubmit={handleSearch}
            />

            <div className="city-chips">
              {popularCities.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleCityClick(city)}
                  disabled={loading}
                >
                  {city}
                </button>
              ))}
            </div>

            <RecentSearches
              recentSearches={recentSearches}
              loading={loading}
              onCityClick={handleCityClick}
              onClear={clearRecentSearches}
            />
          </div>
        </div>
      </section>

      {weather && travelReadiness && (
        <>
          <section className="main-product-panel">
            <div className="panel-column weather-column">
              <WeatherCard weather={weather} loading={loading} />
            </div>

            <div className="panel-divider" />

            <div className="panel-column readiness-column">
              <ReadinessCard travelReadiness={travelReadiness} />
            </div>
          </section>

          <section className="planning-section">
            <div className="section-heading">
              <p className="eyebrow">Trip Planning</p>
              <h2>Weather context for the next few days.</h2>
            </div>

            <div className="planning-grid">
              <TravelAdvice advice={weather.advice} />
              <ForecastSection forecast={weather.forecast} />
            </div>
          </section>
        </>
      )}
    </main>
  )
}

export default App
