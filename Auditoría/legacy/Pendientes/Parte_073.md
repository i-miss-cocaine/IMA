  - Implementar validación de campos y combinaciones permitidas en el servidor.
  - Integrar el constructor con el catálogo general y las definiciones de indicadores.
  - Incorporar permisos específicos para administración de informes personalizados.
- **Comportamiento Esperado:**
  Un usuario autorizado podrá adaptar un informe a sus necesidades sin solicitar una modificación del código. Podrá guardar su configuración y volver a utilizarla con nuevos períodos o filtros.
  El constructor no deberá permitir ejecutar consultas arbitrarias ni acceder a campos restringidos.
- **Criterios de Aceptación:**
  - [ ] Un usuario autorizado puede crear y guardar una configuración personalizada de informe.
  - [ ] La configuración se conserva íntegra al cerrar sesión y volver a abrir el informe.
  - [ ] Los filtros y columnas guardados se aplican correctamente en la consulta.
  - [ ] Los usuarios sin permisos de edición no pueden modificar plantillas institucionales oficiales.
  - [ ] Los campos restringidos o confidenciales no aparecen disponibles en el constructor.
  - [ ] Una configuración personalizada utiliza estrictamente las fórmulas centrales de los indicadores.
  - [ ] Duplicar un informe crea una copia independiente sin alterar el original.
  - [ ] Eliminar una configuración personal no afecta los datos fuente ni otros informes institucionales.
  - [ ] Los informes compartidos respetan los permisos de acceso asignados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-403] [F24-Task12] [P2] [Gobierno Institucional - Sistema Institucional de Metas, Objetivos y Cumplimiento de Indicadores]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Diccionario semántico (`F24-Task02`), series históricas (`F24-Task07`), paneles por rol (`F24-Task13`).
- **Capacidades Relacionadas:** F24-021, F24-008.
- **Problema Detectado:**
  No existe una estructura para registrar metas institucionales y comparar los resultados reales con los objetivos establecidos.
- **Requisitos Funcionales:**
  1. Incorporar un registro central de metas institucionales en hoja `MetasIndicadoresInstitucionales`.
  2. Permitir asociar cada meta con un indicador del diccionario semántico centralizado.
  3. Configurar en cada meta:
     - Nombre de la meta.
     - Descripción y justificación estratégica.
     - Indicador asociado (`indicadorId`).
     - Valor objetivo cuantitativo.
     - Unidad de medida correspondiente.
     - Período de evaluación (año lectivo, semestre, mes).
     - Área responsable (Académica, Financiera, Administrativa).
     - Departamento específico.
     - Usuario responsable asignado.
     - Fecha de inicio.
     - Fecha de finalización.
     - Estado (`Planificada`, `EnSeguimiento`, `Cumplida`, `NoCumplida`, `Cancelada`).
  4. Permitir definir metas institucionales globales, departamentales y académicas por grado/sección.
  5. Incorporar metas financieras cuando existan datos presupuestarios compatibles.
  6. Permitir consultar en tiempo real:
     - Valor objetivo planeado.
     - Valor actual alcanzado.
     - Diferencia absoluta y desvío.
     - Porcentaje de cumplimiento alcanzado.
     - Evolución del cumplimiento a lo largo del período.
  7. Mantener historial de modificaciones de metas y reajustes aprobados.
  8. Permitir establecer metas sucesivas por períodos continuos.
  9. Diferenciar formalmente metas alcanzadas, en curso, vencidas y aquellas sin datos suficientes.
  10. Restringir la creación, reajuste y eliminación de metas exclusivamente a perfiles autorizados (Dirección y Administrador).
- **Cambios Necesarios:**
  - Incorporar almacenamiento de metas en base de datos persistente.
  - Integrar las metas con las fórmulas del diccionario de indicadores.
  - Crear interfaz de configuración y seguimiento visual de metas (barras de avance y porcentajes).
  - Integrar resultados de cumplimiento en los paneles de control por rol.
  - Incorporar historial de auditoría para modificaciones de objetivos.
