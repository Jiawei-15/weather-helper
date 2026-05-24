# Weather Helper

Weather Helper is a minimal full-stack travel weather assistant. The React frontend searches live weather by city or current location, turns conditions into practical travel guidance, and saves weather results with an optional date range to a Node + Express + SQLite backend.

## Completed Assessments

- **Tech Assessment #1 Frontend**: React + Vite weather app with city search, current-location weather, live weather display, 5-day forecast, travel advice, readiness score, loading/error handling, and responsive UI.
- **Tech Assessment #2 Backend**: Express + SQLite API with CRUD routes, validation, CORS, persisted weather request records, update/delete support, and JSON/CSV exports.

## Features

- Search weather by city with Open-Meteo data.
- Use browser geolocation to load current-location weather.
- View current weather, humidity, wind, UV index, and a 5-day forecast.
- Show clear error messages for failed city search, denied geolocation, unsupported geolocation, and failed API requests.
- Get a travel suggestion and readiness checklist.
- Save successful weather searches to a backend SQLite database with optional start and end dates.
- View saved weather records.
- Edit saved record location, start date, and end date.
- Delete saved records.
- Export saved records as JSON or CSV.
- Recent browser searches with `localStorage`.
- Responsive Apple-inspired UI.

## Tech Stack

### Frontend

- React
- Vite
- JavaScript
- CSS
- Open-Meteo Geocoding API
- Open-Meteo Forecast API

### Backend

- Node.js
- Express
- SQLite via Node's built-in `node:sqlite` module
- CORS
- dotenv

## Project Structure

```txt
weather-helper/
  src/
    components/
      ForecastSection.jsx
      ReadinessCard.jsx
      RecentSearches.jsx
      SavedWeatherRequests.jsx
      SearchPanel.jsx
      TravelAdvice.jsx
      WeatherCard.jsx
    services/
      savedWeatherService.js
      weatherService.js
    utils/
      travelAdvisor.js
    App.jsx
    App.css
    main.jsx

  server/
    server.js
    package.json
    .env.example

  .env.example
  README.md
```

## Environment Variables

Frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Backend `server/.env`:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
DATABASE_PATH=./data/weather.sqlite
```

## How to Run the Frontend

Install frontend dependencies:

```bash
npm install
```

Start the Vite dev server:

```bash
npm run dev
```

On Windows PowerShell, use:

```bash
npm.cmd run dev
```

## How to Run the Backend

Open a second terminal:

```bash
cd server
npm install
npm run dev
```

On Windows PowerShell, use:

```bash
cd server
npm.cmd install
npm.cmd run dev
```

The API runs on:

```txt
http://localhost:5000
```

## Local Full-Stack Run Order

1. Start the backend:

```bash
cd server
npm run dev
```

2. Start the frontend in another terminal:

```bash
npm run dev
```

3. Open the Vite URL, usually:

```txt
http://localhost:5173
```

When a user searches for weather by city or current location, the frontend also sends the normalized weather result to the backend and saves it in SQLite. If the optional date range is empty, the saved record uses today as `start_date` and `null` as `end_date`.

## API Endpoints

Base URL:

```txt
http://localhost:5000
```

### Health Check

```http
GET /api/health
```

### Create Weather Request

```http
POST /api/weather-requests
```

Example body:

```json
{
  "location": "Toronto, Canada",
  "start_date": "2026-05-24",
  "end_date": null,
  "temperature": 21,
  "condition": "Clear sky",
  "humidity": 64,
  "wind_speed": 12,
  "source": "Open-Meteo"
}
```

Validation:

- `location` must not be empty.
- `start_date` and `end_date` must be valid `YYYY-MM-DD` dates if provided.
- `end_date` cannot be earlier than `start_date`.

### Get All Weather Requests

```http
GET /api/weather-requests
```

### Get One Weather Request

```http
GET /api/weather-requests/:id
```

Returns `404` if the record does not exist.

### Update Weather Request

```http
PUT /api/weather-requests/:id
```

Accepts the same fields as create. The frontend uses this route to edit saved record `location`, `start_date`, and `end_date`. Returns `404` if the record does not exist and `400` for invalid input.

### Delete Weather Request

```http
DELETE /api/weather-requests/:id
```

Returns `204` on success and `404` if the record does not exist.

## Export Functionality

Saved weather records can be exported from the frontend using the buttons in the **Saved Weather Requests** section.

Direct export endpoints:

```http
GET /api/weather-requests/export/json
GET /api/weather-requests/export/csv
```

The JSON export returns all saved records as JSON.

The CSV export returns a downloadable CSV file with:

- id
- location
- start_date
- end_date
- temperature
- condition
- humidity
- wind_speed
- source
- created_at

## Database

The backend creates a SQLite database file at:

```txt
server/data/weather.sqlite
```

The table is created automatically:

```sql
weather_requests (
  id,
  location,
  start_date,
  end_date,
  temperature,
  condition,
  humidity,
  wind_speed,
  source,
  created_at
)
```

Runtime database files are ignored by git.

## Deployment Notes

### Frontend on Vercel

Deploy the root Vite app to Vercel.

Set this Vercel environment variable:

```env
VITE_API_BASE_URL=https://your-render-backend-url.onrender.com
```

Build command:

```bash
npm run build
```

Output directory:

```txt
dist
```

### Backend on Render

Deploy the `server` folder to Render as a Web Service.

Use Node 22 or newer because this backend uses Node's built-in SQLite module.

Set these Render environment variables:

```env
PORT=5000
CLIENT_ORIGIN=https://your-vercel-frontend-url.vercel.app
DATABASE_PATH=./data/weather.sqlite
```

Build command:

```bash
npm install
```

Start command:

```bash
npm start
```

For persistent production data on Render, attach a persistent disk and set `DATABASE_PATH` to a path on that disk.

## Demo Video Checklist

- Show the frontend loading.
- Search for a city.
- Use the **Use My Location** button.
- Explain the current weather panel.
- Explain travel readiness and checklist.
- Show the 5-day forecast.
- Show the saved weather request appearing in **Saved Weather Requests**.
- Edit a saved record's location or date range.
- Delete a saved record.
- Click JSON export.
- Click CSV export.
- Briefly show the backend API route or database persistence.
- Mention frontend deployment on Vercel and backend deployment on Render.

## Quality Checks

Run before submitting:

```bash
npm.cmd run lint
npm.cmd run build
```

Backend local smoke test:

```bash
cd server
npm.cmd install
npm.cmd start
```
