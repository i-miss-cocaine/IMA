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
  6. Incorporar alertas configurables ante desviaciones que superen los márgenes de tolerancia institucionales.
  7. Permitir la consulta interactiva de los movimientos contables individuales que originaron una desviación.
  8. Conservar de forma histórica e inalterable los períodos fiscales anteriores cerrados.
- **Cambios Necesarios:**
  - Integrar los informes presupuestarios existentes (`getBudgetExecutionReport`, `checkBudgetAvailability`) con el diccionario de indicadores.
  - Incorporar componentes visuales de seguimiento presupuestario (gráficos de ejecución vs presupuesto).
  - Integrar las metas financieras en los paneles de administración y contabilidad.
  - Extender el sistema de alertas tempranas hacia las desviaciones presupuestarias no justificadas.
  - Reutilizar las reglas contables existentes de doble partida sin duplicar cálculos de saldos.
- **Comportamiento Esperado:**
  Contabilidad y dirección podrán conocer cuánto se ha presupuestado, comprometido y ejecutado, así como identificar diferencias y consultar sus movimientos de origen.
- **Criterios de Aceptación:**
  - [ ] Los valores consolidados coinciden exactamente con los informes presupuestarios y contables existentes.
  - [ ] Los montos comprometidos no se confunden ni se suman erróneamente a los gastos efectivamente ejecutados.
  - [ ] Los saldos disponibles se calculan con exactitud (`Aprobado - Comprometido - Ejecutado`).
  - [ ] Las desviaciones reflejan fidedignamente sus valores absolutos y porcentuales.
  - [ ] La suma de los movimientos de detalle coincide al 100% con el total de la partida presupuestaria.
  - [ ] Los ejercicios fiscales anteriores conservan sus resultados históricos inalterables.
  - [ ] Los usuarios sin permisos contables no pueden consultar información presupuestaria restringida.
- **Estado:** [ ] Pendiente

---
---
### [TASK-410] [F24-Task20] [P2] [Interoperabilidad - API de Consulta y Exportación Estructurada de Indicadores Institucionales]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Diccionario (`F24-Task02`), catálogo (`F24-Task01`), filtros (`F24-Task03`), fuentes normalizadas (`F24-Task04`), paginación y rendimiento (`F24-Task06`).
- **Capacidades Relacionadas:** F24-A08, F24-008.
- **Problema Detectado:**
  Los servicios existentes devuelven estructuras JSON, pero no se ha identificado una capa institucional estandarizada para consumir indicadores e informes desde otras herramientas autorizadas.
- **Requisitos Funcionales:**
  1. Estandarizar la interfaz de programación y formato de respuestas JSON para consulta de indicadores analíticos.
  2. Permitir la consulta de métricas utilizando los identificadores semánticos definidos en el diccionario institucional.
  3. Incorporar parámetros de consulta universales y normalizados:
     - `periodo` / `anoLectivo`.
     - `filtros` (grado, seccion, departamento, cuenta).
     - `agrupacion` (porGrado, porMes, porDepartamento).
     - `paginacion` (`page`, `limit`).
     - `ordenamiento` (`campo`, `direccion`).
  4. Devolver en cada respuesta estructurada:
     - Identificador del indicador.
     - Valor cuantitativo o serie de datos.
     - Unidad de medida oficial.
     - Período evaluado.
     - Marca temporal de última actualización.
     - Fuente o servicio de datos participante.
     - Versión semántica de la definición aplicada.
  5. Incorporar validación estricta de permisos de acceso en base a tokens HMAC y roles RBAC autorizados.
  6. Registrar en bitácora de seguridad todas las consultas de la API analítica.
  7. Incorporar límites adaptativos de volumen y frecuencia de consulta (rate limiting) para proteger las cuotas de Google Apps Script.
  8. Permitir exportación estructurada en JSON schema estandarizado para sistemas externos autorizados.
  9. Versionar explícitamente los contratos de respuesta de la API para garantizar compatibilidad hacia atrás.
  10. Evitar estrictamente la exposición de identificadores internos sensibles, contraseñas o datos personales en las respuestas analíticas.
- **Cambios Necesarios:**
  - Crear una capa de despacho estructurada en el backend (`getInstitutionalIndicatorApi`).
  - Integrar el diccionario semántico con los contratos de la API.
  - Estandarizar las respuestas de error y códigos de estado (400, 401, 403, 404, 429, 500).
  - Incorporar middleware de validación de cuotas y permisos.
  - Documentar formalmente los endpoints analíticos en las especificaciones del sistema.
- **Comportamiento Esperado:**
  Los componentes autorizados podrán consultar indicadores institucionales mediante una estructura común, sin tener que conocer la implementación interna de cada servicio.
- **Criterios de Aceptación:**
  - [ ] Las respuestas de la API cumplen estrictamente con la especificación JSON documentada.
  - [ ] Los indicadores se consultan de forma fidedigna mediante sus identificadores institucionales oficiales.
  - [ ] Los parámetros de filtro y períodos se aplican correctamente sobre las consultas.
  - [ ] Los permisos institucionales se validan en el servidor antes de despachar información.
  - [ ] Las consultas de gran volumen respetan los límites de paginación y cuotas establecidos.
  - [ ] Los contratos de respuesta están debidamente versionados.
  - [ ] Las respuestas analíticas no exponen datos sensibles o no autorizados.
  - [ ] Los valores devueltos por la API coinciden exactamente con los informes que utilizan los mismos parámetros.
- **Estado:** [ ] Pendiente

---
---
### [TASK-411] P2 — PRIORIDAD MEDIA

---
### [TASK-412] [F25-Task07] [P2] [Calendarios - Integración Externa con Calendarios Institucionales (Google Calendar / iCal)]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - Hoja `CalendarioInstitucional`
- **Estado de Partida:** Implementación parcial.
- **Dependencias Expuestas:** F25-001, F25-012, F25-014 y F25-015.
- **Capacidades Relacionadas:** F25-010, F25-014.
- **Problema que Resuelve:**
  La plataforma dispone de un calendario institucional interno y detección de solapamientos, pero no ofrece sincronización bidireccional con calendarios externos.
- **Requisitos Funcionales:**