- **Comportamiento Esperado:**
  Dirección podrá definir objetivos institucionales y consultar su cumplimiento. Los responsables de cada área podrán consultar las metas correspondientes a sus departamentos.
  Los resultados se calcularán utilizando el indicador asociado, sin crear fórmulas paralelas.
- **Criterios de Aceptación:**
  - [ ] Una meta tiene un indicador, período y responsable claramente identificables.
  - [ ] El valor actual alcanzado coincide exactamente con el cálculo del indicador correspondiente.
  - [ ] El porcentaje de cumplimiento se calcula correctamente en base al objetivo.
  - [ ] Las metas vencidas se identifican y clasifican automáticamente.
  - [ ] Los cambios en los objetivos de una meta conservan su trazabilidad histórica de modificaciones.
  - [ ] Los usuarios sin permisos no pueden crear, alterar ni eliminar metas institucionales.
  - [ ] Los períodos sin datos operativos no generan porcentajes de cumplimiento ficticios.
  - [ ] Los cuadros de mando muestran de forma clara y fidedigna el progreso de las metas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-404] [F24-Task14] [P2] [Alertas y Monitoreo - Ampliación de Alertas Tempranas a Indicadores Financieros y Operativos]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Diccionario de indicadores (`F24-Task02`), metas (`F24-Task12`), paneles (`F24-Task13`).
- **Capacidades Relacionadas:** F24-022, F24-006, F24-007.
- **Problema Detectado:**
  Existe un mecanismo de alertas tempranas para riesgo académico, pero no se dispone de una cobertura equivalente para detectar situaciones relevantes en morosidad, gastos y otros indicadores financieros u operativos.
- **Requisitos Funcionales:**
  1. Ampliar el evaluador de alertas tempranas para procesar condiciones sobre indicadores institucionales financieros y operativos.
  2. Incorporar reglas configurables para:
     - Incremento anormal de la morosidad institucional (ej. mora > 15% de cartera activa).
     - Disminución crítica en la recuperación de cobros mensuales.
     - Sobrecostos en órdenes de compra y requisiciones de almacén.
     - Desviaciones presupuestarias superiores a umbrales configurados por partida.
     - Incrementos inusuales de gastos imprevistos en caja chica o cuentas por pagar.
     - Caídas abruptas en la proyección de ingresos por mensualidades.
     - Acumulación excesiva de trámites administrativos pendientes en secretaría u orientación.
     - Aumento injustificado en los tiempos promedio de resolución de trámites.
  3. Permitir configurar umbrales de activación por período y área responsable.
  4. Definir usuarios y roles destinatarios de las alertas según el departamento afectado.
  5. Incorporar niveles de severidad (`Baja`, `Media`, `Alta`, `Crítica`).
  6. Evitar el despacho repetitivo de alertas ante una misma condición persistente.
  7. Mantener un historial completo de alertas emitidas en hoja `AlertasInstitucionalesLogs`.
  8. Permitir reconocer, documentar revisión y cerrar formalmente una alerta activa.
  9. Identificar con precisión el indicador, período y condición cuantitativa que originaron la alerta.
  10. Mantener estricta separación de acceso entre alertas académicas, financieras y operativas.
  11. Restringir la visualización y gestión de alertas según el perfil y permisos del usuario.
- **Cambios Necesarios:**
  - Extender el evaluador de alertas existente en el backend (`evaluateAndDispatchInstitutionalAlerts`).
  - Integrar las reglas de evaluación con el diccionario centralizado de indicadores.
  - Incorporar interfaz de configuración de umbrales para administradores.
  - Integrar las alertas en los paneles de control y en el centro de notificaciones multicanal.
  - Incorporar máquina de estados para el seguimiento de alertas (`Activa`, `EnRevision`, `Mitigada`, `Cerrada`).
