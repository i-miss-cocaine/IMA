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
  - [ ] Los traslados internos de sección no se contabilizan erróneamente como deserción.
  - [ ] Los retiros definitivos se contabilizan fidedignamente según su estado y fecha efectiva.
  - [ ] Las cifras agregadas de la cohorte coinciden con los registros históricos individuales de matrícula.
  - [ ] La comparación entre diferentes cohortes utiliza períodos y métricas equivalentes.
  - [ ] Los resultados analíticos históricos permanecen estables ante cambios en la configuración académica actual.
- **Estado:** [ ] Pendiente

---
---
### [TASK-407] [F24-Task17] [P2] [Analítica de Riesgos - Detección de Anomalías en Indicadores Financieros y Operativos]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Indicadores centralizados (`F24-Task02`), DataMart (`F24-Task05`), tendencias (`F24-Task07`), alertas (`F24-Task14`).
- **Capacidades Relacionadas:** F24-A02, F24-022.
- **Problema Detectado:**
  La detección de riesgo está presente en el área académica, pero no existe una capacidad equivalente para identificar patrones inusuales en operaciones financieras y administrativas.
- **Requisitos Funcionales:**
  1. Incorporar motor de análisis de anomalías sobre indicadores y transacciones financieras y operativas.
  2. Evaluar y detectar automáticamente:
     - Gastos inusuales que superen en más de 2 desviaciones estándar el promedio histórico de la partida.
     - Variaciones abruptas o caídas imprevistas en los flujos diarios de ingresos.
     - Cambios atípicos en las tasas de morosidad por nivel o grado.
     - Desviaciones presupuestarias no justificadas en centros de costo.
     - Potenciales duplicaciones de pagos o movimientos con referencias o montos idénticos.
     - Incrementos inesperados en el volumen de requisiciones de materiales.
     - Acumulación anormal de solicitudes no atendidas en un área específica.
  3. Permitir configurar umbrales cuantitativos y reglas estadísticas de detección.
  4. Identificar con claridad el período, la partida y los valores de referencia que originaron la anomalía.
  5. Diferenciar formalmente anomalías detectadas por reglas fijas de aquellas basadas en análisis estadístico descriptivo.
  6. Permitir a los responsables revisar, justificar o descartar falsos positivos documentando la razón.
  7. Registrar en bitácora todas las revisiones y acciones correctivas tomadas.
  8. Evitar categorizar automáticamente una anomalía como fraude o irregularidad penal; debe tratarse estrictamente como una señal para revisión humana.
- **Cambios Necesarios:**
  - Extender los mecanismos analíticos del backend con algoritmos de detección de valores atípicos (outliers).
  - Integrar datos históricos del DataMart para calcular medias y varianzas de referencia.
  - Incorporar reglas estadísticas configurables en metadatos del servicio contable.
  - Crear una vista de auditoría y revisión de anomalías operativas en el panel de control.
  - Registrar los estados y dictámenes de revisión de anomalías en hoja de bitácora.
- **Comportamiento Esperado:**
  El sistema identificará variaciones que merecen revisión y ofrecerá información suficiente para que el responsable investigue su origen.
- **Criterios de Aceptación:**
  - [ ] Una variación que cumple con la regla de anomalía genera una bandera de advertencia en el sistema.
  - [ ] La ficha de anomalía presenta con transparencia el valor observado y los valores históricos de referencia.
  - [ ] Los falsos positivos pueden ser marcados como revisados y justificados por los auditores autorizados.
  - [ ] Las anomalías no disparan automáticamente bloqueos o sanciones irreversibles sin intervención humana.
  - [ ] Únicamente los usuarios con roles de supervisión o auditoría pueden consultar las banderas de anomalía.
  - [ ] El historial conserva íntegramente las revisiones, comentarios y resoluciones registradas.
  - [ ] Las reglas y umbrales de detección pueden ajustarse sin modificar el código fuente de los informes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-408] [F24-Task18] [P2] [Informes Consolidados - Informes Institucionales Consolidados y Análisis Multidimensional]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Catálogo (`F24-Task01`), diccionario (`F24-Task02`), fuentes normalizadas (`F24-Task04`), DataMart (`F24-Task05`), exportador (`F24-Task08`).
- **Capacidades Relacionadas:** F24-A06, F24-A07, F24-001.
- **Problema Detectado:**
  Existen informes consolidados parciales, pero la integración entre áreas no está suficientemente extendida. La institución necesita informes ejecutivos que reúnan indicadores relacionados sin duplicar cálculos ni perder el origen de los datos.
