# Changelog - Migración de Stack

## v2.0.0 - Migración Completa (2026-05-08)

### ✨ Backend - Python → Node.js/JavaScript

**Reemplazado:**
- `main.py` → `src/index.ts` (Express Server)
- `database.py` → `src/database.ts` (PostgreSQL connection)
- `models.py` → integrado en `src/database.ts`
- `simulator.py` → `src/simulator.ts` y `src/metrics.ts`
- `requirements.txt` → `package.json`
- `Dockerfile` Python → Dockerfile Node.js 20 Alpine

**Nuevos Archivos:**
- `package.json` - Dependencias Node.js
- `tsconfig.json` - Configuración TypeScript
- `src/index.ts` - Servidor Express con CORS
- `src/database.ts` - Pool PostgreSQL con queries
- `src/metrics.ts` - Métricas Prometheus (prom-client)
- `src/simulator.ts` - Generador de eventos simulados
- `.gitignore` - Exclusiones Node.js

**Cambios Técnicos:**
- Express.js reemplaza FastAPI
- prom-client reemplaza prometheus-client
- pg (node-postgres) reemplaza psycopg2
- TypeScript reemplaza Python
- Async/await en lugar de asyncio

**API sin cambios:**
- `GET /health` - Estado del servidor
- `GET /systems` - Lista de sistemas
- `POST /simulate/start` - Inicia simulación
- `POST /simulate/stop` - Detiene simulación
- `GET /events` - Lista eventos
- `GET /metrics` - Métricas Prometheus

---

### 🎨 Frontend - Nueva UI (Dark Mode)

**Archivos Modificados:**
- `globals.css` - Tema oscuro con gradientes azul/púrpura
- `page.tsx` - Rediseño completo de layout
- `layout.tsx` - Dark mode en html tag
- `components/MetricCard.tsx` - Nuevo estilo con gradientes
- `components/SystemSelector.tsx` - Cards modernas
- `tailwind.config.ts` - Soporte dark mode

**Cambios Visuales:**
- De tema claro → tema oscuro
- De layout 2-columnas → layout vertical responsive
- Nuevos colores: azul, púrpura, rose, verde, rojo
- Animaciones slide-in en componentes
- Gradientes en backgrounds y textos
- Tabla de eventos con estados coloreados
- Header con acceso rápido a servicios

**Lógica React:**
- Completamente preservada
- Mismo flujo de estado
- Mismas propiedades de TypeScript
- API calls idénticas

---

### 📚 Documentación

**Nuevos Archivos:**
- `VALIDACION.md` - Guía de validación paso a paso
- `CHANGELOG.md` - Este archivo
- `.env.example` - Variables de entorno

**Archivos Actualizados:**
- `README.md` - Documentación del nuevo stack

---

### 🐳 Docker

**Backend Dockerfile:**
```dockerfile
# Antes: Python 3.11-slim + FastAPI
# Después: Node 20-alpine + Express
```

**docker-compose.yml:**
- Sin cambios en configuración
- Puertos mantienen igual (8000 backend, 3000 frontend)
- PostgreSQL, Prometheus, Grafana igual

---

### 📊 Stack Anterior vs Nuevo

#### Backend
| Aspecto | Anterior | Nuevo |
|---------|----------|-------|
| Runtime | Python 3.11 | Node.js 20 |
| Framework | FastAPI | Express.js |
| ORM | SQLAlchemy | pg (queries crudas) |
| Lenguaje | Python | TypeScript |
| Métricas | prometheus-client | prom-client |

#### Frontend
| Aspecto | Cambio |
|---------|--------|
| Tema | Claro → Oscuro |
| Colores | Grises/blancos → Azul/púrpura/rose |
| Layout | Cambios visuales, misma lógica |
| Componentes | Rediseñados con nuevos estilos |

---

### ✅ Funcionalidad Mantenida

- ✓ Simulación de eventos Uber y Netflix
- ✓ Almacenamiento en PostgreSQL
- ✓ Métricas en formato Prometheus
- ✓ Endpoints REST idénticos
- ✓ Grafana dashboards funcionales
- ✓ Lógica React sin cambios
- ✓ TypeScript en ambas capas

---

### 🔄 Proceso de Migración

1. Backend migración código Python → TypeScript
2. Frontend rediseño UI (manteniendo lógica)
3. Actualización Dockerfile backend
4. Validación de endpoints y métricas
5. Documentación de cambios

---

### 📝 Notas

- `requirements.txt` se mantiene como referencia histórica
- El directorio `app/` (Python) puede removerse en futuro
- No hay breaking changes en la API
- Configuración Docker sin cambios significativos
- Migración completamente funcional

---

## Próximas Mejoras Sugeridas

- [ ] Remover directorio `app/` (código Python antiguo)
- [ ] Agregar tests unitarios en TypeScript
- [ ] CI/CD con GitHub Actions
- [ ] Health checks mejorados
- [ ] Swagger/OpenAPI en Express
- [ ] Monitoreo de logs centralizado
