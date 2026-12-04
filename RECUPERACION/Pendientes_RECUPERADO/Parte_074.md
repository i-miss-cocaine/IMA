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
     - Número o etiqueta semántica de versión (ej. `v1.0.0`, `SACE-2026-v2`).
     - Fecha de creación y fecha de vigencia.
     - Estado (`Borrador`, `Vigente`, `Obsoleto`, `Deprecado`).
     - Estructura de datos y campos obligatorios.
     - Compatibilidad con versiones de esquemas internos.
     - Registro de cambios (Changelog) respecto a la versión anterior.
     - Responsable de la versión.
     - Documentación técnica o normativa relacionada.
  2. Compatibilidad ante actualizaciones de formatos:
     - Identificar perfiles y conectores afectados ante cambios en estructuras externas.
     - Determinar qué campos cambiaron (agregados, eliminados, modificados).
     - Detectar incompatibilidades antes de la ejecución.
     - Evitar ejecutar operaciones con formatos obsoletos cuando exista riesgo de corrupción.
     - Conservar versiones anteriores para permitir consultas y reproducciones históricas.
     - Permitir migraciones controladas de perfiles de mapeo hacia nuevas versiones.
- **Cambios Necesarios:**
  1. Extender el registro de versiones en `CatalogoContratos` y tablas asociadas.
  2. Incorporar validador de compatibilidad de esquemas entre perfiles y entidades.
  3. Crear interfaz de visualización de versiones y changelogs.
  4. Incorporar marcas de advertencia cuando un perfil utilice una versión deprecada.
  5. Permitir la coexistencia de múltiples versiones de plantillas SACE según el año lectivo evaluado.
- **Comportamiento Esperado:**
  Los cambios en formatos externos o contratos no romperán silenciosamente las importaciones en curso. El sistema identificará qué componentes requieren actualización y preservará las versiones históricas.
- **Criterios de Aceptación:**
  - [ ] Consultar versiones de plantillas SACE y contratos API existentes en el sistema.
  - [ ] Crear una nueva versión de prueba de una plantilla y verificar su registro en el catálogo.
  - [ ] Comprobar que la versión anterior de la plantilla se conserva inalterada.
  - [ ] Identificar automáticamente los perfiles de mapeo afectados ante cambios de campos en una entidad.
  - [ ] Verificar que los perfiles incompatibles son marcados y no se ejecutan silenciosamente.
  - [ ] Comprobar que una operación histórica conserva la versión original del contrato utilizado.
  - [ ] Verificar que la actualización de una plantilla no altera registros ya procesados en el pasado.
  - [ ] Comprobar que la versión vigente y activa puede identificarse de manera unívoca.
- **Estado:** [ ] Pendiente

---
---
### [TASK-417] [F25-Task12] [P2] [SACE - Fortalecimiento de la Generación y Validación de Archivos SACE Oficiales]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - Hojas `PlantillasSACEVerificadas`, `CalificacionesEstudiantes`
- **Estado de Partida:** Completa y verificada; optimización y ampliación controlada.
- **Dependencias Expuestas:** F25-003, F25-004 y F25-017.
- **Capacidades Relacionadas:** F25-008, F25-017.
- **Problema que Resuelve:**
  La generación de archivos SACE ya valida columnas obligatorias, conserva estados no evaluables y aplica la regla de recuperación identificada en la auditoría. No corresponde reconstruir estas capacidades. La mejora consiste en ampliar la administración de plantillas, la validación de datos y la trazabilidad de los archivos generados, evitando que la compatibilidad dependa de una única estructura fija.
- **Requisitos Funcionales:**
  1. Administración ampliada de plantillas SACE:
     - Mantener plantillas independientes por procedimiento oficial (Matrícula inicial, Calificaciones parciales, Cuadro final de rendimiento).
     - Identificar la versión oficial de cada plantilla.
     - Registrar procedencia institucional y fecha de verificación.
     - Identificar campos obligatorios y opcionales.
     - Identificar tipos de datos y valores admitidos por la Secretaría de Educación de Honduras.
     - Detectar cambios de estructura oficial.
     - Permitir desactivar plantillas obsoletas conservando versiones históricas.
  2. Validación académica estricta:
     - Conservar las reglas existentes verificadas: identificación del estudiante (DNI/código SACE), nombre del alumno, calificación ordinaria, calificación de recuperación, estados no evaluables (`Pendiente`, `Exento`, `Ausente`) y cálculo de nota final (`Math.max(ordinaria, recuperacion)`).
     - No convertir automáticamente valores como `Pendiente`, `Exento` o `Ausente` en cero (0).
     - La regla de cálculo de recuperación no debe modificarse sin verificar que corresponde al procedimiento oficial y a la plantilla vigente.
  3. Validaciones adicionales previas a la generación:
     - Identificar estudiantes matriculados sin correspondencia en el cuadro SACE.
     - Detectar identificadores repetidos en el grupo evaluado.
     - Detectar calificaciones fuera de rango (menores a 0 o mayores a 100).
     - Comprobar campos obligatorios completos.
     - Validar que el período académico coincida con el ciclo evaluado.
     - Identificar asignaturas o secciones incompatibles.
     - Advertir sobre registros incompletos mostrando lista de errores antes de generar el archivo final.
  4. Evidencia y trazabilidad de generación:
     - Relacionar cada archivo con plantilla y versión, período académico, asignatura, sección, docente responsable, fecha y hora de generación, datos incluidos y resultado de validación.
