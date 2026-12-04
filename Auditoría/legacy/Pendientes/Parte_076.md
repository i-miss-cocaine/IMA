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
  3. Incorporar control de versiones ante modificaciones estructurales.
  4. Definir respuestas consistentes con metadatos de ejecución.
  5. Incorporar paginación universal para resultados extensos.
  6. Incorporar límites adaptativos de consulta (rate limits).
  7. Relacionar cada contrato con su conector en el catálogo.
  8. Documentar ejemplos de solicitudes y respuestas para desarrolladores autorizados.
- **Comportamiento Esperado:**
  Los sistemas externos autorizados podrán interoperar con la plataforma mediante contratos claros y predecibles, garantizando seguridad, consistencia de datos y compatibilidad entre versiones.
- **Criterios de Aceptación:**
  - [ ] Consultar los contratos existentes en `CatalogoContratos` y verificar su integridad.
  - [ ] Verificar que los nuevos contratos de integración están debidamente registrados.
  - [ ] Probar solicitudes válidas e inválidas comprobando validación de esquemas.
  - [ ] Verificar que las respuestas siguen estrictamente la estructura JSON documentada.
  - [ ] Comprobar que los permisos institucionales se validan en el servidor antes de responder.
  - [ ] Probar solicitudes repetidas de operaciones de escritura y comprobar la idempotencia.
  - [ ] Verificar que los cambios de versión no rompen contratos anteriores sin un procedimiento de deprecación.
  - [ ] Comprobar que los mensajes de error no revelan información interna de infraestructura.
  - [ ] Verificar que la documentación de contratos corresponde fielmente a la implementación real.
- **Estado:** [ ] Pendiente

---
---
### [TASK-419] [F25-Task14] [P2] [Supervisión - Mejoras de Administración y Supervisión Centralizada de Integraciones]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `js/ui-common.js`
- **Estado de Partida:** Mejora sobre catálogo y trazabilidad existentes.
- **Dependencias Expuestas:** F25-001, F25-015 y F25-018.
- **Capacidades Relacionadas:** F25-018, F25-001, F25-015.
- **Problema que Resuelve:**
  La plataforma cuenta con registros de migración y eventos, pero necesita una experiencia unificada para supervisar la salud de las conexiones y detectar operaciones que requieren intervención.
- **Requisitos Funcionales:**
  1. Incorporar un panel de control y supervisión de integraciones externas con indicadores clave:
     - Total de integraciones registradas en el catálogo.
     - Cantidad de integraciones activas y en línea.
     - Cantidad de integraciones desconectadas o suspendidas.
     - Cantidad de integraciones con errores recurrentes.
     - Operaciones pendientes de procesamiento en colas.
     - Operaciones completadas satisfactoriamente en el día.
     - Operaciones fallidas que requieren atención.
     - Fecha y hora de la última ejecución global.
     - Fecha y hora de la última ejecución satisfactoria.
     - Errores más frecuentes categorizados.
     - Tiempo promedio de ejecución por conector.
     - Volumen total de registros procesados en el período.
  2. Acceso directo al detalle de cada integración y a sus bitácoras de auditoría.
  3. Alertas operativas estructuradas ante:
     - Credenciales de pasarelas o servicios a punto de vencer.
     - Autorización o token revocado por servicio externo.
     - Fallos repetidos de conexión o timeouts de red.
     - Importaciones masivas interrumpidas sin reanudar.
     - Webhooks de pago recibidos y no procesados.
     - Sincronizaciones con desfase superior al umbral configurado.
     - Plantillas o esquemas detectados como incompatibles.
     - Consumo cercano a límites de cuotas de Apps Script / Google APIs.
     - Operaciones marcadas para revisión manual obligatoria.
  4. Diferenciar alertas críticas de advertencias meramente informativas.
- **Cambios Necesarios:**
  1. Implementar servicio de métricas de integraciones en `developer-service` (`getIntegrationsHealthMetrics`).
  2. Integrar datos de `CatalogoIntegracionesExternas`, `AuditoriaMigraciones` y `RegistroEventos`.
  3. Crear vista de supervisión en el panel de administración institucional.
  4. Incorporar evaluador de alertas de salud de integraciones.
  5. Implementar filtros por conector, severidad y estado operativo.
- **Comportamiento Esperado:**
  Los administradores podrán conocer de un vistazo el estado de salud de todas las conexiones institucionales, anticiparse a caídas de servicio y atender operaciones con fallos sin demoras.
- **Criterios de Aceptación:**
  - [ ] Consultar el estado general de las integraciones en el panel de supervisión.
  - [ ] Verificar que los indicadores de salud proceden de operaciones reales registradas.
  - [ ] Identificar de forma inmediata integraciones con errores o desconectadas mediante alertas visuales.
  - [ ] Consultar el detalle de errores específicos de una conexión con un solo clic.
  - [ ] Verificar que las alertas operativas corresponden a condiciones reales y no espurias.
  - [ ] Comprobar que una integración inactiva no se presenta falsamente como operativa.
  - [ ] Verificar que los usuarios solo consultan información y métricas acordes a su perfil RBAC.
  - [ ] Comprobar que los indicadores de salud se actualizan inmediatamente después de cada ejecución.
- **Estado:** [ ] Pendiente

---
## FASE 26 — CONFIGURACIÓN INSTITUCIONAL Y PERSONALIZACIÓN
---
### [TASK-420] P2 — PRIORIDAD MEDIA

---
### [TASK-421] [F26-Task06] [P2] [Historial y Recuperación - Centro de Historial, Comparación y Restauración de Configuraciones Críticas]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - Hojas `ConfiguracionSistema`, `RegistroEventos`, `HistorialVersionesConfiguracion`
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F26-011, F26-012.
- **Estado de Partida:** Protección e historial completos y verificados; falta la herramienta de restauración identificada en el backlog.
- **Dependencias Expuestas:** Versionado actual de `ConfiguracionSistema`, `RegistroEventos`, roles y permisos, motor de precedencia (`F26-Task01`) e invalidación reactiva (`F26-Task05`).
- **Problema que Resuelve:**
