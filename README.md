# PricePulse – Agricultural Market Intelligence Platform

**PricePulse** is a MERN-stack web application for exploring agricultural commodity prices and understanding historical market movements. It integrates the CEDA Agmarknet API, stores retrieved commodity and price records in MongoDB, and presents price statistics and historical trends through a React dashboard.

**GitHub repository:** https://github.com/bhavya-kasibhotla/PricePulse

## 1. Problem statement

Agricultural commodity prices change over time and may differ across markets. PricePulse provides a single dashboard to explore available commodity information, retrieve market price data, review saved records, and understand historical price movements.

## 2. Features

- Browse and select agricultural commodities.
- Retrieve agricultural market price data through the CEDA Agmarknet API.
- Store commodity information and historical price records in MongoDB.
- Filter saved price records by commodity and date range.
- Calculate average, highest, and lowest modal prices.
- Calculate absolute and percentage price movement.
- Classify the observed movement as increasing, decreasing, or stable.
- Visualize historical modal prices in a chart.
- Validate API inputs and handle invalid requests, empty results, database failures, and external API errors.
- Avoid unnecessary writes when incoming price records have not changed.

## 3. Screenshots

### Dashboard overview

The dashboard provides commodity selection, date filters, price summary cards, and the historical trend view.

![PricePulse dashboard overview](docs/screenshots/dashboard-overview.webp)

### Historical price analytics

The chart displays daily modal price movement. The insight panel summarizes the change between the first and last recorded dates, followed by recent saved price records.

![PricePulse historical analytics and records](docs/screenshots/price-analytics-and-history.webp)

### MongoDB data model

The MongoDB Atlas Data Modeling view shows the `commodities` and `prices` collections and examples of their stored fields.

![PricePulse MongoDB data model](docs/screenshots/mongodb-data-model.webp)

## 4. Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| HTTP/API integration | Axios |
| Data source | CEDA Agmarknet API |
| Charts | Recharts |
| Version control | Git, GitHub |

## 5. Application architecture

The application follows a client-server architecture.

```text
React frontend
     |
     | HTTP requests (Axios)
     v
Express REST API
     |
     +--> Routes
     |
     +--> Controllers
     |
     +--> Services
     |       |
     |       +--> CEDA Agmarknet API
     |       |
     |       +--> Price analytics and storage logic
     |
     v
MongoDB Atlas
     |
     v
Saved commodity and price records
     |
     v
React dashboard, charts, and analytics
```

- **React frontend:** Displays the dashboard, commodity selection, filters, charts, and saved price records.
- **Express backend:** Handles HTTP requests, validates input, invokes service logic, and returns API responses.
- **Services:** Separate external API communication, price persistence, and analytics calculations from route handling.
- **MongoDB:** Persists commodity and historical price records through Mongoose models.

## 6. Project structure

```text
PricePulse/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── commodityController.js
│   │   ├── geographyController.js
│   │   ├── marketController.js
│   │   ├── priceAnalyticsController.js
│   │   └── priceController.js
│   ├── models/
│   │   ├── Commodity.js
│   │   └── Price.js
│   ├── routes/
│   │   ├── analyticsRoutes.js
│   │   ├── commodityRoutes.js
│   │   ├── geographyRoutes.js
│   │   ├── marketRoutes.js
│   │   └── priceRoutes.js
│   ├── scripts/
│   │   └── seedCommodities.js
│   ├── services/
│   │   ├── cedaService.js
│   │   ├── priceAnalyticsService.js
│   │   └── priceStorageService.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

## 7. Database design

### Commodity collection

Stores the commodity catalogue used by the application.

| Field | Description |
|---|---|
| `commodity_id` | Commodity identifier from the data source |
| `name` | Commodity name |
| `createdAt`, `updatedAt` | Mongoose timestamps |

### Price collection

Stores historical price records retrieved from the data source.

| Field | Description |
|---|---|
| `commodity_id` | Associated commodity identifier |
| `date` | Price record date |
| `min_price` | Minimum recorded price |
| `max_price` | Maximum recorded price |
| `modal_price` | Modal market price |
| `state_id` | State identifier, when available |
| `district_id` | District identifier, when available |
| `market_id` | Market identifier, when available |
| `data_scope` | National, state, district, or market scope |

The price model defines validation for price values and a compound unique index intended to prevent duplicate records for the same commodity, date, and geographical scope.

## 8. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check backend health |
| `GET` | `/api/commodities` | Retrieve locally stored commodities |
| `POST` | `/api/commodities/sync` | Synchronize commodities from CEDA |
| `GET` | `/api/geographies` | Retrieve geographical information |
| `POST` | `/api/markets` | Retrieve markets for the supplied filters |
| `POST` | `/api/prices` | Fetch price records and persist them |
| `GET` | `/api/prices` | Retrieve saved price records with supported filters and pagination |
| `GET` | `/api/prices/analytics` | Retrieve historical price analytics |

## 9. Price analytics

PricePulse calculates statistics from saved modal price records:

- Total number of records.
- Average modal price.
- Highest and lowest modal prices.
- First and latest modal prices.
- Absolute price change.
- Percentage price change.
- Overall observed trend.

Percentage movement is calculated as:

```text
((Latest modal price - First modal price) / First modal price) × 100
```

The trend is based on the observed percentage movement. It is a descriptive statistical summary, not a machine-learning forecast.

## 10. Installation and setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- CEDA API access credentials
- Git

### Clone the repository

```powershell
git clone https://github.com/bhavya-kasibhotla/PricePulse.git
cd PricePulse
```

### Configure and run the backend

```powershell
cd server
npm install
```

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CEDA_API_KEY=your_ceda_api_key
```

