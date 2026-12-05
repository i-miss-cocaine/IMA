# Plan Maestro IMA — Ciclo 4, parte activa 044
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Duplicados ampliados de arquitectura — lote 3
Cinco pares comparten el mismo entregable; se conserva el primer ID como canónico provisional y el segundo como alias. Las versiones posteriores agregan criterios CA-103–173 que se incorporan sin perder el contenido inicial.

### TAREA-F6-011 / TAREA-F6-036 — Respaldos independientes y recuperación por área
**Canónico:** TAREA-F6-011 · **Alias:** TAREA-F6-036 · **P1**.

<!-- ID: TAREA-F6-011 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-011.md ; completadas.md -->
### [ ] [TAREA-F6-011] Implementar respaldos independientes y recuperación por área
| Criterio | Dictamen | Motivo |
|---|---|---|
| CA-058 backup aislado por microservicio con SHA-256 | No cumple | backup único ACADEMIC; hash aritmético de 32 bits. |
| CA-059 restore no altera otros servicios | No cumple | restaura todas las hojas del Spreadsheet global. |
| CA-060 copia corrupta rechazada antes de escribir | No cumple | checksum no vacío pasa y restore no verifica. |
| CA-061 relaciones referenciales conservadas | No cumple | reconciliación parcial, no obligatoria ni bloqueante. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-014 (P1 · Continuidad Operativa)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Respaldos aislados y restauración por microservicio)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - Dashboard del Desarrollador
  - Google Drive / Google Sheets
- **Dependencias Expuestas:** `createSystemBackup`, `restoreSystemBackup`, `verifyBackupIntegrity`, `reconcileRestoredDataIntegrity`
- **Descripción del Alcance:**
  Establecer la estrategia de respaldos automáticos e independientes por microservicio con verificación de sumas SHA-256, políticas de retención y restauración aislada sin afectar a otras áreas.

  Requisitos Funcionales:
  1. Generar y programar respaldos independientes por microservicio (Spreadsheets, configuraciones y metadatos de Drive).
  2. Catálogo central de respaldos con checksum SHA-256, timestamp, versión y estado de verificación de integridad.
  3. Estrategia de rotación, retención y almacenamiento aislado de respaldos.
  4. Proceso de restauración por área: exige confirmación explicita (`RESTORE-CONFIRMED`), valida checksum/compatibilidad y evita sobrescribir datos de otros microservicios.
  5. Vista previa del impacto de restauración y soporte para simulación/prueba en entorno aislado.
  6. Reconciliación de integridad referencial post-restauración para verificar vínculos entre estudiantes, tutores, documentos y matrículas.
- **Criterios de Aceptación:**
  - CA-058: Se pueden generar y catalogar respaldos aislados por microservicio con verificación SHA-256.
  - CA-059: La restauración de un microservicio no altera ni sobrescribe datos de otros servicios.
  - CA-060: Copias de seguridad corruptas o con suma de verificación alterada son rechazadas antes de aplicar cambios.
  - CA-061: La restauración verifica y conserva las relaciones referenciales entre entidades del servicio.
- **Estado:** Pendiente

---



**Ampliaciones TAREA-F6-036:** CA-103–112/160: respaldo por servicio; catálogo con ID/fecha/alcance/resultado; checksum obligatorio y detección de corrupción; restore aislado; preview/confirmación; simulación sin producción; integridad referencial de usuarios/roles/áreas/documentos; retención/rotación/capacidad y runbook reproducible.

---

### TAREA-F6-012 / TAREA-F6-037 — Seguridad, aislamiento y permisos centralizados
**Canónico:** TAREA-F6-012 · **Alias:** TAREA-F6-037 · **P1**.

<!-- ID: TAREA-F6-012 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-012] Establecer seguridad, aislamiento y gestión centralizada de permisos
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-015 (P1 · Seguridad y Control de Acceso)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Seguridad, identidad única, RBAC y aislamiento)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - `js/auth.js`
  - `js/api.js`
  - Dashboards
