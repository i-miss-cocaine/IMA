  7. Permitir reconstruir los agregados de un período cuando se detecten inconsistencias (`rebuildAggregatedPeriodData`).
  8. Evitar duplicaciones al ejecutar varias veces un mismo proceso de agregación.
  9. Separar los agregados actuales de los históricos cerrados.
  10. Permitir consultar la fecha y el estado de actualización de cada agregado.
  11. Mantener la posibilidad de contrastar los resultados agregados con los registros originales para auditoría.
- **Cambios Necesarios:**
  - Incorporar las estructuras de almacenamiento para los indicadores agregados en hojas dedicadas.
  - Implementar procesos de consolidación programados mediante activadores Apps Script.
  - Integrar el diccionario de indicadores con el motor de agregación.
  - Incorporar mecanismos de actualización incremental ante eventos transaccionales.
  - Implementar controles de integridad y reconstrucción masiva.
  - Adaptar los informes para consultar agregados cuando sean adecuados y recurrir a datos transaccionales cuando necesiten detalle.
- **Comportamiento Esperado:**
  Los paneles y los informes históricos deben consultar preferentemente los datos agregados disponibles, evitando recorrer repetidamente todas las hojas transaccionales.
  Los informes detallados deben seguir permitiendo acceder a los registros originales cuando el usuario tenga autorización.
- **Criterios de Aceptación:**
  - [ ] Los agregados coinciden exactamente con los cálculos de referencia realizados sobre los registros fuente.
  - [ ] Ejecutar dos veces el mismo proceso de agregación no duplica valores.
  - [ ] Modificar un registro transaccional actualiza los agregados afectados según la estrategia definida.
  - [ ] Los períodos cerrados conservan inalterados sus resultados históricos agregados.
  - [ ] La reconstrucción de un período produce los mismos resultados que el cálculo original.
  - [ ] Cada agregado identifica su fecha de actualización y versión de fórmula.
  - [ ] Un agregado desactualizado no se presenta como vigente ante el usuario.
  - [ ] Los informes detallados siguen recuperando los registros individuales originales.
  - [ ] Las consultas habituales utilizan agregados cuando estos están disponibles y son compatibles con los filtros solicitados.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9231-9278; clave TASK-234; asignación única: Otros -->

---

<!-- ID: TASK-234 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T19.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-234] [P1] [Rendimiento y Cuotas - Optimización de Consultas, Paginación y Control de Cuotas GAS]
- **Hallazgo de origen:** criterio 7; falta de medición comparativa con/sin caché.
- **Severidad:** Media. **Objetivo:** disponer de métricas reproducibles para decidir TTL y demostrar el efecto de las cachés.
- **Acción ejecutable:** instrumentar hit/miss, edad, expiración, latencia, errores, cuotas e invalidaciones por clave/almacén; comparar rutas con y sin caché; exponer agregados por servicio y periodo sin registrar datos sensibles.
- **Archivos/módulos:** `js/persistence.js`; `js/api.js`; `backend/user-service/Code.gs`; bitácora de métricas/observabilidad.
- **Dependencias/riesgos:** TASK-062 para políticas efectivas; TASK-064 para panel de observabilidad; riesgo de métricas sin ventana temporal o con PII.
- **Alcance:** telemetría de caché; no usar mediciones sintéticas como prueba de consistencia.
- **Criterios de aceptación:** hit/miss y latencia por almacén/operación; frescura y expiración medibles; comparación con/sin caché reproducible; cuotas y fallos visibles; datos agregados y saneados; pruebas de exactitud de métricas.
- **Prioridad:** conservar la prioridad vigente de TASK-234. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; el informe indica que no existen métricas de hit/miss ni comparación con/sin caché.
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** DataMart (`F24-Task05`), catálogo de indicadores (`F24-Task02`), consultas de fuentes normalizadas (`F24-Task04`).
- **Capacidades Relacionadas:** F24-017, F24-002.
- **Problema Detectado:**
  Las consultas que recorren hojas con miles de filas pueden acercarse al límite de ejecución de Google Apps Script (6 minutos). La arquitectura necesita optimizar las operaciones y evitar que informes extensos bloqueen la generación de resultados.
- **Requisitos Funcionales:**
  1. Implementar paginación obligatoria para informes detallados extensos (`page`, `pageSize`, `totalPages`, `totalRecords`).
  2. Evitar recuperar columnas o registros que no sean necesarios para la consulta en memoria.
  3. Utilizar operaciones por lotes en lugar de lecturas celda por celda.
  4. Aprovechar los agregados precalculados del DataMart.
  5. Incorporar caché en memoria (`CacheService`) para consultas repetidas con parámetros equivalentes.
  6. Definir reglas estrictas de invalidación de caché cuando cambien los datos fuente subyacentes.
  7. Incorporar límites configurables para:
     - Registros por página.
     - Volumen máximo de exportación directa.
     - Duración de consultas en tiempo real.
     - Número de operaciones concurrentes con `LockService`.
  8. Identificar consultas pesadas que requieren procesamiento diferido o asíncrono.
  9. Registrar tiempos de respuesta y volumen de datos procesado en cada informe.
  10. Manejar fallos por cuotas o límites de ejecución sin entregar resultados incompletos como definitivos.
  11. Permitir que una consulta extensa pueda continuar mediante procesamiento por lotes cuando sea necesario.
