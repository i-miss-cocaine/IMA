# Backlog departamental consolidado

**Corte de migración:** 2026-11-09  
**Estado:** etapa 1 consolidada. Las tareas de estos archivos quedan pendientes de ejecución y verificación.

## Inventario migrado

Se consolidaron **1.346 tareas únicas** a partir de:

- **219** archivos de informes, planes y bitácoras de `AUDITORIAS/`.
- `Pendientes.md`: tareas con ID, marcadas y no marcadas como completadas, además de registros `AUD-NG` accionables.
- `completadas.md`: todas las tareas identificadas.
- Los seis archivos departamentales que ya existían en esta carpeta.

Los registros con el mismo identificador se reunieron en una sola tarea. Se conservaron las fuentes en comentarios HTML dentro de cada registro y se mantienen intactos los documentos originales.

## Distribución

| Departamento / perfil | Archivo | Tareas |
|---|---|---:|
| Dirección | `Dirección/Pendientes.md` | 145 |
| Secretaría | `Secretaria/Pendientes.md` | 194 |
| Contabilidad | `Contabilidad/Pendientes.md` | 184 |
| Docente | `Docente/Pendientes.md` | 129 |
| Estudiante | `Estudiante/Pendientes.md` | 7 |
| Padre | `Padre/Pendientes.md` | 13 |
| Otros | `Otros/Pendientes.md` | 674 |
| **Total** | | **1.346** |

## Reglas de esta migración

1. Todas las tareas se presentan como pendientes, sin marca `[X]` ni estado de completado.
2. Las tareas que comparten identificador se integran en un solo registro; no se mantienen como tareas separadas por aparecer en varias fuentes.
3. Se eliminan líneas de requisitos textualmente idénticas tras normalizar espacios y capitalización.
4. Se conservan los títulos originales alternativos y las formulaciones de requisitos que difieren; no se resumen, parafrasean ni descartan para forzar una deduplicación semántica no demostrada.
5. Cada tarea conserva sus identificadores, alcance, requisitos, criterios, dependencias, archivos, prioridades y referencias de origen disponibles.
6. La asignación se realiza por responsabilidad funcional principal. Se conserva la asignación previa cuando ya existía; las funciones dirigidas al portal/autoservicio familiar se agrupan en **Padre**; la infraestructura y las pruebas transversales se agrupan en **Otros**.
7. Los informes originales de auditoría, `Pendientes.md` y `completadas.md` se mantienen sin modificación como fuentes históricas. El estado operativo de las tareas migradas se controla desde estos archivos departamentales.

## Alcance y excepción expresa

Esta etapa ejecuta la instrucción específica de migrar también tareas marcadas como completadas desde `Pendientes.md` y todas las tareas de `completadas.md`. Para esta migración, esa instrucción específica prevalece sobre el flujo general descrito en la sección 3.4 de `METODOLOGIA_DESARROLLO.md`. No se está certificando que el código carezca de esas implementaciones; simplemente se reabren como pendientes para una revisión posterior.

## Control de calidad pendiente

La migración automática consolidó IDs y duplicados textuales exactos. La revisión semántica de requisitos con redacciones distintas debe hacerse sin eliminar formulaciones hasta confirmar que expresan exactamente el mismo requisito. Ninguna tarea se considera implementada por el hecho de haber sido migrada.


## Reconciliación de integridad C1.964 — ciclo 2

La cifra de migración de 1.346 tareas es histórica. En el HEAD de inicio del ciclo 2, la tabla del Plan Maestro contiene 1.350 IDs únicos, mientras los siete backlogs actuales contienen 687 IDs únicos. Se detectaron 672 IDs del plan sin bloque vigente: 671 asignados a `pendientes/Otros/Pendientes.md` y 1 a `pendientes/Docente/Pendientes.md`; además, 9 IDs actuales no aparecen en la tabla del plan. No se reconstruyen requisitos a partir de títulos. La recuperación íntegra queda registrada en **AUD-NG-393**. Hasta cerrar esa reconciliación, el inventario no se considera completo.


## Recuperación de integridad AUD-NG-393 — C3.074

- Fuente histórica de `Otros/Pendientes.md` recuperada desde commit C1.277 `6644610a62551c1327e8665103f3698ea85ffb7e`: 1,627,498 caracteres, 702 bloques, 685 IDs únicos y 17 repeticiones.
- Snapshot actual: cinco IDs; tres coinciden con la fuente histórica y dos son adiciones posteriores.
- Diferencia bruta: 682 IDs históricos no presentes en el archivo actual. C1.964 establece 671 ausentes asignados a Otros; los 11 casos adicionales quedan pendientes de conciliación contra Plan Maestro y los otros departamentos.
- Fuente original preservada en `Otros/Original_legacy.md` y sus segmentos; snapshot actual preservado en `Otros/Actualizaciones_Ciclo3.md`.
- No se declara recuperado el conjunto de 671 hasta completar la conciliación. Ningún requisito se inventa desde títulos.


## Recuperación de integridad AUD-NG-393 — C3.074

- Fuente histórica de `Otros/Pendientes.md` recuperada desde commit C1.277 `6644610a62551c1327e8665103f3698ea85ffb7e`: 1,627,498 caracteres, 702 bloques, 685 IDs únicos y 17 repeticiones.
- Snapshot actual: cinco IDs; tres coinciden con la fuente histórica y dos son adiciones posteriores.
- Diferencia bruta: 682 IDs históricos no presentes en el archivo actual. C1.964 establece 671 ausentes asignados a Otros; los 11 casos adicionales quedan pendientes de conciliación contra Plan Maestro y otros departamentos.
- Fuente original preservada en `Otros/Original_legacy.md` (103 segmentos); snapshot actual preservado en `Otros/Actualizaciones_Ciclo3.md`.
- No se declara recuperado el conjunto de 671 hasta completar la conciliación. Ningún requisito se inventa desde títulos.


## Conciliación C3.075 — AUD-NG-393
- Tabla vigente del Plan Maestro: 1,351 IDs únicos; backlogs actuales: 689 IDs únicos.
- 671 IDs de Otros faltantes, todos con bloque fuente localizable; crosswalk en `Otros/Recuperadas_671.md`.
- Docente: 129/129 presentes; el faltante histórico ya no está activo en el corte actual.
- Nueve IDs actuales no indexados: `TASK-685` a `TASK-693`; bloques exactos en `Auditoría/AUD-NG-393_ADENDA_9_IDS_C3.075.md`.
- 11 IDs legacy-only preservados; 2 IDs del Plan Maestro que no estaban en el snapshot original están en el snapshot actual.
- AUD-NG-393 sigue abierta por la discrepancia de conteos 1,346/1,350/1,351 y la trazabilidad del faltante Docente histórico.