- **Dependencias Expuestas:** `ROLE_PERMISSIONS`, `validateRolePermission`, `validateContextualAccess`, `checkAndRegisterIdempotencyKey`
- **Descripción del Alcance:**
  Implementar la arquitectura de seguridad multi-servicio que combine una identidad única por persona, asignación flexible de roles múltiples por área/subárea, validación de permisos en el servidor y protección contra IDOR y elevación de privilegios.

  Requisitos Funcionales:
  1. Identidad institucional única por persona independiente del número de roles asignados.
  2. Soporte para múltiples roles simultáneos con permisos por servicio, módulo, operación y ámbito de datos.
  3. Matriz de permisos RBAC para todas las áreas (Dirección, Secretaría, Contabilidad, Cobros, Facturación, RRHH, Docentes, Estudiantes, Coordinadores, Cafetería, Desarrolladores).
  4. Coordinaciones académicas con permisos de supervisión acotados por área, asignatura, grado o sección.
  5. Validación obligatoria de autenticación y autorización en el backend de cada microservicio para todas las llamadas (no confiar en la interfaz).
  6. Prohibido almacenar claves privadas o tokens en el código frontend.
  7. Protección contra IDOR (acceso directo a objetos ajenos) mediante `validateContextualAccess`.
  8. Auditoría completa de cambios de permisos, revocaciones y comandos sensibles.
- **Criterios de Aceptación:**
  - CA-062: Cada microservicio valida independientemente la autorización del usuario en el servidor.
  - CA-063: Un usuario ejerce múltiples roles en distintas áreas desde una sola cuenta sin duplicación de identidad.
  - CA-064: La manipulación de IDs en parámetros de llamada no permite acceder a expedientes ni documentos ajenos.
  - CA-065: Las revocaciones de permisos se aplican de inmediato en todas las llamadas protegidas del backend.
- **Estado:** Pendiente

---



**Ampliaciones TAREA-F6-037:** CA-113–120/161–165: identidad única con múltiples roles; permisos por área/subárea/servicio/módulo/operación; coordinaciones acotadas; autorización server-side en cada servicio; protección IDOR/elevación; secretos fuera del frontend/logs; revocación aislada y pruebas directas al backend. Relacionar con TASK-636/501/502 sin fusionar IDs.

---

### TAREA-F6-013 / TAREA-F6-038 — Despliegues versionados, migraciones y rollback
**Canónico:** TAREA-F6-013 · **Alias:** TAREA-F6-038 · **P1**.

<!-- ID: TAREA-F6-013 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-013] Implementar despliegues versionados, migraciones y reversión controlada
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-016 (P1 · Mantenimiento y Evolución)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Versionado de servicios, migraciones de esquema y rollback)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - Dashboard del Desarrollador
  - Registro de Servicios Central
- **Dependencias Expuestas:** `validateApiContractsTestSuite`, `evaluateTransactionalStorageMigrationNeed`, `reconcileRestoredDataIntegrity`
- **Descripción del Alcance:**
  Establecer el protocolo de versionado de código/esquemas, contratos de compatibilidad de API entre versiones, migraciones de datos no destructivas y procedimientos de reversión (rollback) controlados.

  Requisitos Funcionales:
  1. Control de versión explícito por microservicio (versión de código, versión de esquema BD y versión de configuración).
  2. Registro de cambios (changelog) y contratos de API compatibles por versión.
  3. Verificación de dependencias y pruebas automáticas post-despliegue (conectividad, Sheets, Drive, RBAC, endpoints).
  4. Migraciones de datos idempotentes con validación previa y registro de resultados sin duplicar filas ni romper relaciones.
  5. Estrategia de reversión (rollback) que contemple código, esquemas y datos.
  6. Permitir actualizar la versión de un microservicio de forma aislada sin forzar la actualización de los demás.
  7. Auditoría de impacto previa a cada despliegue para garantizar que no se desconecten funciones existentes.