- **Cambios Necesarios:**
  - Optimizar las consultas existentes de informes evitando llamadas redundantes a `getDataRange()`.
  - Incorporar paginación consistente en backend y controles de avance en la interfaz.
  - Integrar caché con el mecanismo de actualización de datos.
  - Utilizar procesamiento por lotes para grandes volúmenes.
  - Incorporar métricas de rendimiento por informe en bitácoras de auditoría.
  - Implementar control de errores y recuperación de consultas interrumpidas.
- **Comportamiento Esperado:**
  Los informes pequeños deben responder directamente. Los informes extensos deben utilizar paginación, agregación o procesamiento por lotes según su volumen.
  La interfaz debe mostrar claramente cuándo una consulta continúa procesándose y cuándo ha terminado.
- **Criterios de Aceptación:**
  - [ ] Recorrer todas las páginas devuelve todos los registros sin omisiones ni duplicaciones.
  - [ ] Los filtros aplicados se mantienen idénticos entre páginas consecutivas.
  - [ ] Las consultas repetidas con mismos parámetros reutilizan resultados válidos en caché.
  - [ ] Una modificación de los datos fuente invalida inmediatamente los resultados en caché.
  - [ ] Los informes extensos no dependen de una única ejecución que exceda los límites del servicio.
  - [ ] Los errores por cuotas se registran y presentan de manera controlada al usuario.
  - [ ] Se registran tiempos de respuesta y cantidades procesadas en los eventos de auditoría.
  - [ ] Las pruebas comparativas demuestran una mejora medible en tiempos de respuesta frente a las consultas originales.
- **Ampliación C1.26 / FASE2-T19:** Las operaciones de caché observadas no registran métricas de hit/miss, edad de entrada, invalidaciones, bytes almacenados ni latencia comparativa. Los mensajes de consola de `fetchApi` no constituyen telemetría de rendimiento ni permiten comparar consumo de cuotas.
- **Criterios adicionales:** Instrumentar métricas por servicio/clave/política sin registrar datos sensibles; ejecutar comparativas con caché fría, caliente y desactivada, midiendo latencia, lecturas/escrituras de Spreadsheet, consumo de cuotas, tamaño y consistencia tras mutaciones. Incorporar las métricas a los informes operativos.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9328-9389; clave TASK-237; asignación única: Otros -->

---

<!-- ID: TASK-237 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-17.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-237] [P1] [Exportación Universal - Exportador Universal de Informes CSV y XLSX con Seguridad Anti-Inyección]
- Exportar el mismo conjunto de datos, filtros, agrupaciones y métricas que entrega la consulta analítica; no reconstruir el reporte sumando tareas/exámenes heterogéneos en el navegador.
- Corregir el mapeo de columnas de `CalificacionesEstudiantes` usando encabezados/esquema real, no índices incompatibles (en particular, no interpretar `EsPublicada` como nota).
- Eliminar filas ficticias de estudiantes cuando la fuente no devuelve registros. Un reporte vacío debe informar ausencia de datos.
- Respetar permisos y ámbito también al generar/descargar; validar nuevamente el contexto del reporte y registrar actor, filtros, fecha y versión de definición.
- Generar REP-ACAD-01 y REP-ACAD-02 con reglas propias y comprobar que la exportación coincide con pantalla y endpoint.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Catálogo de informes (`F24-Task01`), permisos existentes, consultas optimizadas (`F24-Task06`).
- **Capacidades Relacionadas:** F24-013, F24-010.
- **Problema Detectado:**
  La exportación actual depende principalmente de la impresión del navegador mediante `window.print()`. Esto no proporciona archivos estructurados adecuados para análisis, procesamiento y reutilización de datos.
- **Requisitos Funcionales:**
  1. Incorporar exportación directa desde el servicio de informes en backend.
  2. Implementar como mínimo:
     - CSV estructurado con codificación UTF-8 y BOM para compatibilidad con Excel.
     - XLSX nativo generado en servidor o binario compatible.
  3. Mantener la impresión o generación PDF existente como opción complementaria.
  4. Exportar los datos resultantes de la consulta autorizada, conservando:
     - Filtros aplicados.
     - Período de referencia.
     - Encabezados descriptivos.
     - Ordenamiento vigente en pantalla.
     - Agrupaciones y jerarquías.
     - Totales y subtotales calculados.
     - Unidades de medida asociadas.
  5. Incorporar nombres de archivo estandarizados y descriptivos (ej. `Informe_Rendimiento_7mo_2026_2026-05-10.csv`).
  6. Permitir exportar informes completos o filtrados según selección del usuario.
  7. Gestionar grandes volúmenes mediante generación por lotes para evitar timeouts.
  8. Incorporar metadatos de generación:
     - Nombre del informe.
     - Fecha y hora de generación ISO.
     - Período consultado.
     - Usuario generador y rol operativo.
  9. Mantener los formatos numéricos y las fechas en estándares internacionales.
  10. Proteger la exportación contra fórmulas maliciosas en archivos CSV y XLSX (sanitización de prefijos `=`, `+`, `-`, `@` para prevenir CSV Injection).
  11. Evitar que se incluyan campos restringidos o confidenciales no autorizados.
  12. Registrar las exportaciones relevantes en la bitácora de auditoría institucional.
