# Lab de Monitoreo - Sistema de Observabilidad

Proyecto académico para demostrar observabilidad con dos dominios simulados: Uber y Netflix. El backend genera eventos en tiempo real, los almacena en PostgreSQL y expone métricas para Prometheus. Grafana visualiza esas métricas en dashboards interactivos.

## 📋 Descripción del Proyecto

La aplicación permite seleccionar uno de dos sistemas para monitorear:

- **Uber**: Simula actividad de viajes, latencia, disponibilidad y saturación del servicio.
- **Netflix**: Simula espectadores activos, tiempos de carga, disponibilidad y fallos de streaming.

Stack completo de observabilidad:

`Frontend (Next.js) -> Backend (Node.js/Express) -> PostgreSQL -> Prometheus -> Grafana`

## 🏗️ Arquitectura

### Servicios

- **frontend**: Interfaz en Next.js 14 con TypeScript, Tailwind CSS y diseño moderno oscuro.
- **backend**: API REST en Node.js/Express con TypeScript, simulación de eventos y métricas Prometheus.
- **postgres**: Base de datos PostgreSQL para almacenar eventos de monitoreo.
- **prometheus**: Recolector de métricas desde endpoint `/metrics`.
- **grafana**: Dashboard visual para gráficas y análisis de métricas.

### Flujo General

1. El usuario selecciona **Uber** o **Netflix** en el frontend.
2. El frontend invoca `POST /simulate/start` con el sistema seleccionado.
3. El backend inicia generación de datos simulados cada 2 segundos.
4. Cada métrica se guarda en tabla `monitoring_events` en PostgreSQL.
5. Prometheus consulta el endpoint `http://backend:8000/metrics` continuamente.
6. Grafana visualiza las métricas en dashboards provisionados automáticamente.

## 🚀 Inicio Rápido

Desde la raíz del proyecto:

```bash
docker compose up --build
```

Todos los contenedores se levantarán automáticamente. PostgreSQL incluye healthcheck para garantizar que el backend se conecte correctamente.
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

Credenciales de Grafana para la demo:

- Usuario: `admin`
- Password: `admin`

## 5. Explicacion breve de Prometheus

Prometheus es un sistema de monitoreo que recolecta metricas desde aplicaciones o servicios usando HTTP. En este proyecto consulta periodicamente el endpoint `/metrics` del backend y almacena series temporales para luego consultarlas y graficarlas.

## 6. Explicacion breve de Grafana

Grafana es una plataforma de visualizacion que se conecta a fuentes de datos como Prometheus. En este proyecto carga automaticamente un datasource y un dashboard con paneles para Uber y Netflix, lo que facilita demostrar observabilidad sin configuracion manual.

## 7. Explicacion de las metricas de Uber

- `uber_events_total`: contador total de eventos generados.
- `uber_events_per_second`: eventos simulados por segundo.
- `uber_trip_latency_seconds`: histograma de latencia de viajes.
- `uber_availability_percent`: disponibilidad estimada del servicio.
- `uber_saturation_percent`: saturacion operacional simulada.

## 8. Explicacion de las metricas de Netflix

- `netflix_viewers_current`: usuarios activos actuales.
- `netflix_content_load_seconds`: histograma del tiempo de carga de contenido.
- `netflix_failures_total`: contador acumulado de fallos simulados.
- `netflix_availability_percent`: disponibilidad estimada del servicio.
- `netflix_error_rate_percent`: porcentaje de error simulado.

## 9. Endpoints principales del backend

- `GET /health`
- `GET /systems`
- `POST /simulate/start`
- `POST /simulate/stop`
- `GET /events`
- `GET /metrics`

Ejemplo para iniciar Uber:

```bash
curl -X POST http://localhost:8000/simulate/start \
  -H "Content-Type: application/json" \
  -d "{\"system\":\"uber\"}"
```

Ejemplo para detener la simulación:

```bash
curl -X POST http://localhost:8000/simulate/stop
```

## 📍 Acceso a los Servicios

Cuando Docker Compose esté levantado:

