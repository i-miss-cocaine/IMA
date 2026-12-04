# Auditoría — PROC-IMA-001 / Inventario documental y migración de organigrama — C3.051

**Fecha:** 2026-12-04  
**Rama:** `NG_beta_0.0.0.1_work`  
**Checkpoint de entrada:** C3.050  
**HEAD de entrada:** `71677257930a37b23613b4f62bfa53abab6bb346`

## 1. Método de revalidación
- Se obtuvo el árbol Git recursivo del HEAD actual; respuesta completa, sin truncamiento: 1,145 blobs.
- Se filtraron 251 archivos de documentación de texto `.md` y `.txt` (incluyendo `.rst`, `.adoc`, `.org` y `.log` cuando presentes).
- Se consideró el tamaño real en caracteres Unicode, no bytes. Los archivos se recuperaron con sus contenidos desde la rama autorizada.
- Resultado: 22 archivos por encima de 20,000 caracteres. `Auditoría/ARQUITECTURA_UNIVERSAL_MULTIINSTITUCIONAL_INVESTIGACION.md` mide 19,699 caracteres y permanece intacto.

## 2. Inventario de 22 archivos pendientes antes de esta unidad
- `Auditoría/MapaDependencias.md` — 550,384 caracteres Unicode.
- `Auditoría/ORGANIGRAMA_Y_NORMATIVA_INSTITUCIONAL_PROPUESTA.md` — 42,706 caracteres Unicode.
- `Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md` — 22,226 caracteres Unicode.
- `Auditoría/legacy/Completadas_legacy.md` — 32,532 caracteres Unicode.
- `Auditoría/legacy/Pendientes.md` — 1,783,482 caracteres Unicode.
- `Auditoría/legacy/Pendientes_legacy.md` — 1,307,758 caracteres Unicode.
- `Auditoría/legacy/changuealogs_legacy.txt` — 315,574 caracteres Unicode.
- `Auditoría/legacy/completadas.md` — 448,004 caracteres Unicode.
- `METODOLOGIA_DESARROLLO.md` — 94,330 caracteres Unicode.
- `RECUPERACION/Pendientes_RECUPERADO.md` — 1,425,933 caracteres Unicode.
- `beta_test.txt` — 112,669 caracteres Unicode.
- `changueslogs.txt` — 662,492 caracteres Unicode.
- `docs/architecture/Plantillas/SACE/Mapa_Compatibilidad_SACE.md` — 39,653 caracteres Unicode.
- `docs/architecture/repository-inventory.md` — 283,078 caracteres Unicode.
- `documentos/Instrucciones.txt` — 27,340 caracteres Unicode.
- `js/Banco_Preguntas/NORMAS_Y_DISEÑO_REACTIVOS.md` — 21,015 caracteres Unicode.
- `pendientes/Contabilidad/Pendientes.md` — 477,638 caracteres Unicode.
- `pendientes/Dirección/Pendientes.md` — 561,185 caracteres Unicode.
- `pendientes/Docente/Pendientes.md` — 363,616 caracteres Unicode.
- `pendientes/Estudiante/Pendientes.md` — 38,219 caracteres Unicode.
- `pendientes/Padre/Pendientes.md` — 48,465 caracteres Unicode.
- `pendientes/Secretaria/Pendientes.md` — 776,789 caracteres Unicode.

## 3. Implementación de esta unidad
Se migró `Auditoría/ORGANIGRAMA_Y_NORMATIVA_INSTITUCIONAL_PROPUESTA.md` (42,706 caracteres) a tres partes semánticas:
- Parte 01: 10,984 caracteres.
- Parte 02: 17,643 caracteres.
- Parte 03: 14,079 caracteres.
- Índice en la ruta original: 890 caracteres.
- Los límites se fijaron en los encabezados `## 6` y `## 11`, preservando la secuencia y las secciones completas.
- La naturaleza de propuesta no aprobada se mantiene explícita en el índice.

## 4. Pruebas
- **PASS:** comparación exacta de los tres segmentos recuperados desde GitHub contra los cortes del original.
- **PASS:** longitud total preservada: 42,706 caracteres Unicode.
- **PASS:** los tres segmentos y el índice están bajo 20,000 caracteres.
- **PASS:** el inventario recursivo no estaba truncado; 22 archivos superaban el límite por caracteres.
- **NOT RUN:** Node.js, CLI y GitHub Actions; no se modificó código ejecutable.
- **NOT RUN:** pruebas funcionales/beta; no aplican a esta migración documental.

## 5. Estado
Antes de esta implementación: 22 archivos pendientes. Después: 21 archivos pendientes estimados. El inventario se volverá a medir después de cada lote; no se cerrará PROC-IMA-001 hasta que todos los documentos aplicables estén bajo el límite.
