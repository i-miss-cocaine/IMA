# Plan Maestro IMA — Ciclo 4, parte activa 042
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Duplicados ampliados de arquitectura — lote 1
Se unifican por identidad de entregable, conservando los IDs posteriores como aliases y agregando sus criterios nuevos. No se descartan las ampliaciones de aceptación.

### TAREA-F6-004 — Reestructurar arquitectura en microservicios independientes
**ID canónico provisional:** TAREA-F6-004 · **Alias:** TAREA-F6-029 · **Prioridad:** P1.

**Fuente canónica:** Otros/Original_legacy/Parte_037.md, blob `7d5cd948dc20e484c5eaf812c3eb1390aae06aaa`.  
**Alias ampliado:** Parte_038.md, blob `956a62e9862f087b2d951d5d390313c55213ed37`.

<!-- ID: TAREA-F6-004 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-004] Reestructurar la arquitectura en microservicios independientes
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-007 (P1 · Reestructuración Arquitectónica)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Arquitectura y escalabilidad de microservicios)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - `js/api.js`
  - `js/auth.js`
  - Dashboards y registros centrales
- **Dependencias Expuestas:** Registro central de servicios, capas de comunicación `fetchApi`, autenticación y configuración
- **Descripción del Alcance:**
  Distribuir las responsabilidades del sistema entre microservicios independientes, reduciendo el acoplamiento entre áreas y permitiendo mantener, desplegar, supervisar y ampliar cada servicio sin reconstruir innecesariamente los demás.

  Requisitos Funcionales:
  1. Establecer arquitectura en la que cada microservicio disponga de proyecto Apps Script propio, ID inmutable, endpoint registrado, Spreadsheet/Drive organizados, diagnóstico y versión identificable.
  2. Separar funciones por responsabilidades funcionales conservando todas las relaciones institucionales.
  3. Centralizar el consumo de APIs desde dashboards mediante `js/api.js`.
  4. Centralizar el descubrimiento de servicios en un registro de configuración con endpoints, versiones, recursos y permisos.
  5. Separar código fuente de configuraciones (URLs, IDs de Spreadsheet/Drive configurables sin cambiar código).
  6. Definir contratos de entrada/salida para cada operación con parámetros, respuestas, errores y permisos.
  7. Mantener compatibilidad absoluta con funciones existentes sin desconectar llamadas ni endpoints.
  8. El microservicio del desarrollador administra el registro y plano de control sin actuar como intermediario obligatorio de todas las llamadas.
  9. Garantizar tolerancia a fallos: operaciones independientes deben seguir funcionando ante indisponibilidad temporal de otros servicios.
  10. Definir una única fuente de verdad por entidad compartida para evitar duplicidades.
  11. Auditar funciones, variables, llamadas y contratos antes y después de cada migración.
- **Criterios de Aceptación:**
  - CA-023: Cada microservicio tiene un identificador único, configuración independiente y despliegue identificable.
  - CA-024: Cada servicio dispone del almacenamiento correspondiente, respetando las excepciones autorizadas.
  - CA-025: Los dashboards consumen las funciones mediante una capa de comunicación común (`js/api.js`).
  - CA-026: Un servicio puede actualizarse sin modificar los demás cuando sus contratos de comunicación no cambian.
  - CA-027: La caída de un servicio no bloquea automáticamente las funciones independientes.
  - CA-028: Las funciones migradas producen resultados equivalentes y conservan sus controles de acceso.
  - CA-029: El registro central identifica qué servicio atiende cada función y dónde está desplegado.
  - CA-030: No quedan funciones existentes desconectadas, referencias obsoletas ni llamadas a endpoints inexistentes.
- **Estado:** Pendiente

---



**Requisitos adicionales preservados desde TAREA-F6-029**
- La separación debe conservar todas las funcionalidades, variables, contratos, permisos, relaciones y flujos; no basta con separar código si dashboards/servicios quedan desconectados.
- Cada servicio mantiene proyecto/deployment GAS, ID inmutable, endpoint registrado, Spreadsheet y carpetas Drive propios salvo excepción autorizada, validación/autorización/diagnóstico, respaldo, versión y contratos autenticados.
- Capa común en `js/api.js`; descubrimiento desde registro, no URLs dispersas en dashboards.

---