- **Cambios Necesarios:**
  - Incorporar un servicio de exportación reutilizable (`exportInstitutionalReportToFile`).
  - Adaptar los informes existentes para producir una estructura de datos exportable normalizada.
  - Implementar generación CSV con escapado seguro y XLSX.
  - Integrar botones de descarga directa en el visor modal actual (`modal-report-viewer`).
  - Incorporar controles de autorización estrictos en el servidor antes de generar archivos.
  - Implementar manejo de archivos temporales y limpieza periódica en Google Drive cuando corresponda.
- **Comportamiento Esperado:**
  El usuario podrá consultar un informe y descargar sus resultados en un formato adecuado para su uso posterior, sin depender de copiar tablas desde el navegador.
  Los archivos deben representar exactamente los datos que el usuario está autorizado a consultar.
- **Criterios de Aceptación:**
  - [ ] Los archivos CSV y XLSX contienen exactamente los mismos registros que la consulta original en pantalla.
  - [ ] Los filtros aplicados en pantalla se conservan reflejados en el archivo exportado.
  - [ ] Los encabezados, totales y subtotales se exportan correctamente.
  - [ ] Los caracteres especiales (tildes, eñes) se conservan intactos en UTF-8.
  - [ ] Los valores numéricos no se convierten incorrectamente en fechas o cadenas corruptas.
  - [ ] Las fórmulas potencialmente peligrosas en campos de texto se neutralizan ante inyección CSV.
  - [ ] Un usuario sin permiso de exportación no puede generar el archivo mediante una petición directa al backend.
  - [ ] La exportación no incluye información fuera del ámbito autorizado del usuario.
  - [ ] Los archivos grandes se generan mediante procesamiento controlado sin timeouts.
  - [ ] Los archivos generados pueden abrirse correctamente con Excel, LibreOffice y herramientas compatibles.
- **Estado:** [ ] Pendiente

- Incorporar exportación del informe analítico académico real para Dirección y Coordinación, con los mismos filtros/dimensiones que la consulta en pantalla.
- Exportar datos fuente/agrupaciones y metadatos de período, filtros, fecha de generación y usuario/rol; comprobar igualdad entre pantalla y archivo.
- No reutilizar como analítica la exportación docente que suma tareas/exámenes ni aceptar un archivo con extensión/formato no coincidente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9643-9717; clave TASK-246; asignación única: Otros -->

---

<!-- ID: TASK-240 | Fuentes: Pendientes.md -->
### [ ] [TASK-240] BLOQUE 4. Gestión institucional, objetivos y alertas


---

<!-- ID: TASK-242 | Fuentes: Pendientes.md -->
### [ ] [TASK-242] BLOQUE 5. Analítica institucional avanzada


---

<!-- ID: TASK-243 | Fuentes: Pendientes.md -->
### [ ] [TASK-243] BLOQUE 6. Validación, regresión y conservación de capacidades existentes


---

<!-- ID: TASK-244 | Fuentes: Pendientes.md -->
### [ ] [TASK-244] P1 — PRIORIDAD ALTA


---

<!-- ID: TASK-246 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-246] [P1] [Rendimiento y Volumen - Procesamiento Fraccionado de Importaciones Masivas]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - Hojas `AuditoriaMigraciones`, `BloquesImportacionLotes`
  - Servicios de Google Apps Script
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Expuestas:** F25-002, F25-003, F25-004, F25-005 y F25-015.
- **Capacidades Relacionadas:** F25-019, F25-002, F25-005.
- **Problema que Resuelve:**
  Las importaciones se ejecutan dentro de una solicitud `doPost`. Los archivos con más de 1,000 registros pueden acercarse al límite de tiempo de ejecución de Apps Script (6 minutos), provocar interrupciones y dejar operaciones incompletas. La solución no debe limitarse a reducir la cantidad de filas admitidas, sino permitir procesar grandes importaciones mediante bloques controlados, con persistencia del avance y recuperación.
- **Requisitos Funcionales:**
  1. Implementar un mecanismo de procesamiento por lotes (`batch processing`).
  2. Creación de la importación:
     - Generar un identificador único de importación (`importacionId`).
     - Registrar el archivo y su origen.
     - Guardar el perfil de mapeo utilizado.
     - Registrar la cantidad de registros detectados.
     - Ejecutar la validación previa.
     - Crear un resumen de registros válidos, inválidos y duplicados.
     - Preparar los bloques de procesamiento.
     - Conservar una referencia al archivo original o representación persistente para reanudar.
  3. Procesamiento por bloques:
     - Utilizar bloques configurables, con un tamaño inicial de referencia de 200 registros.
