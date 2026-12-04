# Plan — PROC-IMA-001 / Verificación global final — C3.073

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_VERIFICACION_GLOBAL_C3.073.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Obtener árbol Git recursivo del HEAD.
2. Contar blobs y filtrar documentación textual.
3. Identificar todos los archivos con tamaño en bytes superior a 20,000.
4. Recuperar el único candidato restante y medirlo en caracteres Unicode.
5. Verificar los archivos normativos, los tres archivos de checkpoints, el índice y el registro de tareas.
6. Confirmar la comparación entre rama de trabajo y rama base.
7. Actualizar registro de tareas, índice de checkpoints y plan maestro.

## Criterios de aceptación
- Árbol completo, sin truncamiento.
- 911 documentos textuales contabilizados.
- Ningún documento, tarea, auditoría o checkpoint supera 20,000 caracteres Unicode.
- Todos los archivos del inventario inicial tienen índices y segmentos legacy verificables.
- Rama base sin commits nuevos ni divergencia detrás de la rama de trabajo.

## Resultado
**CERRADA — C3.073.** PROC-IMA-001 se cierra por cumplimiento documental. Las tareas funcionales abiertas del proyecto, incluida TASK-153 global, conservan su estado independiente.