### TAREA-F6-007 — Despliegue configurable de nuevos microservicios académicos
**ID canónico provisional:** TAREA-F6-007 · **Alias:** TAREA-F6-032 · **Prioridad:** P1.

<!-- ID: TAREA-F6-007 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-007.md ; completadas.md -->
### [ ] [TAREA-F6-007] Implementar el despliegue configurable de nuevos microservicios académicos
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 formulario de registro en dashboard | No cumple | developer-dashboard/js/developer.js no contienen el formulario ni handlers. |
| R2 cambios configurativos sin redespliegue | Parcial | existe configuración de niveles, pero no de materias/secciones/docentes por instancia. |
| R3 inicialización idempotente de recursos | Parcial | actualiza una fila y busca carpetas; no aprovisiona proyecto/base/endpoint ni usa lock. |
| R4 estados explícitos | No cumple | deploy fija Activo; toggle solo Activo/Inactivo. |
| R5 reanudar fallos sin duplicar/perder datos | No cumple | no hay estado de paso, reanudación ni rollback. |
| R6 autorización manual OAuth | No cumple | no hay estado ni paso de autorización. |
| R7 historial de versiones | No cumple | fila de instancia sobrescrita; sin versionado append-only. |
| R8 auditoría de solicitante/fecha/resultado | Parcial | hay campos/log, pero solicitante/rol vienen del payload y no existe historial de cambios. |
| CA-042 | No cumple | no se registra/inicializa desde un dashboard funcional. |
| CA-043 | Parcial | solo idempotencia de metadatos/carpetas en secuencia; no de recursos reales. |
| CA-044 | No cumple | se marca Activo/PASS aunque falten recursos. |
| CA-045 | No cumple | no hay historial ni actualización optativa aislada. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-010 (P1 · Automatización de Despliegues)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Despliegue e inicialización de instancias académicas)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - Dashboard del Desarrollador
  - Registro de Servicios Central
- **Dependencias Expuestas:** `prepareNewAcademicYear`, `getAcademicOffers`, `createAcademicOffer`, Registro de Servicios
- **Descripción del Alcance:**
  Crear la interfaz y automatización en el dashboard del desarrollador para registrar, inicializar, validar y desplegar nuevas instancias de microservicios académicos de forma idempotente.

  Requisitos Funcionales:
  1. Formulario de registro de instancia en dashboard del desarrollador (ID, área, plantilla, Apps Script ID, Spreadsheet ID, Drive folder IDs, asignaturas/coordinaciones iniciales).
  2. Permitir agregar o modificar asignaturas, secciones y docentes mediante cambios de configuración sin requerir redespliegue de código.
  3. Flujo de inicialización idempotente: valida configuración, crea hojas/carpetas que falten sin duplicar, prueba conectividad/permisos y registra estado.
  4. Control de estados explícitos: `Borrador`, `Pendiente`, `Preparando`, `Desplegando`, `Validando`, `Activo`, `ConErrores`, `Suspendido`, `Retirado`.
  5. Ante fallos, permite reanudar sin duplicar estructuras ni perder datos.
  6. Si requiere autorización manual de Google OAuth, indica el paso pendiente sin marcar erróneamente como exitoso.
  7. Mantener historial de versiones de plantilla asociadas a cada instancia.
  8. Auditar solicitante, fecha y resultado de cada despliegue o cambio de estado.
- **Criterios de Aceptación:**
  - CA-042: Se puede registrar e inicializar una nueva área académica desde la plataforma sin modificar código fuente.
  - CA-043: La inicialización de la instancia es completamente idempotente.
  - CA-044: Los fallos de despliegue emiten un diagnóstico verificable y no marcan la instancia como activa.
  - CA-045: La actualización de la plantilla base es optativa y no modifica automáticamente todas las instancias activas.
- **Estado:** Pendiente

---



**Requisitos adicionales preservados desde TAREA-F6-032**
- Criterios CA-071–079 y CA-154: UI de registro, configuración sin editar código, recursos propios, inicialización idempotente, diagnóstico verificable, estados explícitos, instancia incompleta nunca activa, cambios sin redespliegue, plantillas versionadas y auditoría del solicitante.
- Estados: Borrador, Pendiente de configuración, Preparando recursos, Desplegando, Validando, Activo, Con errores, Suspendido, Retirado.
- Fallos reanudables sin duplicar recursos; OAuth manual se marca pendiente, no exitoso; actualizar una instancia no modifica otras.

