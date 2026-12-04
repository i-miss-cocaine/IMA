# Plan — PROC-IMA-001 / Fase C-16 — Pendientes de Dirección

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_PENDIENTES_DIRECCION_C3.067.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar backlog original.
2. Dividir en 36 segmentos contiguos.
3. Verificar concatenación exacta.
4. Sustituir original por índice con enlaces y longitudes.
5. Rotar checkpoint a Parte_0006 antes de exceder el límite de Parte_0005.
6. Publicar el lote en árbol Git atómico.

## Aceptación
- 36 segmentos exactos; máximo 16,000 caracteres.
- Índice de 2,378 caracteres.
- Total preservado: 561,185 caracteres.
- Checkpoint nuevo bajo 20,000 caracteres; archivo anterior intacto y bajo el límite.

## Resultado
**CERRADA — C3.067.** Siguiente: `pendientes/Docente/Pendientes.md`.
