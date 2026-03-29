# NAS Platform — Build Brief

## Czym jest
NotAngrySoftware Platform — "Process Automation Marketplace" dla polskich MŚP.
Inspiracja: Polsia.com (ale modułowa, tańsza, EU/GDPR, po polsku).

## Koncept
Zamiast "AI prowadzi całą firmę" → "Wybierz konkretny proces do zautomatyzowania".
Klient kupuje pojedyncze procesy jak apki w App Store.

## Procesy startowe (MVP = pierwsze 3)
1. LeadHunter — szuka kontaktów B2B, wysyła cold outreach
2. SocialPilot — autonomiczny content + posty na social media
3. WeeklyReport — tygodniowy raport biznesowy z danych firmy

## Stack
- Frontend: Vite + React 19, dark terminal-style UI (wzór: polsia.com)
  - Czarne tło, biały tekst, jeden accent color (zielony #00ff88)
  - Live activity stream (jak terminal z logami)
  - Dashboard z listą procesów, ich statusem, logami
- Backend: Node.js + Express + BullMQ + Redis
- DB: PostgreSQL (Docker w k8s)
- Auth: Magic link email (Resend API lub nodemailer)
- Payments: Stripe (stub - nie musisz implementować pełnego flow)
- Deploy: Docker + Kubernetes (namespace: nas, cluster: 152.53.116.238)

## Architektura serwisów
```
nas-frontend     - React SPA, port 3000
nas-api          - Express REST API, port 4000
nas-worker       - BullMQ worker (procesy), port n/a
nas-postgres     - PostgreSQL 16
nas-redis        - Redis 7
```

## Baza danych (główne tabele)
- companies (id, name, slug, email, plan, created_at)
- processes (id, company_id, type, status, config jsonb, created_at)
- process_logs (id, process_id, message, level, created_at)
- tasks (id, process_id, title, status, created_at)

## UI — kluczowe widoki
1. Landing page (/) — terminal animacja hero, lista procesów w katalogu
2. Onboarding (/onboarding) — formularz: nazwa firmy, opis, wybór procesów
3. Dashboard (/dashboard) — lista aktywnych procesów, live log stream
4. Process detail (/process/:id) — szczegóły procesu, logi, status tasków

## Live Activity Stream
- SSE (Server-Sent Events) z /api/stream/:companyId
- Frontend subskrybuje i wyświetla logi jak terminal
- Format: "> [timestamp] [PROCESS] message"

## K8s deployment
- Namespace: nas
- Każdy serwis: Deployment + Service
- nas-frontend: NodePort 30300
- nas-api: NodePort 30400
- ConfigMap z env vars
- PersistentVolumeClaim dla PostgreSQL

## Co ma być dostarczone
1. Kompletny kod (frontend + backend + worker)
2. Dockerfile dla każdego serwisu
3. k8s/ folder z manifestami
4. README.md z instrukcją uruchomienia
5. docker-compose.yml do lokalnego developmentu
6. Działający build i push do ghcr.io/cezexpl/nas-*

## Ważne
- GDPR-friendly: dane w EU, brak Google Analytics
- Komentarze w kodzie po angielsku
- Polskie labels/texty w UI
- Pełny, działający kod — zero placeholderów

## ⚠️ KRYTYCZNE — K8s Namespace
NIE używaj namespace `nas` — tam jest produkcyjna strona notangrysoftware.com!
Używaj namespace: `nas-platform`
NodePort dla frontend: 30310
NodePort dla API: 30410
Subdomain docelowa: app.notangrysoftware.com (ale nie twórz Ingress — tylko Deployment+Service)
