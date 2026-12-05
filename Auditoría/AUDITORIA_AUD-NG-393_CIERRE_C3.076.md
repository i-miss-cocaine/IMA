# Auditoría — Cierre AUD-NG-393 — C3.076

**Prioridad:** P0  
**Rama:** `NG_beta_0.0.0.1_work`  
**Corte:** `89111e230ddd4a25fb48c4a4fc20a6bb4fe83136`

## Conciliación definitiva
- Tabla vigente del Plan Maestro: **1,351 IDs únicos**.
- Siete backlogs actuales: **689 IDs únicos**; intersección 680; diferencia Plan Maestro menos backlogs: **671 IDs**, todos asignados a Otros; current-only: **9 IDs** (`TASK-685`–`TASK-693`).
- Siete backlogs originales C1.277: **1,356 IDs únicos**; intersección con Plan Maestro 1,346; Plan Maestro-only 5 (`TASK-694`, `TASK-695`, `TASK-696`, `AUD-NG-254`, `AUD-NG-393`); original-only 10.
- El resumen histórico 1,346 refleja la intersección original. La tabla vigente incorpora cinco IDs posteriores. El conteo C1.964 de 1,350 no se reproduce: la extracción directa de la tabla da 1,351.

## Casos de clasificación
- `TAREA-F4-P1-07` está en el snapshot histórico de Otros, pero Plan Maestro y backlog actual lo asignan a Dirección; no es un ID globalmente ausente.
- Diez IDs históricos restantes de Otros no están en el Plan Maestro y se conservan íntegros como legado, sin promoción automática.
- `AUD-NG-254` y `AUD-NG-393` están en el Plan Maestro y en el snapshot actual de Otros, aunque no aparecen en el snapshot original C1.277.
- Docente: los 129 IDs del Plan Maestro están presentes tanto en el original como en el corte actual. El faltante Docente de C1.964 no se reproduce; no existe una actualización posterior de `pendientes/Docente/Pendientes.md` que explique una recuperación.

## Evidencia de recuperación
- Los 671 bloques de Otros están presentes en el archivo histórico completo de 1,627,498 caracteres, preservado en 103 partes exactas; `Recuperadas_671.md` mapea cada ID a sus segmentos.
- Los nueve bloques actuales no indexados están preservados íntegros en `AUD-NG-393_ADENDA_9_IDS_C3.075.md`.
- Los diez IDs históricos no indexados y la reasignación `TAREA-F4-P1-07` permanecen en el snapshot original sin pérdida.

## Resultado
**PASS — AUD-NG-393 CERRADA.** Todos los 671 IDs faltantes tienen bloque original localizable; los nueve IDs actuales están reconciliados mediante adenda; los conteos históricos se explican por cinco adiciones al Plan Maestro y una reasignación entre departamentos. La observación Docente de C1.964 no se reproduce en los snapshots original ni actual y se registra como hallazgo histórico no confirmado.
