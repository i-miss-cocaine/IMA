# Auditoría — AUD-NG-393 / Conciliación global de IDs — C3.075

**Prioridad:** P0  
**Rama:** `NG_beta_0.0.0.1_work`  
**Base:** `ab23fcb9aed2f18ff21d103a28ce019b303a2b2e`  
**Fuentes:** tabla del Plan Maestro (partes 001–028), snapshots actuales de siete departamentos y snapshot histórico C1.277 de Otros.

## 1. Resultado verificado
- Plan Maestro: 1,351 IDs únicos en la tabla vigente; distribución: Contabilidad 184, Dirección 148, Docente 129, Estudiante 7, Otros 676, Padre 13, Secretaría 194.
- Backlogs actuales: 689 IDs únicos; 9 IDs actuales no indexados en el Plan Maestro: `TASK-685`–`TASK-693`.
- Diferencia Plan Maestro menos backlogs: **671 IDs**, todos de Otros. Docente: 129/129 presentes; el faltante Docente mencionado por C1.964 ya no aparece en el corte actual.
- Los 671 IDs de Otros tienen bloque original localizable en el snapshot C1.277; no hay faltantes no recuperables. El mapa ID→segmento está en `pendientes/Otros/Recuperadas_671.md`.

## 2. Conciliación del snapshot histórico de Otros
- Original: 685 IDs únicos / 702 bloques / 17 repeticiones.
- 674 IDs del Plan Maestro aparecen en el original; 3 ya estaban en el snapshot actual y 671 faltaban.
- 11 IDs originales no pertenecen al Plan Maestro y quedan preservados como legado; 2 IDs del Plan Maestro (`AUD-NG-254`, `AUD-NG-393`) no aparecen en el snapshot original, pero sí en el actual.

## 3. Nueve IDs actuales no indexados
`TASK-685` (Docente), `TASK-686` (Secretaría), `TASK-687`, `TASK-688`, `TASK-690`, `TASK-691`, `TASK-692`, `TASK-693` (Dirección) y `TASK-689` (Docente). Los nueve bloques completos y sus fuentes se conservan literalmente en `Auditoría/AUD-NG-393_ADENDA_9_IDS_C3.075.md`.

## 4. Discrepancia histórica de conteo
El resumen inicial del Plan Maestro declara 1,346 IDs; C1.964 reportó 1,350; la tabla vigente extraída de las partes 001–028 contiene 1,351 IDs únicos. No se altera el resumen histórico ni se presume que las cinco filas sean errores. Se mantiene abierta una verificación de esas cinco filas y del momento en que se recuperó el faltante Docente.

## 5. Resultado de esta unidad
**PASS:** 671 IDs faltantes identificados y cada uno tiene bloque original localizable; 9 IDs actuales documentados con bloques completos; 11 entradas históricas fuera del Plan Maestro preservadas; 2 entradas Plan Maestro solo en snapshot actual preservadas; Docente sin faltantes en el corte actual.
**PENDIENTE:** explicar la diferencia 1,346/1,350/1,351 y trazar el commit de recuperación del faltante Docente histórico. AUD-NG-393 sigue ABIERTA hasta cerrar esa conciliación documental.
