# Plan de implementación — PROC-IMA-001 / Fase A-2 — Plan Maestro

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_PLAN_MAESTRO_C3.041.md`  
**Rama:** `NG_beta_0.0.0.1_work`  
**Unidad:** migración documental sin cambio de semántica.

## Secuencia
1. Recuperar el contenido completo del Plan Maestro y calcular los límites de 71 segmentos deterministas de máximo 17,000 caracteres Unicode de contenido.
2. Crear las partes `Auditoría/legacy/PLAN_MAESTRO_IMPLEMENTACION_legacy_Parte_NNN.md`, con encabezado de procedencia, orden y offsets.
3. Sustituir `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md` por un índice compacto que enlace las 71 partes en secuencia e indique que constituyen el contenido maestro íntegro.
4. Mantener todos los estados, identificadores, títulos y dependencias tal como aparecen en los fragmentos; no resumir ni editar tareas.
5. Verificar que cada parte mide 20,000 caracteres o menos y que la reconstrucción de todos los fragmentos, sin los encabezados agregados, coincide exactamente con los 1,162,696 caracteres originales.
6. Revisar referencias al path original, diff y el tamaño del índice. Registrar resultado y checkpoint C3.041.

## Criterios de aceptación
- 71 partes en orden y todas bajo 20,000 caracteres.
- Índice en la ruta original, menor de 20,000 caracteres, con enlaces y offsets a todas las partes.
- Reconstrucción exacta del texto original (sin pérdida ni duplicación).
- Ninguna tarea cambia de estado por el traslado; no se modifica la rama base.
- La fase A-2 queda cerrada solo tras verificación de tamaños y reconstrucción.


## 3. Resultado
**Fase A-2 CERRADA.** Implementación: commit `06e098b311a6e1f9eb04b50834bc2f04fba8fc86`. Índice y 71 partes se conservan bajo la ruta original/legacy. Verificación exacta: 1,162,696 caracteres, hash FNV-1a 64 `ae7bc041e2e8bc3b`, máximo por parte 17,097 caracteres.
