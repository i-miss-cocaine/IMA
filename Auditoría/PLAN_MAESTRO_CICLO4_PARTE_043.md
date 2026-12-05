# Plan Maestro IMA — Ciclo 4, parte activa 043
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Duplicados ampliados de arquitectura — lote 2

### TAREA-F6-009 — Salud, diagnóstico, tráfico y errores por microservicio
**ID canónico provisional:** TAREA-F6-009 · **Alias:** TAREA-F6-034 · **Prioridad:** P1.

**Fuentes:** canónico `Otros/Original_legacy/Parte_037.md`, blob `7d5cd948dc20e484c5eaf812c3eb1390aae06aaa`; alias `Parte_039.md`, blob `07d6cca1b3e36beb663028b5dc2bdf3da2f56a08`.

<!-- ID: TAREA-F6-009 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-009.md ; completadas.md -->
### [ ] [TAREA-F6-009] Implementar módulos de salud, diagnóstico, tráfico y errores en cada microservicio
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 salud en cada microservicio | No cumple | USER/ACADEMIC/ACCOUNTING ping simple; TASK/EXAM sin ping; DEVELOPER sin ping. |
| R2 diagnóstico básico y completo | Parcial | ACADEMIC comprueba Sheet/Drive root; DEVELOPER PASS fijo; otros sin diagnóstico común. |
| R3 pruebas de diagnóstico sin alterar producción | Parcial | existen pruebas locales/lecturas, pero no contrato E2E ni cobertura de dependencias; diagnósticos escriben logs. |
| R4 métricas reales de tráfico/rendimiento/cuotas/GAS | No cumple | métricas basadas en logs incompletos y valores estáticos. |
| R5 errores enriquecidos y correlacionados | No cumple | faltan correlationId/version/resolución como campos comunes. |
| R6 sanitización de PII/finanzas/credenciales | No cumple | solo máscaras de credenciales por nombre de clave; mensaje y PII quedan expuestos. |
| R7 dashboard por área/versión/severidad/historial | No cumple | filtros rotos y sin área/version/historial. |
| CA-050 | No cumple | no todos los servicios tienen contrato común. |
| CA-051 | Parcial | algunos chequeos de Sheets/Drive; conectividad/permisos simulados y sin lógica. |
| CA-052 | No cumple | filtros DTO rotos y sanitización insuficiente. |
| CA-053 | No cumple | no se construye causa/dependencias afectadas. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-012 (P1 · Observabilidad y Diagnóstico)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Salud, métricas y registro de errores de microservicios)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - Dashboard del Desarrollador
  - `js/teacher.js` (Consola técnica)
- **Dependencias Expuestas:** `runTechnicalHealthChecks`, `getStructuredLogs`, `recordTraceabilityLog`
- **Descripción del Alcance:**
  Dotar a cada microservicio de endpoints estandarizados de salud (`ping`/diagnóstico), métricas de rendimiento/tráfico y sanitización de registros de errores para el dashboard de supervisión.

  Requisitos Funcionales:
  1. Endpoints de salud en cada microservicio que verifiquen: conectividad, acceso a Sheets, acceso a Drive, permisos y versión.
  2. Diferenciar respuesta básica de conectividad de una verificación completa de dependencias de lectura/escritura.
  3. Pruebas de diagnóstico funcional controladas que verifiquen contratos de API sin alterar datos de producción.
  4. Métricas de tráfico y rendimiento reales (solicitudes, errores por categoría, latencia ms, consumo de ejecuciones GAS).
  5. Registro de errores enriquecido (`eventId`, servicio, módulo, operación, timestamp, severidad, `correlationId`, versión, estado de resolución).
  6. Sanitización obligatoria en logs: prohibido guardar contraseñas, tokens, datos bancarios o PII sensible completa.
  7. Dashboard de supervisión con filtros por área, versión, severidad e historial de disponibilidad.
- **Criterios de Aceptación:**
  - CA-050: Todos los microservicios responden al contrato común de diagnóstico y salud.
  - CA-051: El diagnóstico distingue fallos de red, permisos de Sheets, falta de espacio en Drive y errores de lógica.
  - CA-052: Los logs de errores pueden filtrarse por severidad, fecha y servicio sin exponer datos personales ni credenciales.
  - CA-053: La consola de supervisión identifica la causa de degradación y las dependencias afectadas.
