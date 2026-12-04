# Auditoría — AUD-NG-393 / Recuperación de Otros — C3.074

**Prioridad:** P0 (integridad del plan)  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `ab2e90ce53c206b3c1d5d1ffd46867a61d549de5`  
**Fuente histórica:** `6644610a62551c1327e8665103f3698ea85ffb7e`

## 1. Hallazgo verificado
- Snapshot original de Otros: 1,627,498 caracteres, 702 bloques de tarea, 685 IDs únicos y 17 repeticiones.
- Snapshot actual: 11,220 caracteres, 5 bloques e IDs únicos.
- Intersección: 3; actual-only: 2; original-only: 682.
- El registro C1.964 establece 671 IDs faltantes en Otros. El delta bruto de 682 no se equipara a 671: 11 casos quedan sujetos a comparación con Plan Maestro y otros departamentos.

## 2. Implementación de esta unidad
- Se archivó el snapshot original completo en 103 segmentos contiguos bajo `pendientes/Otros/Original_legacy/`.
- Índice de fuente: `pendientes/Otros/Original_legacy.md` (6,128 caracteres).
- Se conservó el snapshot actual íntegro en `pendientes/Otros/Actualizaciones_Ciclo3.md` (11,600 caracteres).
- `pendientes/Otros/Pendientes.md` pasa a ser índice de ambas fuentes; no se descartan variantes actuales.
- Concatenación local de los 103 segmentos: exacta.

## 3. Pruebas
- **PASS:** igualdad exacta `parts.join("") === original`.
- **PASS:** todos los segmentos bajo 20,000 caracteres; máximo 16,000.
- **PASS:** IDs y conteos extraídos de ambos snapshots; intersección y diferencias calculadas.
- **NOT RUN:** reconciliación con Plan Maestro y los otros seis backlogs; es la siguiente unidad.
- **NOT RUN:** pruebas de código/Node/CLI/Actions; unidad de recuperación documental.

## 4. Resultado
**PARCIAL — C3.074.** Fuente original recuperada y preservada; AUD-NG-393 permanece ABIERTA. Siguiente: conciliación de los 682 candidatos de Otros contra Plan Maestro y otros departamentos.
