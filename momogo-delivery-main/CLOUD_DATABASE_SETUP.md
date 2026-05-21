# MongoDB Atlas Setup

## Overview

This project now uses MongoDB with a small Node/Express API for auth and data access.

## Step 1: Create a MongoDB Atlas cluster

1. Go to https://www.mongodb.com/atlas
2. Create a free cluster
3. Create a database user
4. Allow your IP address in Network Access

## Step 2: Get your connection string

Copy the Atlas connection string and update `.env`:

```env
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority"
```

## Step 3: Configure the backend

Set these variables in `.env`:

```env
JWT_SECRET="replace-with-a-long-random-string"
ADMIN_EMAILS="admin@example.com"
CLIENT_ORIGIN="http://localhost:8080"
PORT=4000
```

## Step 4: Run the API server

```bash
npm run dev:server
```

## Step 5: Run the frontend

```bash
npm run dev
```

The frontend uses a Vite proxy for `/api` in development.

## Production deployment

GitHub Pages can host only the static frontend. It cannot run the Node API or connect to MongoDB directly.

For a working deployed database setup:

1. Deploy the backend (`server/index.js`) to a Node host such as Render, Railway, Fly.io, or a similar service.
2. Set these backend environment variables on that host:

```env
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority"
JWT_SECRET="replace-with-a-long-random-string"
ADMIN_EMAILS="admin@example.com"
CLIENT_ORIGIN="https://your-frontend-domain"
PORT=4000
```

3. Set either `VITE_API_URL` at build time or `public/runtime-config.js` at deploy time to the backend base URL, for example `https://your-api-domain.com`.
4. Rebuild and redeploy the frontend so it sends requests to the deployed API instead of `/api` on the static host.

Example runtime config file:

```js
window.__MOMOGO_CONFIG__ = {
	apiUrl: "https://your-api-domain.com",
};
```
