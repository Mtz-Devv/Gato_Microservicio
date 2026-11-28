# Juego del Gato — Microservicio `partida` y Back (API Gateway)

Juego del gato (tic-tac-toe) para 2 computadoras construido con **NestJS 12 (ESM)**, comunicación por **TCP** entre microservicio y API Gateway, validación de DTOs (`422`) y **long polling** para actualización instantánea.

## Estructura del proyecto

| Carpeta | Puerto | Descripción |
| --- | --- | --- |
| `partida/` | `4001` (TCP) | Microservicio que guarda las partidas en memoria, aplica las reglas del juego, realiza el sorteo de inicio, lleva el marcador y resuelve el long polling. |
| `backend/` | `3000` (HTTP `/api`) | API Gateway que valida los DTOs con `class-validator`, configura CORS y traduce las peticiones HTTP a mensajes TCP hacia `partida`. |

## Instalación

```bash
cd partida
npm install --legacy-peer-deps

cd ../backend
npm install --legacy-peer-deps
```

## Ejecución

Abre dos terminales al mismo tiempo:

```bash
# Terminal 1 — Microservicio TCP (puerto 4001)
cd partida
npm run start:dev
```

```bash
# Terminal 2 — API Gateway HTTP (puerto 3000)
cd backend
npm run start:dev
```

## Pruebas y Lint

```bash
cd partida
npm run test
npm run lint

cd ../backend
npm run lint
```
