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
  Las operaciones deben procesar los mismos datos con menos llamadas innecesarias y con una recuperación más controlada ante límites o fallos temporales.
- **Criterios de Aceptación:**
  - [ ] Medir el rendimiento de una operación antes de optimizarla en tiempo y llamadas API.
  - [ ] Ejecutar la misma operación mediante procesamiento agrupado y comparar resultados.
  - [ ] Demostrar reducción en tiempos de ejecución y cantidad de llamadas `SpreadsheetApp`.
  - [ ] Comprobar que los datos obtenidos y persistidos son 100% equivalentes a la operación original.
  - [ ] Provocar un error temporal de cuota simulado y verificar el reintento exitoso con backoff.
  - [ ] Comprobar que los errores permanentes no generan ciclos infinitos de reintento.
  - [ ] Verificar que las operaciones agrupadas conservan la integridad absoluta de los datos.
  - [ ] Comprobar que la concurrencia no produce escrituras conflictivas ni pérdida de filas.
  - [ ] Registrar los resultados comparativos en las bitácoras de rendimiento.
  - [ ] Verificar que las mejoras no introducen efectos secundarios ni regresiones en servicios existentes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-415] [F25-Task10] [P2] [Trazabilidad - Ampliación de la Trazabilidad y Consulta del Historial de Operaciones]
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
     - Por identificador de ejecución.
     - Por proveedor externo.
     - Por tipo de error.
  3. Detalle de ejecución: qué se intentó ejecutar, qué datos fueron procesados, qué registros fallaron y qué reintentos se realizaron.
  4. Seguridad: no almacenar contraseñas, tokens, números de tarjetas ni información personal sensible innecesaria en los registros de auditoría.
- **Cambios Necesarios:**
  1. Extender el esquema de registro para operaciones externas no cubiertas previamente.
  2. Relacionar todas las operaciones con `CatalogoIntegracionesExternas`.
  3. Incorporar referencias a perfiles de mapeo, plantillas y versiones de contrato.
  4. Unificar la consulta de historial (`getIntegrationOperationLogs`) sin eliminar los registros de `AuditoriaMigraciones`.
  5. Incorporar filtros de búsqueda y vista de detalle en la interfaz gráfica.
  6. Incorporar métricas de duración y tasas de éxito.
  7. Mantener el acceso restringido según rol operativo (RBAC).
- **Comportamiento Esperado:**
  Los administradores y auditores podrán consultar el historial unificado de intercambios de datos, identificar qué operaciones fallaron, por qué fallaron y qué reintentos se ejecutaron.
- **Criterios de Aceptación:**
  - [ ] Consultar una importación anterior y visualizar su detalle de filas y errores.
  - [ ] Consultar una exportación de datos y verificar metadatos registrados.
  - [ ] Consultar un webhook recibido verificando la transacción externa asociada.
  - [ ] Consultar una sincronización de datos con sus diferencias detectadas.
  - [ ] Filtrar operaciones por integración, estado y rango de fechas de forma fluida.
  - [ ] Identificar con precisión el usuario o proceso que inició cada operación.
  - [ ] Consultar los errores específicos de una ejecución sin ambigüedades.
  - [ ] Comprobar que los reintentos quedan debidamente vinculados a la operación original.
  - [ ] Verificar que los registros no exponen credenciales, tokens ni datos personales sensibles.
  - [ ] Comprobar que los registros históricos preexistentes siguen estando disponibles.
  - [ ] Verificar que los permisos RBAC limitan la consulta del historial exclusivamente a usuarios autorizados.
  - [ ] Comprobar que los resultados mostrados en el historial coinciden con las operaciones reales ejecutadas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-416] [F25-Task11] [P2] [Versionado - Administración de Versiones y Compatibilidad de Perfiles, Plantillas y Contratos]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - Hojas `PlantillasSACEVerificadas`, `CatalogoContratos`, `PerfilesMapeoColumnas`
- **Estado de Partida:** Implementación existente; ampliación de compatibilidad.
- **Dependencias Expuestas:** F25-001, F25-002 y F25-003.
- **Capacidades Relacionadas:** F25-017, F25-008, F25-013.
- **Problema que Resuelve:**
  La plataforma ya registra versiones de plantillas SACE y contratos API. Al incorporar perfiles reutilizables y nuevos conectores, debe garantizarse que los cambios de estructura no invaliden silenciosamente configuraciones anteriores.
- **Requisitos Funcionales:**
  1. Identificar en cada elemento versionado:
     - Tipo de recurso (Plantilla SACE, Perfil de Mapeo, Contrato API, Esquema de Intercambio).
     - Identificador del recurso.
