# Guía de Validación de la Migración

## 1. Antes de Levantar los Contenedores

Verifica que tengas Docker y Docker Compose instalados:
```bash
docker --version
docker compose --version
```

## 2. Levanta los Servicios

Desde la raíz del proyecto:
```bash
docker compose up --build
```

Espera a que todos los servicios estén listos. Deberías ver:
- ✅ PostgreSQL listo (healthcheck passed)
- ✅ Backend corriendo en puerto 8000
- ✅ Frontend corriendo en puerto 3000
- ✅ Prometheus corriendo en puerto 9090
- ✅ Grafana corriendo en puerto 3001

## 3. Validación Paso a Paso

### a) Verifica el Backend Node.js
```bash
# Debe devolver {"status":"ok","simulation_running":false,"active_system":null}
curl http://localhost:8000/health
```

### b) Inicia una Simulación
```bash
curl -X POST http://localhost:8000/simulate/start \
  -H "Content-Type: application/json" \
  -d '{"system":"uber"}'

# Respuesta esperada:
# {"message":"Simulacion iniciada para uber.","system":"uber"}
```

### c) Verifica que Hay Eventos
```bash
curl http://localhost:8000/events?limit=5
# Debe devolver un array JSON con eventos
```

### d) Verifica Métricas Prometheus
```bash
curl http://localhost:8000/metrics | head -20
# Debe mostrar métricas en formato Prometheus
```

## 4. Valida la UI

### Frontend
1. Abre http://localhost:3000
2. Deberías ver:
   - ✅ Tema oscuro con gradientes azul/púrpura
   - ✅ Selector de sistemas (Uber/Netflix)
   - ✅ Botones "Iniciar/Detener simulación"
   - ✅ Cards de métricas con valores numéricos
   - ✅ Tabla de eventos con estado y timestamps
   - ✅ Links rápidos a Prometheus, Grafana y Métricas

### Prometheus
1. Abre http://localhost:9090
2. Ve a "Status" > "Targets"
3. Deberías ver el backend en verde (Up)

### Grafana
1. Abre http://localhost:3001
2. Login: admin / admin
3. Ve a Dashboards
4. Abre "Observability Dashboard"
5. Deberías ver gráficas actualizándose en tiempo real

## 5. Prueba Completa

### Escenario 1: Simular Uber
1. En http://localhost:3000, selecciona "Uber"
2. Haz click en "Iniciar simulación"
3. Espera 5 segundos
4. Deberías ver:
   - Métrica cards con valores (eventos/s, latencia, disponibilidad)
   - Tabla de eventos poblándose
5. Ve a Grafana (http://localhost:3001)
6. Verifica que las gráficas de Uber se actualizan

### Escenario 2: Simular Netflix
1. Detén la simulación anterior
2. Selecciona "Netflix"
3. Inicia simulación
4. Repite los pasos anteriores
5. Las métricas deberían ser diferentes

## 6. Detén la Simulación
```bash
curl -X POST http://localhost:8000/simulate/stop
# Respuesta esperada:
# {"message":"Simulacion detenida.","stopped":true}
```

## 7. Verificación de Base de Datos

Conecta a PostgreSQL para verificar que los eventos se persistieron:
```bash
docker exec lab_postgres psql -U postgres -d monitoring_db -c "SELECT COUNT(*) FROM monitoring_events;"
# Deberías ver un número > 0
```

## 🎯 Checklist Final

- [ ] Backend Node.js levanta sin errores
- [ ] Frontend carga y se ve con tema oscuro
- [ ] Simulación inicia y genera eventos
- [ ] Métricas se exponen en http://localhost:8000/metrics
- [ ] Prometheus scraping funciona (Status > Targets = Up)
- [ ] Grafana dashboard actualiza en tiempo real
- [ ] PostgreSQL guarda eventos
- [ ] Ambos sistemas (Uber y Netflix) funcionan

## 📝 Notas

- El backend está en TypeScript, compilado a JavaScript en tiempo de build
- La UI es completamente nueva (dark mode) pero la lógica React es igual
- La simulación genera eventos cada 2 segundos automáticamente
- Los datos persisten en PostgreSQL entre reinicios

Si algo falla, revisa los logs:
```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres
```
