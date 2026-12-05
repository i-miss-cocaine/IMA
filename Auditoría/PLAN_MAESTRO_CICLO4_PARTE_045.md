# Plan Maestro IMA — Ciclo 4, parte activa 045
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación del motor de importación/migración

### TASK-265 / TASK-320 — Procesamiento por lotes paginados y reanudación
**Canónico:** TASK-265 · **Alias:** TASK-320 · **P1**. Ambos describen el procesamiento por bloques, cursor/estado y recuperación de migraciones dentro de límites de ejecución GAS. TASK-320 es un stub breve y no aporta criterio adicional; se conserva como alias.

**Fuente TASK-265:** Otros/Original_legacy/Parte_043.md, blob `1399f322d5df51e57f48919f4d5a3c2a28e45dd4`.  
**Fuente TASK-320:** Parte_045.md, blob `ee5f3fdeeb9495874169ab54c0bad18081a0a1ce`.

<!-- ID: TASK-265 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-265] [P1] Motor de Procesamiento por Lotes Paginados y Reanudación de Migraciones
- **Orden de Ejecución:** 11
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`processMigrationChunkAsync`, `getMigrationChunkProgress`)
  - `backend/developer-service/Code.gs`
  - Propiedades del script (`PropertiesService.getScriptProperties()`)
- **Subcapacidades Relacionadas:** F29-02, F29-11, F29-20.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task04], [F29-Task10].
- **Problema Detectado y Riesgos:**
  Las ejecuciones de Apps Script tienen un límite estricto de 6 minutos (360 segundos). Archivos grandes de notas o transacciones abortan a mitad de camino, dejando datos incompletos y bloqueando la migración.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Lotes configurables y segmentación:*
     - Procesar archivos en lotes paginados con tamaño adaptable según la entidad (ej. 100 filas para notas, 50 para transacciones con documentos).
  2. *Persistencia de progreso y reanudación:*
     - Guardar en `PropertiesService` el estado y puntero: `{ ejecucionId, etapa, filaActual, totalFilas, estado }`.
     - Permitir pausar, reanudar y cancelar una migración. Reanudar sin duplicar filas ya confirmadas.
  3. *Control de concurrencia y optimización I/O:*
     - Utilizar `LockService` para evitar que dos ejecuciones simultáneas procesen el mismo lote.
     - Operaciones de lectura y escritura agrupadas por matrices para evitar cuotas de Sheets.
- **Criterios de Aceptación:**
  - [ ] Una migración de 10,000 filas se completa mediante ejecuciones encadenadas sin violar el límite de 6 minutos.
  - [ ] Una interrupción de red permite reanudar desde el último registro confirmado.
  - [ ] Las ejecuciones concurrentes no producen duplicados ni inconsistencias.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10368-10393; clave TASK-266; asignación única: Otros -->

---



**Alias/stub TASK-320:** <!-- ID: TASK-320 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md --> ### [ ] [TASK-320] [P1] Procesamiento por bloques, control de volumen y recuperación de ejecuciones - **Prioridad:** P1 (Alta / Importante) 

---

### TASK-267 / F29-TASK18 — Bitácora, incidencias, trazabilidad y capacidad de migración
**Canónico provisional:** TASK-267 · **Origen/alias ampliado:** F29-TASK18 · **P1**. Solapamiento del mismo entregable: registro granular de cada lote/error, exportación de incidencias y métricas operativas. F29-TASK18 amplía medición de capacidad/cuotas; integrar esos criterios en TASK-267 sin mantener dos bitácoras.

**Fuentes:** TASK-267, Parte_043.md, blob `1399f322d5df51e57f48919f4d5a3c2a28e45dd4`; F29-TASK18, Parte_033.md, blob `6325ddfd3efb730ac65fd2380f1346214d188431`.

<!-- ID: TASK-267 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-267] [P1] Ampliación de la Bitácora y Gestión Detallada de Incidencias de Migración
- **Orden de Ejecución:** 15
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`getMigrationLogs`, `exportMigrationFailureSheet`)
  - Hoja: `AuditoriaMigraciones`, `AuditoriaMigracionesDetalle`
