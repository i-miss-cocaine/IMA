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
