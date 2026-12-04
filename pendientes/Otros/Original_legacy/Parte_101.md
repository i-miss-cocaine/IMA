### [ ] [TASK-260] BLOQUE 1. IDENTIDAD, INTEGRIDAD Y CONSERVACIÓN DE INFORMACIÓN


---

<!-- ID: TASK-264 | Fuentes: Pendientes.md -->
### [ ] [TASK-264] BLOQUE 2. MOTOR DE MIGRACIÓN, SIMULACIÓN Y PROCESAMIENTO


---

<!-- ID: TASK-268 | Fuentes: Pendientes.md -->
### [ ] [TASK-268] BLOQUE 3. INTEROPERABILIDAD Y CAPACIDADES DE IMPORTACIÓN


---

<!-- ID: TASK-271 | Fuentes: Pendientes.md -->
### [ ] [TASK-271] BLOQUE 4. PILOTOS, TRANSICIÓN Y CONTINUIDAD OPERATIVA


---

<!-- ID: TASK-272 | Fuentes: Pendientes.md -->
### [ ] [TASK-272] BLOQUE 5. SEGURIDAD, PRIVACIDAD Y ESCALABILIDAD


---

<!-- ID: TASK-274 | Fuentes: Pendientes.md -->
### [ ] [TASK-274] BLOQUE 6. CONSOLIDACIÓN Y CONTROL DE CALIDAD DE LA TRANSICIÓN


---

<!-- ID: TASK-277 | Fuentes: Pendientes.md -->
### [ ] [TASK-277] BLOQUE 2. OBSERVABILIDAD, COMUNICACIÓN Y GESTIÓN OPERATIVA (P1)


---

<!-- ID: TASK-287 | Fuentes: Pendientes.md -->
### [ ] [TASK-287] BLOQUE 2. FORMULARIOS DIGITALES Y AUTOMATIZACIÓN — PRIORIDAD P1


---

<!-- ID: TASK-300 | Fuentes: Pendientes.md -->
### [ ] [TASK-300] BLOQUE 2. HERRAMIENTAS DE EDICIÓN Y CAPACIDADES DE FORMULARIOS (P1)


---

<!-- ID: TASK-308 | Fuentes: Pendientes.md -->
### [ ] [TASK-308] BLOQUE 2. BANDEJAS OPERATIVAS, ASIGNACIÓN Y CONTROL DE TIEMPOS (P1)


---

<!-- ID: TASK-395 | Fuentes: Pendientes.md -->
### [ ] [TASK-395] P2 — PRIORIDAD MEDIA


---

<!-- ID: TASK-399 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-399] [P2] [Monitoreo y Salud - Supervisión de Disponibilidad y Salud de Servicios Distribuidos]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `CatalogoServicios`, `F23-Task04`, `F23-Task05`.
- **Capacidades Relacionadas:** F23-024, F23-026.
- **Problema Detectado:**
  Existe una herramienta de supervisión parcial, pero no ofrece una visión completa de la disponibilidad de todas las cuentas y servicios registrados.
- **Requisitos Funcionales:**
  1. Consultar periódicamente la disponibilidad y latencia de cada microservicio registrado (Health Check).
  2. Verificar la comunicación bidireccional con cada endpoint Apps Script.
  3. Comprobar la validez de la autenticación HMAC y autorizaciones de acceso.
  4. Identificar fallos de acceso o errores de permisos hacia los Spreadsheets subyacentes.
  5. Registrar tiempos de respuesta y latencia de red.
  6. Clasificar el estado del servicio en: `Disponible`, `Degradado`, `Desconectado`, `ErrorAutenticacion`.
  7. Registrar fecha y hora de la última comunicación exitosa con cada nodo.
  8. Identificar patrones de fallos continuos o intermitentes.
  9. Notificar inmediatamente a los administradores ante caídas de servicios críticos.
  10. Mostrar un panel centralizado de salud de infraestructura distribuida en tiempo real.
  11. Permitir consultar el historial cronológico de incidentes por servicio.
  12. Detectar servicios que dejaron de responder tras un nuevo despliegue o rotación de credenciales.
- **Comportamiento Esperado:**
  El administrador podrá identificar qué servicios funcionan, cuáles tienen problemas de autorización y cuáles están completamente desconectados.
- **Criterios de Aceptación:**
  - [ ] Supervisar dos servicios pertenecientes a cuentas de Google diferentes.
  - [ ] Simular la desconexión de uno de ellos y verificar su detección y marcación como `Desconectado`.
  - [ ] Restablecer el servicio y verificar la actualización automática a `Disponible`.
  - [ ] Simular un error de clave HMAC y verificar que se distingue de una caída física de red.
  - [ ] Consultar el panel central de salud y el historial de eventos de disponibilidad.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14305-14339; clave TASK-400; asignación única: Otros -->

---

