# Plan — PROC-IMA-001 / Fase C-5 — changuealogs_legacy.txt

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CHANGUEALOGS_LEGACY_C3.056.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el registro original.
2. Particionar en 20 segmentos contiguos.
3. Verificar concatenación exacta.
4. Sustituir la ruta original por índice enlazado.
5. Publicar la migración y sus documentos de control en un árbol/commit Git.

## Aceptación
- 20 segmentos exactos; máximo 16,000 caracteres.
- Índice de 1,850 caracteres.
- Total preservado: 315,574 caracteres.

## Resultado
**CERRADA — C3.056.** Siguiente: `Auditoría/legacy/completadas.md`.