- **Frontend**: http://localhost:3000 - Interfaz principal
- **Backend API**: http://localhost:8000 - Servidor Node.js/Express
- **Métricas Prometheus**: http://localhost:8000/metrics - Endpoint de métricas
- **Prometheus UI**: http://localhost:9090 - Visualizador de métricas crudas
- **Grafana**: http://localhost:3001 - Dashboards y gráficas
  - Usuario: `admin`
  - Contraseña: `admin`

## 🛠️ Stack Tecnológico

**Backend:**
- Node.js 20 + Express.js
- TypeScript
- PostgreSQL
- prom-client (Prometheus client)

**Frontend:**
- Next.js 14
- React
- TypeScript
- Tailwind CSS (modo oscuro moderno)

**Monitoreo:**
- Prometheus (recolección de métricas)
- Grafana (visualización)

**Infraestructura:**
- Docker & Docker Compose
- PostgreSQL 16

## 📊 Explicación de Métricas

### Uber
- `uber_events_per_second`: Eventos simulados por segundo
- `uber_trip_latency_seconds`: Latencia promedio de viajes (histograma)
- `uber_availability_percent`: Disponibilidad del servicio (0-100%)
- `uber_saturation_percent`: Saturación operacional (0-100%)

### Netflix
- `netflix_viewers_current`: Usuarios activos visualizando contenido
- `netflix_content_load_seconds`: Tiempo de carga de contenido (histograma)
- `netflix_failures_total`: Total de fallos simulados
- `netflix_availability_percent`: Disponibilidad del servicio (0-100%)
- `netflix_error_rate_percent`: Tasa de error (0-100%)

## 📁 Estructura del Proyecto

```text
Sistema-Monitoreo/
├── backend/
│   ├── src/
│   │   ├── index.ts          # Punto de entrada Express
│   │   ├── database.ts       # Conexión y queries PostgreSQL
│   │   ├── metrics.ts        # Definición de métricas Prometheus
│   │   └── simulator.ts      # Lógica de simulación
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx      # Página principal
│   │   │   ├── layout.tsx    # Layout
│   │   │   └── globals.css   # Estilos globales (tema oscuro)
│   │   └── components/
│   │       ├── MetricCard.tsx
│   │       └── SystemSelector.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── next.config.mjs
│   └── Dockerfile
├── monitoring/
│   ├── prometheus/
│   │   └── prometheus.yml    # Configuración de scraping
│   └── grafana/
│       ├── provisioning/
│       │   ├── datasources/
│       │   │   └── datasource.yml
│       │   └── dashboards/
│       │       └── dashboards.yml
│       └── dashboards/
│           └── observability-dashboard.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## ✨ Características Principales

- ✅ **Simulación en tiempo real** - Genera datos continuamente cada 2 segundos
- ✅ **Persistencia de datos** - Almacena eventos en PostgreSQL
- ✅ **Métricas Prometheus** - Expone métricas en formato estándar
- ✅ **Dashboards Grafana** - Visualización automática provisionada
- ✅ **UI moderna** - Interfaz dark mode con gradientes
- ✅ **Backend TypeScript** - Código type-safe en Node.js
- ✅ **Frontend Next.js 14** - React moderno con SSR

## 🔄 Flujo de Ejecución

1. Usuario selecciona Uber o Netflix en el frontend
2. Frontend envía `POST /simulate/start` al backend
3. Backend inicia task asincrónica generadora de eventos
4. Eventos se insertan en PostgreSQL y se registran en métricas Prometheus
5. Prometheus consulta `/metrics` cada 15 segundos (configurable)
6. Grafana consulta Prometheus y grafica en tiempo real
7. Usuario puede detener simulación con `POST /simulate/stop`

## 📝 Notas Importantes

- La simulación es **local por cada inicio** - no persiste entre reinicios
- Solo puede haber **una simulación activa** a la vez
- Los eventos persisten en PostgreSQL incluso después de detener
- Las métricas de Prometheus se reinician con cada reinicio del contenedor
- El estado de salud de PostgreSQL se valida antes de iniciar el backend

## 🐛 Desarrollo Local

### Backend
```bash
cd backend
npm install
npm run dev    # Inicia con watch mode usando tsx
```

### Frontend
```bash
cd frontend
npm install
npm run dev    # Inicia servidor Next.js en puerto 3000
```
# Levantar todo con Docker
docker compose up --build

# O desarrollo local
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev