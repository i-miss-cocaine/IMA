     - El tamaño debe poder ajustarse según el tiempo real de procesamiento y límites de cuota.
     - Cada bloque debe registrar: `importacionId`, número de bloque, rango de registros, cantidad procesada, cantidad correcta, cantidad fallida, fecha de inicio/fin, estado y último registro confirmado.
  4. Continuación y recuperación:
     - Si la ejecución termina por tiempo, cuota o fallo temporal, conservar el avance confirmado.
     - Identificar los bloques pendientes.
     - Reanudar desde el último punto seguro sin duplicar registros ya aplicados.
     - Registrar el motivo de la interrupción.
     - Permitir consultar el estado y avance de la importación.
     - Evitar que dos ejecuciones procesen simultáneamente el mismo bloque con `LockService`.
  5. Estados de importación:
     - `Preparada`
     - `Validando`
     - `Pendiente de procesamiento`
     - `En ejecución`
     - `Completada`
     - `Completada con errores`
     - `Interrumpida`
     - `Fallida`
     - `Cancelada`
- **Cambios Necesarios:**
  1. Separar la preparación de una importación de su procesamiento definitivo en el backend.
  2. Implementar almacenamiento persistente del estado de cada importación en `BloquesImportacionLotes`.
  3. Dividir los registros en bloques de tamaño configurable.
  4. Incorporar procesamiento reanudable mediante llamadas secuenciales o triggers.
  5. Implementar protección frente a ejecuciones simultáneas con candados atómicos.
  6. Incorporar control de idempotencia por registro individual.
  7. Integrar el avance con `AuditoriaMigraciones`.
  8. Incorporar endpoint de consulta de progreso (`getImportProgress`).
  9. Permitir identificar y recuperar bloques fallidos.
  10. Optimizar las operaciones de lectura y escritura para utilizar procesamiento por lotes.
- **Comportamiento Esperado:**
  Una importación grande debe poder continuar a través de varias ejecuciones sin exigir que todo el procesamiento termine dentro de una sola solicitud.
  El usuario debe poder consultar el progreso y conocer cuántos registros se han procesado, cuántos faltan y cuántos presentan errores.
  Una interrupción no debe provocar duplicación de registros ni pérdida del avance confirmado.
- **Criterios de Aceptación:**
  - [ ] Procesar exitosamente un archivo de 100 registros en un solo bloque.
  - [ ] Procesar exitosamente un archivo de 1,000 registros fraccionado en bloques de 200.
  - [ ] Procesar archivos de mayor volumen en un entorno controlado verificando estabilidad.
  - [ ] Comprobar que los bloques se ejecutan en el orden secuencial esperado.
  - [ ] Interrumpir deliberadamente una importación y verificar que puede reanudarse desde el último bloque completado.
  - [ ] Repetir una solicitud de continuación y comprobar que no duplica registros ya importados.
  - [ ] Intentar ejecutar dos procesos concurrentes sobre el mismo bloque y verificar la protección de exclusión mutua.
  - [ ] Comprobar que los bloques completados conservan su estado inalterado.
  - [ ] Verificar que los errores de un bloque no ocultan ni invalidan los resultados de los bloques exitosos.
  - [ ] Comprobar que la importación termina con un resumen coherente de totales.
  - [ ] Medir tiempos de ejecución y uso de cuotas confirmando márgenes de seguridad.
  - [ ] Verificar que las operaciones no exceden los límites de ejecución sin una estrategia de continuación.
  - [ ] Comprobar que una importación cancelada no continúa ejecutándose automáticamente.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9718-9789; clave TASK-247; asignación única: Otros -->

---

<!-- ID: TASK-247 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-247] [P1] [Sincronización - Sincronización y Reconciliación de Información entre Sistemas]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - Hojas `AuditoriaMigraciones`, `CatalogoSpreadsheets`, `SincronizacionFuentesLogs`
- **Estado de Partida:** Implementación parcial.
- **Dependencias Expuestas:** F25-001, F25-004, F25-007 y F25-015.
- **Capacidades Relacionadas:** F25-014, F25-007, F25-015.
- **Problema que Resuelve:**
  La plataforma registra importaciones y operaciones, pero no dispone de un mecanismo completo de reconciliación bidireccional automática. La existencia de conexiones con fuentes externas no garantiza que los cambios realizados en ambos sistemas se mantengan consistentes.
