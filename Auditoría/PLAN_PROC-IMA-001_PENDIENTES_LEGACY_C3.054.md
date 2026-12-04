# Plan — PROC-IMA-001 / Fase C-3 — Backlog histórico Pendientes.md

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_PENDIENTES_LEGACY_C3.054.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el original y calcular la partición determinista por límites de línea.
2. Crear 113 segmentos contiguos de hasta 16,000 caracteres objetivo.
3. Verificar que la concatenación de los segmentos reproduce el original.
4. Crear un índice con enlaces, orden y longitud de cada segmento.
5. Publicar fragmentos, índice, auditoría, plan, checkpoint y registros de continuidad en un solo árbol/commit.

## Criterios de aceptación
- 113 segmentos ordenados y sin pérdida.
- Máximo 16,001 caracteres por segmento.
- Índice de 7,790 caracteres.
- Original de 1,783,482 caracteres reconstruible por concatenación exacta.
- Ningún estado del backlog alterado.

## Resultado
**CERRADA — C3.054.** Siguiente: `Auditoría/legacy/Pendientes_legacy.md`.
