# Plan Maestro IMA — Ciclo 4, parte activa 040
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Duplicado confirmado — control antiabuso de autenticación
**ID canónico provisional:** TASK-497 · **Alias/origen:** AUD-NG-218 · **Prioridad:** P0 · **Estado:** Pendiente.
Los dos registros describen el mismo fallo y la misma corrección en `loginUser`: actualización no atómica del contador, ausencia de ventana/rate limit confiable, bloqueo persistente inducible y riesgo de enumeración. TASK-497 conserva la identidad de tarea; AUD-NG-218 queda como hallazgo de origen, no como segunda implementación.

**Fuentes:** `Otros/Original_legacy/Parte_001.md`, blob `7cf2e4bfcdda361460505e76968aeeeffa6a6168`; `Parte_020.md`, blob `588f1a742794aac3472937bcde94eba98ac49d02`.

---

## TASK-497 — Aplicar control atómico y límites antiabuso al inicio de sesión
<!-- ID: TASK-497 | Fuentes: Pendientes.md -->
### [ ] [TASK-497] [P0] Aplicar control atómico y límites antiabuso al inicio de sesión
- **Prioridad:** P0 (Crítica).
- **Componentes Afectados:** backend/user-service/Code.gs; almacenamiento de intentos de autenticación; configuración institucional de seguridad.
- **Origen del Hallazgo:** AUD-NG-218 / TAREA-F4-P0-04.
- **Dependencias Principales:** loginUser, LockService, contador de fallos por cuenta, estado Bloqueada, ALLOWED_ACCOUNT_STATE_TRANSITIONS y AUD-NG-005.
- **Problema Detectado:** El contador de intentos se actualiza sin exclusión mutua; no existe límite temporal ni por origen confiable. Cinco intentos pueden bloquear de forma persistente una cuenta y las solicitudes concurrentes pueden sobrescribir incrementos.
- **Requisitos de Corrección:** Hacer atómico el read-modify-write del contador; definir ventanas, umbrales, espera progresiva y recuperación; limitar solicitudes por origen solo con metadatos confiables del servidor; impedir enumeración y bloqueo abusivo de cuentas; coordinar el cambio de estado con invalidación verificable.
- **Criterios de Aceptación:** Las pruebas concurrentes demuestran que no se pierden incrementos; el límite se aplica a intentos secuenciales y paralelos; la política temporal permite recuperación controlada; un atacante no puede bloquear indefinidamente cuentas ajenas sin controles adicionales; las respuestas mantienen un mensaje genérico; el estado de cuenta se propaga conforme a AUD-NG-005.
- **Estado:** [ ] Pendiente

---



### Requisitos completos preservados desde AUD-NG-218
<!-- ID: AUD-NG-218 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-218] Hacer atómico y limitar por origen el control de intentos de autenticación
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-218 (TAREA-F4-P0-04, C1.75).
- **Severidad/Clasificación:** Crítico (P0) · Seguridad · Autenticación · Fuerza bruta y denegación de servicio.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** loginUser, Usuarios (columnas 11-13), LockService, contador de intentos fallidos, estado Bloqueada, ALLOWED_ACCOUNT_STATE_TRANSITIONS.
- **Descripción del Alcance:** loginUser lee el contador de fallos y después lo incrementa/escribe sin exclusión mutua ni operación atómica. Solicitudes concurrentes pueden leer el mismo valor y sobrescribir incrementos, debilitando el umbral de bloqueo. La protección se limita a cinco contraseñas incorrectas para una cuenta existente; no hay ventana temporal, espera progresiva ni limitación de frecuencia por origen confiable. Un tercero puede provocar el bloqueo persistente de una cuenta conocida con cinco intentos y el endpoint no aplica una política de desbloqueo temporal. Las solicitudes con credenciales ausentes y los identificadores inexistentes tampoco consumen un límite por origen.
- **Criterios de Aceptación:**
  - El incremento y la evaluación del contador son atómicos bajo concurrencia; no se pierden intentos simultáneos.
  - Se aplica una política configurable por cuenta y ventana temporal, con espera progresiva o bloqueo temporal y recuperación segura.
  - Se limita también el volumen de solicitudes por origen solo cuando exista una señal obtenida de forma confiable en servidor; no confiar en IP, fingerprint o deviceId arbitrarios del payload.
  - Las respuestas externas no permiten enumerar cuentas ni distinguir contraseña incorrecta, cuenta bloqueada o identificador inexistente.
  - Las solicitudes incompletas, identificadores inexistentes y cuentas bloqueadas quedan sujetas a límites contra abuso sin filtrar información sensible.
  - El bloqueo automático actualiza e invalida el estado de cuenta mediante el flujo coordinado de AUD-NG-005.
  - Pruebas aisladas cubren umbral, ventana, recuperación, concurrencia, solicitudes paralelas, cuenta inexistente, credenciales ausentes, cuenta bloqueada y resistencia a denegación de servicio por bloqueo inducido.
- **Relaciones y límites:** AUD-NG-145 conserva el alcance de bitácoras, sanitización y trazabilidad; AUD-NG-005 conserva la propagación/invalidez del estado Bloqueada; AUD-NG-159 conserva la protección de logout/revocación. AUD-NG-218 se limita a atomicidad, rate limiting y política antiabuso; no duplica esas tareas.
- **Estado:** [ ] Pendiente

---



## Límites y dependencias
- El read-modify-write del contador debe ser atómico bajo concurrencia; no perder incrementos simultáneos.
- Ventana/umbral, espera progresiva, bloqueo temporal y recuperación configurable.
- Rate limit por origen solo con señal confiable del servidor; nunca confiar en IP/fingerprint/deviceId arbitrarios del cliente.
- Mensajes genéricos contra enumeración; solicitudes incompletas, inexistentes y bloqueadas también consumen límites antiabuso.
- Coordinar con AUD-NG-005 el estado Bloqueada y la invalidación; AUD-NG-145 conserva bitácoras/sanitización; AUD-NG-159 conserva logout/revocación. No fusionar esas tareas.
