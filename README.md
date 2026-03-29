# NAS Platform — Process Automation Marketplace

NotAngrySoftware Platform — modularny marketplace automatyzacji procesów dla polskich MŚP.

## Architektura

```
nas-frontend     React 19 SPA (Vite)          port 3000
nas-api          Express REST API + SSE       port 4000
nas-worker       BullMQ worker (procesy)      background
nas-postgres     PostgreSQL 16                port 5432
nas-redis        Redis 7                      port 6379
```

## Procesy automatyzacji (MVP)

| Proces | Opis |
|--------|------|
| **LeadHunter** | Wyszukiwanie kontaktów B2B + cold outreach |
| **SocialPilot** | Autonomiczny content + social media publishing |
| **WeeklyReport** | Tygodniowy raport biznesowy z danych firmy |

## Szybki start (Docker Compose)

```bash
# Uruchom wszystkie serwisy
docker compose up --build

# Frontend: http://localhost:3000
# API:      http://localhost:4000
# Health:   http://localhost:4000/api/health
```

## Development (lokalne)

```bash
# 1. Uruchom PostgreSQL i Redis
docker compose up nas-postgres nas-redis -d

# 2. Backend API
cd backend && npm install && npm run dev

# 3. Worker
cd worker && npm install && npm run dev

# 4. Frontend
cd frontend && npm install && npm run dev
```

## Kubernetes deployment

```bash
# Utwórz namespace i zasoby
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/init-sql-configmap.yaml
kubectl apply -f k8s/postgres.yaml
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/api.yaml
kubectl apply -f k8s/worker.yaml
kubectl apply -f k8s/frontend.yaml

# Sprawd�� status
kubectl get all -n nas
```

Po deploy:
- Frontend: `http://152.53.116.238:30300`
- API: `http://152.53.116.238:30400`

## Docker images (build + push)

```bash
# Frontend
docker build -t ghcr.io/cezexpl/nas-frontend:latest ./frontend
docker push ghcr.io/cezexpl/nas-frontend:latest

# API
docker build -t ghcr.io/cezexpl/nas-api:latest ./backend
docker push ghcr.io/cezexpl/nas-api:latest

# Worker
docker build -t ghcr.io/cezexpl/nas-worker:latest ./worker
docker push ghcr.io/cezexpl/nas-worker:latest
```

## API Endpoints

| Method | Path | Opis |
|--------|------|------|
| GET | `/api/health` | Health check |
| GET | `/api/catalog` | Lista procesów w katalogu |
| POST | `/api/onboard` | Onboarding nowej firmy |
| GET | `/api/processes/company/:id` | Procesy firmy |
| GET | `/api/processes/:id` | Szczegóły procesu |
| PATCH | `/api/processes/:id/status` | Zmiana statusu |
| GET | `/api/stream/:companyId` | SSE live log stream |
| GET | `/api/logs/process/:id` | Logi procesu |
| GET | `/api/tasks/process/:id` | Taski procesu |
| POST | `/api/auth/magic-link` | Request magic link |
| POST | `/api/auth/verify` | Weryfikacja tokena |

## Stack

- **Frontend**: React 19, Vite 6, React Router 7
- **Backend**: Node.js 22, Express 4, BullMQ 5
- **Database**: PostgreSQL 16
- **Queue**: Redis 7 + BullMQ
- **Deploy**: Docker + Kubernetes
- **UI**: Dark terminal-style, accent #00ff88

## GDPR

- Brak Google Analytics
- Dane przechowywane w EU
- Minimalna ilość danych osobowych
