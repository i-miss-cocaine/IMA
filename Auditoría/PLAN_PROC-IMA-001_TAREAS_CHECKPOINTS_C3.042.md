# Plan de implementación — PROC-IMA-001 / Fase A-3 — Registro de tareas y checkpoints

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_TAREAS_CHECKPOINTS_C3.042.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia
1. Recuperar los tres originales y segmentarlos en fragmentos contiguos de hasta 17,000 caracteres de contenido, priorizando saltos de párrafo/línea.
2. Crear 7 partes legacy para `tareas_auditoria.txt`, 2 para Checkpoints_Parte_0001 y 2 para Checkpoints_Parte_0002.
3. Reemplazar cada ruta original por un índice compacto que enlace las partes en orden, incluya rangos/longitudes y conserve la función de punto de entrada.
4. Mantener `tareas_auditoria_20261204.md` como registro activo de nuevas tareas; no cambiar el contenido ni estado de las tareas históricas al moverlas.
5. Verificar cada segmento menor o igual a 20,000 caracteres y reconstruir cada original retirando solo el encabezado agregado. Comparar longitud y hash FNV-1a 64.
6. Actualizar el índice de checkpoints solo si se requiere corregir referencias; mantener los diez más recientes y no borrar el historial.
7. Registrar resultados, checkpoint C3.042 y commit de esta fase.

## Criterios de aceptación
- 11 partes legacy (7 + 2 + 2), todas bajo 20,000 caracteres.
- Los tres paths originales son índices menores de 20,000 caracteres.
- Reconstrucción exacta de los originales: 113,921; 21,316; 23,730 caracteres respectivamente y hashes coincidentes.
- Ningún ID, estado, evidencia, fecha o referencia de tarea/checkpoint se pierde o altera.
- Los enlaces de índices y los paths citados en checkpoints previos siguen resolviendo.


## 3. Resultado
**Fase A-3 CERRADA.** Commit de implementación: `171c04115a8335b7a9a9bd82dc67a172904beb58`. Los tres originales se conservaron exactamente en 11 partes legacy y sus rutas originales son índices. La tarea global PROC-IMA-001 continúa abierta.
