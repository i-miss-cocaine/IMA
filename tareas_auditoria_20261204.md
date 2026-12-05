# Registro de tareas de auditoría — 2026-12-04

Este archivo es un shard activo del registro de tareas. El registro histórico `tareas_auditoria.txt` se conserva íntegro en siete partes legacy; la ruta original funciona como índice.

## TASK-153-INV-01 — Inventario institucional (F41-08)
- **Estado:** CERRADA en código y contratos.
- **Auditoría:** `Auditoría/AUDITORIA_TASK-153_INVENTARIO_C3.039.md`.
- **Plan:** `Auditoría/PLAN_TASK-153_INVENTARIO_C3.039.md`.
- **Checkpoint:** C3.039.
- **Evidencia:** Developer Service Registry Contract #47438815736, PASS 1,421/1,421; runtime focalizado PASS.
- **Alcance:** ubicaciones, Kardex, conteos físicos, movimientos/transferencias, valorización, exportaciones y reposición; inventario institucional mientras no exista ownership departamental canónico.
- **Nota:** TASK-153 global sigue abierta; esta entrada no cierra otros recursos ni aceptación beta.

## PROC-IMA-001 — Límite documental y política de checkpoints
- **Estado:** CERRADA en C3.073 tras verificación global; todos los archivos del inventario inicial están migrados y ningún documento textual supera 20,000 caracteres Unicode.
- **Fases:** A-1 Normas; A-2 Plan Maestro; A-3 tareas/checkpoints; B-1 Contexto personal; B-2.1…B-2.7 histórico 01–07; C3.051 organigrama e inventario; C3.052 plan funcional; C3.053 completadas legacy; C3.054 Pendientes; C3.055 Pendientes_legacy; C3.056 changuealogs_legacy; C3.057 completadas; C3.058 metodología; C3.059 pendientes recuperados; C3.060 beta_test; C3.061 changueslogs; C3.062 mapa SACE; C3.063 repository-inventory; C3.064 Instrucciones; C3.065 normas de reactivos; C3.066 Contabilidad; C3.067 Dirección; C3.068 Docente; C3.069 Estudiante; C3.070 Padre/Familia; C3.071 Secretaría; C3.072 MapaDependencias; C3.073 verificación global final.
- **Auditoría final:** `Auditoría/AUDITORIA_PROC-IMA-001_VERIFICACION_GLOBAL_C3.073.md`.
- **Plan final:** `Auditoría/PLAN_PROC-IMA-001_VERIFICACION_GLOBAL_C3.073.md`.
- **Checkpoint:** C3.073; los diez más recientes se conservan en `Auditoría/INDICE_CHECKPOINTS.md`.
- **Resultado global:** 911 documentos textuales revisados; 0 archivos por encima de 20,000 caracteres.
- **Siguiente tarea abierta independiente:** TASK-153 global; su estado no cambia por el cierre de PROC-IMA-001.


## AUD-NG-393 — Recuperar y reconciliar los bloques de tareas ausentes del backlog
- **Prioridad:** P0 para integridad del plan; no bloquea trabajo independiente del portal.
- **Estado:** EN EJECUCIÓN desde C3.074.
- **Origen:** hallazgo C1.964; 672 IDs ausentes (671 Otros, 1 Docente) y 9 IDs actuales no indexados.
- **Unidad C3.074:** snapshot histórico de Otros recuperado desde commit `6644610a62551c1327e8665103f3698ea85ffb7e`; 685 IDs únicos en 702 bloques; 102 segmentos exactos; snapshot actual preservado aparte.
- **Hallazgo abierto:** 682 IDs del snapshot histórico no aparecen en el archivo actual; 671 es la cifra C1.964 que debe reconciliarse contra Plan Maestro y otros departamentos; 11 casos aún no clasificados.
- **Siguiente:** comparar IDs del Plan Maestro y los otros seis backlogs; recuperar únicamente los 671 confirmados y localizar el único ID faltante de Docente; reconciliar 9 IDs actuales no indexados.


## AUD-NG-393 — Recuperar y reconciliar bloques de tareas ausentes del backlog
- **Prioridad:** P0 para integridad del plan; no bloquea trabajo independiente del portal.
- **Estado:** EN EJECUCIÓN desde C3.074.
- **Origen:** hallazgo C1.964; 672 IDs ausentes (671 asignados a Otros, 1 a Docente) y 9 IDs actuales no indexados.
- **Unidad C3.074:** snapshot histórico de Otros recuperado desde commit `6644610a62551c1327e8665103f3698ea85ffb7e`; 685 IDs únicos en 702 bloques; 103 segmentos exactos.
- **Hallazgo abierto:** 682 IDs históricos no aparecen en el archivo actual; 671 es la cifra C1.964 que debe reconciliarse contra Plan Maestro y otros departamentos; 11 casos aún no clasificados.
- **Siguiente:** comparar IDs del Plan Maestro y los otros seis backlogs; recuperar únicamente los 671 confirmados, localizar el único ID faltante de Docente y reconciliar 9 IDs actuales no indexados.


