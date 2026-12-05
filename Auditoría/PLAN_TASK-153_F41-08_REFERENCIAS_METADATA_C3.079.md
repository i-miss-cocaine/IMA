# Plan — TASK-153 / F41-08 — Reutilización de contexto de referencias documentales

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_F41-08_REFERENCIAS_METADATA_C3.079.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Mantener el lock heredado ACCOUNTING y el actor/scope validados en el límite.
2. Pasar `spreadsheet:ss` a ambos helpers; evitar aperturas duplicadas.
3. Pasar actor/scope cacheados ACADEMIC desde el mismo request.
4. Calcular el permiso dinámico ACADEMIC una sola vez.
5. Devolver `departmentId` desde ownership local y actor solo como dato interno.
6. Añadir contratos de reutilización y conservar todos los casos negativos.
7. Ejecutar suite completa, sintaxis y diff-check mediante GitHub Actions.

## Resultado
- PASS: helpers reutilizan el Spreadsheet ya abierto.
- PASS: ACADEMIC recibe actor/scope cacheados y consulta permiso una sola vez.
- PASS: ACCOUNTING conserva lock heredado, actor/scope y permiso único.
- PASS: departmentId proviene del ownership local.
- PASS: GitHub Actions 47456130183, 1,438/1,438 contratos; 16 node --check y diff-check.
- PASS: 8 comprobaciones V8 focalizadas.
- NOT RUN: beta real Apps Script/Sheets/Drive.

## Continuidad
C3.079 CERRADO. TASK-153 permanece ABIERTA. Siguiente: construir matriz de aceptación de los seis criterios y pruebas E2E integradas de aislamiento por servicio/flujo.
