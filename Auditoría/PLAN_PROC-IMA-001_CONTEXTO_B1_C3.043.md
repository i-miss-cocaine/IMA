# Plan — PROC-IMA-001 / Fase B-1 — Contexto personal histórico

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_B1_C3.043.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el original desde la rama autorizada.
2. Dividir en segmentos contiguos de máximo 16,000 caracteres, respetando saltos de línea cuando fue posible.
3. Crear cinco archivos bajo `Auditoría/Contexto_personal_Historico/Contexto_personal_legacy/`.
4. Verificar concatenación local, conteos Unicode y orden.
5. Reemplazar el original por un índice que apunta a las cinco partes.
6. Registrar auditoría, checkpoint y commit.

## Criterios de aceptación
- Ruta original conservada como índice menor de 20,000 caracteres.
- Cinco partes legacy, todas menores de 20,000 caracteres.
- Contenido reconstruido en orden y longitud total igual a 69,387 caracteres.
- No alterar información histórica ni estados de tareas.
- Registrar las pruebas no ejecutadas explícitamente.

## Resultado
**CERRADA — C3.043.** Índice de 1048 caracteres; cinco partes de 15691, 15943, 15775, 15835, 6143 caracteres. Siguiente: Fase B-2, partes históricas 01–07.