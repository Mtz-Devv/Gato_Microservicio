# Gato — Front para 2 computadoras

React + Vite + Tailwind 4 + axios, con long polling contra el back (`backend/` en el puerto 3000).

## Cómo correrlo

Esta carpeta va junto a `partida` y `backend`:

```
gato/
├── partida/    ← microservicio TCP (4001)
├── backend/    ← API Gateway HTTP (3000)
└── frontend/   ← esta carpeta (5173)
```

```bash
cd frontend
npm install
npm run dev
```

Con `partida` y `backend` prendidos, abre `http://localhost:5173` en dos pestañas nuevas (no "Duplicar pestaña").
Desde otra computadora en la misma red: `http://<IP_de_la_compu_1>:5173`.

El front busca el back en el mismo host con el que abriste la página, puerto 3000.
Si el back está en otro lado, crea `.env` con `VITE_API_URL=http://<IP>:3000/api` y reinicia `npm run dev`.
