import { useCallback, useEffect, useState } from 'react'
import './App.css'
import { SearchPanel } from './components/SearchPanel'
import { WeatherCard } from './components/WeatherCard'
import { TravelAdvice } from './components/TravelAdvice'
import { ReadinessCard } from './components/ReadinessCard'
import { ForecastSection } from './components/ForecastSection'
import { RecentSearches } from './components/RecentSearches'
import { SavedWeatherRequests } from './components/SavedWeatherRequests'
import {
  fetchWeatherByCity,
  fetchWeatherByCoordinates,
} from './services/weatherService'
import {
  createSavedWeatherRequest,
  deleteSavedWeatherRequest,
  getSavedWeatherRequests,
  updateSavedWeatherRequest,
} from './services/savedWeatherService'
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
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [recentSearches, setRecentSearches] = useState(getSavedRecentSearches)
  const [savedRequests, setSavedRequests] = useState([])
  const [savedRequestsLoading, setSavedRequestsLoading] = useState(true)
  const [savedRequestsError, setSavedRequestsError] = useState('')
  const [savedRequestsMessage, setSavedRequestsMessage] = useState('')
  const [deletingSavedRequestId, setDeletingSavedRequestId] = useState(null)
  const [updatingSavedRequestId, setUpdatingSavedRequestId] = useState(null)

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

  const loadSavedRequests = useCallback(async ({ showLoading = false } = {}) => {
    try {
      if (showLoading) {
        setSavedRequestsLoading(true)
      }

      const records = await getSavedWeatherRequests()
      setSavedRequests(records)
      setSavedRequestsError('')
    } catch (error) {
      setSavedRequestsError(error.message)
    } finally {
      setSavedRequestsLoading(false)
    }
  }, [])

  const saveWeatherRequest = useCallback(async (weatherData) => {
    try {
      await createSavedWeatherRequest(weatherData, { startDate, endDate })
      await loadSavedRequests()
      setSavedRequestsError('')
      setSavedRequestsMessage('Saved this weather request to the backend.')
    } catch (error) {
      setSavedRequestsMessage('')
      setSavedRequestsError(
        `Weather loaded, but it could not be saved: ${error.message}`,
      )
    }
  }, [endDate, loadSavedRequests, startDate])

  const loadWeather = useCallback(async (cityName) => {
    try {
      setLoading(true)
      setErrorMessage('')

      const weatherData = await fetchWeatherByCity(cityName)
      setWeather(weatherData)
      saveRecentSearch(weatherData.city)
      saveWeatherRequest(weatherData)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setLoading(false)
    }
  }, [saveRecentSearch, saveWeatherRequest])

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

  useEffect(() => {
    let isCurrent = true

    async function loadInitialSavedRequests() {
      try {
        const records = await getSavedWeatherRequests()

        if (!isCurrent) {
          return
        }

        setSavedRequests(records)
        setSavedRequestsError('')
      } catch (error) {
        if (isCurrent) {
          setSavedRequestsError(error.message)
        }
      } finally {
        if (isCurrent) {
          setSavedRequestsLoading(false)
        }
      }
    }

    loadInitialSavedRequests()

    return () => {
      isCurrent = false
    }
  }, [])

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

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setErrorMessage(
        'This browser does not support geolocation. Please search by city.',
      )
      return
    }

    setLoading(true)
    setErrorMessage('')

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const weatherData = await fetchWeatherByCoordinates(
            position.coords.latitude,
            position.coords.longitude,
          )

          setWeather(weatherData)
          saveWeatherRequest(weatherData)
        } catch (error) {
          setErrorMessage(
            `Could not load weather for your current location: ${error.message}`,
          )
        } finally {
          setLoading(false)
        }
      },
      (error) => {
        if (error.code === 1) {
          setErrorMessage(
            'Location permission was denied. Please allow location access or search by city.',
          )
        } else {
          setErrorMessage(
            'Could not get your current location. Please try again or search by city.',
          )
        }

        setLoading(false)
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      },
    )
  }

  function clearRecentSearches() {
    setRecentSearches([])
    localStorage.removeItem(RECENT_SEARCHES_KEY)
  }

  async function handleDeleteSavedRequest(id) {
    try {
      setDeletingSavedRequestId(id)
      setSavedRequestsError('')
      setSavedRequestsMessage('')

      await deleteSavedWeatherRequest(id)
      await loadSavedRequests()
      setSavedRequestsMessage('Saved weather request deleted.')
    } catch (error) {
      setSavedRequestsError(error.message)
    } finally {
      setDeletingSavedRequestId(null)
    }
  }

  async function handleUpdateSavedRequest(id, updates) {
    try {
      setUpdatingSavedRequestId(id)
      setSavedRequestsError('')
      setSavedRequestsMessage('')

      await updateSavedWeatherRequest(id, updates)
      await loadSavedRequests()
      setSavedRequestsMessage('Saved weather request updated.')
    } catch (error) {
      setSavedRequestsError(error.message)
      throw error
    } finally {
      setUpdatingSavedRequestId(null)
    }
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
              startDate={startDate}
              endDate={endDate}
              loading={loading}
              errorMessage={errorMessage}
              onSearchTextChange={setSearchText}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              onUseCurrentLocation={handleUseCurrentLocation}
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

      <SavedWeatherRequests
        records={savedRequests}
        loading={savedRequestsLoading}
        errorMessage={savedRequestsError}
        successMessage={savedRequestsMessage}
        deletingId={deletingSavedRequestId}
        updatingId={updatingSavedRequestId}
        onDelete={handleDeleteSavedRequest}
        onUpdate={handleUpdateSavedRequest}
        onRefresh={() => loadSavedRequests({ showLoading: true })}
      />

      <footer className="app-footer">
        <strong>Jiawei Fan · AI Engineer Intern Technical Assessment</strong>
        <span>
          PM Accelerator helps aspiring product managers build practical
          portfolio projects, sharpen product thinking, and prepare for
          real-world product roles.
        </span>
      </footer>
    </main>
  )
}

export default App
