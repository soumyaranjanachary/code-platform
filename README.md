# Code Platform

Full-stack coding platform project with:

- `Frontend_`: React + Vite + TypeScript
- `Backend_`: Spring Boot + PostgreSQL

## Run locally

### Frontend

```bash
cd Frontend_
npm install
npm run dev
```

### Backend

Set these environment variables before starting the backend:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET_KEY`
- `APP_ADMIN_USERNAME`
- `APP_ADMIN_EMAIL`
- `APP_ADMIN_PASSWORD`
- `OPENROUTER_API_KEY`

Then run:

```bash
cd Backend_
./mvnw spring-boot:run
```
