# TourVista — Smart Tourism & Travel Management System

> *"Discover Destinations, Explore Experiences, Travel Smarter."*

TourVista is a full-stack **MERN (MongoDB, Express.js, React, Node.js)** smart tourism platform designed for real-world travel planning, database management, tourism data collection, processing, and interactive visualization.

## Key Capabilities

### Traveler Experience
- **Explore Destinations**: Search and filter destinations by experience category (`Cultural`, `Beach`, `Mountain`, `Heritage`, `Adventure`), global region, daily budget, and popularity.
- **Destination Intelligence**: Detailed pages featuring highlights, best time to visit, average daily costs, annual seasonal demand charts, curated travel guides (tips, local cuisine, packing checklists, safety advisories), accommodations, and transportation options.
- **Booking Request Workflow**: Interactive trip planner calculating live estimated totals by nights, guests, and package tier (`Budget`, `Standard`, `Custom`, `Luxury`), with persistent booking history and self-service cancellation.
- **Visitor Feedback & Ratings**: Authenticated travelers can submit destination reviews and ratings that automatically recalculate destination ratings.
- **Tourism Trends & Data Insights**: Interactive visualizations powered by Recharts showing monthly domestic vs. international arrivals, revenue, category breakdown, and regional performance.

### Administrator Command Center (`/admin`)
- **Analytics Overview & CSV Export**: Executive KPI cards, seasonality charts, booking pipeline visualization, and one-click CSV telemetry export.
- **Destinations Management**: Full CRUD management of destinations, travel guides, and highlights.
- **Bookings Management**: Filter and update booking statuses (`Pending`, `Confirmed`, `Completed`, `Cancelled`).
- **Tourism Data Collection Records**: Add, edit, and delete monthly tourism telemetry records (`domesticVisitors`, `internationalVisitors`, `avgStayDays`, `tourismRevenueUSD`, `satisfactionIndex`).
- **Visitor Directory & Review Moderation**: View registered visitors with booking/spend metrics, toggle account status, and moderate feedback reviews.
- **Databricks Lakehouse Integration**: Sync live MongoDB collections directly to Databricks Delta Lake (`POST /api/databricks/sync`), export JSON/CSV bundles, or import [`databricks/tourvista_lakehouse_pipeline.py`](databricks/tourvista_lakehouse_pipeline.py) to build Bronze/Silver/Gold Delta tables.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router v7, Recharts, Lucide Icons, Axios
- **Backend**: Node.js, Express.js, Mongoose ODM, JWT (`jsonwebtoken`), `bcryptjs`
- **Database**: MongoDB (supports external `MONGO_URI` / Atlas or automatic local persistent embedded MongoDB via `mongodb-memory-server`)

## Demo Credentials
- **Administrator**: `admin@tourvista.com` / `Admin@123`
- **Traveler**: `traveler@tourvista.com` / `Travel@123`

## Running Locally

### 1. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Start Backend API Server (Port 5000)
```bash
cd backend
npm start
```
The server automatically connects to `MONGO_URI` (or starts an embedded persistent MongoDB instance under `backend/data/mongodb`) and seeds sample destinations, users, bookings, reviews, and tourism records on first run.

### 3. Start Frontend Dev Server (Port 5173)
```bash
cd frontend
npm run dev
```

Or build the frontend for production (`npm --prefix frontend run build`) and serve everything together from Express on `http://localhost:5000`.
