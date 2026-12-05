# Plan Maestro IMA — Ciclo 4, parte activa 011
**Fecha:** 2026-12-05 · **Propósito:** migración de hallazgos de auditorías C3.081–C3.084 y mapa de auditorías C3.040–C3.088.

## TASK-153 — evidencia de auditorías E2E y privacidad migrada

### C3.081 — Referencias departamentales ACADEMIC/ACCOUNTING
- **Alcance histórico:** grant → metadata allowlisted → revoke → lectura denegada en ACADEMIC y ACCOUNTING, usando doPost real y consumidores documentales reales; sin USER interservicio ni Drive para metadata.
- **Pruebas:** denegación por política estricta, campo/documento fuera de allowlist, lectura posterior a revocación, ausencia de URLs/IDs/títulos/observaciones privadas.
- **Resultado histórico:** Actions 47458455608, 1,446 PASS; node --check/diff-check PASS; Apps Script/Sheets/Drive beta NOT RUN.
- **Migración:** TASK-153 / criterio 4. Estado Ciclo 4: evidencia histórica, pendiente revalidación cuando la tarea sea elegible.

### C3.082 — Aislamiento departamental TASK/EXAM
- **Alcance histórico:** doPost real y helpers productivos para lectura de tareas/exámenes; IDs studentId/userId manipulados ignorados para estudiante autenticado; ownership ausente/ajeno/duplicado/inactivo y tenant cruzado denegados; mutaciones updateTask/deleteTask bloqueadas sin modificar filas.
- **Resultado histórico:** Actions 47459105136, 1,454 PASS; 16 node --check y diff-check PASS; Apps Script/Sheets real NOT RUN.
- **Migración:** TASK-153 / criterio 1 y TASK-685 como antecedente de seguridad de EXAM. No crear una tarea duplicada.

### C3.084 — Privacidad de preview de entregas TASK
- **Alcance histórico:** validar relación única FileID↔entrega, actor/ownership antes de Drive; archivo debe existir, no estar en papelera y sharing ser PRIVATE; fallo cerrado sin URL, fileId, nombre ni metadata; no modificar ACL automáticamente.
- **Resultado histórico:** Actions 47460014459, 1,463 PASS; node --check/diff-check PASS; Apps Script/Drive real NOT RUN.
- **Migración:** TASK-153 / criterio 5; evidencia de privacidad y preview. No cubre descarga binaria ni equivalentes ACADEMIC/ACCOUNTING/USER.

## Mapa de migración de informes de auditoría

**Inventario:** 50 informes con nombre AUDITORIA_* en Auditoría (fuera de legacy): 34 PROC-IMA-001, 13 TASK-153, 2 AUD-NG-393 y 1 EXAM. Este mapa los vincula al Plan Maestro; los informes no son fuente activa de tareas.

| Grupo / informes | Destino canónico |
|---|---|
| AUDITORIA_AUD-NG-393_CIERRE_C3.076.md y AUDITORIA_AUD-NG-393_RESTAURACION_OTROS_C3.074.md | Parte 001, PM-HIST-003; un único AUD-NG-393, conserva discrepancias de 102/103 segmentos y conciliación C3.075/C3.076 |
| AUDITORIA_EXAM_SUBMIT_SINGLE_AUTH_C3.083.md | Parte 001, evidencia TASK-685; doble autorización dentro de lock, identidad única y denegación cruzada |
| AUDITORIA_TASK-153_INVENTARIO_C3.039.md | Parte 001, PM-HIST-001 / TASK-153-INV-01 |
| AUDITORIA_TASK-153_F41-08_C3.077.md, REFERENCIAS_METADATA_C3.079.md, RESERVA_IDEMPOTENCIA_C3.078.md, REVALIDACION_C3.080.md | Parte 001, PM-HIST-004; una tarea con cronología C3.077–080 |
| AUDITORIA_TASK-153_MATRIZ_E2E_C3.080.md, REFERENCIAS_E2E_C3.081.md, TASK_EXAM_E2E_C3.082.md, TASK_PREVIEW_PRIVACY_C3.084.md | Esta parte 011; TASK-153 criterios 1, 4 y 5 |
| AUDITORIA_TASK-153_ACADEMIC_SECURE_STREAM_C3.085.md, ACCOUNTING_SECURE_DOWNLOADS_C3.086.md, USER_ATTACHMENTS_SIGNATURE_C3.087.md, USER_DOCUMENT_DELIVERY_READ_OPEN_C3.088.md | Parte 001; TASK-153 criterio 5, evidencia histórica y C4-002 para efectos externos |
| 34 informes AUDITORIA_PROC-IMA-001 de C3.040 a C3.073 | Parte 001 C4-001 y este mapa; fases documentales ya trasladadas a Plan Maestro/NDASC. Se clasifican como evidencia de migración documental, no como nuevas tareas de código. |

