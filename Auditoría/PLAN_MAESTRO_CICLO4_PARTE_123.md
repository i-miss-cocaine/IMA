# Plan Maestro IMA — Ciclo 4, parte activa 123

**Tareas:** TASK-683 y TASK-684 · **Prioridad:** P2 · **Fecha:** 2026-12-08.  
**Estado:** completadas documentalmente; no requieren beta funcional ni cambios de código.

## TASK-683 — Desambiguar duplicación histórica de PLAN-IMA-004

### Fuentes verificadas
- Changelog histórico: `legacy/changueslogs/Parte_001.txt`, blob SHA `8a09346d01d623a2a5cc8ec135dcdc2964ae5200`.
- Entrada 1: líneas 18–22. Entrada 2: líneas 25–30.
- Índice raíz `changueslogs.txt`: conserva el original en 42 segmentos contiguos; el addendum se anexa al índice, no a los segmentos reconstruidos.
- Metodología §3.2: `legacy/METODOLOGIA_DESARROLLO/Parte_002.md`, SHA `88faa1eea567a6e0113c48694f28b3507d559344`.
- Metodología §3.4: mismo archivo; distingue el registro `tareas_auditoria.txt` del backlog departamental/producto.
- Metodología §19.2.1: `legacy/METODOLOGIA_DESARROLLO/Parte_007.md`, SHA `c6c2d7924a24de2023793c209f84a341ae4d64da`.

### Resolución
- Las dos entradas son duplicados del mismo cambio, no dos implementaciones: misma fecha (2026-11-09), mismo título, mismo HEAD de partida `2522203e4bac9984bbfa68100497065f9d42edcc`, y los mismos cambios centrales sobre orden PM, selección topológica por dependencias y sección 19.
- Se fija como referencia canónica del cambio central la primera entrada (línea 18), que coincide con la metodología verificable. La segunda (línea 25) queda identificada como duplicado ampliado, no como una segunda ejecución.
- La afirmación adicional de la segunda entrada «Se elimina la excepción de corrección durante auditoría» contradice la metodología conservada: §19.2.1 sigue definiendo una excepción estrecha, con activación condicionada, dos commits A/B y límites inviolables. No fue eliminada.
- La otra ampliación —separar backlog de producto del registro de tareas derivadas de auditoría— sí es coherente con §3.4 y se conserva como aclaración válida.
- Se añadió una nota correctiva append-only al final de `changueslogs.txt`, fuera de la reconstrucción original de 662,492 caracteres. No se editó ni borró ninguna entrada de `legacy/changueslogs/Parte_001.txt`; no se reescribió ningún commit.
- SHA del segmento original y diff de este cambio verificados.

## TASK-684 — Corregir estado de publicación de C1.286 y alta de C1.287

### Evidencia Git y archivos
- Commit C1.286: `a77e9a6dc373a66e243d6287743139cea67e4c26`.
  - Padre: `4cda8611c4d3c4aece4c7d80922cc4c14c920f5a`.
  - Contenido C1.286 en `Auditoría/Contexto_personal.txt`, líneas 1547–1587; blob SHA en ese commit: `7b8b385f4934178fb39a414e374bd00e41d957ab`.
  - El índice inmediatamente en a77e9 todavía mostraba «Preparado para publicación». Es una fotografía previa a la actualización posterior, no el estado final.
- Commit correctivo y C1.287: `e255ee616e3d82394243e2d924ab7c52d17a17d1`.
  - Padre directo: `a77e9a6dc373a66e243d6287743139cea67e4c26`.
  - El índice de checkpoints de ese commit registra C1.286 como «Publicado» con SHA a77e9.
  - El mismo índice registra C1.287 como «Publicado en este commit»; el SHA exacto, verificado por Git, es e255ee.
  - C1.287 está en `Auditoría/Contexto_personal.txt`, líneas 1590–1632; blob SHA: `f581b640f2c20b21a11f59461be64a567227a406`.
  - Informe relacionado: `Auditoría/AUDITORIA_TASK-637_C1.287.md`, blob SHA `08ebbb1cbc9f013cac038e220bb3683e96b6c64b`.
- La fila histórica de C1.287 usaba «este commit» en vez de copiar el SHA. Esta nota resuelve la referencia exacta sin reescribir el índice histórico.
- El índice vigente de C4 no contiene C1.286/C1.287 porque corresponde a otro ciclo y conserva una ventana rotativa; no se deben reinsertar checkpoints C1 en el índice activo C4.
- La evidencia histórica fue verificada directamente en Git; el contexto C1 completo fue archivado después, sin perder los commits originales.

## Resultado
- TASK-683: COMPLETADA. Dos entradas identificadas, una referencia canónica, duplicación explicada y corrección append-only registrada.
- TASK-684: COMPLETADA. C1.286 publicado con SHA a77e9; C1.287 publicado con SHA e255ee; estado histórico reconciliado y C4 index preservado.
- Sin cambios de código y sin pruebas beta: son tareas documentales; no aplica beta funcional.

## Archivos modificados
- `changueslogs.txt` (nota append-only al final).
- `Auditoría/PLAN_MAESTRO_CICLO4_PARTE_009.md` (estado de TASK-683/TASK-684).
- `Auditoría/PLAN_MAESTRO_CICLO4_INDICE.md` (índice de esta parte).
- `Auditoría/INDICE_CHECKPOINTS.md` (retención de los últimos diez checkpoints C4 y alta P89).
- `Auditoría/PLAN_MAESTRO_CICLO4_PARTE_123.md`.

## Continuidad
Las tareas documentales TASK-683/TASK-684 quedan cerradas. No son dependencias técnicas de TASK-691; TASK-691 sigue bloqueada exclusivamente por TASK-685, y TASK-693 por TASK-691/TASK-692.