- **Requisitos Funcionales:**
  1. Ampliar y formalizar los informes ejecutivos consolidados:
     - Resumen Ejecutivo Institucional (Rectoría).
     - Informe Consolidado de Matrícula y Retención.
     - Informe Integrado de Rendimiento Académico y Asistencia.
     - Informe Consolidado de Situación Financiera y Flujo de Fondos.
     - Informe de Ejecución Presupuestaria y Costos Operativos.
     - Informe Consolidado de Gestión de Expedientes y Movimientos.
     - Informe Integrado de Productividad y Trámites Administrativos.
  2. Permitir agrupar y desagregar los resultados consolidados por:
     - Período o ciclo lectivo.
     - Departamento institucional.
     - Nivel educativo.
     - Grado y sección.
     - Categoría financiera.
     - Usuario responsable.
  3. Permitir la comparación analítica entre unidades institucionales utilizando indicadores normalizados.
  4. Permitir visualizar indicadores de distintas áreas en una misma vista correlacionada (ej. asistencia vs rendimiento).
  5. Mantener claramente identificable la fuente de datos que respalda cada sección del informe.
  6. Evitar duplicar registros u operaciones al cruzar información de diferentes microservicios.
  7. Incorporar navegación interactiva hacia el detalle transaccional de cada sección del informe.
  8. Respetar estrictamente las barreras de permisos RBAC de cada área en los bloques consolidados.
  9. Permitir la exportación íntegra del informe consolidado en formatos estructurados y PDF formal.
- **Cambios Necesarios:**
  - Ampliar los servicios de generación de informes para orquestar consultas a múltiples dominios.
  - Integrar las llamadas con el diccionario semántico centralizado.
  - Utilizar las fuentes normalizadas y agregados del DataMart para minimizar el tiempo de respuesta.
  - Incorporar componentes de visualización multidimensional en la interfaz gráfica.
  - Integrar la navegación contextual hacia los informes específicos de cada área.
  - Adaptar el exportador universal para generar documentos consolidados con tablas múltiples.
- **Comportamiento Esperado:**
  Dirección podrá consultar un informe institucional que reúna los indicadores principales de diferentes áreas y profundizar en cada uno sin perder los filtros ni la trazabilidad.
- **Criterios de Aceptación:**
  - [ ] Cada indicador incluido en el informe consolidado conserva su definición institucional original.
  - [ ] Los datos consolidados coinciden exactamente con los informes individuales correspondientes de cada módulo.
  - [ ] No existen duplicaciones de registros ni conteos dobles derivados de la combinación de fuentes.
  - [ ] Las unidades comparadas utilizan criterios y períodos homogéneos.
  - [ ] Las vistas de detalle muestran únicamente la información que el usuario está autorizado a consultar.
  - [ ] Los fallos o retrasos en una fuente secundaria se identifican explícitamente sin enmascarar datos.
  - [ ] La exportación estructurada conserva fielmente la estructura matricial y los valores numéricos del informe.
- **Estado:** [ ] Pendiente

---
---
### [TASK-409] [F24-Task19] [P2] [Control Presupuestario - Seguimiento de Objetivos Presupuestarios y Desviaciones Financieras]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** Diccionario (`F24-Task02`), metas (`F24-Task12`), alertas (`F24-Task14`), fuentes normalizadas (`F24-Task04`).
- **Capacidades Relacionadas:** F24-A05, F24-006.
- **Problema Detectado:**
  La auditoría confirma que ya existen mecanismos de disponibilidad presupuestaria y ejecución presupuestaria. Sin embargo, estas capacidades deben integrarse con el sistema general de indicadores, metas y paneles para facilitar el seguimiento de desviaciones.
- **Requisitos Funcionales:**
  1. Reutilizar e integrar los mecanismos presupuestarios existentes en el marco analítico institucional.
  2. Integrar en un cuadro comparativo unificado:
     - Presupuesto institucional aprobado por partida y centro de costo.
     - Presupuesto comprometido en órdenes de compra y contratos vigentes.
     - Presupuesto ejecutado y devengado en asientos contables.
     - Saldo disponible real en tiempo real.
     - Ingresos proyectados según tarifas de cobro y matrícula.
     - Ingresos efectivamente confirmados en caja y bancos.
     - Gastos proyectados versus gastos reales devengados.
  3. Permitir analizar las desviaciones financieras por:
     - Período o ejercicio fiscal.
     - Código de cuenta contable.
     - Categoría de gasto o ingreso.
     - Departamento institucional.
     - Proyecto o unidad operativa, cuando exista.
  4. Calcular automáticamente variaciones absolutas y porcentuales entre lo presupuestado y lo ejecutado.
  5. Identificar y clasificar situaciones de sobreejecución y subejecución presupuestaria.
