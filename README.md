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

## Ejecución en una sola computadora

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

## Ejecución en 2 laptops (red local / mismo Wi-Fi)

### Opción A — Microservicio en Laptop 1 y API Gateway en Laptop 2 (arquitectura distribuida)

1. En **Laptop 1** (donde corre `partida`), consulta su IP local (ej. `192.168.1.70`) y levanta el microservicio:
   ```bash
   cd partida
   npm run start:dev
   ```
   Escucha por defecto en `0.0.0.0:4001` (configurable con `HOST` y `PORT`).

2. En **Laptop 2** (donde corre `backend`), apunta al microservicio usando `PARTIDA_HOST`:
   ```bash
   # macOS / Linux
   cd backend
   PARTIDA_HOST=192.168.1.70 npm run start:dev
   ```
   ```powershell
   # Windows PowerShell
   cd backend
   $env:PARTIDA_HOST="192.168.1.70"; npm run start:dev
   ```

> **Nota de red:** Ambas laptops deben estar en la misma red local y el firewall de Laptop 1 debe permitir tráfico TCP entrante en el puerto `4001` (y en el `3000` en la máquina que corra `backend`).

### Opción B — Ambos servicios en Laptop 1 (dos jugadores conectados por HTTP)

1. En **Laptop 1**, levanta `partida` y `backend` normalmente.
2. En **Laptop 2**, el cliente/frontend solo necesita apuntar a `http://<IP_LAPTOP_1>:3000/api`.

## Pruebas y Lint

```bash
cd partida
npm run test
npm run lint

cd ../backend
npm run test
npm run lint
```
