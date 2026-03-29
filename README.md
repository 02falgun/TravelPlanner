# Travel Companion

Travel Companion is a full-stack app with:

- Frontend: React (Create React App)
- Backend: Express API at `backend/server.js`
- Database: MongoDB Atlas

## Prerequisites

- Node.js 18+
- npm 9+

## Environment

Create `.env` at the project root:

```env
REACT_APP_API_URL=http://localhost:8000/api/
REACT_APP_GOOGLE_MAPS_API_KEY=your-key-here
REACT_APP_SOCKET_URL=http://localhost:8000
MONGODB_URI=mongodb+srv://kavtech2025_db_user:<db_password>@kavtech-1.ur2hnsg.mongodb.net/?appName=KavTech-1
DB_PASSWORD=replace_with_actual_password
BACKEND_PORT=8000
FRONTEND_ORIGIN=http://localhost:3000
```

Important: replace `DB_PASSWORD` with the real Atlas user password. If `DB_PASSWORD` is incorrect, backend startup will fail with authentication error.

## Install Dependencies

```bash
npm install
```

## Run Backend

```bash
npm run start:backend
```

Backend health check:

```bash
curl http://localhost:8000/health
```

## Run Frontend

```bash
npm start
```

Frontend runs at `http://localhost:3000`.

## Build and Test

```bash
npm run build
npm test -- --watchAll=false
```

## Supported API Endpoints

- `POST /users/api/register/`
- `POST /users/api/login/`
- `GET /api/destinations/`
- `PATCH /api/users/:id/`
- `GET /api/trips/trips/`
- `GET /api/trips/destinations/`
- `GET /api/trips/expenses/`
- `POST /api/trips/`
- `GET /api/trips/:id/`