- **Estado:** Pendiente

---



**Requisitos adicionales preservados desde TAREA-F6-034**
- Criterios CA-088–095 y CA-158: contrato común en todos los servicios; consulta real desde dashboard; distinguir conectividad/datos/documentos/lógica; filtros por servicio/módulo/fecha/severidad/categoría.
- Métricas con timestamp real, sin valores constantes o inventados; logs sanitizados sin credenciales, documentos ni PII.
- Diagnóstico no debe alterar operaciones; mapa de endpoints/contratos/dependencias que bloquean operaciones.

---

### TAREA-F6-010 — Administración segura de logs y comandos operativos
**ID canónico provisional:** TAREA-F6-010 · **Alias:** TAREA-F6-035 · **Prioridad:** P1.

**Fuentes:** canónico `Otros/Original_legacy/Parte_037.md`, blob `7d5cd948dc20e484c5eaf812c3eb1390aae06aaa`; alias `Parte_039.md`, blob `07d6cca1b3e36beb663028b5dc2bdf3da2f56a08`.

<!-- ID: TAREA-F6-010 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-010.md ; completadas.md -->
### [ ] [TAREA-F6-010] Incorporar administración segura de logs y comandos operativos
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 consulta/filtro multi-servicio | No cumple | getCentralizedLogs devuelve dos muestras; dashboard consulta USER solamente. |
| R2 marcar revisado/resuelto sin borrar | No cumple | resolveLogId devuelve éxito sin persistir estado/historial. |
| R3 purga/archivo seguro temporal vs protegido | No cumple | purgeStructuredLogs borra todo LogsSistema; no hay archivo real. |
| R4 catálogo cerrado sin código libre | Cumple | allowlist bloquea comandos fuera de catálogo; no hay eval/Function. |
| R5 cola asíncrona, cancelación e idempotencia | No cumple | no hay cola, estados, cancelación ni idempotencia en comandos. |
| R6 permisos específicos por comando | No cumple | autorización general por rol Desarrollador. |
| CA-054 | No cumple | consulta/archivo/resolución son simulados o parciales. |
| CA-055 | No cumple | purga no preserva logs protegidos. |
| CA-056 | Cumple | catálogo cerrado de comandos. |
| CA-057 | No cumple | no existe historial persistente de ejecución. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-013 (P1 · Mantenimiento Seguro)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Administración de logs y cola de comandos)
- **Archivos Involucrados:**
  - Microservicio Central del Desarrollador
  - Dashboard del Desarrollador
  - Módulos de logs en microservicios
- **Dependencias Expuestas:** `getStructuredLogs`, `recordTraceabilityLog`, `BitacoraTraceability`
- **Descripción del Alcance:**
  Implementar la gestión centralizada de logs (consulta, rotación, archivo y purga segura) junto con una cola de comandos administrativos de mantenimiento basados en un catálogo estrictamente permitido.

  Requisitos Funcionales:
  1. Consulta y filtrado de logs multi-servicio desde el dashboard central.


**Requisitos adicionales preservados desde TAREA-F6-035**
- Criterios CA-096–098: consulta/filtros de logs desde dashboard multi-servicio; limpieza con autorización backend, confirmación explícita y token; la purga nunca elimina auditoría protegida.
- Distinguir logs operativos purgables de auditoría inmutable; evitar el borrado total de `LogsSistema`.

## Estado
Dos entregables con dos IDs cada uno. Las extensiones posteriores se absorben sin crear implementaciones duplicadas. P1; pendientes de revalidación.


### Alias adicional TASK-399 — monitoreo distribuido de salud
TASK-399 se incorpora como alias ampliado de TAREA-F6-009 (además de TAREA-F6-034). Añade verificación multicuenta, latencia, comunicación bidireccional, permisos de Spreadsheet, validez HMAC, distinción entre caída de red y error de autenticación, alertas inmediatas y detección de fallos posteriores a despliegue/rotación de credenciales. **Prioridad conflictiva:** TAREA-F6-009 P1 frente a TASK-399 P2; conservar ambos datos hasta priorización vigente. Fuente: `Otros/Original_legacy/Parte_101.md`, blob `591021297f6b50f5d99d49a0437de32a2ff8a4db`.
