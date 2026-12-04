  - [ ] Crear una solicitud y verificar que se despachan los avisos al asignado.
  - [ ] Aprobar y rechazar una etapa y verificar las notificaciones resultantes.
  - [ ] Simular un error de envío y comprobar que se encola para reintento.
  - [ ] Comprobar que no se envían notificaciones duplicadas ante reintentos.
  - [ ] Verificar que los destinatarios no reciben información ajena a sus permisos de acceso.
- **Estado:** [ ] Pendiente

---
---
### [TASK-228] [F23-Task16] [P1] [Seguridad y Roles - Delegación Temporal de Aprobaciones Integrada con los Workflows]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task01`, `F23-Task09`.
- **Capacidades Relacionadas:** F23-007.
- **Problema Detectado:**
  Existe una implementación parcial de delegación, pero no se ha integrado de manera completa con las asignaciones y etapas activas de los procesos.
- **Requisitos Funcionales:**
  1. Permitir delegar temporalmente responsabilidades de aprobación por ausencia o vacaciones.
  2. Definir fecha y hora de inicio y finalización de la delegación.
  3. Permitir establecer el alcance por tipo de operación, monto o departamento.
  4. Identificar al responsable titular original y al usuario delegado.
  5. Validar que el delegado tenga los permisos institucionales necesarios para asumir la responsabilidad.
  6. Aplicar la delegación a las etapas pendientes correspondientes en la bandeja unificada.
  7. Registrar las decisiones tomadas por el delegado diferenciando claramente su identidad de la responsabilidad titular.
  8. Permitir revocar anticipadamente una delegación activa.
  9. Impedir que una delegación vencida continúe autorizando decisiones.
  10. Evitar delegaciones circulares o en cascada no autorizadas.
  11. Permitir configurar si la delegación incluye tareas ya asignadas o solamente tareas nuevas.
- **Comportamiento Esperado:**
  Durante una ausencia autorizada, las aprobaciones podrán continuar sin necesidad de modificar manualmente cada proceso configurado.
- **Criterios de Aceptación:**
  - [ ] Crear una delegación temporal con rango de fechas.
  - [ ] Comprobar la transferencia de autorizaciones a la bandeja del delegado.
  - [ ] Intentar delegar a un usuario sin privilegios suficientes y verificar el rechazo.
  - [ ] Revocar anticipadamente la delegación y comprobar el cese inmediato de privilegios.
  - [ ] Verificar que tras expirar la fecha fin, el delegado ya no puede autorizar trámites.
  - [ ] Consultar el historial de decisiones y comprobar que se identifican tanto el titular como el delegado.
- **Estado:** [ ] Pendiente

---
---
### [TASK-229] [F23-Task17] [P1] [Ciclo de Vida de Trámites - Devolución, Rechazo y Corrección Controlada de Trámites]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `SolicitudesTramites`, `RevisionesDecisionesTramite`, `F23-Task01`, `F23-Task07`.
- **Capacidades Relacionadas:** F23-018, F23-014.
- **Problema Detectado:**
  Las devoluciones están implementadas parcialmente y las observaciones no siempre son obligatorias.
- **Requisitos Funcionales:**
  1. Exigir una justificación obligatoria en devoluciones para corrección y rechazos definitivos.
  2. Diferenciar formalmente devolución para corrección (`DEVUELTO_CORRECCION`) de rechazo definitivo (`RECHAZADO`).
  3. Identificar los campos, anexos o documentos que deben corregirse cuando corresponda.
  4. Permitir que el solicitante corrija exclusivamente la información autorizada.
  5. Conservar la versión anterior de la solicitud antes de las correcciones.
  6. Registrar las modificaciones posteriores con trazabilidad de cambios.
  7. Permitir reenviar el trámite a revisión una vez completadas las correcciones.
  8. Determinar qué etapas deben repetirse después de una corrección según las reglas del flujo.
  9. Impedir modificaciones de campos reservados que no corresponden al solicitante.
  10. Notificar al solicitante las observaciones y acciones necesarias de corrección.
- **Comportamiento Esperado:**
  Una solicitud devuelta debe regresar al responsable correspondiente para su corrección, conservando las decisiones y observaciones anteriores.
- **Criterios de Aceptación:**
  - [ ] Intentar devolver una solicitud sin observaciones y comprobar que la operación es rechazada.
  - [ ] Devolver la solicitud con observaciones válidas y verificar el cambio de estado a `Requiere Corrección`.
  - [ ] Corregir la información requerida como solicitante y reenviar a revisión.
  - [ ] Verificar el historial de versiones y decisiones preservando los eventos previos.
  - [ ] Comprobar que las etapas se repiten o reanudan según las reglas configuradas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-230] [F23-Task18] [P1] [Ciclo de Vida de Trámites - Cancelación y Desistimiento de Solicitudes por el Solicitante]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `SolicitudesTramites`, `F23-Task01`, `F23-Task12`.
- **Capacidades Relacionadas:** F23-019.
- **Problema Detectado:**
  No existe una capacidad formal para que el solicitante retire un trámite cuando todavía es posible cancelarlo.
