# Plan Maestro IMA — Ciclo 4, parte activa 015
**Migración íntegra del plan de proceso PROC-IMA-001.** El contenido original se conserva; su estado histórico C3 no cierra la migración C4-001. Los informes AUDITORIA_PROC-IMA-001 se mapearon en la parte 011 y fueron retirados tras migrar hallazgos.

---

# Plan de implementación — PROC-IMA-001 — C3.040

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_C3.040.md`  
**Rama:** `NG_beta_0.0.0.1_work`  
**Estado:** EN EJECUCIÓN

## Objetivo
Aplicar el máximo de 20,000 caracteres a cada archivo de documentación, tareas, auditoría y checkpoint, incluyendo `legacy`, sin pérdida de contenido ni cambios implícitos de estado.

## Reglas de implementación
- Medir por puntos de código Unicode (`[...contenido].length`), no por bytes ni UTF-16 code units.
- Objetivo de rollover: 16,000 caracteres; límite absoluto: 20,000.
- El path monolítico original se convierte en índice compacto; la versión anterior se traslada a `legacy` segmentada en partes menores de 20,000.
- Cortar por encabezados, tareas, entradas o párrafos completos. Si una sola unidad supera el límite, subdividirla conservando secuencia y referencias.
- El índice debe enumerar todas las partes, orden, rango/tema y estado; no se altera el estado de ninguna tarea al moverla.
- Tras cada lote, verificar el conteo de cada archivo nuevo y revisar referencias internas al path original.
- Crear checkpoint por lote/tarea y commit separado con evidencia; no hacer una migración monolítica sin checkpoints intermedios.

## Fases
1. **Fase A — normativa y trazabilidad:** dividir `Normas_Desarollo.md`, `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`, `tareas_auditoria.txt`, `Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md` y checkpoints 0001/0002. Mantener índices en sus rutas originales y archivar las versiones anteriores en partes `legacy`.
2. **Fase B — contexto y auditoría:** dividir `Auditoría/Contexto_personal.txt`, partes históricas 01–07, `MapaDependencias.md`, organigrama y demás documentación de Auditoría.
3. **Fase C — pendientes por área:** dividir los seis archivos `pendientes/*/Pendientes.md` y el archivo recuperado, preservando IDs, estados y orden.
4. **Fase D — bitácoras y documentos auxiliares:** dividir `beta_test.txt`, `changueslogs.txt`, metodología, instrucciones, inventario de repositorio, documentos de arquitectura y archivos legacy restantes.
5. **Cierre:** escaneo completo del árbol; confirmar que cada archivo regulado tiene 20,000 caracteres o menos; actualizar índice de tareas/checkpoints y registrar checkpoint final.

## Criterios de aceptación
- Cero archivos regulados con más de 20,000 caracteres, incluidos los de `legacy`.
- Ningún contenido histórico truncado, resumido o perdido.
- Cada ruta original monolítica es un índice compacto y enlaza todas sus partes.
- Las referencias internas y rutas citadas siguen resolviendo o quedan actualizadas.
- Normas contiene la política de tamaño y checkpoint como regla vinculante.
- Cada fase tiene auditoría, plan, checkpoint y commit propios; pruebas de integridad documental pasan.

## Primera unidad a implementar
Fase A-1: Normas de Desarrollo. Auditar su estructura por secciones, segmentar la versión vigente en partes legacy de máximo 20,000 caracteres y sustituir `Normas_Desarollo.md` por una norma compacta que mantenga autoridad y enlace a los anexos. Después continuar con el Plan Maestro.


## 5. Resultado Fase A-1 — Normas
**PASS:** la norma de entrada quedó en 5,050 caracteres; cuatro segmentos legacy de 16,920, 17,347, 12,912 y 10,428 caracteres. La concatenación de los segmentos, sin sus encabezados añadidos, reproduce exactamente los 57,115 caracteres originales.

**Siguiente unidad:** Fase A-2 — particionado del Plan Maestro. La tarea PROC-IMA-001 sigue abierta hasta que todos los archivos regulados estén dentro del límite.


## 6. Avance de PROC-IMA-001
- Fase A-1 Normas: CERRADA (C3.040).
- Fase A-2 Plan Maestro: CERRADA (C3.041); 71 partes legacy, índice de 8,389 caracteres, reconstrucción exacta de 1,162,696 caracteres.
- Siguiente: Fase A-3, registro `tareas_auditoria.txt` y checkpoints históricos 0001/0002.
- La tarea global permanece ABIERTA hasta que los 33 archivos restantes estén bajo el límite.


## 7. Avance de PROC-IMA-001
- Fase A-1 Normas: CERRADA (C3.040).
- Fase A-2 Plan Maestro: CERRADA (C3.041).
- Fase A-3 Registro de tareas y checkpoints 0001/0002: CERRADA (C3.042), con reconstrucción exacta de los tres originales.
- Siguiente: Fase B — contexto e historial de auditoría.
- Quedan 30 archivos de la auditoría inicial por migrar; la tarea permanece ABIERTA.


## 8. Avance de PROC-IMA-001 — C3.043
- Fase B-1 Contexto personal histórico: CERRADA; original de 69,387 caracteres preservado en cinco partes legacy y ruta original como índice.
- Siguiente: Fase B-2, partes históricas 01–07.
- El recuento de archivos pendientes se estima en 29 a partir del inventario anterior; se revalidará contra el árbol completo antes del cierre global.


## 9. Avance de PROC-IMA-001 — C3.044
- Fase B-2.1 Parte histórica 01: CERRADA; 149,999 caracteres preservados en diez partes legacy verificadas, máximo 15,981.
- Siguiente: Fase B-2.2, parte histórica 02.
- El inventario estima 28 archivos restantes; conteo sujeto a revalidación global.


## 10. Avance de PROC-IMA-001 — C3.045
- Fase B-2.2 Parte histórica 02: CERRADA; 149,927 caracteres preservados en diez partes legacy verificadas, máximo 15,985.
- Siguiente: Fase B-2.3, parte histórica 03.
- El inventario estima 27 archivos restantes; conteo sujeto a revalidación global.


## 11. Avance de PROC-IMA-001 — C3.046
- Fase B-2.3 Parte histórica 03: CERRADA; 149,894 caracteres preservados en diez partes legacy verificadas, máximo 16,001.
- Siguiente: Fase B-2.4, parte histórica 04.
- El inventario estima 26 archivos restantes; conteo sujeto a revalidación global.


## 12. Avance de PROC-IMA-001 — C3.047
- Fase B-2.4 Parte histórica 04: CERRADA; 149,821 caracteres preservados en diez partes legacy verificadas, máximo 15,997.
- Siguiente: Fase B-2.5, parte histórica 05.
- El inventario estima 25 archivos restantes; conteo sujeto a revalidación global.


## 13. Avance de PROC-IMA-001 — C3.048
- Fase B-2.5 Parte histórica 05: CERRADA; 149,911 caracteres preservados en diez partes legacy verificadas, máximo 15,978.
- Siguiente: Fase B-2.6, parte histórica 06.
- El inventario estima 24 archivos restantes; conteo sujeto a revalidación global.


## 14. Avance de PROC-IMA-001 — C3.049
- Fase B-2.6 Parte histórica 06: CERRADA; 149,918 caracteres preservados en diez partes legacy verificadas, máximo 16,000.
- Siguiente: Fase B-2.7, parte histórica 07.
- El inventario estima 23 archivos restantes; conteo sujeto a revalidación global.


## 15. Avance de PROC-IMA-001 — C3.050
- Fase B-2.7 Parte histórica 07: CERRADA; 54,336 caracteres preservados en cuatro partes legacy verificadas, máximo 15,918.
- Siguiente: revalidación global de los archivos documentales pendientes y rollover de checkpoints.
- El inventario estima 22 archivos restantes; conteo sujeto a revalidación global.


## 16. Avance de PROC-IMA-001 — C3.051
- Inventario recursivo textual revalidado: 251 archivos Markdown/Texto; 22 excedían el límite de 20,000 caracteres Unicode antes de esta unidad.
- `Auditoría/ARQUITECTURA_UNIVERSAL_MULTIINSTITUCIONAL_INVESTIGACION.md` mide 19,699 caracteres y permanece intacto.
- Organigrama institucional: CERRADO; 42,706 caracteres en tres partes semánticas y un índice de 890 caracteres.
- Restan 21 archivos del inventario pendiente, sujetos a medición incremental.
- Siguiente: `Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md`.


## 17. Avance de PROC-IMA-001 — C3.052
- Fase C-1 Plan de unidades funcionales: CERRADA; original de 22,226 caracteres preservado en tres segmentos exactos y un índice de 722 caracteres.
- Restan 20 archivos pendientes estimados.
- Siguiente: `Auditoría/legacy/Completadas_legacy.md` (32,532 caracteres).


## 18. Avance de PROC-IMA-001 — C3.053
- Fase C-2 Registro histórico de tareas completadas: CERRADA; 32,532 caracteres preservados en tres segmentos exactos y un índice de 673 caracteres.
- Se conserva la advertencia de procedencia del estado histórico; no se certifica implementación funcional.
- Restan 19 archivos pendientes estimados.
- Siguiente: `Auditoría/legacy/Pendientes.md` (1,783,482 caracteres).


## 19. Avance de PROC-IMA-001 — C3.054
- Fase C-3 Pendientes.md: CERRADA; 1,783,482 caracteres preservados en 113 segmentos exactos, máximo 16,001.
- Publicación de segmentos, índice y registros de continuidad en un único commit Git atómico.
- Restan 18 archivos pendientes estimados.
- Siguiente: `Auditoría/legacy/Pendientes_legacy.md`.


## 20. Avance de PROC-IMA-001 — C3.055
- Fase C-4 Pendientes_legacy.md: CERRADA; 1,307,758 caracteres preservados en 83 segmentos exactos, máximo 16,001.
- Publicación atómica de segmentos, índice y registros de continuidad.
- Restan 17 archivos pendientes estimados.
- Siguiente: `Auditoría/legacy/changuealogs_legacy.txt`.


## 21. Avance de PROC-IMA-001 — C3.056
- Fase C-5 changuealogs_legacy.txt: CERRADA; 315,574 caracteres preservados en 20 segmentos exactos, máximo 16,000.
- Publicación atómica de segmentos, índice y registros de continuidad.
- Restan 16 archivos pendientes estimados.
- Siguiente: `Auditoría/legacy/completadas.md`.


## 22. Avance de PROC-IMA-001 — C3.057
- Fase C-6 completadas.md: CERRADA; 448,004 caracteres preservados en 29 segmentos exactos, máximo 15,992.
- Restan 15 archivos pendientes estimados.
- Siguiente: `METODOLOGIA_DESARROLLO.md`.


## 23. Avance de PROC-IMA-001 — C3.058
- Fase C-7 METODOLOGIA_DESARROLLO.md: CERRADA; 94,330 caracteres preservados en 9 segmentos semánticos, máximo 19,548.
- Se conserva explícitamente la precedencia de `Normas_Desarollo.md` como única fuente de normas operativas.
- Restan 14 archivos pendientes estimados.
- Siguiente: `RECUPERACION/Pendientes_RECUPERADO.md`.


## 24. Avance de PROC-IMA-001 — C3.059
- Fase C-8 Pendientes_RECUPERADO.md: CERRADA; 1,425,933 caracteres preservados en 90 segmentos exactos, máximo 16,000.
- El índice mantiene la advertencia de snapshot recuperado; no certifica vigencia de estados.
- Restan 13 archivos pendientes estimados.
- Siguiente: `beta_test.txt`.


## 25. Avance de PROC-IMA-001 — C3.060
- Fase C-9 beta_test.txt: CERRADA; 112,669 caracteres preservados en 8 segmentos exactos, máximo 16,000.
- Estados de pruebas beta y limitaciones de acceso/deployment se conservan; no se declara ejecución beta.
- Restan 12 archivos pendientes estimados.
- Siguiente: `changueslogs.txt`.


## 26. Avance de PROC-IMA-001 — C3.061
- Fase C-10 changueslogs.txt: CERRADA; 662,492 caracteres preservados en 42 segmentos exactos, máximo 15,995.
- Restan 11 archivos pendientes estimados.
- Siguiente: `docs/architecture/Plantillas/SACE/Mapa_Compatibilidad_SACE.md`.


## 27. Avance de PROC-IMA-001 — C3.062
- Fase C-11 Mapa IMA↔SACE: CERRADA; 39,653 caracteres preservados en cinco segmentos semánticos, máximo 12,295.
- Se mantiene explícito que la compatibilidad no está certificada y las plantillas continúan como candidatas.
- Restan 10 archivos pendientes estimados.
- Siguiente: `docs/architecture/repository-inventory.md`.


## 28. Avance de PROC-IMA-001 — C3.063
- Fase C-12 repository-inventory.md: CERRADA; 283,078 caracteres preservados en 18 segmentos exactos, máximo 15,972.
- El índice advierte que las observaciones corresponden al snapshot histórico.
- Restan 9 archivos pendientes estimados.
- Siguiente: `documentos/Instrucciones.txt`.


## 29. Avance de PROC-IMA-001 — C3.064
- Fase C-13 Instrucciones.txt: CERRADA; 27,340 caracteres preservados en cuatro segmentos exactos, máximo 9,478.
- El índice conserva la precedencia de `Normas_Desarollo.md` y subordina las adendas históricas incompatibles.
- Restan 8 archivos pendientes estimados.
- Siguiente: `js/Banco_Preguntas/NORMAS_Y_DISEÑO_REACTIVOS.md`.


## 30. Avance de PROC-IMA-001 — C3.065
- Fase C-14 Normas y diseño de reactivos: CERRADA; 21,015 caracteres preservados en dos segmentos exactos, máximo 12,009.
- Se distingue su alcance técnico-pedagógico de la autoridad operativa de `Normas_Desarollo.md`.
- Restan 7 archivos pendientes estimados.
- Siguiente: `pendientes/Contabilidad/Pendientes.md`.


## 31. Avance de PROC-IMA-001 — C3.066
- Fase C-15 Pendientes de Contabilidad: CERRADA; 477,638 caracteres preservados en 30 segmentos exactos, máximo 15,999.
- Estados, IDs, prioridades y criterios conservados.
- Restan 6 archivos pendientes estimados.
- Siguiente: `pendientes/Dirección/Pendientes.md`.


## 32. Avance de PROC-IMA-001 — C3.067
- Fase C-16 Pendientes de Dirección: CERRADA; 561,185 caracteres preservados en 36 segmentos exactos, máximo 16,000.
- Checkpoint rotado a Parte_0006; Parte_0005 conserva 18,955 caracteres y permanece intacto.
- Restan 5 archivos pendientes estimados.
- Siguiente: `pendientes/Docente/Pendientes.md`.


## 33. Avance de PROC-IMA-001 — C3.068
- Fase C-17 Pendientes de Docente: CERRADA; 363,616 caracteres preservados en 23 segmentos exactos, máximo 16,000.
- Estados, IDs, prioridades, dependencias y criterios conservados.
- Restan 4 archivos pendientes estimados.
- Siguiente: `pendientes/Estudiante/Pendientes.md`.


## 34. Avance de PROC-IMA-001 — C3.069
- Fase C-18 Pendientes de Estudiante: CERRADA; 38,219 caracteres preservados en 3 segmentos exactos, máximo 15,913.
- Estados, IDs, prioridades y criterios conservados.
- Restan 3 archivos pendientes estimados.
- Siguiente: `pendientes/Padre/Pendientes.md`.


## 35. Avance de PROC-IMA-001 — C3.070
- Fase C-19 Pendientes de Padre/Familia: CERRADA; 48,465 caracteres preservados en 4 segmentos exactos, máximo 15,929.
- Estados, IDs, prioridades y criterios conservados.
- Restan 2 archivos pendientes estimados.
- Siguiente: `pendientes/Secretaria/Pendientes.md`.


## 36. Avance de PROC-IMA-001 — C3.071
- Fase C-20 Pendientes de Secretaría: CERRADA; 776,789 caracteres preservados en 49 segmentos exactos, máximo 16,001.
- Estados, IDs, prioridades, dependencias y criterios conservados.
- Resta 1 archivo pendiente: `Auditoría/MapaDependencias.md`.


## 37. Avance de PROC-IMA-001 — C3.072
- Fase C-21 MapaDependencias.md: CERRADA; 550,384 caracteres preservados en 36 segmentos exactos, máximo 15,990.
- Los 22 archivos del inventario inicial están migrados; queda pendiente el escaneo documental global final para detectar archivos omitidos o generados durante el proceso.
- PROC-IMA-001 permanece ABIERTA hasta superar ese escaneo.


## 38. Cierre de PROC-IMA-001 — C3.073
- Verificación final: 1,804 blobs; 911 documentos textuales; árbol recursivo completo.
- Único candidato de tamaño superior a 20,000 bytes: `Auditoría/ARQUITECTURA_UNIVERSAL_MULTIINSTITUCIONAL_INVESTIGACION.md`, 19,699 caracteres Unicode.
- Ningún archivo textual de documentación, tareas, auditoría o checkpoint supera 20,000 caracteres.
- Rama base `NG_beta_0.0.0.1` intacta; rama de trabajo 6,694 commits ahead, 0 behind.
- PROC-IMA-001: CERRADA.
- Siguiente tarea P0 de integridad: AUD-NG-393, iniciada en C3.074. TASK-153 global permanece abierta en una línea independiente.
