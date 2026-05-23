# Weather Helper

Weather Helper is a React + Vite web app that helps users check live weather conditions and make simple travel decisions before going out.

Instead of only displaying temperature and forecast data, the app converts live weather information into a practical travel suggestion, a travel readiness score, warnings, and a short preparation checklist.

The goal of this project is to make weather data more useful for daily decisions such as walking to school, commuting, planning a short trip, or deciding what to bring before leaving home.

---

## Project Overview

Most weather apps show raw information such as temperature, wind speed, humidity, and forecast. That information is useful, but users still need to interpret what it means for their actual plans.

Weather Helper tries to solve that small problem by answering a more practical question:

> Is the weather okay for travel, and what should I prepare?

The app searches for a city, fetches live weather data, and then uses a simple rule-based system to generate:

- current weather summary
- travel suggestion
- travel readiness score
- weather warnings
- preparation checklist
- four-day forecast
- recent search history

This makes the app closer to a daily travel assistant than a basic weather dashboard.

---

## Features

### Live City Search

Users can search for a city and get current weather data using the Open-Meteo APIs.

The app first converts the city name into geographic coordinates, then uses those coordinates to fetch current weather and forecast data.

### Current Weather Panel

The current weather section shows:

- city and country
- current temperature
- weather condition
- feels-like temperature
- humidity
- wind speed
- visibility
- UV index

This gives the user a quick overview of the current outdoor conditions.

### Travel Suggestion

The app generates a short travel suggestion based on weather factors such as:

- rain
- drizzle
- snow
- strong wind
- cold temperature
- high temperature
- high UV index

For example, if the weather is rainy and windy, the app may suggest using waterproof clothing instead of relying only on an umbrella.

This part is meant to translate raw weather data into human-friendly advice.

### Travel Readiness Score

The app includes a travel readiness score from 0 to 100.

The score starts from 100 and subtracts points based on weather risk factors. For example:

- very cold temperature lowers the score
- strong wind lowers the score
- rain or drizzle lowers the score
- high UV index lowers the score
- fog, snow, or thunderstorm conditions lower the score

The final score is then mapped to a readable status such as:

- Excellent
- Good
- Manageable
- Risky

This gives users a fast way to understand how comfortable or inconvenient travel may be.

### Warnings and Checklist

Based on the weather data, the app also produces warnings and a checklist.

Examples of warnings:

- Cold weather. Dress warmer than usual.
- Rain is expected. Outdoor plans need a backup.
- High UV level. Skin and eye protection recommended.
- Strong wind may affect walking, driving, or outdoor plans.

Examples of checklist items:

- Warm jacket
- Umbrella
- Waterproof shoes
- Sunscreen
- Sunglasses
- Water bottle

The checklist helps users prepare before going outside.

### Four-Day Forecast

The app displays a compact four-day forecast, including:

- day
- weather icon
- weather condition
- high temperature
- low temperature

This helps users quickly compare the next few days instead of only checking the current weather.

### Recent Searches

The app stores recent city searches using `localStorage`.

This means users can refresh the page and still see their recent searches in the same browser.

No database is required for this feature because the data is only stored locally on the user's device.

---

## Tech Stack

- React
- Vite
- JavaScript
- CSS
- Open-Meteo Geocoding API
- Open-Meteo Forecast API
- Browser localStorage

---

## APIs Used

This project uses Open-Meteo APIs.

### Open-Meteo Geocoding API

Used to convert a city name into latitude and longitude.

Example purpose:

```txt
Toronto -> latitude / longitude
```

### Open-Meteo Forecast API

Used to fetch current weather and daily forecast data based on geographic coordinates.

The app uses data such as:

- current temperature
- apparent temperature
- humidity
- wind speed
- weather code
- daily weather code
- daily high and low temperature
- UV index

---

## How the App Works

The main flow is:

```txt
User enters a city
        ↓
App calls Geocoding API
        ↓
City is converted into latitude and longitude
        ↓
App calls Forecast API
        ↓
Weather data is normalized
        ↓
Travel advice and readiness score are generated
        ↓
React renders the result
```

The project separates responsibilities into different files:

- `weatherService.js` handles API calls and weather data formatting
- `travelAdvisor.js` handles travel advice and readiness logic
- React components handle UI rendering
- `App.jsx` manages state and connects the app together

---

## Project Structure

```txt
src/
  components/
    ForecastSection.jsx
    ReadinessCard.jsx
    RecentSearches.jsx
    SearchPanel.jsx
    TravelAdvice.jsx
    WeatherCard.jsx

  services/
    weatherService.js

  utils/
    travelAdvisor.js

  App.jsx
  App.css
  index.css
  main.jsx
```

---

## Main Files

### `src/App.jsx`

This is the main application component.

It manages:

- search input
- weather data state
- loading state
- error messages
- recent searches
- city search actions

It connects the API service, travel logic, and UI components.

### `src/services/weatherService.js`

This file handles weather-related API work.

It:

- searches for a city using the Open-Meteo Geocoding API
- fetches weather data from the Open-Meteo Forecast API
- converts weather codes into readable conditions and icons
- formats forecast data
- returns normalized weather data for the UI

### `src/utils/travelAdvisor.js`

This file contains the app's travel decision logic.

It includes:

- `buildTravelAdvice(weather)`
- `buildTravelReadiness(weather)`

These functions convert raw weather data into practical user-facing advice.

### `src/components/`

The component folder contains reusable UI parts, including:

- search panel
- current weather card
- travel suggestion card
- readiness card
- forecast section
- recent searches

This keeps the UI easier to maintain and separates rendering from data logic.

---

## Running Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

On Windows, if PowerShell blocks npm scripts, use:

```bash
npm.cmd run dev
```

Build the production version:

```bash
npm run build
```

Or on Windows:

```bash
npm.cmd run build
```

Preview the production build:

```bash
npm run preview
```

---

## Testing on a Phone Locally

To test the app on a phone connected to the same Wi-Fi network, run:

```bash
npm.cmd run dev -- --host
```

Vite will show a network URL such as:

```txt
http://192.168.x.x:5173
```

Open that URL in the phone browser.

This is only for local testing. For real sharing, the app should be deployed to a public hosting platform such as Vercel or Netlify.

---

## Build Status

The project has been checked with:

```bash
npm.cmd run lint
npm.cmd run build
```

Both should pass before deployment.

---

## Why This Project Does Not Use a Database

This project does not currently need a database.

Weather data comes from the Open-Meteo API, and recent searches are stored locally in the browser using `localStorage`.

A database would only be necessary if the app added features such as:

- user accounts
- saved favorite cities across devices
- personal weather preferences
- shared travel plans
- backend analytics
- long-term search history

For the current project scope, using API data plus localStorage is simpler and more appropriate.

---

## Future Improvements

Possible future improvements include:

- adding user-selected favorite cities
- supporting geolocation-based weather
- adding hourly forecast
- improving severe weather warnings
- adding clothing recommendations
- saving preferences across devices with a backend
- adding unit switching between Celsius and Fahrenheit
- adding dark mode
- deploying the app publicly with Vercel or Netlify
- improving accessibility and keyboard navigation

---

## What I Learned

This project helped me practice:

- building a React application with Vite
- organizing components, services, and utility logic
- working with external APIs
- handling loading and error states
- using browser localStorage
- designing responsive layouts
- converting raw API data into user-friendly information
- preparing a project for deployment

The most important part of the project was not just showing weather data, but building a small decision layer on top of it. The travel readiness score and checklist make the app more practical than a basic weather display.
