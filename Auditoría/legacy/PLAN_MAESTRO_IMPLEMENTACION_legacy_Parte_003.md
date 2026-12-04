<!-- Plan Maestro original; parte 003/071; offsets Unicode [32664,41922); contenido original contiguo. -->

| Área consumidora | Debe existir antes | Razón |
|---|---|---|
| Secretaría / admisiones | Identidad, IDs, catálogos, expedientes, workflows | Alta y seguimiento confiables |
| Matrícula y expediente | Catálogo curricular, oferta, relaciones familiares, integridad | Evitar expedientes y matrículas huérfanas |
| Planificación docente | Estructura académica, asignaciones, calendario, recursos y contratos | Resolver carga y conflictos reales |
| Asistencia y calificaciones | Matrícula, asignaciones vigentes, permisos, períodos y bitácora | Integridad académica y trazabilidad |
| Contabilidad estudiantil | Matrícula/servicios, políticas tarifarias versionadas, identidad | Cargos correctos por período y persona |
| Nómina | Contratos, vigencias, asistencia, novedades y políticas legales | Cálculo salarial individual y auditable |
| Documentos y firmas | Identidad, permisos, almacenamiento, hash, eventos y notificaciones | Custodia y evidencia verificable |
| Portal familiar | Relaciones familiares verificadas, permisos por estudiante y APIs | Evitar exposición cruzada |
| Biblioteca / transporte | Usuarios, expedientes, catálogos, inventario y reglas de cobro | Operación complementaria segura |
| Informes directivos | Fuentes canónicas, proyecciones mínimas y snapshots | Indicadores reales y comparables |

## 6. Reglas para ordenar tareas dentro de cada fase

1. Primero se satisfacen dependencias explícitas de la tarea; después dependencias de arquitectura y de integración.
2. Un P0 de seguridad/datos bloquea los módulos afectados. Una etiqueta P0 no permite saltarse una dependencia técnica.
3. Los 198 órdenes explícitos se mantienen dentro de su iniciativa. No se mezclan números de orden de familias distintas.
4. Si dos tareas comparten un servicio, esquema o contrato, se ordenan por el componente propietario y se evita la edición concurrente.
5. Se pueden ejecutar en paralelo subflujos funcionales independientes únicamente después de aprobar las capas compartidas y sus contratos.
6. Las tareas de prueba acompañan a cada implementación. PM-08 no sustituye las pruebas de las fases anteriores.
7. Las ampliaciones de criterios (por ejemplo, TAREA-10/TAREA-13) se incorporan a su tarea madre; no se implementan como duplicados.
8. Los registros de encabezado/agrupación sin requisitos propios no son tareas ejecutables independientes.
9. Cada tarea sigue el ciclo continuo de `Normas_Desarollo.md`; inspección, implementación, pruebas y correcciones se dimensionan según el riesgo. No se exige repetir fases completas.
10. Publicar commits por unidades coherentes y recuperables; los checkpoints se registran en hitos, pausas, transferencias o antes de operaciones de riesgo.

### 6.1 Algoritmo obligatorio para seleccionar la siguiente tarea

La secuencia PM-00 → PM-09 es el orden recomendado de capas y dependencias, no una barrera administrativa absoluta. Se puede avanzar en cualquier tarea cuyo alcance sea técnicamente independiente y seguro, aunque existan tareas o documentos pendientes en fases anteriores. No se omiten prerrequisitos técnicos reales ni controles de seguridad/integridad.

Dentro de la fase PM activa, el agente debe construir y respetar una cola de ejecución con este procedimiento, antes de escoger una tarea:

1. **Filtrar por fase y estado:** considerar únicamente IDs de la fase activa cuyo estado esté Pendiente o Bloqueado por una causa ya resuelta. Excluir encabezados, ampliaciones sin requisitos independientes y tareas reclasificadas como no ejecutables.
2. **Resolver prerrequisitos:** leer todas las dependencias del requisito original en la ruta exacta indicada en la última columna del registro maestro. Contrastar el estado real de cada dependencia con el código, las pruebas, el backlog y sus evidencias; no confiar solo en etiquetas de estado.
3. **Orden topológico proporcional:** una tarea solo espera las dependencias obligatorias que sean prerrequisitos técnicos demostrables para su alcance. Clasificar cada relación como obligatoria, condicional o informativa. Si hay ciclos, referencias ambiguas o dependencias sin ID, aislar el subflujo seguro y continuar con trabajo independiente; bloquear únicamente la operación que realmente necesite la relación no resuelta. Registrar el triage sin paralizar el resto del plan.
4. **Desempate entre tareas elegibles:** aplicar, en este orden: (a) riesgo de seguridad/integridad y severidad; (b) prioridad P0, P1, P2, P3; (c) orden local explícito dentro de la misma iniciativa; (d) menor número de dependencias consumidoras desbloqueadas; (e) ID alfanumérico únicamente como último desempate estable. Ningún desempate permite violar una dependencia.
5. **Trazabilidad:** registrar el ID/requisito, fase, alcance y dependencias relevantes en el expediente o checkpoint del hito. No exigir checkpoint antes de cada tarea o subpaso.
6. **Cambio de orden:** si la auditoría demuestra que otra tarea debe precederla, actualizar el plan de forma aditiva con IDs afectados, dependencias antes/después y evidencia. No reordenar solo por conveniencia.
7. **Paralelismo:** solo se permite entre tareas sin dependencias entre sí y que no compartan archivos, servicio, esquema, catálogo, contrato ni fuente de verdad susceptible de edición concurrente. Debe existir aislamiento de pruebas y un responsable por recurso compartido.