<!-- ID: TASK-400 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T19.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-400] [P2] [Rendimiento y Cuotas - Optimización del Motor de Flujos y Consumo de Cuotas de Google Apps Script]
- **Hallazgo de origen:** secciones 2 y 4; IndexedDB y fallback de fetchApi.
- **Severidad:** Alta. **Objetivo:** evitar que datos locales antiguos o fallbacks se presenten como información vigente confirmada.
- **Acción ejecutable:** incorporar TTL/edad/versión a entradas IndexedDB; marcar estados fresh/stale/loading/error; definir por dominio cuándo se permite servir stale; no sustituir indiscriminadamente fallos de red por respuestas exitosas; exponer al consumidor si el dato procede de caché, fallback o servidor; reconciliar con versión de servidor.
- **Archivos/módulos:** `js/persistence.js` (`PersistenceManager.get/set`); `js/api.js` (`fetchApi`); `js/config.js` (`CACHE_POLICIES`); `syncAcademicScope`.
- **Dependencias/riesgos:** TASK-062 y TASK-234; riesgo de ocultar indisponibilidad o aplicar valores predeterminados sobre datos locales más recientes.
- **Alcance:** consistencia eventual permitida por dominio y presentación de frescura; no prohibir toda caché local.
- **Criterios de aceptación:** cada entrada tiene timestamp/versión/TTL; expiradas se marcan stale; consumidor distingue caché/fallback/servidor; fallbacks no se confunden con confirmación vigente; reglas por dominio documentadas; pruebas de datos vencidos, offline, recuperación y reconciliación.
- **Prioridad:** conservar la prioridad vigente de TASK-400. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; PersistenceManager devuelve IndexedDB sin comprobar antigüedad y fetchApi puede responder con fallbacks de éxito.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task03`, `F23-Task12`, `F23-Task14`.
- **Capacidades Relacionadas:** F23-011, F23-009, F23-014.
- **Problema Detectado:**
  Las operaciones sincrónicas, las consultas repetidas y el almacenamiento centralizado pueden generar contención, consumo elevado de cuotas y fallos por límites de ejecución.
- **Requisitos Funcionales:**
  1. Medir y supervisar el consumo de recursos por servicio y cuenta propietaria (llamadas `UrlFetchApp`, operaciones `SpreadsheetApp`, triggers).
  2. Registrar tiempos de ejecución de cada endpoint Apps Script.
  3. Reducir lecturas y escrituras redundantes utilizando arreglos en memoria y operaciones por lotes.
  4. Agrupar operaciones compatibles en una única llamada de almacenamiento.
  5. Utilizar caché en memoria (`CacheService`) exclusivamente para datos cuya consistencia eventual sea admisible.
  6. Implementar paginación obligatoria en consultas extensas de trámites y bandejas de trabajo.
  7. Evitar recuperar todas las filas de la hoja para renderizar vistas de pendientes.
  8. Procesar lotes con límites de tamaño adaptativos.
  9. Supervisar bloqueos de concurrencia y tiempos de espera en `LockService`.
  10. Distribuir la carga de I/O entre múltiples particiones de Spreadsheets según el catálogo institucional.
  11. Incorporar indicadores de consumo y alertas tempranas por proximidad al 80% de las cuotas diarias de Google.
  12. Permitir configurar umbrales de advertencia personalizados por servicio.
  13. Diferenciar límites por usuario, por proyecto Apps Script y por cuenta de Google Workspace.
  14. Evitar que la distribución de cuentas se utilice indebidamente para evadir políticas o restricciones de Google.
- **Comportamiento Esperado:**
  El sistema deberá mantener un rendimiento estable, identificar los servicios sobrecargados y distribuir operaciones cuando la arquitectura y las autorizaciones lo permitan.
- **Criterios de Aceptación:**
  - [ ] Ejecutar pruebas de carga sintéticas y medir tiempos de respuesta y llamadas a Google APIs.
  - [ ] Comprobar que las consultas paginadas reducen drásticamente la transferencia de datos innecesarios.
  - [ ] Simular límites de ejecución de 6 minutos y comprobar que los trabajos extensos se fraccionan de forma reanudable.
  - [ ] Comparar métricas de consumo de celdas y tiempo de ejecución antes y después de la optimización.
  - [ ] Verificar que el uso de caché no genera inconsistencias en estados de decisiones críticas.
- **Ampliación C1.26 / FASE2-T19:** La regla de utilizar `CacheService` solo para datos que admiten consistencia eventual debe aplicarse expresamente a decisiones de autorización, estado de cuenta, delegaciones, permisos y datos financieros. Las cachés de seguridad requieren identidad, TTL acotado e invalidación verificable; los fallos de la fuente de verdad deben distinguirse de la ausencia legítima de datos. La caché local IndexedDB debe exponer antigüedad y estado de sincronización, no presentar contenido vencido como confirmado.
- **Criterios adicionales:** Ninguna decisión crítica puede conceder permisos basándose en una entrada vencida ni en un fallback estático tras fallo de fuente. Los datos personales y respuestas idempotentes deben permanecer aislados por usuario. Las pruebas deben cubrir fuente caída, caché caliente/fría, expiración, mutación e identidad cruzada.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14778-14831; clave TASK-410; asignación única: Otros -->

---

<!-- ID: TASK-410 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-410] [P2] [Interoperabilidad - API de Consulta y Exportación Estructurada de Indicadores Institucionales]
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14892-14951; clave TASK-413; asignación única: Otros -->

---

<!-- ID: TASK-411 | Fuentes: Pendientes.md -->
### [ ] [TASK-411] P2 — PRIORIDAD MEDIA


---

<!-- ID: TASK-413 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-413] [P2] [Arquitectura de Conectores - Arquitectura Común de Conectores Externos]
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