- **Comportamiento Esperado:**
  Cuando un indicador alcance una condición configurada, el sistema generará una alerta para los responsables correspondientes.
  Las alertas deben ser señales de revisión, no conclusiones automáticas de fraude, negligencia o incumplimiento.
- **Criterios de Aceptación:**
  - [ ] Una condición que supera el umbral configurado genera una alerta institucional estructurada.
  - [ ] Una condición que permanece dentro de los rangos normales no genera alertas espurias.
  - [ ] La alerta identifica claramente el indicador, período, valor observado y umbral límite.
  - [ ] Los destinatarios de la notificación corresponden exclusivamente a los roles autorizados para el área.
  - [ ] Una misma condición no resuelta no produce notificaciones duplicadas ilimitadas.
  - [ ] Los responsables autorizados pueden reconocer y cerrar formalmente la alerta.
  - [ ] El historial de alertas conserva todos los cambios de estado y notas de revisión.
  - [ ] Las alertas académicas preexistentes siguen funcionando correctamente sin regresiones.
- **Ampliación de evidencia (C1.42 / FASE2-T07, 2026-11-05):** `calculateLateFeesForAccount` (backend/accounting-service/Code.gs:1223-1278) calcula recargos a partir de `RecargosMoras` y devuelve un resumen en la respuesta; no persiste una alerta, no crea evento y no registra entrega a responsables. La automatización de alertas financieras por mora debe integrarse con el alcance de esta tarea, sin confundir el cálculo de recargo con el despacho de una alerta.
- **Estado:** [ ] Pendiente

---
---
### [TASK-405] [F24-Task15] [P2] [Eficiencia Operativa - Indicadores de Tiempos de Resolución y Eficiencia Administrativa]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Diccionario de indicadores (`F24-Task02`), filtros (`F24-Task03`), fuentes administrativas normalizadas (`F24-Task04`).
- **Capacidades Relacionadas:** F24-007, F24-008.
- **Problema Detectado:**
  Los informes administrativos permiten consultar trámites y movimientos, pero faltan métricas de tiempos de resolución y seguimiento de eficiencia operativa.
- **Requisitos Funcionales:**
  1. Incorporar indicadores cuantitativos para trámites y solicitudes institucionales:
     - Cantidad total de solicitudes recibidas en el período.
     - Cantidad de solicitudes actualmente pendientes de resolución.
     - Cantidad de solicitudes resueltas satisfactoriamente.
     - Cantidad de solicitudes que superaron el tiempo límite estipulado (vencidas).
     - Tiempo promedio de resolución (en horas y días hábiles).
     - Tiempo mediano de resolución para eliminar sesgos por valores atípicos.
     - Tiempo máximo registrado en un trámite resuelto.
     - Volumen de solicitudes atendidas por cada responsable individual.
     - Volumen de solicitudes procesadas por departamento institucional.
     - Porcentaje global de cumplimiento de plazos establecidos (SLA operativo).
  2. Diferenciar formalmente en el cálculo las fechas de creación, asignación, inicio de atención, resolución y cierre definitivo.
  3. Permitir filtrar las métricas por tipo de trámite, departamento, responsable y período de tiempo.
  4. Diferenciar solicitudes canceladas voluntariamente, rechazadas con justificación, reabiertas y completadas.
  5. Identificar solicitudes que han sufrido múltiples derivaciones o cambios de responsable.
  6. Permitir comparar tiempos de resolución entre períodos consecutivos.
  7. Integrar los resultados analíticos en los paneles de control de administración y dirección.
- **Cambios Necesarios:**
  - Identificar los registros que almacenan el ciclo de vida de los trámites (`SolicitudesTramites`, `RevisionesDecisionesTramite`).
  - Incorporar funciones de cálculo de duración y métricas de rendimiento en el backend.
  - Normalizar los estados incluidos y excluidos según las reglas semánticas.
  - Integrar los nuevos indicadores con el diccionario semántico centralizado.
  - Adaptar los informes administrativos existentes para presentar métricas de eficiencia.