- **Requisitos Funcionales:**
  1. Permitir al solicitante gestionar el desistimiento o cancelación de un trámite propio.
  2. Definir en qué estados iniciales o intermedios se permite el desistimiento voluntario.
  3. Impedir la cancelación cuando la operación ya haya producido efectos irreversibles (ej. pagos aplicados, actas emitidas), salvo procedimiento de reversión formal.
  4. Registrar el motivo detallado del desistimiento.
  5. Notificar a los revisores y responsables involucrados en la etapa activa.
  6. Cancelar automáticamente las tareas pendientes asociadas en la bandeja unificada.
  7. Detener recordatorios, alertas y temporizadores de escalamiento de SLA.
  8. Registrar en auditoría las acciones que ya se habían ejecutado previo a la cancelación.
  9. Permitir que un administrador gestione excepciones justificadas de cancelación.
  10. Mantener el expediente histórico del proceso cancelado con estado `Desistida_Por_Usuario`.
- **Comportamiento Esperado:**
  El solicitante podrá desistir de operaciones pendientes dentro de las condiciones permitidas, sin eliminar los registros ni alterar el historial de auditoría.
- **Criterios de Aceptación:**
  - [ ] Cancelar un trámite recién presentado y comprobar su paso a estado `Desistida_Por_Usuario`.
  - [ ] Intentar cancelar un trámite ya resuelto o aprobado definitivamente y comprobar su bloqueo.
  - [ ] Cancelar un trámite con aprobaciones parciales y verificar la detención de etapas subsiguientes.
  - [ ] Verificar la cancelación y retiro de tareas dependientes en la bandeja unificada.
  - [ ] Comprobar que se detienen los temporizadores y recordatorios de SLA.
  - [ ] Consultar el historial y verificar el registro del motivo de desistimiento.
- **Estado:** [ ] Pendiente

---
---
### [TASK-231] BLOQUE 1. Integridad, normalización y acceso a la información

---
### [TASK-232] BLOQUE 2. Rendimiento, agregación y explotación histórica

---
### [TASK-233] [F24-Task05] [P1] [Rendimiento y Almacenamiento - DataMart Institucional y Motor de Agregaciones Históricas]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Diccionario semántico (`F24-Task02`), estandarización de fuentes (`F24-Task04`), límites y rendimiento (`F24-Task06`).
- **Capacidades Relacionadas:** F24-016, F24-017, F24-024.
- **Problema Detectado:**
  Los cálculos actuales recorren hojas transaccionales completas en tiempo real. Esto aumenta los tiempos de consulta y el consumo de cuotas de Google Apps Script. La auditoría identifica la necesidad de incorporar estructuras de agregación que permitan consultar indicadores históricos sin recalcular todos los registros en cada solicitud.
- **Requisitos Funcionales:**
  1. Crear una estructura de almacenamiento de agregados institucionales (`ResumenesIndicadoresHistoricos`).
  2. Incorporar agregaciones para:
     - Matrícula por día, período, grado y sección.
     - Rendimiento por período, asignatura, grado y sección.
     - Aprobación y reprobación.
     - Asistencia y ausentismo.
     - Ocupación de secciones.
     - Ingresos y egresos por período y categoría.
     - Cartera pendiente y recuperada.
     - Ejecución presupuestaria.
     - Indicadores administrativos y operativos.
  3. Incorporar agregaciones diarias y periódicas según la naturaleza del indicador.
  4. Permitir consultar acumulados mensuales, trimestrales, semestrales y anuales utilizando los datos agregados.
  5. Mantener relación entre cada agregado y:
     - Indicador.
     - Período.
     - Fuente.
     - Dimensiones.
     - Versión de fórmula.
     - Fecha de cálculo.
  6. Implementar actualización incremental cuando cambien los registros fuente.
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

---
---
### [TASK-234] [F24-Task06] [P1] [Rendimiento y Cuotas - Optimización de Consultas, Paginación y Control de Cuotas GAS]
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
- **Estado:** [ ] Pendiente

---
---
### [TASK-235] [F24-Task07] [P1] [Analítica Histórica - Motor de Tendencias y Series Históricas Académicas y Administrativas]
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Diccionario de indicadores (`F24-Task02`), DataMart (`F24-Task05`), comparación financiera existente.
- **Capacidades Relacionadas:** F24-011, F24-012.
- **Problema Detectado:**
  Existe una proyección financiera semestral, pero faltan mecanismos equivalentes para analizar la evolución histórica de matrícula, calificaciones y otros indicadores institucionales.
- **Requisitos Funcionales:**
  1. Incorporar series temporales para indicadores académicos, financieros, administrativos y operativos.
  2. Permitir consultar:
     - Evolución de matrícula por ciclo lectivo y mes.
     - Evolución de tasas de aprobación y reprobación.
     - Evolución de promedios académicos generales y por área.
     - Evolución de asistencia y ausentismo.
     - Evolución de ingresos y egresos comparativos.
     - Evolución de morosidad institucional.
