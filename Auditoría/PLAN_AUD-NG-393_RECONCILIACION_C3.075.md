# Plan — AUD-NG-393 / Conciliación global — C3.075

## Secuencia
1. Extraer las filas ID/departamento de la tabla vigente del Plan Maestro.
2. Extraer IDs de los siete snapshots actuales de backlog.
3. Calcular diferencias por departamento y verificar el faltante histórico Docente.
4. Comparar los 676 IDs de Otros del Plan Maestro contra el snapshot original C1.277.
5. Construir el mapa de 671 IDs a segmentos de fuente íntegra.
6. Conservar los nueve bloques actuales no indexados en una adenda literal.
7. Actualizar índices de Otros y Plan Maestro sin reescribir los snapshots originales.

## Criterios
- 671 IDs de Otros con bloque fuente identificable: PASS.
- 9 IDs actuales no indexados preservados con bloques completos: PASS.
- Docente sin IDs del Plan Maestro ausentes en el corte actual: PASS.
- 11 IDs históricos fuera del Plan Maestro preservados sin promover: PASS.
- Diferencia de conteo 1,346/1,350/1,351 explicada y documentada: PENDIENTE.

## Continuidad
Auditar las cinco filas de diferencia del inventario del Plan Maestro y recuperar el commit que cerró el faltante Docente histórico. No cerrar AUD-NG-393 hasta documentar ambas evidencias.