- **Criterios de Aceptación:**
  - CA-066: Cada microservicio declara y expone su versión de código y esquema.
  - CA-067: Las migraciones de datos son idempotentes y no duplican estructuras ni registros al reejecutarse.
  - CA-068: La actualización de una instancia no altera las demás ni desconecta consumidores del dashboard.
  - CA-069: Existe un procedimiento probado de rollback que permite restituir el servicio ante despliegues fallidos.
- **Estado:** Pendiente

---



**Ampliaciones TAREA-F6-038:** CA-121–128/166–167: versionar código/esquema/configuración; changelog/compatibilidad; pruebas postdespliegue; migraciones idempotentes y no destructivas; rollback probado para código/esquemas/datos; auditoría de impacto sobre funciones/endpoints/dashboards/dependencias y preservación de roles/relaciones.

---

### TAREA-F6-014 / TAREA-F6-039 — Configuración y dependencias centralizadas, datos descentralizados
**Canónico:** TAREA-F6-014 · **Alias:** TAREA-F6-039 · **P1**.

<!-- ID: TAREA-F6-014 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-014] Centralizar la configuración y las dependencias sin centralizar todos los datos
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-017 (P1 · Configuración e Interoperabilidad)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Registro central de configuración y catálogo de contratos)
- **Archivos Involucrados:**
  - Microservicio Central del Desarrollador
  - `js/api.js`
  - All microservices (`backend/*`)
- **Dependencias Expuestas:** Registro de Servicios Central, `getInstitutionalCatalog`, `validateApiContractsTestSuite`
- **Descripción del Alcance:**
  Centralizar el registro de configuraciones, endpoints y dependencias de la plataforma en el servicio del desarrollador, manteniendo la descentralización de los datos operativos en sus respectivos microservicios.

  Requisitos Funcionales:
  1. Registro de configuración por microservicio con referencias a Spreadsheets, carpetas Drive y dependencias declaradas.
  2. Validación de configuración previa a la activación del servicio (detecta IDs inexistentes o permisos faltantes).
  3. Modificación de URLs, parámetros y referencias de almacenamiento mediante configuración sin editar código fuente.
  4. Versionado e historial de cambios de configuración.
  5. Desactivación o retiro controlado de servicios sin dejar enlaces ni referencias huérfanas en los dashboards.
  6. Catálogo central de endpoints, operaciones, parámetros, tipos de respuesta y permisos requeridos.
  7. Detección automática de llamadas obsoletas entre `js/api.js` y los microservicios desplegados.
- **Criterios de Aceptación:**
  - CA-070: Todos los servicios y sus dependencias están catalogados en el registro central de configuración.
  - CA-071: Los cambios de URLs o referencias de almacenamiento se aplican mediante configuración sin recompilar ni editar código.
  - CA-072: La retirada de un microservicio elimina o deshabilita sus endpoints en el catálogo central sin romper los dashboards.
  - CA-073: El catálogo de contratos valida la compatibilidad de llamadas de `js/api.js`.
- **Estado:** Pendiente

---



**Ampliaciones TAREA-F6-039:** CA-129–135/168–169: configuración verificable por servicio; dependencias consultables; detección antes de activar; cambios auditables; retiro sin referencias huérfanas; distinguir indisponibilidad/ausencia de datos; catálogo de endpoints/contratos y propagación de cambios de roles/áreas autorizados.

---

### TAREA-F6-015 / TAREA-F6-040 — Rendimiento, capacidad y recuperación integral
**Canónico:** TAREA-F6-015 · **Alias:** TAREA-F6-040 · **P1**.

<!-- ID: TAREA-F6-015 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-015] Validar el rendimiento, la capacidad y la recuperación de la arquitectura completa
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-018 (P1 · Pruebas de Integración)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Pruebas de carga, escalabilidad e integración total)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - Dashboards y clientes frontend (`js/*`)
  - Suite de integración y rendimiento
