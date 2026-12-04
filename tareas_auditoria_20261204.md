# Registro de tareas de auditoría — 2026-12-04

Este archivo es un shard activo del registro de tareas. El registro histórico `tareas_auditoria.txt` se conserva como fuente pendiente de particionado; no se modifica ni se trunca durante esta fase.

## TASK-153-INV-01 — Inventario institucional (F41-08)
- **Estado:** CERRADA en código y contratos.
- **Auditoría:** `Auditoría/AUDITORIA_TASK-153_INVENTARIO_C3.039.md`.
- **Plan:** `Auditoría/PLAN_TASK-153_INVENTARIO_C3.039.md`.
- **Checkpoint:** C3.039.
- **Evidencia:** Developer Service Registry Contract #47438815736, PASS 1,421/1,421; runtime focalizado PASS.
- **Alcance:** ubicaciones, Kardex, conteos físicos, movimientos/transferencias, valorización, exportaciones y reposición; inventario institucional mientras no exista ownership departamental canónico.
- **Nota:** TASK-153 global sigue abierta; esta entrada no cierra otros recursos ni aceptación beta.

## PROC-IMA-001 — Límite documental y política de checkpoints
- **Estado:** EN EJECUCIÓN — Fases A-1 Normas, A-2 Plan Maestro y A-3 tareas/checkpoints CERRADAS; Fase B-1 (Contexto personal histórico) CERRADA en C3.043; Fase B-2.1 (parte histórica 01) CERRADA en C3.044; Fase B-2.2 (parte histórica 02) CERRADA en C3.045; Fase B-2.3 (parte histórica 03) CERRADA en C3.046; Fase B-2.4 (parte histórica 04) CERRADA en C3.047; Fase B-2.5 (parte histórica 05) CERRADA en C3.048; Fase B-2.6 (parte histórica 06) CERRADA en C3.049; Fase B-2.7 (parte histórica 07) CERRADA en C3.050; inventario revalidado; organigrama migrado en C3.051; siguiente Auditoría/legacy/Completadas_legacy.md.
- **Prioridad:** P1 (integridad del proceso y trazabilidad).
- **Requisito solicitado:** ningún archivo de documentación, tareas, auditoría o checkpoint puede superar 20,000 caracteres; al acercarse al límite se crea la siguiente parte, se crea/actualiza un índice y el documento anterior se conserva en `legacy`, segmentado cuando sea necesario para respetar el mismo límite.
- **Checkpoint:** cada unidad de implementación cerrada debe tener checkpoint menor de 20,000 caracteres, con HEAD de entrada/salida, tarea, auditoría, plan, archivos, pruebas, commit y siguiente tarea. El índice mantiene los diez más recientes; los anteriores permanecen en histórico/legacy sin perder contenido.
- **Alcance inicial de migración:** 35 archivos medidos por encima de 20,000 caracteres; tras cerrar Fase A-1 quedan 30. El archivo de arquitectura de 19,699 caracteres no se divide. Incluye `Normas_Desarollo.md`, `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`, `tareas_auditoria.txt` y checkpoints 0001/0002.
- **Fases completadas:** A-1 Normas (57,115 caracteres, 4 partes); A-2 Plan Maestro (1,162,696 caracteres, 71 partes); A-3 tareas/checkpoints (159,0xx caracteres combinados, 11 partes). Todas con reconstrucción exacta.
- **Criterios de aceptación:** todos los archivos de esas categorías, incluidos segmentos legacy, quedan en 20,000 caracteres o menos; los archivos monolíticos se sustituyen por índices; el contenido histórico se conserva completo y trazable; los índices apuntan a todas las partes; las reglas se incorporan a Normas; no se cambia el estado de tareas por el mero traslado.
- **Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_C3.040.md`.
- **Plan:** `Auditoría/PLAN_PROC-IMA-001_C3.040.md`.
