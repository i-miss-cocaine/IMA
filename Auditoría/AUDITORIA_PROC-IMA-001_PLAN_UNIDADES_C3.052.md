# Auditoría — PROC-IMA-001 / Fase C-1 — Plan de unidades funcionales

**Fecha:** 2026-12-04  
**Rama:** `NG_beta_0.0.0.1_work`  
**Checkpoint de entrada:** C3.051  
**HEAD de entrada:** `930726f17942848893b45700086f7082204e7314`

## 1. Alcance y hallazgo
`Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md` contiene 22,226 caracteres Unicode y excede el límite. Es un plan estructurado de UNI-U01…UNI-U24, brechas candidatas y requisitos transversales; su orden y contenido deben preservarse.

## 2. Implementación
- Tres segmentos semánticos en `Auditoría/legacy/PLAN-IMA-001_UNIDADES_FUNCIONALES/`.
- Longitudes: 14,795; 4,340; 3,091 caracteres.
- Límites: antes de UNI-U17 y antes de “Brechas candidatas y decisión”.
- Índice en la ruta original: 722 caracteres.
- Se mantiene la relación del documento con TASK-695 y su naturaleza de diseño documental.

## 3. Pruebas
- **PASS:** los tres segmentos se recuperaron desde GitHub y se compararon con los cortes exactos del original.
- **PASS:** longitud total preservada: 22,226 caracteres Unicode.
- **PASS:** todos los segmentos e índice bajo 20,000 caracteres.
- **NOT RUN:** Node.js, CLI y GitHub Actions; no se modificó código ejecutable.
- **NOT RUN:** pruebas funcionales/beta; no aplican a migración documental.

## 4. Resultado
**PASS — C3.052.** Fase C-1 cerrada. PROC-IMA-001 permanece ABIERTA. Siguiente: `Auditoría/legacy/Completadas_legacy.md` (32,532 caracteres).
