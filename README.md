# PetConnect

PetConnect helps pet owners manage pet profiles, find care, book services, and connect with other owners.

## Run locally

You need Node.js, Docker Desktop, and Docker Compose.

Start MongoDB from the project root:

```powershell
docker compose --env-file database/.env.example -f database/docker-compose.yml up -d
```

Create `backend/.env` and `frontend/.env` from their `.env.example` files if they do not already exist. If `backend/.env` is already present, check that its MongoDB URI matches the local container. Replace `JWT_SECRET` with a random value. Set `GEMINI_API_KEY` in `backend/.env` to enable chat; email settings are optional.

In separate terminals, start the backend and frontend:

```powershell
cd backend
npm install
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.