- **Requisitos Funcionales:**
  1. Implementar un mecanismo de reconciliación que permita comparar los registros internos con los de una fuente externa autorizada.
  2. Identificación persistente de registros:
     - Identificador interno.
     - Identificador externo.
     - Fuente de origen.
     - Fecha de última sincronización.
     - Fecha de última modificación conocida.
     - Estado de sincronización.
     - Versión o referencia de la última operación.
     - No utilizar el nombre del estudiante o de otra entidad como única referencia.
  3. Comparación de datos:
     - Identificar registros nuevos en el origen.
     - Identificar registros nuevos en la plataforma.
     - Identificar registros modificados.
     - Identificar registros sin cambios.
     - Identificar registros eliminados externamente.
     - Identificar registros con conflictos.
     - Identificar registros que no pueden asociarse.
  4. Autoridad de los datos:
     - Definir qué sistema tiene autoridad sobre cada campo configurable por entidad y campo.
     - Ejemplo: la plataforma es fuente principal de expedientes; fuente externa es principal de cobros de banco; ciertos campos requieren actualización manual.
  5. Resolución de conflictos:
     - Detectar discrepancias e identificar el valor de cada fuente.
     - Aplicar la regla de autoridad definida.
     - Solicitar revisión manual cuando no exista una regla segura.
     - Registrar la decisión en bitácora.
     - La eliminación externa no debe borrar automáticamente un expediente interno; aplicar políticas de baja histórica y conservación.
  6. Ejecución y recuperación:
     - Permitir sincronización manual y programada autorizada.
     - Registrar el último punto sincronizado (timestamp/token).
     - Detectar cambios incrementales desde la última ejecución sin reprocesar registros sin cambios.
     - Permitir reanudar operaciones interrumpidas.
- **Cambios Necesarios:**
  1. Definir identificadores externos persistentes en los esquemas de datos.
  2. Incorporar hoja `SincronizacionFuentesLogs` para seguimiento de sincronizaciones.
  3. Implementar función de comparación y detección de diferencias (`reconcileExternalSourceData`).
  4. Incorporar reglas de autoridad por fuente y campo.
  5. Implementar resolución de conflictos con cola de revisión manual.
  6. Integrar los resultados con `AuditoriaMigraciones`.
  7. Incorporar consultas de diferencias pendientes en la interfaz administrativa.
  8. Incorporar mecanismos de sincronización incremental cuando el servicio externo los soporte.
- **Comportamiento Esperado:**
  La plataforma debe poder determinar qué información cambió, dónde cambió y qué acción corresponde ejecutar.
  No debe sobrescribir datos internos de manera indiscriminada ni asumir que la información externa siempre es más reciente o más confiable.
- **Criterios de Aceptación:**
  - [ ] Sincronizar registros nuevos desde una fuente externa de forma fluida.
  - [ ] Detectar modificaciones externas e incorporarlas según reglas de autoridad.
  - [ ] Detectar modificaciones internas y no sobrescribirlas por error.
  - [ ] Probar cambios simultáneos en ambos sistemas y verificar detección de conflicto.
  - [ ] Verificar que los conflictos se resuelven según las reglas de autoridad configuradas.
  - [ ] Probar registros eliminados externamente y verificar que se marcan para baja sin borrado físico.
  - [ ] Comprobar que una sincronización repetida no genera registros duplicados.
  - [ ] Interrumpir una sincronización y comprobar que puede reanudarse desde el último punto.
  - [ ] Verificar que cada cambio conserva su fuente, fecha y usuario en auditoría.
  - [ ] Comprobar que los registros pendientes de revisión se identifican y presentan en panel.
  - [ ] Verificar que todas las operaciones quedan registradas en la bitácora.
  - [ ] Comprobar que las fuentes sin permisos de escritura no reciben actualizaciones indebidas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9907-9965; clave TASK-251; asignación única: Otros -->

---

<!-- ID: TASK-250 | Fuentes: Pendientes.md -->
### [ ] [TASK-250] P1 — PRIORIDAD ALTA


---

<!-- ID: TASK-251 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-07.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-251] [P1] [Recuperación Granular - Centro de Restauración Granular por Hojas, Entidades y Conjuntos Relacionados]
- Permitir seleccionar hojas o entidades relacionadas para restauración parcial, manteniendo integridad referencial.
- Evitar el borrado indiscriminado de hojas completas cuando la operación solicitada sea parcial.
- Presentar los conflictos entre datos respaldados y datos posteriores a la copia, con una resolución explícita antes de escribir.
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - Hojas de respaldo JSON en Drive, `RegistroEventos`, `HistorialRestauraciones`
- **Subcapacidades Relacionadas:** F27-003, F27-004.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Motor de respaldos, checksum SHA-256 y protección histórica de calificaciones (`preserveHistoricGrades`).
- **Problema que Resuelve:**
  El motor de respaldos y restauración ya permite crear copias JSON, calcular checksum SHA-256, consultar respaldos y ejecutar restauraciones protegidas mediante confirmación obligatoria `RESTORE-CONFIRMED`. También incorpora protección que conserva calificaciones oficiales. Sin embargo, la restauración opera sobre el conjunto completo de hojas del respaldo y no permite seleccionar de manera controlada una tabla o un grupo de entidades específico (`targetSheets`), limitando la recuperación puntual ante corrupciones aisladas sin sobrescribir información reciente de otras áreas.
