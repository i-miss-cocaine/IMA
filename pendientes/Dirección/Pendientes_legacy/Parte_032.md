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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14487-14536; clave TASK-404; asignación única: Dirección -->

---

<!-- ID: TASK-405 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-405] [P2] [Eficiencia Operativa - Indicadores de Tiempos de Resolución y Eficiencia Administrativa]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14632-14675; clave TASK-407; asignación única: Dirección -->

---

<!-- ID: TASK-407 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-407] [P2] [Analítica de Riesgos - Detección de Anomalías en Indicadores Financieros y Operativos]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14676-14729; clave TASK-408; asignación única: Dirección -->

---

<!-- ID: TASK-408 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-408] [P2] [Informes Consolidados - Informes Institucionales Consolidados y Análisis Multidimensional]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15003-15068; clave TASK-415; asignación única: Dirección -->

---

<!-- ID: TASK-415 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-415] [P2] [Trazabilidad - Ampliación de la Trazabilidad y Consulta del Historial de Operaciones]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Hojas `AuditoriaMigraciones`, `RegistroEventos`, `HistorialOperacionesIntegracion`
- **Estado de Partida:** Capacidad existente; ampliación y optimización.
- **Dependencias Expuestas:** F25-001, F25-004, F25-005, F25-006, F25-011 y F25-014.
- **Capacidades Relacionadas:** F25-018, F25-015, F25-001.
- **Problema que Resuelve:**
  La plataforma ya registra ejecuciones, errores y estados de importación. La mejora consiste en ofrecer trazabilidad más detallada y unificada de todas las operaciones externas, incluidas sincronizaciones, webhooks, exportaciones y conectores.
- **Requisitos Funcionales:**
  1. Registrar cada operación externa en hoja `HistorialOperacionesIntegracion` con:
     - Identificador de ejecución (`ejecucionId`).
     - Integración asociada (`integracionId`).
     - Tipo de operación (Importación, Exportación, Webhook, Sincronización).
     - Usuario o proceso automatizado responsable.
     - Fecha y hora exacta ISO.
     - Fuente de origen y destino.
     - Perfil y versión de mapeo utilizado.
     - Versión de plantilla o contrato aplicable.
     - Cantidad total de registros.
     - Cantidad de registros procesados con éxito.
     - Cantidad de registros fallidos.
     - Estado final de la operación.
     - Duración en milisegundos.
     - Errores y excepciones sanitizadas.
     - Número de reintentos realizados.
     - Referencia a operaciones relacionadas (`correlationId`).
  2. Filtros de consulta en historial:
     - Por integración.
     - Por usuario responsable.
     - Por rango de fechas.
     - Por tipo de operación.
     - Por estado final.
