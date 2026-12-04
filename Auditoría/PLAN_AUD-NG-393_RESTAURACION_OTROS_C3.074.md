# Plan — AUD-NG-393 / Restauración de fuente Otros — C3.074

**Auditoría:** `Auditoría/AUDITORIA_AUD-NG-393_RESTAURACION_OTROS_C3.074.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el snapshot de Otros desde el commit histórico C1.277.
2. Extraer IDs de encabezados de tarea de fuente original y snapshot actual.
3. Calcular intersección, diferencias y duplicados sin normalizar requisitos.
4. Particionar la fuente histórica en segmentos contiguos de hasta 16,000 caracteres.
5. Verificar reconstrucción exacta.
6. Conservar el snapshot actual íntegro como variante de ciclo 3.
7. Publicar fuente, índices y checkpoint en un commit atómico.

## Criterios de aceptación de esta unidad
- Fuente original íntegra y reconstruible.
- Todos los archivos creados bajo 20,000 caracteres.
- Variantes actuales preservadas sin duplicarlas como tareas nuevas.
- La diferencia de 11 no se resuelve por suposición; queda explícitamente pendiente de comparación global.

## Continuidad
Siguiente: extraer el inventario de IDs del Plan Maestro y de los otros seis backlogs; determinar cuáles 682 candidatos corresponden exactamente a los 671 ausentes de C1.964 y documentar los 9 IDs actuales no indexados.