---

### TAREA-F6-008 — Microservicio central del desarrollador y registro de servicios
**ID canónico provisional:** TAREA-F6-008 · **Alias:** TAREA-F6-033 · **Prioridad:** P1.

<!-- ID: TAREA-F6-008 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-008.md ; completadas.md -->
### [ ] [TAREA-F6-008] Crear el microservicio central del desarrollador y el registro de servicios
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 registro central con servicios/endpoints/recursos | Parcial | catálogo de seis defaults; faltan Drive, dependencias, operaciones, último contacto y URLs verificadas. |
| R2 contrato común correlationId/timeout/retry/idempotencia | No cumple | timeout/retry básico; envelope/HMAC y correlationId no integrados; sin idempotencyKey. |
| R3 separar operaciones administrativas y operacionales | Parcial | llamadas operativas directas; registro central no integrado en routing ni dashboard. |
| R4 múltiples roles y responsabilidades por ámbito | No cumple | helper echo y token de un solo rol. |
| R5 tolerancia a caída del central | Parcial | no hay dependencia directa, pero no hay prueba de caída. |
| R6 prohibir código arbitrario | Cumple | catálogo cerrado; no hay eval/Function; handler simula resultado. |
| CA-046 | Parcial | catálogo incompleto y fallback de servicios activos. |
| CA-047 | No cumple | correlationId/HMAC no se propaga ni verifica. |
| CA-048 | Parcial | separación por URL directa, sin prueba de indisponibilidad. |
| CA-049 | No cumple | roles múltiples no se persisten ni aplican. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-011 (P1 · Administración Centralizada)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Plano de control y registro de microservicios)
- **Archivos Involucrados:**
  - Microservicio Central del Desarrollador (`backend/developer-service/` / registro central)
  - Dashboard del Desarrollador
  - `js/api.js`
- **Dependencias Expuestas:** `getInstitutionalCatalog`, `validateApiContractsTestSuite`, `recordTraceabilityLog`
- **Descripción del Alcance:**
  Implementar el plano de control central y el registro de servicios para supervisar despliegues, catalogar endpoints, administrar roles/responsabilidades y mantener la interoperabilidad de la plataforma.

  Requisitos Funcionales:
  1. Registro central de servicios con: ID único, nombre, tipo, estado administrativo/operativo, versión, URLs, Spreadsheets/Drive, permisos, dependencias y último contacto.
  2. Contrato común de comunicación entre servicios con `correlationId`, timeouts, manejo de retries e idempotencia.
  3. Separar operaciones administrativas de las operacionales (el plano de control no es intermediario obligatorio de llamadas de negocio).
  4. Administrador de roles y responsabilidades que soporte múltiples roles por usuario, asignaciones por área/subárea y vigencia de permisos.
  5. Tolerancia a fallos: si el servicio central está fuera de línea, los servicios operativos independientes siguen funcionando.
  6. Prohibir ejecución de código arbitrario no catalogado desde comandos administrativos.
- **Criterios de Aceptación:**
  - CA-046: El registro central cataloga todos los microservicios, endpoints y recursos asociados.
  - CA-047: Las solicitudes entre servicios utilizan el contrato común con `correlationId`.
  - CA-048: La indisponibilidad del microservicio central no detiene la operación de los servicios académicos, administrativos ni financieros.
  - CA-049: Un usuario ejerce múltiples roles en distintas áreas sin duplicidad de cuentas ni elevación no autorizada de privilegios.
- **Estado:** Pendiente

---



**Requisitos adicionales preservados desde TAREA-F6-033**
- Criterios CA-080–087 y CA-155–157: dashboard real, ID estable, estado administrativo separado del operativo, detección de estado obsoleto, correlationId/resultado, taxonomía de errores, continuidad si el plano central cae y allowlist de comandos.
- Registro incluye servicio/área, endpoint, versión código/esquema, recursos, operaciones, roles, dependencias, responsable, último diagnóstico/contacto/error.
- Roles múltiples por usuario, permisos por área/servicio/módulo/operación, vigencia, suspensión/revocación e historial validados en cada backend.

## Estado
Los seis IDs describen tres entregables, no seis implementaciones. Las tres tareas permanecen P1 y pendientes de revalidación; las ampliaciones CA-071–087/154–157 se consideran parte de los criterios vigentes.