### Desglose de 34 informes PROC-IMA-001
C3.040 Plan Maestro; C3.041 Plan Maestro y tareas; C3.042 tareas/checkpoints; C3.043–C3.050 contexto histórico (partes 01–07); C3.051 inventario/organigrama; C3.052 plan de unidades; C3.053–C3.059 completadas, legacy y pendientes recuperados; C3.060 beta_test; C3.061 changelogs; C3.062 mapa SACE; C3.063 inventario del repositorio; C3.064 instrucciones; C3.065 normas de reactivos; C3.066–C3.071 pendientes departamentales y legacy; C3.072 mapa de dependencias; C3.073 verificación global.
**Destino:** Plan Maestro original (71 partes) preservado como historia, tareas_auditoria migrado a partes 002–008, reglas técnicas/normativas integradas en NDASC 1.11. El trabajo pendiente C4-001 es reconciliar cada archivo de origen con destino y retirar archivos redundantes tras verificación.

## Estado de la migración de informes
- 50/50 informes identificados y clasificados por grupo.
- 13/13 informes TASK-153 mapeados a tareas/criterios del Plan Maestro.
- 2/2 informes AUD-NG-393 consolidados en un ID canónico.
- 1/1 informe EXAM mapeado a TASK-685 como evidencia.
- 34/34 informes PROC-IMA-001 clasificados como migración documental y vinculados a C4-001.
- **50/50 informes AUDITORIA_* eliminados** tras mapear sus tareas/evidencias al Plan Maestro; la matriz TASK-153 también se migró íntegra a la parte 012 y se eliminó su original. La verificación del árbol confirma 0 informes AUDITORIA_* restantes en Auditoría. Los 34 PROC-IMA-001, 13 TASK-153, 2 AUD-NG-393 y 1 EXAM quedan representados en partes 001/011/012.


## Eliminación verificada de informes
- 50 informes AUDITORIA_* retirados en cinco lotes después de migrar hallazgos y referencias; 7 shards de tareas retirados después de copia literal verificada; matriz TASK-153 retirada después de comparar que el destino contiene íntegramente su contenido.
- Quedan archivos de Plan Maestro, planes de implementación, checkpoints, contratos, índices y contexto histórico; no son informes AUDITORIA_* y no se eliminan hasta completar C4-001.


## Migración íntegra de planes de auditoría al Plan Maestro
- 34 planes PROC-IMA-001 copiados íntegramente y verificados en partes 015–017; los 34 originales se eliminaron después de confirmar que cada destino contiene el contenido fuente exacto.
- 17 planes AUD-NG-393, EXAM y TASK-153 copiados íntegramente y verificados en partes 018–020; los 17 originales se eliminaron tras verificación exacta.
- Matriz TASK-153 copiada íntegra a parte 012 y original eliminado.
- En total: 50 informes AUDITORIA_* + 51 planes de auditoría/proceso + 7 shards de tareas + 1 matriz retirados tras migración. Los hallazgos, planes y criterios ahora residen en Plan Maestro Ciclo 4, partes 001–020.
- Se conservan checkpoints, contratos, índices, fuentes históricas, planes oficiales y pointers; no son informes de auditoría eliminables sin una clasificación específica.