- **Subcapacidades Relacionadas:** F29-19.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task04], [F29-Task10], [F29-Task11].
- **Problema Detectado y Riesgos:**
  La bitácora actual almacena un JSON truncado con un máximo de 10 errores. Si un archivo de 2,000 filas tiene 150 errores, los últimos 140 se pierden y no se pueden exportar para su corrección.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Registro granular de incidencias:*
     - Almacenar cada falla en `AuditoriaMigracionesDetalle`: `[ejecucionId, filaNum, idOrigen, entidad, campoAfectado, valorOriginal, valorTransformado, reglaIncumplida, descripcionError, severidad, etapa, estadoResolucion]`.
  2. *Exportación de plantilla de corrección:*
     - Permitir descargar en Excel/CSV todos los registros fallidos conservando sus IDs originales para corrección externa y reimportación incremental.
  3. *Historial completo de intentos y comparativas:*
     - Sin límite de 10 errores; permitir comparar ejecuciones sucesivas de la misma fuente.
- **Criterios de Aceptación:**
  - [ ] Se almacena y consulta el 100% de las incidencias sin truncamiento.
  - [ ] Es posible descargar el listado de filas fallidas para corrección.
  - [ ] Reimportar el archivo corregido procesa únicamente los registros pendientes.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10482-10508; clave TASK-273; asignación única: Otros -->

---



<!-- ID: F29-TASK18 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK18] Fortalecer trazabilidad de lotes, reportes y medición de capacidad de migración
- **Hallazgo de origen:** F29-19/F29-20; secciones C.19/C.20 y H.
- **Severidad:** Alta / P1. **Objetivo:** conocer qué se migró, cuándo, por quién, con qué resultado y bajo qué límites operativos.
- **Acción ejecutable:** ampliar `AuditoriaMigraciones` y `getMigrationLogs` con executionId, sourceId, entity, lote, cursor, inicio/fin, filas leídas/escritas/rechazadas, bytes, duración, reintentos, error, checksum y actor; medir cuotas reales y emitir reportes/alertas.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `AuditoriaMigraciones`, `getMigrationLogs`, TASK-064.
- **Dependencias/riesgos:** F29-Task09/16, TASK-064 y AUD-NG-145; riesgo de bitácora incompleta, métricas estimadas presentadas como reales o exposición de PII.
- **Alcance:** observabilidad específica de migración; no duplicar el monitor general de cuotas ni registrar payloads sensibles completos.
- **Criterios de aceptación:** cada lote correlacionado; métricas de capacidad etiquetadas por fuente y ventana; logs sanitizados; reportes reproducibles; alertas de cuota/tiempo; checkpoints verificables; pruebas de fallo/reanudación y conciliación de contadores.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación coordinada con TASK-064/AUD-NG-145).
- **Evidencia de cierre:** pendiente; la matriz H califica trazabilidad y reportes de migración como parciales.

---



---

### TASK-322 / F35-TASK17 — Catálogo declarativo/dinámico de entidades importables
**Canónico provisional:** TASK-322 · **Alias:** F35-TASK17 · **P1**. Mismo catálogo de esquemas/módulos importables con campos, tipos, relaciones, permisos, validadores, claves idempotentes y estrategia de escritura. Se preservan las ampliaciones del alias.

**Fuentes:** TASK-322, Parte_046.md, blob `6784385fbaa74a2e202fe23086697321d44ca395`; F35-TASK17, Parte_034.md, blob `188c8b236ed668af24568394070b2cb09d6c4015`.

<!-- ID: TASK-322 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-322] [P1] Catálogo dinámico de entidades importables y reglas específicas por módulo
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 13 (Extensibilidad modular sin duplicación de código)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`registerImportableEntity`, `getImportableEntitiesCatalog`)
  - `#excel-target-module` en `teacher-dashboard.html`
  - Hoja de Cálculo: `CatalogoEntidadesImportables`
