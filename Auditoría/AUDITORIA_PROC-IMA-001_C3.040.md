# Auditoría documental — PROC-IMA-001 — C3.040

**Fecha:** 2026-12-04  
**Rama:** `NG_beta_0.0.0.1_work`  
**Alcance:** archivos de documentación, tareas, auditoría e historial/checkpoints en Markdown/texto.  
**Método:** lectura del árbol Git y conteo del contenido recuperado con puntos de código Unicode; no se infirieron caracteres a partir de bytes.

## 1. Hallazgo principal
Se encontraron **35 archivos** por encima de 20,000 caracteres. El archivo `Auditoría/ARQUITECTURA_UNIVERSAL_MULTIINSTITUCIONAL_INVESTIGACION.md` tiene 19,699 caracteres y queda dentro del límite, aunque el tamaño Git en bytes supera 20,000; por ello no debe dividirse. El recuento debe ser por caracteres Unicode, no bytes.

## 2. Inventario de archivos que requieren particionado
| Archivo | Caracteres |
|---|---:|
| `Auditoría/Contexto_personal.txt` | 69,387 |
| `Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0001.txt` | 21,316 |
| `Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt` | 23,730 |
| `Auditoría/Contexto_personal_Historico/Parte_01.txt` | 149,999 |
| `Auditoría/Contexto_personal_Historico/Parte_02.txt` | 149,927 |
| `Auditoría/Contexto_personal_Historico/Parte_03.txt` | 149,894 |
| `Auditoría/Contexto_personal_Historico/Parte_04.txt` | 149,821 |
| `Auditoría/Contexto_personal_Historico/Parte_05.txt` | 149,911 |
| `Auditoría/Contexto_personal_Historico/Parte_06.txt` | 149,918 |
| `Auditoría/Contexto_personal_Historico/Parte_07.txt` | 54,336 |
| `Auditoría/MapaDependencias.md` | 550,384 |
| `Auditoría/ORGANIGRAMA_Y_NORMATIVA_INSTITUCIONAL_PROPUESTA.md` | 42,706 |
| `Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md` | 22,226 |
| `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md` | 1,162,475 |
| `Auditoría/legacy/Completadas_legacy.md` | 32,532 |
| `Auditoría/legacy/Pendientes.md` | 1,783,482 |
| `Auditoría/legacy/Pendientes_legacy.md` | 1,307,758 |
| `Auditoría/legacy/changuealogs_legacy.txt` | 315,574 |
| `Auditoría/legacy/completadas.md` | 448,004 |
| `METODOLOGIA_DESARROLLO.md` | 94,330 |
| `Normas_Desarollo.md` | 57,115 |
| `RECUPERACION/Pendientes_RECUPERADO.md` | 1,425,933 |
| `beta_test.txt` | 112,669 |
| `changueslogs.txt` | 662,492 |
| `docs/architecture/Plantillas/SACE/Mapa_Compatibilidad_SACE.md` | 39,653 |
| `docs/architecture/repository-inventory.md` | 283,078 |
| `documentos/Instrucciones.txt` | 27,340 |
| `js/Banco_Preguntas/NORMAS_Y_DISEÑO_REACTIVOS.md` | 21,015 |
| `pendientes/Contabilidad/Pendientes.md` | 477,638 |
| `pendientes/Dirección/Pendientes.md` | 561,185 |
| `pendientes/Docente/Pendientes.md` | 363,616 |
| `pendientes/Estudiante/Pendientes.md` | 38,219 |
| `pendientes/Padre/Pendientes.md` | 48,465 |
| `pendientes/Secretaria/Pendientes.md` | 776,789 |
| `tareas_auditoria.txt` | 113,921 |