- **Comportamiento Esperado:**
  La institución podrá conocer cuántos trámites se reciben, cuánto tardan en resolverse y qué departamentos acumulan solicitudes pendientes.
  Los tiempos deben calcularse a partir de eventos reales y no de fechas estimadas.
- **Criterios de Aceptación:**
  - [ ] El tiempo de resolución calculado coincide exactamente con la diferencia entre las fechas de inicio y finalización del trámite.
  - [ ] Los trámites aún no resueltos no se contabilizan erróneamente como resueltos o completados.
  - [ ] Las solicitudes canceladas y rechazadas se clasifican y contabilizan según las reglas documentadas.
  - [ ] Los trámites reabiertos conservan su trazabilidad e historial de tiempos acumulados.
  - [ ] Los promedios y medianas calculados corresponden estrictamente a los registros fuente analizados.
  - [ ] Los filtros por departamento y responsable aplican de forma fidedigna sobre los indicadores.
  - [ ] Los indicadores de eficiencia se presentan de manera coherente en informes y cuadros de mando.
- **Estado:** [ ] Pendiente

---
---
### [TASK-406] [F24-Task16] [P2] [Analítica Académica Avanzada - Análisis de Cohortes y Seguimiento Longitudinal de Estudiantes]
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Protección histórica existente, DataMart (`F24-Task05`), series históricas (`F24-Task07`), filtros (`F24-Task03`).
- **Capacidades Relacionadas:** F24-A03, F24-005.
- **Problema Detectado:**
  No existe un mecanismo para analizar grupos de estudiantes a lo largo de varios ciclos académicos, lo que limita el estudio de permanencia, rendimiento y evolución institucional.
- **Requisitos Funcionales:**
  1. Incorporar capacidades de agrupación de estudiantes por cohortes históricas.
  2. Permitir definir cohortes según:
     - Año de ingreso a la institución.
     - Ciclo académico de inicio.
     - Nivel educativo de matrícula inicial.
     - Grado inicial.
     - Programa o modalidad académica, cuando corresponda.
  3. Seguir longitudinalmente la evolución de cada cohorte a través de los sucesivos años lectivos.
  4. Consultar y graficar para cada cohorte:
     - Matrícula inicial de la cohorte.
     - Estudiantes que permanecen activos ciclo a ciclo.
     - Traslados de grado o sección.
     - Retiros definitivos registrados.
     - Estudiantes egresados o graduados.
     - Tasa de permanencia porcentual.
     - Evolución del rendimiento académico promedio de la cohorte.
     - Tasa de reprobación acumulada.
  5. Permitir comparar visual y numéricamente dos o más cohortes diferentes.
  6. Diferenciar con precisión estudiantes que se trasladan internamente de aquellos que desertan o abandonan la institución.
  7. Mantener identificadores históricos estables que vinculen al alumno a través de los ciclos.
  8. Respetar estrictamente los permisos RBAC/ABAC sobre la consulta de información individual y anonimizar datos cuando se presenten métricas agregadas.
- **Cambios Necesarios:**
  - Incorporar mecanismos de identificación y etiquetado de cohortes en el modelo de datos.
  - Integrar los registros históricos de matrículas y movimientos de expedientes estudiantiles.
  - Incorporar endpoints de consulta longitudinal (`getStudentCohortLongitudinalAnalytics`).
  - Integrar los resultados analíticos con el DataMart y las vistas de series históricas.
  - Crear componentes visuales de seguimiento matricial de cohortes en la interfaz.
- **Comportamiento Esperado:**
  La institución podrá seleccionar una cohorte de ingreso y seguir su evolución durante diferentes años lectivos, identificando permanencia, rendimiento y movimientos.
- **Criterios de Aceptación:**
  - [ ] Cada estudiante se vincula de manera unívoca con la cohorte correspondiente a su ingreso.
  - [ ] Las promociones o cambios de grado ordinarios no alteran la pertenencia a la cohorte original.