- **Requisitos Funcionales:**
  1. Selección granular de restauración por parámetro `targetSheets`:
     - Permitir restaurar todas las hojas, una hoja específica (ej. `targetSheets: ["AsignacionesDocentes"]`), varias hojas seleccionadas o un conjunto lógico de entidades relacionadas.
     - Validar que los nombres de hoja existan en el respaldo y en la estructura actual.
     - Una selección vacía no debe interpretarse jamás como restauración total.
  2. Catálogo y previsualización de elementos recuperables:
     - Consultar contenido del respaldo: nombre de hoja, cantidad de filas, encabezados, versión, checksum y dependencias.
     - Vista previa antes de confirmar mostrando registros a recuperar, registros a conservar, posibles conflictos y diferencias de estructura.
  3. Estrategias de restauración configurables:
     - Reemplazo controlado (sustituir contenido de la hoja autorizada).
     - Fusión (`merge`) basada en identificadores estables sin depender de posición de filas.
     - Recuperación de registros eliminados.
  4. Análisis y advertencia de dependencias entre hojas:
     - Identificar dependencias relacionales (ej. Asignaciones relacionadas con Docentes y Asignaturas; Matrículas con Estudiantes).
     - Advertir si una restauración aislada dejará referencias huérfanas antes de confirmar.
  5. Preservación innegociable de calificaciones históricas oficiales:
     - Mantener `preserveHistoricGrades: true` sobre `CalificacionesEstudiantes` y `RecuperacionesEstudiante`, fusionando notas vivas con el respaldo para no perder calificaciones asentadas con posterioridad.
  6. Integridad criptográfica previa:
     - Validar checksum SHA-256 del archivo JSON antes de procesar; rechazar copias corruptas o adulteradas.
  7. Respaldo de seguridad previo obligatorio:
     - Antes de modificar datos, generar automáticamente una copia de seguridad de las hojas que serán afectadas; si falla la creación de la copia previa, abortar la restauración.
  8. Recuperación ante restauraciones interrumpidas y auditoría:
     - Registrar avance por hoja para permitir reanudar o revertir mediante el respaldo previo.
     - Registrar en `HistorialRestauraciones`: usuario, fecha, archivo respaldo, hojas restauradas, estrategia, registros recuperados/preservados y confirmación administrativa.
- **Cambios Necesarios:**
  - Ampliar `restoreSystemBackup` en `academic-service` para recibir y procesar `targetSheets` y `restoreStrategy`.
  - Incorporar validación de dependencias relacionales en `developer-service`.
  - Implementar generador de respaldo previo automático antes de aplicar cambios.
  - Incorporar vista previa estructurada en el centro de recuperación.
  - Mantener intactas las validaciones de checksum SHA-256 y el código `confirmCode: "RESTORE-CONFIRMED"`.
- **Comportamiento Esperado:**
  Un administrador autorizado puede seleccionar una o varias hojas y recuperar su información sin sobrescribir innecesariamente las demás fuentes. Antes de ejecutar, conoce el alcance real de la operación y cuenta con respaldo previo automático.
- **Criterios de Aceptación:**
  - [ ] Es posible seleccionar una hoja específica del respaldo (ej. `targetSheets: ["AsignacionesDocentes"]`) y restaurarla aisladamente.
  - [ ] Las hojas no seleccionadas en `targetSheets` permanecen 100% intactas sin modificación de datos.
  - [ ] Una selección de hojas inválida o vacía es rechazada antes de modificar cualquier información.
  - [ ] La vista previa identifica con exactitud los elementos y filas que serán modificados.
  - [ ] Las dependencias obligatorias se identifican y advierten antes de ejecutar la restauración.
  - [ ] El checksum SHA-256 del archivo de respaldo se valida obligatoriamente antes de abrirlo.
  - [ ] Un archivo de respaldo corrupto o modificado es rechazado inmediatamente.
  - [ ] La protección de calificaciones históricas oficiales se mantiene activa e inalterable.
  - [ ] Se genera un respaldo de seguridad previo automático de las hojas afectadas antes de escribir.
  - [ ] Si la creación del respaldo previo falla, la restauración se cancela automáticamente.
  - [ ] La operación queda completamente documentada en el historial de auditoría con cantidades de registros afectados.
  - [ ] Un usuario sin rol `Administrador` o `Desarrollador` no puede ejecutar restauraciones.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9966-10023; clave TASK-252; asignación única: Otros -->

---

<!-- ID: TASK-252 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-27.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-252] [P1] [Telemetría y Rendimiento - Telemetría Continua y Panel Unificado de Rendimiento por Servicio y Endpoint]
- **Tipo:** tarea existente ampliada.
- **Hallazgo:** falta medición de duración de operaciones habituales y evidencia cuantitativa de fluidez.
- **Objetivo/acción:** instrumentar operaciones frecuentes, definir métricas/umbrales reproducibles y registrar resultados sin payloads sensibles.
- **Archivos:** telemetría compartida, js/ui-common.js, js/api.js y operaciones seleccionadas.
- **Dependencias:** política de privacidad/retención y observabilidad.
- **Alcance:** rendimiento percibido; no sustituye benchmarks de tablas.
- **Criterios:** operaciones seleccionadas con métricas reproducibles; percentiles/umbrales definidos; sin datos sensibles; mediciones escritorio/móvil.
- **Prioridad/estado:** conservar TASK-252.
- **Evidencia:** pendiente.
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
