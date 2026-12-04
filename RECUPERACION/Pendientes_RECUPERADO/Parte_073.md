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
  1. Ampliar el calendario para permitir conexiones externas autorizadas (Google Calendar e intercambio iCalendar `.ics`).
  2. Distinguir entre exportar un archivo `.ics`, importar eventos y mantener sincronización permanente.
  3. Operaciones esperadas:
     - Exportar eventos institucionales a formato estándar iCalendar (`.ics`).
     - Importar eventos externos desde archivos `.ics`.
     - Crear, actualizar y cancelar eventos en Google Calendar mediante APIs autorizadas.
     - Consultar cambios y disponibilidad horaria.
     - Identificar eventos duplicados mediante correlación de identificadores.
     - Gestionar calendarios y permisos diferenciados.
  4. Identificación y sincronización de eventos:
     - Cada evento sincronizado debe conservar `eventoIdInterno`, `eventoIdExterno`, servicio de origen, calendario asociado, fecha de última sincronización y estado.
     - Utilizar sincronización incremental mediante tokens cuando el servicio externo lo soporte.
     - Si un token de sincronización se invalida, realizar una sincronización completa controlada.
  5. Resolución de conflictos:
     - Manejar eventos modificados internamente o externamente.
     - Manejar cancelaciones y eliminaciones.
     - Gestionar diferencias de zona horaria y eventos recurrentes.
     - Conservar y aplicar la detección de solapamientos preexistente (`checkCalendarEventOverlap`) al importar eventos externos.
  6. Seguridad: conexión con permisos específicos y revocables sin exponer calendarios ajenos.
- **Cambios Necesarios:**
  1. Incorporar conectores de calendario externos en `user-service`.
  2. Implementar generador y parseador de archivos iCalendar (`.ics`).
  3. Implementar integración con Google Calendar API cuando existan credenciales y autorización.
  4. Relacionar eventos internos y externos en `CalendarioInstitucional`.
  5. Incorporar sincronización incremental con tokens.
  6. Integrar la detección de solapamientos existente.
  7. Implementar resolución de conflictos horológicos.
  8. Registrar sincronizaciones y errores en bitácora.
- **Comportamiento Esperado:**
  Los eventos institucionales autorizados deben poder intercambiarse con calendarios externos sin generar duplicados ni perder información.
  Los cambios deben identificarse y procesarse conforme a la política de autoridad definida para cada calendario.
- **Criterios de Aceptación:**
  - [ ] Exportar eventos institucionales a un archivo `.ics` válido y compatible con clientes de correo.
  - [ ] Importar un archivo `.ics` válido e incorporar los eventos al calendario interno.
  - [ ] Probar eventos con diferentes zonas horarias verificando conversión correcta.
  - [ ] Comprobar soporte para eventos recurrentes sin desfasajes de fecha.
  - [ ] Conectar un calendario externo de pruebas y crear/actualizar eventos autorizados.
  - [ ] Comprobar que los cambios externos se identifican y sincronizan en la plataforma.
  - [ ] Verificar que los eventos no se duplican al repetir la sincronización.
  - [ ] Probar conflictos entre cambios internos y externos aplicando la política de autoridad.
  - [ ] Comprobar que se conservan intactas las reglas de detección de solapamientos.
  - [ ] Revocar una conexión y verificar que las operaciones posteriores quedan bloqueadas.
  - [ ] Comprobar la recuperación automática ante tokens de sincronización inválidos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-413] [F25-Task08] [P2] [Arquitectura de Conectores - Arquitectura Común de Conectores Externos]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Hojas `CatalogoContratos`, `CatalogoServicios`, `CatalogoIntegracionesExternas`
- **Estado de Partida:** Implementación parcial.
- **Dependencias Expuestas:** F25-001, F25-015 y F25-016.
- **Capacidades Relacionadas:** F25-012, F25-013, F25-016.
- **Problema que Resuelve:**
  Las integraciones están implementadas mediante controladores independientes en diferentes servicios. Aunque esto permite que funcionen por separado, puede producir diferencias en la gestión de credenciales, estados, errores, registros, versiones y operaciones comunes.
- **Requisitos Funcionales:**
  1. Establecer una estructura común de conectores que permita incorporar servicios externos sin repetir la lógica transversal.
  2. Definir en cada conector:
     - Identificador del conector.
     - Proveedor y tipo de servicio.
     - Versión del conector.
     - Operaciones admitidas.
     - Métodos de autenticación y autorización.
     - Configuración necesaria y dependencias.
     - Estados posibles.
     - Formato de solicitudes y respuestas.
     - Tratamiento de errores y estrategia de reintentos.
     - Registro y trazabilidad de operaciones.
  3. Operaciones comunes estandarizadas:
     - Validar configuración.
     - Probar conexión (`testConnection`).
     - Consultar estado (`getStatus`).
     - Ejecutar operación (`executeOperation`).
     - Procesar respuesta y registrar resultado.
     - Deshabilitar conexión y revocar autorización.
  4. Separación de responsabilidades:
     - Separar configuración, autenticación, transporte de red, transformación de datos, validación y trazabilidad.
     - Los servicios funcionales deben seguir siendo responsables de sus reglas de negocio (ej. un conector de pago entrega una transacción validada, pero el servicio financiero aplica los asientos y saldos).