La tabla de la sección 9 se agrupa estrictamente por fase PM y añade una ruta exacta por cada ID. La posición de la fila facilita la consulta, pero no sustituye el análisis topológico de dependencias ni convierte una tarea bloqueada en elegible.

## 7. Primer orden de trabajo recomendado

El nuevo ciclo comienza por la base del portal existente, sin reiniciar componentes que ya cumplan ni bloquear tareas independientes por triage documental:

1. **PM-00A — Fundación del portal:** TASK-047 (consola de Desarrollador y registro de servicios por rol); TASK-004 (UI de puestos/responsabilidades); conservar F16-TASK01 como origen y no duplicar implementación. TASK-505 se ejecuta cuando se recupere su bloque original completo.
2. **PM-00T — Inventario y triage:** reconciliar IDs faltantes mediante AUD-NG-385 y continuar TASK-637/638/639 solo en alcances sin evidencia vigente.
3. **PM-01:** identidad, autorización por rol/ámbito, privacidad y separación institucional.
4. **PM-02:** IDs canónicos, fuentes de verdad, propiedad de escritura, esquemas y contratos.
5. **PM-03:** integraciones interservicio, eventos, idempotencia y workflows.
6. **PM-04:** migración/importación y preservación de datos.
7. **PM-05:** servicios funcionales por área institucional.
8. **PM-06:** documentos, formularios, firmas y trámites.
9. **PM-07:** portales, experiencia, paneles y analítica.
10. **PM-08:** pruebas integrales, resiliencia y observabilidad.
11. **PM-09:** piloto, cutover y retiro controlado de legado.

Las dependencias explícitas de cada tarea se vuelven a comprobar antes de implementarla; una discrepancia documental no bloquea trabajo independiente del portal.

## 8. Criterios de avance y control del plan

- Estado operativo permitido: Pendiente, En ejecución, Bloqueada, Completada.
- «Completada» significa implementación de todos los requisitos de la tarea, verificaciones técnicas internas aplicables, autoauditoría, Code Review interno aprobado, evidencia y actualización del registro. No requiere aprobación del usuario ni certificación funcional beta. Las pruebas integrales beta se controlan separadamente en `docs/testing/PRUEBAS_FUNCIONALES_BETA.md`.
- Una tarea solo se marca Bloqueada si existe un prerrequisito técnico, dato real o autorización externa imprescindible para su alcance. Registrar la causa y el subalcance afectado; continuar cualquier trabajo independiente. No convertir una dependencia informativa o documental en bloqueo.
- El plan se actualiza de forma aditiva al resolver dependencias, descubrir nuevas tareas o cambiar el orden por evidencia. Nunca se borran requisitos originales.
- La trazabilidad del cambio debe llegar desde el ID de tarea y hallazgo de origen hasta archivos, funciones, pruebas, commit y checkpoint.
- Los archivos de backlog departamental son el índice operativo para seleccionar trabajo dentro de esta etapa. Los archivos históricos `Pendientes.md` y `completadas.md` no se reescriben como parte de la ejecución de este plan; se consultan únicamente cuando la trazabilidad histórica de una tarea lo exija.
- El plan no autoriza cambios funcionales no solicitados, omitir prerrequisitos técnicos reales ni escribir en la rama base. La secuencia de fases es orientativa y los commits siguen NDASC v1.0.

## 9. Registro maestro por tarea

Cada fila conserva el ID original, la fase/orden PM y la **ruta exacta donde se encuentran los requisitos completos**. El campo «Orden PM» hace explícita la secuencia de fases (PM-00 → PM-09); no debe confundirse con un ordinal global de ejecución. Dentro de cada fase, la tarea siguiente se determina aplicando el algoritmo de precedencias de la sección 6.1, no por orden alfabético ni por posición visual de la fila. «Orden local» conserva el orden explícito original de la iniciativa, cuando existe. «Dependencias» reproduce un extracto; el requisito íntegro permanece en el archivo de la última columna.

