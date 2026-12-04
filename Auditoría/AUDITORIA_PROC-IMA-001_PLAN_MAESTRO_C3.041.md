# Auditoría focalizada — PROC-IMA-001 / Fase A-2 — Plan Maestro

**Checkpoint:** C3.041 · **Fecha:** 2026-12-04  
**Rama:** `NG_beta_0.0.0.1_work`  
**Archivo auditado:** `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`  
**Contenido medido:** 1,162,696 caracteres Unicode.

## 1. Estructura verificada
- El Plan Maestro contiene 569 encabezados Markdown y mezcla reglas de gobierno, fases, catálogo de tareas, decisiones históricas, seguimientos y checkpoints.
- La sección `## 9. Registro maestro por tarea` ocupa 364,330 caracteres; una subsección `TASK-153 / T153-S02` ocupa 61,738 caracteres.
- El mayor bloque de primer nivel es el registro maestro por tarea; no es seguro tratar el documento como una única sección ni reemplazarlo por un resumen.
- Se calcularon 71 segmentos secuenciales con un objetivo máximo de 17,000 caracteres de contenido por segmento, cortando preferentemente en párrafos/líneas. El mayor segmento calculado es de 16,989 caracteres y el menor de 9,258; con encabezado de archivo siguen bajo 20,000.

## 2. Hallazgos y riesgos
1. **Incumplimiento del límite:** el monolito excede ampliamente los 20,000 caracteres.
2. **Riesgo de pérdida de trazabilidad:** contiene estados de tareas y seguimientos históricos; truncar, resumir o reordenar puede cambiar la precedencia o el estado operativo.
3. **Referencias internas:** varios documentos apuntan a la ruta estable `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`; esa ruta debe conservarse como índice de entrada.
4. **Bloques largos:** el registro maestro y la sección TASK-153 no pueden mantenerse en un único archivo; se requiere segmentación secuencial con offsets verificables.
5. **Contenido histórico:** el movimiento a `legacy` no significa que una tarea quede cerrada. Los estados se mantienen exactamente como aparecen en el contenido original.

## 3. Decisión
Reemplazar el monolito en su ruta original por un índice compacto que enumere 71 partes legacy en orden, con offsets de caracteres y enlace a cada parte. Mover el contenido original íntegro a `Auditoría/legacy/PLAN_MAESTRO_IMPLEMENTACION_legacy_Parte_001.md` hasta `Parte_071.md`. Cada parte tendrá un encabezado de procedencia y un fragmento original contiguo; al retirar los encabezados y concatenar los fragmentos, la reconstrucción debe ser idéntica al original.

## 4. Límites
Esta unidad solo cambia el contenedor documental. No cambia el orden de tareas, prioridad, estado, criterios técnicos ni dependencias del Plan Maestro. No implementa ni cierra ninguna tarea funcional del plan.


## 5. Resultado de ejecución — Fase A-2
**PASS.** El índice en la ruta original mide 8,389 caracteres. Se crearon 71 partes legacy, todas menores de 20,000 caracteres (máximo observado: 17,097). La reconstrucción exacta del original de 1,162,696 caracteres produjo el mismo hash FNV-1a 64 `ae7bc041e2e8bc3b`; suma de longitudes: 1,162,696. No se modificaron estados de tareas.