- **Subcapacidades Relacionadas:** F35-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-20) y Matriz CAR-F35-20.
- **Problema Detectado y Riesgos:**
  El selector de módulos contempla opciones estáticas (Docentes, Secretaría, Contabilidad), pero el backend carece de esquemas dinámicos para definir nuevas entidades importables. Incorporar una nueva entidad requiere programar funciones desde cero, arriesgando duplicación de lógica y brechas de seguridad.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Catálogo centralizado de entidades importables:*
     - Establecer una arquitectura basada en catálogo donde cada entidad importable define:
       * Nombre descriptivo y módulo propietario.
       * Entidad de destino y tabla/hoja receptora.
       * Campos disponibles, obligatorios y tipos de datos.
       * Reglas de validación, identificadores y relaciones obligatorias.
       * Operaciones permitidas (Crear, Actualizar, Omitir).
       * Permisos requeridos según `ROLE_PERMISSIONS`.
       * Condiciones y reglas de reversión segura.
  2. *Reutilización transversal del motor de importación:*
     - Permitir incorporar nuevas entidades (ej. biblioteca, inventario, transporte, notas de aula) aprovechando el mismo flujo de carga, correspondencia, simulación, ejecución e historial, especificando únicamente el esquema de la entidad.
     - Respetar los permisos y validaciones del módulo propietario como autoridad sobre las operaciones.
     - Evitar escrituras en hojas que no estén habilitadas explícitamente en el catálogo.
- **Criterios de Aceptación:**
  - [ ] La interfaz muestra dinámicamente las entidades importables según los permisos del usuario activo.
  - [ ] Cada entidad aplica sus propios campos y validaciones particulares de forma aislada.
  - [ ] Incorporar un nuevo tipo de importación no exige duplicar el asistente ni el motor de procesamiento.
  - [ ] No es posible escribir en entidades no autorizadas mediante manipulación de parámetros.
- **Dependencias:** F35-Task04, F35-Task05.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11995-12027; clave TASK-323; asignación única: Otros -->

---



<!-- ID: F35-TASK17 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK17] Crear catálogo declarativo de esquemas y módulos importables
- **Hallazgo de origen:** F35-20; CAR-F35-20.
- **Severidad:** Alta / P1. **Objetivo:** ampliar el importador a nuevos módulos sin hardcodear cada destino en el frontend.
- **Acción ejecutable:** crear catálogo de entidades importables con campos, tipos, relaciones, permisos, validadores, claves de idempotencia y estrategia de escritura; resolver el esquema en backend según rol y destino autorizado.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `backend/accounting-service/Code.gs`, selector `excel-target-module`, catálogo de esquemas y módulos destino.
- **Dependencias/riesgos:** F25-Task01 (catálogo de integraciones), F35-Task01/03/16, RBAC/ABAC; riesgo de permitir que el cliente seleccione un módulo fuera de sus permisos.
- **Alcance:** extensibilidad declarativa; no permitir que una definición enviada por el cliente agregue campos o permisos.
- **Criterios de aceptación:** esquemas versionados y aprobados; destino resuelto en servidor; campos/relaciones validados; permisos por entidad; módulos nuevos se agregan sin cambiar flujo base; pruebas de módulo no autorizado, esquema obsoleto y destino incompatible.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el selector contempla tres módulos, pero el backend carece de esquemas dinámicos por entidad.

---



## Mapa de componentes relacionados, no duplicados
- TASK-261: mapeo/transformación/homologación de datos.
- TASK-266: catálogo maestro de fuentes y sistemas de origen.
- TASK-265: procesamiento por lotes y reanudación.
- TASK-267: bitácora/incidencias/métricas.
- TASK-321: conservación del original y evidencia de importación.
- TASK-323: asistente guiado.
- TASK-324: reconstrucción de secuencias.
- TASK-333: guía de importaciones Excel/CSV.
Estos componentes se integran en el mismo pipeline, pero no se fusionan entre sí.