- **Cambios Necesarios:**
  1. Ampliar la administración de plantillas verificadas en `PlantillasSACEVerificadas`.
  2. Relacionar plantillas con procedimientos específicos de Secretaría de Educación.
  3. Integrar validaciones de integridad académica en `fillAndExportSACETemplate`.
  4. Incorporar control de estudiantes duplicados y notas fuera de rango.
  5. Incorporar información de procedencia y versión al historial de descargas.
  6. Mantener el formato de salida requerido por cada plantilla oficial.
  7. Evitar modificar las reglas académicas ya verificadas sin necesidad demostrada.
- **Comportamiento Esperado:**
  El personal docente y de secretaría podrá generar cuadros SACE oficiales con validación previa exhaustiva, garantizando que el archivo cumpla las normativas de la Secretaría de Educación sin alterar calificaciones de los estudiantes.
- **Criterios de Aceptación:**
  - [ ] Generar un archivo utilizando la plantilla actualmente verificada y comprobar que se conserva su estructura oficial.
  - [ ] Verificar que los estados no evaluables (`Pendiente`, `Exento`, `Ausente`) permanecen intactos sin transformarse en cero.
  - [ ] Probar calificaciones ordinarias y de recuperación verificando el cálculo de nota final SACE.
  - [ ] Probar valores fuera de rango (< 0 o > 100) y comprobar que son bloqueados con advertencia clara.
  - [ ] Probar estudiantes duplicados en la lista y verificar detección.
  - [ ] Probar estudiantes sin identificación válida y comprobar reporte de inconsistencia.
  - [ ] Comprobar que una plantilla obsoleta genera una advertencia o bloqueo según su nivel de incompatibilidad.
  - [ ] Verificar que el archivo generado queda vinculado a su plantilla, versión y responsable en auditoría.
  - [ ] Comprobar que las 53 pruebas de la suite académica existente continúan aprobadas al 100%.
  - [ ] Verificar que no se presenta el archivo como aceptado por SACE si no se ha realizado una validación oficial de carga.
- **Estado:** [ ] Pendiente

---
---
### [TASK-418] [F25-Task13] [P2] [Contratos API - Ampliación del Intercambio Estructurado mediante API Institucional]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Hojas `CatalogoContratos`, `CatalogoServicios`
- **Estado de Partida:** Completa y verificada; ampliación de capacidades.
- **Dependencias Expuestas:** F25-001, F25-008 y F25-012.
- **Capacidades Relacionadas:** F25-013, F25-012, F25-016.
- **Problema que Resuelve:**
  La plataforma ya cuenta con endpoints y contratos documentados. La mejora consiste en asegurar que las operaciones de intercambio relacionadas con las nuevas integraciones mantengan contratos coherentes, versionados y reutilizables.
- **Requisitos Funcionales:**
  1. Definir formalmente en cada contrato API:
     - Identificador de operación.
     - Versión semántica del contrato.
     - Método de transporte (POST).
     - Estructura de solicitud (JSON Schema).
     - Estructura de respuesta exitosa.
     - Campos obligatorios y opcionales.
     - Tipos de datos e identificadores.
     - Reglas de validación de negocio.
     - Permisos requeridos (RBAC/HMAC).
     - Códigos de resultado y formato estándar de errores.
     - Límites de consulta y paginación.
  2. Operaciones relacionadas con integraciones externas:
     - Consultar integraciones disponibles (`getIntegrationsCatalog`).
     - Consultar estado de una conexión (`getIntegrationStatus`).
     - Iniciar una importación masiva (`startBulkImport`).
     - Consultar el progreso de una importación (`getImportProgress`).
     - Consultar resultados y errores de una ejecución.
     - Solicitar una exportación estructurada (`requestDataExport`).
     - Consultar el resultado de una exportación.
     - Consultar el estado de sincronización entre fuentes.
  3. Seguridad: las operaciones que modifican datos deben exigir autorización específica y controles de idempotencia cuando puedan repetirse.
- **Cambios Necesarios:**
  1. Incorporar los contratos necesarios para las nuevas operaciones de integración en `CatalogoContratos`.
  2. Mantener la estructura de los contratos existentes de los microservicios.
