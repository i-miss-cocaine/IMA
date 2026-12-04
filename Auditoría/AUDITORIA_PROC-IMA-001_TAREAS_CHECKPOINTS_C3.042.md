# Auditoría focalizada — PROC-IMA-001 / Fase A-3 — Registro de tareas y checkpoints

**Checkpoint:** C3.042 · **Fecha:** 2026-12-04  
**Rama:** `NG_beta_0.0.0.1_work`

## 1. Archivos auditados
| Archivo | Caracteres Unicode | Estructura |
|---|---:|---|
| `tareas_auditoria.txt` | 113,921 | Entradas de tareas, ampliaciones, auditorías, estados y referencias; últimos IDs visibles TASK-685 a TASK-690 y registros históricos posteriores. |
| `Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0001.txt` | 21,316 | Checkpoints C3.001–C3.003 y referencias de continuidad. |
| `Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt` | 23,730 | Continuación histórica de checkpoints; referencias C3.028–C3.034 en el índice actual. |

## 2. Hallazgos
1. Los tres archivos superan 20,000 caracteres; el registro de tareas excede el límite en más de cinco veces.
2. El registro de tareas mezcla estados activos, cerrados, ampliaciones y evidencias; moverlo a legacy no puede cerrar tareas ni eliminar IDs.
3. Los checkpoints 0001/0002 contienen historia enlazada desde `Auditoría/INDICE_CHECKPOINTS.md`; sus rutas originales deben seguir resolviendo.
4. El contenido de checkpoints puede continuar sin encabezados Markdown uniformes; el particionado debe basarse en offsets y fragmentos exactos, no asumir estructura inexistente.
5. No es necesario reescribir tareas ni checkpoints: la corrección es documental y de navegación.

## 3. Decisión técnica
- `tareas_auditoria.txt` pasa a ser índice compacto y apunta al registro original dividido en 7 partes bajo `Auditoría/legacy`; `tareas_auditoria_20261204.md` permanece como shard activo de nuevas tareas.
- Los checkpoints 0001 y 0002 pasan a ser índices compactos en sus rutas actuales; cada original se preserva en dos partes bajo `Auditoría/Contexto_personal_Historico/legacy`.
- Los segmentos se generan de forma contigua, sin modificar ni reordenar contenido. La reconstrucción debe coincidir exactamente con cada original mediante hash y longitud.
- Todos los índices y partes se mantienen por debajo de 20,000 caracteres Unicode.

## 4. Riesgos y límites
No se recalculan prioridades, no se fusionan tareas duplicadas, no se cambia el estado de ningún checkpoint y no se altera la selección de la siguiente tarea funcional. Esta fase no cierra PROC-IMA-001; quedan otros archivos grandes por migrar.


## 5. Resultado de ejecución — Fase A-3
**PASS.** Índices: tareas 1,281 caracteres; checkpoints 0001/0002 633 caracteres cada uno. Partes legacy: 7 del registro, 2 del checkpoint 0001 y 2 del checkpoint 0002; máximo por parte 16,809 caracteres. Reconstrucciones exactas y hashes coincidentes: tareas `c34799b53bb7ea8e` (113,921), checkpoint 0001 `65a396a9d2429f28` (21,316), checkpoint 0002 `e83151f186c53014` (23,730).
