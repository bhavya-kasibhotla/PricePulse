# PricePulse – Agricultural Market Intelligence Platform

PricePulse is a MERN-stack web application that helps users explore agricultural commodity prices and understand market movements using historical mandi price data.

## Features

- Explore agricultural commodities.
- Retrieve market price data from the CEDA Agmarknet API.
- Store historical price records in MongoDB.
- Filter saved prices by commodity and date.
- View average, highest and lowest modal prices.
- Visualize historical price trends.
- Identify price movements using percentage change.
- Handle API errors and empty results.
- Responsive dashboard for desktop and mobile.

## Technology Stack

**Frontend:** React, Vite, CSS, Axios, Recharts

**Backend:** Node.js, Express.js, Axios

**Database:** MongoDB Atlas, Mongoose

**Data Source:** CEDA Agmarknet API

## Architecture

React Frontend → Express REST API → CEDA Agmarknet API

Express REST API → MongoDB Atlas

## Project Structure

```text
PricePulse/
├── client/
│   ├── src/
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Setup and Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd PricePulse
```

### 2. Backend setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and configure:

- PORT
- MONGO_URI
- CEDA_API_KEY

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Configure `VITE_API_URL` in the frontend environment.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/commodities` | Retrieve commodities |
| GET | `/api/geographies` | Retrieve geographical data |
| POST | `/api/markets` | Retrieve market information |
| POST | `/api/prices` | Fetch and save price records |
| GET | `/api/prices` | Retrieve saved price records |
| GET | `/api/prices/analytics` | Retrieve historical price analytics |

## Price Analytics

PricePulse calculates:

- Average modal price
- Highest and lowest modal prices
- Absolute price change
- Percentage price change
- Increasing, decreasing or stable trend

Price movement is calculated using historical modal prices and transparent statistical calculations.

## Data Attribution

Agricultural market data is sourced from the CEDA Agmarknet API.

Data source: https://ceda.ashoka.edu.in/

## CodeZero Usage

CodeZero was used during development to assist with selected coding tasks, debugging and code review.

The developer independently tested API integration, database persistence, validation, analytics and frontend functionality.

## Testing

The application was manually tested for:

- Successful API responses
- Invalid date ranges
- Empty price records
- Duplicate record prevention
- Backend connection failures
- Responsive layout

## Future Improvements

- Additional geographical filters.
- Market-to-market price comparison.
- Price alerts.
- Deployment and production monitoring.

## License

This project is developed for educational and demonstration purposes.