- **Dependencias Expuestas:** `runConcurrencyAndConsistencySuite`, `validateApiContractsTestSuite`, `getOperationalCapacityMetrics`
- **Descripción del Alcance:**
  Ejecutar la validación integral de rendimiento, resiliencia, tolerancia a fallos, concurrencia y recuperación de desastres sobre toda la arquitectura de microservicios.

  Requisitos Funcionales:
  1. Pruebas de integración multi-servicio que simulen operaciones simultáneas de admisión, matrícula, pagos, asistencias y tareas.
  2. Pruebas de tolerancia a fallos: simular caída de un servicio o de Drive/Sheets y verificar resiliencia de módulos independientes.
  3. Verificación de idempotencia ante reintentos de red o fallos de comunicación.
  4. Medición de tiempos de respuesta, latencia ms, límites de ejecución GAS y cuotas de API.
  5. Incorporar paginación y procesamiento por lotes para evitar lecturas masivas no acotadas.
  6. Probar usuarios con combinaciones de múltiples roles en todas las interfaces.
  7. Auditar flujos end-to-end garantizando que no haya pérdida de datos ni regresiones funcionales.
- **Criterios de Aceptación:**
  - CA-074: Se verifica que incorporar una nueva instancia académica no afecta el rendimiento de las existentes.
  - CA-075: La indisponibilidad simulada de un microservicio no bloquea las funciones de otros servicios independientes.
  - CA-076: Las operaciones críticas procesadas con reintentos no generan duplicados de datos ni inconsistencias contables/académicas.
  - CA-077: Los flujos end-to-end funcionan correctamente verificando integridad de datos, permisos y observabilidad.
- **Estado:** Pendiente

---



**Ampliaciones TAREA-F6-040:** CA-136–144/170–173: pruebas multi-servicio de carga/concurrencia/resiliencia; idempotencia de reintentos; latencia/cuotas GAS; integridad antes/después de recuperación; pruebas reproducibles; límites operativos; continuidad de funciones/dashboard tras migración y validación de múltiples roles/permisos contextuales.

## Decisión de implementación
Cada par es una sola línea de trabajo con requisitos ampliados. No ejecutar duplicados por alias. La seguridad TAREA-F6-012/037 se integra por criterios con TASK-636/501/502; los respaldos, despliegues y configuración conservan su propia identidad y dependencias. Todos P1 y pendientes de revalidación.


## FASE2-T12 / AUD-NG-178 — Criterios medibles para evolución a almacenamiento transaccional
**Relación:** subrequisito de evaluación de capacidad/recuperación de TAREA-F6-015; no es una orden automática de migrar a SQL ni un bloqueo para tareas independientes. **Prioridad:** P2.  
**Fuente:** `Otros/Original_legacy/Parte_061.md`, blob `999f2653a3740815820fad5f2bf4aae2395c0faf`.

- Unificar `evaluateTransactionalStorageMigrationNeed` duplicada en Academic y Accounting; el diseño actual solo cuenta filas/tiempo de `getLastRow()` y usa umbrales arbitrarios.
- Inventariar entidades/operaciones críticas y transacciones multi-entidad.
- Medir crecimiento, concurrencia, latencia, errores, ejecución completa y consultas representativas; registrar métricas longitudinales.
- Definir criterios verificables con pruebas y límites documentados; comparar hojas y alternativas transaccionales por integridad, consultas, coste, mantenimiento y recuperación.
- Si se propone migración, preservar IDs, relaciones, historial, permisos y fuente de verdad; sincronización gradual, validación y rollback; no mantener dos fuentes editables sin política.
- No decidir migración solo por número fijo de filas o latencia aislada. El entregable inicial es una evaluación reproducible, no la sustitución inmediata del almacenamiento.