## 3. Riesgos y decisiones
1. El límite se incumple tanto en documentos activos como en `legacy`; no es correcto excluir legacy del control.
2. Los archivos monolíticos mezclan tareas activas, cerradas e historia. Trasladarlos no cambia sus estados; los índices deben conservar el orden y apuntar a todas las partes.
3. Los checkpoints 0001 y 0002 exceden el límite; el checkpoint nuevo C3.039 sí está por debajo. Se requiere rollover y archivo histórico segmentado.
4. No se deben dividir archivos por bytes ni a mitad de un registro si se puede cortar por sección/tarea. Cada segmento debe medirse en caracteres Unicode tras crearse.
5. No se debe borrar ni resumir contenido para reducir tamaño. El path original debe convertirse en índice y el contenido anterior conservarse íntegro en partes de `legacy` de máximo 20,000 caracteres.

## 4. Conclusión
PROC-IMA-001 es necesaria y queda abierta. Se migrará por lotes, comenzando por Normas, el Plan Maestro, el registro de tareas y los checkpoints; después se continuará con mapas, bitácoras y pendientes por área. No se declarará cumplimiento global hasta que el recuento final confirme cero archivos regulados por encima de 20,000 caracteres.


## 5. Ejecución Fase A-1 — Normas de Desarrollo
- Se sustituyó `Normas_Desarollo.md` por un índice normativo de 5,050 caracteres que incorpora el límite documental y la política de checkpoints.
- La versión anterior se trasladó a cuatro partes en `Auditoría/legacy`: 16,920; 17,347; 12,912 y 10,428 caracteres. Todas están por debajo del máximo.
- Verificación de conservación: al quitar únicamente los encabezados de archivo legado y concatenar las cuatro partes, el contenido reconstruido coincide exactamente con la versión original de 57,115 caracteres (`contentPreserved=true`).
- La norma compacta conserva la autoridad normativa e incorpora las cuatro partes como anexos vinculantes; en conflicto prevalecen las reglas nuevas explícitas.
- **Resultado Fase A-1:** PASS. Permanecen 34 archivos detectados por encima del límite; PROC-IMA-001 no está cerrada.


## 6. Ejecución Fase A-2 — Plan Maestro
- El Plan Maestro original de 1,162,696 caracteres se sustituyó en su ruta estable por un índice de 8,389 caracteres.
- El contenido original se trasladó, sin reordenar ni resumir, a 71 partes `Auditoría/legacy/PLAN_MAESTRO_IMPLEMENTACION_legacy_Parte_NNN.md`. La mayor parte tiene 17,097 caracteres; todas quedan bajo 20,000.
- **Integridad exacta:** hash FNV-1a 64 del original y del contenido reconstruido coinciden (`ae7bc041e2e8bc3b`); total reconstruido 1,162,696 caracteres. La concatenación respeta los offsets y el orden de las 71 partes.
- No se alteró ningún estado, prioridad ni dependencia de tarea. El path original continúa siendo el punto de entrada.
- **Resultado Fase A-2:** PASS. Tras Normas y Plan Maestro, quedan 33 archivos de la auditoría inicial por migrar.


## 7. Ejecución Fase A-3 — Registro de tareas y checkpoints
- `tareas_auditoria.txt` se sustituyó por un índice de 1,281 caracteres; el registro original de 113,921 caracteres se conservó en 7 partes legacy.
- `Checkpoints_Parte_0001.txt` y `Checkpoints_Parte_0002.txt` son índices de 633 caracteres cada uno; sus originales se preservaron en 2 partes legacy por checkpoint.
- Tamaños máximos observados: registro de tareas 16,809; checkpoints 0001 14,563; checkpoints 0002 15,691; todos bajo 20,000 caracteres.
- Reconstrucción exacta: tareas 113,921 / hash `c34799b53bb7ea8e`; checkpoint 0001 21,316 / hash `65a396a9d2429f28`; checkpoint 0002 23,730 / hash `e83151f186c53014`. Todos coinciden con sus originales.
- El estado de las tareas y checkpoints no cambió; las rutas originales siguen resolviendo como índices.
- **Resultado Fase A-3:** PASS. Tras Normas, Plan Maestro, registro de tareas y checkpoints 0001/0002, quedan 30 archivos de la auditoría inicial por migrar.