### Actualización C3.075 — conciliación de AUD-NG-393
- **Plan Maestro vigente:** 1,351 IDs únicos en la tabla; backlogs actuales: 689 IDs únicos.
- **Faltantes actuales:** 671, todos de Otros; los 671 tienen bloque original localizable en el snapshot C1.277 y están mapeados en `pendientes/Otros/Recuperadas_671.md`.
- **Docente:** 129/129 IDs del Plan Maestro presentes en el corte actual; el faltante mencionado en C1.964 ya no está activo, queda por rastrear su commit de recuperación.
- **Nueve IDs actuales no indexados:** `TASK-685`–`TASK-693`, con bloques completos preservados en `Auditoría/AUD-NG-393_ADENDA_9_IDS_C3.075.md`.
- **Legado:** 11 IDs históricos fuera del Plan Maestro permanecen archivados; `AUD-NG-254` y `AUD-NG-393` están en el snapshot actual y no en el original C1.277.
- **Pendiente para cerrar:** explicar la diferencia entre 1,346 (resumen inicial), 1,350 (C1.964) y 1,351 (tabla vigente), y localizar la evidencia de recuperación del faltante Docente.


### Cierre C3.076 — AUD-NG-393
- **Estado:** CERRADA tras conciliación de la tabla vigente y siete backlogs actuales/originales.
- **Evidencia:** 1,351 IDs en Plan Maestro; 689 IDs actuales; 671 faltantes de Otros con bloques originales localizables; nueve IDs actuales TASK-685…TASK-693 preservados; diez legacy-only archivados; reasignación TAREA-F4-P1-07 a Dirección; Docente 129/129.
- **Conteos:** 1,346 es la intersección del snapshot original; 1,350 no se reproduce; 1,351 es el conteo vigente.
- **Limitación:** no se localizó commit de recuperación para el faltante Docente histórico; no se afirma una trazabilidad inexistente.
- **Checkpoint:** C3.076.
- **Siguiente:** TASK-153 / F41-08, PM-01/P0/orden 1; auditar getNews, getIdempotencyPayloadSignature y el flujo de justificaciones de ausencia.


### Cierre de subalcance C3.077 — TASK-153 / F41-08
- **getNews:** conservado; suite existente y pruebas focalizadas PASS.
- **Idempotencia:** firma ACADEMIC v2, canonicalización recursiva, identidad verificada, exclusión de credenciales transitorias y compatibilidad legacy.
- **Justificaciones:** deduplicación bajo ScriptLock por estudiante/fechas/período; conflicto y ambigüedad explícitos; estados Rechazada/Cancelada terminales; entrada directa limitada por rol y estudiante objetivo.
- **Pruebas:** GitHub Actions 47454360525, 1,430/1,430 PASS; node --check y diff-check del commit PASS; 18 verificaciones focalizadas PASS.
- **Advertencia:** 47454360523 falla solo por whitespace en diff acumulado desde C3.020 en legacy preservados; diff del commit actual y pruebas pasan.
- **Checkpoint:** C3.077.
- **Siguiente:** auditar la reserva atómica de idempotencia ACADEMIC y continuar criterios restantes de TASK-153. La tarea global permanece ABIERTA.


### Cierre C3.078 — TASK-153 / F41-08
- ACADEMIC: recheck idempotente de `createAdmissionRequest` dentro de ScriptLock; resultado cacheado devuelto antes de abrir Sheets.
- Guardado del resultado continúa antes de liberar el lock.
- GitHub Actions 47454973120: suite Node contracts, 16 node --check y diff-check SUCCESS; 4 pruebas focalizadas V8 PASS.
- Beta real Apps Script/Sheets: NOT RUN.
- **Siguiente:** auditar autorización local de referencias metadata ACCOUNTING/ACADEMIC conforme NDASC 1.6 §17.8 y criterios restantes de TASK-153. TASK-153 permanece ABIERTA.


### Cierre C3.079 — TASK-153 / F41-08
- ACCOUNTING y ACADEMIC reutilizan Spreadsheet ya abierto y contexto verificado; no se agregan locks ni consultas interservicio.
- ACADEMIC recibe actor/scope cacheados y evalúa permiso dinámico una vez; ACCOUNTING conserva lock heredado y ownership-derived departmentId.
- GitHub Actions 47456130183: 1,438/1,438 contratos PASS; 16 node --check PASS; git diff-check PASS.
- Beta real Apps Script/Sheets/Drive: NOT RUN.
- **Siguiente:** matriz de aceptación de los seis criterios y pruebas E2E integradas por servicio/flujo. TASK-153 permanece ABIERTA.


### Cierre C3.080 — TASK-153 / F41-08
- Eliminada revalidación redundante de identidad/scope/permiso en administración de referencias ACADEMIC/ACCOUNTING; contexto validado una sola vez dentro del lock.
- ACADEMIC reutiliza autorización cacheada; ACCOUNTING conserva identidad cacheada.
- Developer Service Registry 47457318298: 1,444/1,444 Node contracts + E2E PASS; 16 node --check y diff-check PASS.
- Critical Data Operations 47455975622: 134/134 contratos PASS; warning de diff acumulado por whitespace legacy anterior.
- Beta real Apps Script/Sheets/Drive: NOT RUN.
- **Siguiente:** C3.081 matriz de seis criterios y E2E por endpoint. TASK-153 permanece ABIERTA.