- **Cambios Necesarios:**
  1. Definir un contrato común para conectores en `developer-service`.
  2. Identificar y modularizar la lógica repetida en los servicios existentes.
  3. Separar la lógica transversal de la lógica específica de cada proveedor.
  4. Adaptar progresivamente las integraciones existentes hacia el contrato común.
  5. Relacionar conectores con `CatalogoIntegracionesExternas`.
  6. Relacionar versiones con `CatalogoContratos`.
  7. Centralizar el registro de operaciones y errores.
- **Comportamiento Esperado:**
  Los conectores deben operar con una estructura predecible y compartir los mecanismos comunes de configuración, seguridad, monitoreo y recuperación.
  La incorporación de un nuevo proveedor no debe exigir duplicar los mecanismos de autenticación, registro o administración que ya existen.
- **Criterios de Aceptación:**
  - [ ] Identificar y abstraer las operaciones comunes entre los conectores existentes.
  - [ ] Definir el contrato común de conectores en `CatalogoContratos`.
  - [ ] Adaptar al menos un conector existente (ej. pasarela de pago o SACE) como implementación de referencia.
  - [ ] Verificar que el conector adaptado conserva su comportamiento anterior sin regresiones.
  - [ ] Comprobar que el catálogo puede identificar dinámicamente las capacidades del conector.
  - [ ] Verificar que los errores se registran de manera uniforme en la bitácora central.
  - [ ] Comprobar que las credenciales permanecen protegidas y aisladas.
  - [ ] Verificar que un conector puede deshabilitarse sin afectar el funcionamiento de otros.
  - [ ] Comprobar que los servicios funcionales conservan la totalidad de sus reglas de negocio.
  - [ ] Verificar que agregar un nuevo conector no requiere duplicar la infraestructura transversal.
- **Estado:** [ ] Pendiente

---
---
### [TASK-414] [F25-Task09] [P2] [Optimización de E/S - Optimización de Lectura y Escritura por Lotes en Integraciones]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - Funciones `batchSpreadsheetReadOperations`, `importDataWithColumnMapping`
- **Estado de Partida:** Mejora complementaria sobre capacidades existentes.
- **Dependencias Expuestas:** F25-005, F25-007 y F25-019.
- **Capacidades Relacionadas:** F25-019, F25-007.
- **Problema que Resuelve:**
  Las operaciones de intercambio pueden generar múltiples lecturas y escrituras individuales. Esto incrementa el tiempo de ejecución, el consumo de cuotas y la probabilidad de fallos cuando se procesan grandes volúmenes.
- **Requisitos Funcionales:**
  1. Optimizar las operaciones de intercambio mediante:
     - Lectura de rangos estrictamente necesarios.
     - Escritura por bloques en memoria antes de persistir (`setValues` por lotes).
     - Agrupación de solicitudes compatibles.
     - Reducción de llamadas repetitivas a `SpreadsheetApp`.
     - Control estricto de concurrencia mediante `LockService`.
     - Control de tamaño de solicitudes y payloads.
     - Reintentos ante errores temporales con retroceso exponencial (`exponential backoff` con `jitter`).
     - Registro de operaciones fallidas con causa técnica.
     - Validación de resultados después de escribir en disco.
  2. Control de cuotas:
     - Reconocer errores temporales y límites de consumo de servicios externos y Google APIs.
     - Diferenciar límites de solicitudes, timeouts, servicio no disponible, errores de autorización y conflictos.
     - Reintentar errores temporales con límites definidos y detener reintentos ante errores permanentes.
- **Cambios Necesarios:**
  1. Identificar operaciones individuales repetitivas en importaciones y exportaciones.
  2. Agrupar lecturas y escrituras compatibles en matrices en memoria.
  3. Reducir el volumen de información recuperada en consultas.
  4. Implementar middleware de reintentos controlados con backoff.
  5. Incorporar límites de concurrencia y tiempos máximos de espera.
  6. Medir tiempos y cuotas antes y después de la optimización.
  7. Registrar métricas de rendimiento en bitácora de auditoría.
  8. Integrar las optimizaciones con el procesamiento fraccionado de importaciones.
- **Comportamiento Esperado:**
