# Plan Maestro IMA — Ciclo 4, parte activa 051
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Resiliencia de operaciones interservicio

### TASK-224 / F23-TASK13 — Colas asíncronas, reintentos, backoff y circuit breaker
**Canónico provisional:** TASK-224 · **Alias/origen:** F23-TASK13 · **Prioridad:** P1. Ambos describen el mismo motor general de colas/reintentos para operaciones interservicio; F23-TASK13 resume y enfatiza trabajos pesados (notificaciones, PDF, asientos), mientras TASK-224 conserva criterios detallados de errores temporales/permanentes, jitter, dead-letter, reintento manual y recuperación. Integrar ambos en una sola implementación.

**Fuentes:** TASK-224, Otros/Original_legacy/Parte_097.md, blob `5a602aa73b936ce9f8396ed7bfdb1ebe50be1790`; F23-TASK13, Parte_031.md, blob `98ff6aa10e341e50e8fe79b05cb40e2a3dd5035c`.

<!-- ID: TASK-224 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-224] [P1] [Resiliencia - Sistema de Reintentos, Colas y Recuperación de Operaciones Interservicio]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task02`, `F23-Task05`, `F23-Task14`.
- **Capacidades Relacionadas:** F23-011, F23-025, F23-026.
- **Problema Detectado:**
  La comunicación actual dispone de un fallback local limitado, pero no existe una política general de reintentos y recuperación para todos los servicios distribuidos.
- **Requisitos Funcionales:**
  1. Incorporar una cola persistente de operaciones pendientes en Google Sheets.
  2. Registrar cada operación con identificador único y estado (`Pendiente`, `EnProceso`, `Fallido`, `Completado`).
  3. Diferenciar errores temporales (red, timeouts) de errores permanentes (403 Forbidden, 400 Bad Request).
  4. Implementar retroceso exponencial (`exponential backoff`) con variación aleatoria (`jitter`).
  5. Establecer un máximo de intentos configurables.
  6. Respetar los tiempos de espera de cada servicio.
  7. Evitar reintentos simultáneos excesivos que saturen las cuotas.
  8. Permitir reanudar operaciones después de una interrupción de ejecución.
  9. Identificar operaciones que requieren intervención administrativa (Dead Letter Queue).
  10. Permitir reintentos manuales autorizados desde panel administrativo.
  11. Evitar que una respuesta tardía genere duplicaciones de datos.
  12. Incorporar una bandeja de operaciones fallidas o pendientes de recuperación.
  13. Registrar el resultado de cada intento en la bitácora.
  14. Incorporar mecanismos de aislamiento temporal (Circuit Breaker) para servicios que presentan fallos repetidos.
  15. Permitir restablecer la comunicación cuando el servicio vuelva a estar disponible.
- **Comportamiento Esperado:**
  Cuando un servicio no responda, la operación deberá permanecer registrada como pendiente o fallida, según corresponda. El sistema podrá recuperarla sin volver a ejecutar acciones ya completadas.
- **Criterios de Aceptación:**
  - [ ] Simular timeout de red y verificar encolamiento en reintentos.
  - [ ] Simular error temporal y comprobar retroceso exponencial.
  - [ ] Simular error permanente y comprobar que no se reintenta indefinidamente.
  - [ ] Comprobar el número máximo de intentos configurados.
  - [ ] Restablecer el servicio caído y reprocesar la operación con éxito.
  - [ ] Comprobar que no se duplican los efectos de una operación completada.
  - [ ] Verificar que una operación irrecuperable queda marcada para intervención manual.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8960-8996; clave TASK-225; asignación única: Otros -->

---



<!-- ID: F23-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK13] Implementar colas asíncronas, control de cuotas, backoff y circuit breaker
- **Hallazgo de origen:** F23-011/F23-026 y secciones A/D/F/J.
- **Severidad:** Alta. **Objetivo:** evitar que tareas pesadas bloqueen el dispatcher o queden incompletas ante cuotas/red.
- **Acción ejecutable:** separar notificaciones, PDFs y asientos de la respuesta síncrona; encolar trabajos con ID/correlationId, estado, intentos y próxima ejecución; aplicar backoff exponencial, límites, circuit breaker y recuperación idempotente.
- **Archivos/módulos:** servicios User/Academic/Accounting/Developer, cola de trabajos, triggers, `delegateToTaskService`.
- **Dependencias/riesgos:** F23-Task06/F23-Task07, cuotas GAS y persistencia; riesgo de pérdida/duplicación o ejecución superior a seis minutos.
- **Alcance:** trabajos pesados y comunicación interservicio; no crear colas paralelas incompatibles.
- **Criterios de aceptación:** trabajo pesado retorna estado; cola persiste; reintentos exponenciales limitados; circuit breaker evita cascadas; fallos terminales visibles; idempotencia y correlationId preservados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica ejecución síncrona y ausencia de backoff/circuit breaker.

---



## Componentes relacionados, no duplicados
- **TASK-065:** cola offline del cliente y resolución explícita de conflictos local/servidor para mutaciones académicas; usa idempotencia/cola común, pero mantiene ciclo de UX offline y no se fusiona con TASK-224.
- **TASK-281:** cuotas y pasarela alternativa para notificaciones masivas; consumidor especializado de cola/prioridad, no segundo motor de reintentos.
- **TASK-246:** procesamiento fraccionado de importaciones masivas; consumidor de TASK-265 (lotes/reanudación), pero añade perfil, archivo original, validación y resumen de importación.
- **TASK-265/TASK-320:** lotes paginados de migración; no confundir con TASK-224 (interservicio).
- **TASK-058:** duplicados de registros/datos en importación; TASK-339 detecta similitud de documentos escaneados. No son duplicados entre sí.
- **TASK-048:** protocolo universal de comunicación y credenciales (identidad emisor/receptor, HMAC, nonce, scopes, rotación); TASK-224 es resiliencia de transporte, ambos se integran sin solaparse.
- **TASK-053:** consultas distribuidas/fuentes normalizadas; no es cola ni protocolo.
- **TASK-064/TASK-234/TASK-252:** monitor de cuotas, paginación y telemetría; apoyan medición/observabilidad, no sustituyen la cola.
- **TASK-056:** catálogo de integraciones externas; independiente del registro interno de microservicios TAREA-F6-008.

## Estado
TASK-224/F23-TASK13 permanecen pendientes de revalidación. TASK-065 figura parcialmente implementada; no heredar cierre. No se ejecutaron pruebas de código en esta reconciliación documental.
