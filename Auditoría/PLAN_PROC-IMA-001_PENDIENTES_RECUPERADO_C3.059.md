# Plan — PROC-IMA-001 / Fase C-8 — Pendientes_RECUPERADO.md

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_PENDIENTES_RECUPERADO_C3.059.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar snapshot original desde la rama autorizada.
2. Dividir en 90 segmentos contiguos.
3. Comprobar concatenación exacta.
4. Sustituir el original por un índice que advierte su naturaleza histórica.
5. Publicar el lote mediante árbol/commit Git atómico.

## Aceptación
- 90 segmentos exactos; máximo 16,000 caracteres.
- Índice de 7,306 caracteres.
- Total preservado: 1,425,933 caracteres.
- Sin cambios en estados o IDs históricos.

## Resultado
**CERRADA — C3.059.** Siguiente: `beta_test.txt`.