Start the backend:

```powershell
npm run dev
```

The backend should be available at `http://localhost:5000`.

Health endpoint: `http://localhost:5000/api/health`

### Configure and run the frontend

Open a second terminal from the project root:

```powershell
cd client
npm install
```

Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```powershell
npm run dev
```

Open the local URL printed by Vite in the terminal.

**Important:** Keep real credentials in local `.env` files. Do not commit them to GitHub. The repository's `.gitignore` excludes environment files and dependency folders.

## 11. Testing and debugging

The following workflows were manually checked during development:

| Test area | Verification |
|---|---|
| Backend health | Health endpoint responds |
| Commodity retrieval | Locally cached commodity list is returned |
| Database seeding | Commodity records are saved in MongoDB |
| Price retrieval | Valid price requests are sent to the backend |
| Price persistence | Retrieved records are stored in MongoDB |
| Duplicate handling | Repeated unchanged records are not unnecessarily rewritten |
| Filtering and pagination | Saved price records can be queried |
| Analytics | Summary statistics and historical chart data are returned |
| Invalid input | Request validation returns errors for invalid inputs |
| Frontend error handling | The dashboard displays an error when the backend is unavailable |
| Empty results | The UI handles date ranges with no saved records |

## 12. Known limitations

- The application depends on the CEDA Agmarknet API and its availability and request limits.
- The current local commodity catalogue is seeded with six commodities.
- The verified demonstration dataset contains nine saved Rice price records for 23–31 August 2025.
- Other commodity/date combinations may show no records until data is successfully retrieved and saved.
- National-level records may not include state, district, or market identifiers.
- Fresh synchronization can fail when the external provider applies rate limits.
- Price units and currency should be interpreted according to the source API documentation; the dashboard does not assume a unit that has not been verified.
- The dashboard currently presents historical descriptive analytics, not predictive machine learning.

## 13. AI development experience – Code0

The assignment requested use of the Code0 VS Code extension for AI-assisted development and documentation of 3–5 activities.

An attempt was made to configure and use Code0. However, the extension returned the OpenRouter connectivity error `Could not reach OpenRouter: fetch failed`. As a result, Code0 could not successfully assist with code generation or modification in this development environment.

The following are the development activities that were carried out independently while attempting the corresponding Code0-assisted workflow:

| Activity | Intended assistance | Actual work and verification |
|---|---|---|
| Application understanding | Understand the project structure and module responsibilities | Reviewed the React, Express, controller, route, service, and model files independently |
| Frontend development | Assist with React dashboard components | Implemented and manually checked commodity selection, date filters, analytics cards, and chart display |
| Backend API development | Assist with Express routes and external API integration | Implemented API routes and services and checked endpoint responses |
| Database integration | Assist with MongoDB schemas and persistence | Implemented Mongoose models and verified saved commodity and price records |
| Debugging and testing | Assist with identifying and resolving errors | Independently tested validation, empty results, pagination, duplicate handling, and backend-unavailable behavior |

**Transparency:** The five rows above document the development work and the intended Code0 workflow; they are not five successful Code0-assisted tasks. The connectivity issue prevented successful Code0 execution. No Code0-generated code changes are claimed.

## 14. Future improvements

- Expand the locally available commodity catalogue.
- Add more geographical market comparisons.
- Add saved commodities and configurable price alerts.
- Add automated backend and frontend tests.
- Improve production monitoring and deployment.
- Add more data sources where appropriate.

## 15. Data source and attribution

Agricultural market data is obtained through the CEDA Agmarknet API.

- CEDA website: https://ceda.ashoka.edu.in/
- API documentation: https://api.ceda.ashoka.edu.in/documentation/

Data use and attribution should follow the provider's applicable terms.

---

**Project:** PricePulse – Agricultural Market Intelligence Platform  
**Stack:** MongoDB, Express.js, React.js, Node.js  
**Repository:** https://github.com/bhavya-kasibhotla/PricePulse  
**Status:** Functional MERN application with MongoDB persistence and historical price analytics.
