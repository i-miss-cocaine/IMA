     - Si surge disputa sobre la estrategia ante fallos, permitir configurar el comportamiento (`COMPENSACION_AUTOMATICA_INVERSA` vs `PAUSA_PARA_REANUDACION_ASISTIDA`).
  2. *Procesos interdepartamentales cubiertos:*
     - Admisión $\rightarrow$ Expediente $\rightarrow$ Matrícula $\rightarrow$ Asignación Académica $\rightarrow$ Cargo Arancelario Inicial.
     - Contratación $\rightarrow$ Expediente Laboral $\rightarrow$ Usuario $\rightarrow$ Permisos $\rightarrow$ Registro en Planilla Salarial.
     - Compra $\rightarrow$ Aprobación Jerárquica $\rightarrow$ Orden $\rightarrow$ Recepción $\rightarrow$ Kardex Inventario $\rightarrow$ Cuenta por Pagar.
     - Pago $\rightarrow$ Actualización de Cargo $\rightarrow$ Comprobante $\rightarrow$ Asiento Contable por Partida Doble.
     - Multas o consumos de servicios complementarios $\rightarrow$ Cargo Financiero en Cuenta Estudiantil.
     - Anulación de operaciones $\rightarrow$ Reversión simétrica de efectos colaterales.
  3. *Idempotencia, compensación y reanudación:*
     - Idempotencia estricta mediante claves hash que impidan duplicar expedientes, matrículas, cobros o asientos contables.
     - Acciones compensatorias preservando trazabilidad: prohibido borrar registros; registrar marcas de anulación/compensación.
     - Generar ticket de incidencia automática con contexto técnico cuando una compensación automática falle.
     - Capacidad de reanudar una transacción interrumpida desde la última etapa válida sin duplicar pasos previos.
     - Aislamiento de responsabilidades: el orquestador interactúa únicamente a través de las APIs autorizadas de cada microservicio.
- **Criterios de Aceptación:**
  - [ ] Una falla inducida en cualquier etapa no produce duplicados ni registros inconsistentes en otros servicios.
  - [ ] Los pasos completados quedan identificados y son auditables con su `sagaId` y `correlationId`.
  - [ ] Las compensaciones generan trazabilidad y conservan los registros originales con estado compensado.
  - [ ] Las solicitudes repetidas con el mismo identificador no duplican efectos secundarios.
  - [ ] Las transacciones que requieren intervención manual aparecen en una bandeja de incidencias para resolución.
  - [ ] Se verifica la recuperación exitosa de una matrícula interrumpida antes de generar el cargo financiero.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5544-5576; clave TASK-125; asignación única: Dirección -->

---

<!-- ID: TASK-125 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-125] [P0] Catálogo de proyecciones de campos y compartición mínima de información entre departamentos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 3 (Privacidad, principio de menor privilegio y máscaras de atributos)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`getStudentMinimalFinancialContext`)
  - `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
  - Hoja de Cálculo: `CatalogoProyeccionesCompartidas`
- **Subcapacidades Relacionadas:** F37-02, F37-05, F37-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-08), Matriz CAR-F37-08 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las consultas interdepartamentales devuelven filas completas u objetos completos de entidades, incluso cuando el departamento receptor solo necesita unos cuantos atributos. Consultas financieras que necesitan validar a un estudiante reciben el expediente completo (teléfonos de emergencia, tutores secundarios, notas disciplinarias, orientaciones psicológicas), exponiendo datos confidenciales innecesarios.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Mecanismo declarativo de proyección de atributos (Lista Blanca):*
     - Crear un catálogo central de proyecciones por entidad de origen, departamento solicitante, módulo, operación y rol del usuario.
     - La respuesta del backend debe construirse mediante una lista permitida de campos (proyección estricta), excluyendo por defecto cualquier atributo no autorizado.
     - Prohibir el uso de listas negras que eliminen atributos a posteriori; la construcción debe ser aditiva solo con los campos autorizados.
     - Aplicar la máscara en consultas individuales, listados, búsquedas, exportaciones y objetos anidados.
  2. *Proyección específica para Contabilidad:*
     - Una consulta financiera sobre un estudiante solo puede retornar: `estudianteId`, `nombreCompleto`, `codigoEstudiante`, `matriculaId`, `grado`, `seccion`, `estadoMatricula`, `periodoAcademico` y `responsablePagoId`.
     - Excluir estrictamente: teléfonos de emergencia, observaciones disciplinarias, notas académicas, informes psicológicos y documentos personales.
  3. *Acceso estrictamente de solo lectura:*
     - Las referencias compartidas entre departamentos deben ser de solo lectura para el departamento receptor sin permitir mutaciones cruzadas.
- **Criterios de Aceptación:**
  - [ ] Consultar un estudiante desde Contabilidad devuelve únicamente los campos autorizados en la proyección.
  - [ ] Los campos restringidos (notas, disciplina, psicología) no aparecen en JSON, objetos anidados ni búsquedas.
  - [ ] Un usuario con permiso financiero no adquiere acceso a expedientes académicos completos.
  - [ ] Las consultas conservan los identificadores estables necesarios para relacionar pagos y matrículas.
  - [ ] Las respuestas de error o depuración no filtran información confidencial.
- **Dependencias:** F37-Task01.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6273-6305; clave TASK-146; asignación única: Dirección -->

---

<!-- ID: TASK-146 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-146] [P0] Implementar bitácora forense de consultas, accesos y descargas (F40-05)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 8 (Auditoría forense y trazabilidad de eventos)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`getSecureDocumentStream`, `getStudentDocuments`)
  - `backend/accounting-service/Code.gs` (`getEmployeeDocuments`, `getIssuedSchoolDocuments`)
  - `backend/user-service/Code.gs` (`logStructuredEvent`)
  - Hoja de Cálculo: `LogsSistema`
- **Subcapacidades Relacionadas:** F40-05, F40-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-14), D (E2E-02) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El historial registra sustituciones pero carece de trazabilidad de consultas, vistas previas, descargas e intentos de acceso denegados. Las descargas directas quedan fuera del radar de seguridad institucional.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Esquema estructurado de eventos forenses:*
     - Campos obligatorios: ID de evento, Usuario y rol, Documento y versión, Tipo de operación, Fecha y hora ISO, Resultado (SUCCESS/FAILED), Motivo de denegación, Canal de acceso, IP del cliente, ID de sesión/correlación (sin almacenar credenciales ni tokens).
  2. *Catálogo de eventos estandarizados:*
     - Registrar: `DOCUMENT_VIEWED`, `DOCUMENT_DOWNLOADED`, `DOCUMENT_PREVIEWED`, `DOCUMENT_VERSION_RESTORED`, `DOCUMENT_ACCESS_DENIED`, `DOCUMENT_PERMISSION_CHANGED`, `DOCUMENT_SIGNATURE_REGISTERED`, `DOCUMENT_INTEGRITY_FAILED`.
     - Registrar intentos denegados, incluidos aquellos realizados mediante manipulación de IDs.
     - Permitir búsquedas por usuario, documento, categoría, operación, resultado y fecha.
     - Proteger la bitácora contra modificaciones desde perfiles operativos ordinarios.
     - Excluir contraseñas, secretos o contenido completo de archivos en los registros.
- **Criterios de Aceptación:**
  - [ ] Visualizar un documento genera el evento `DOCUMENT_VIEWED`.
  - [ ] Descargar un documento genera el evento `DOCUMENT_DOWNLOADED`.
  - [ ] Accesos denegados por falta de permisos o manipulación de IDs generan `DOCUMENT_ACCESS_DENIED` con severidad `WARN`.
  - [ ] Restaurar versiones registra usuario, versión de origen y resultado.
  - [ ] Los eventos son ordenados y filtrables sin exponer datos sensibles.
  - [ ] Usuarios operativos no pueden alterar ni borrar eventos de la bitácora.
- **Dependencias:** F40-Task04, F40-Task03, F40-Task07.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6306-6338; clave TASK-147; asignación única: Dirección -->

---

<!-- ID: TASK-147 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-147] [P0] Incorporar un rol independiente de auditoría de solo lectura (F40-03)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 9 (Segregación de funciones y fiscalización institucional)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`ROLE_PERMISSIONS`)
  - `backend/accounting-service/Code.gs` (`ROLE_PERMISSIONS`)
  - `backend/user-service/Code.gs` (`ROLE_PERMISSIONS`, `getAuditReport`)
  - `backend/developer-service/Code.gs` (`ROLE_PERMISSIONS`)
- **Subcapacidades Relacionadas:** F40-01, F40-17.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-17), D (E2E-06) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe un rol de auditoría aislado. Consultar bitácoras exige roles con facultades administrativas, de edición o aprobación, violando la separación de funciones y permitiendo que quien audita pueda modificar los registros que examina.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Definición de rol formal en microservicios:*
     - Incorporar el rol `Auditor` en `ROLE_PERMISSIONS` de todos los microservicios.
     - Facultades autorizadas: Metadatos documentales, Historial de versiones, Historial de operaciones, Registros de accesos y descargas, Estado de integridad, Relaciones entre documentos, Políticas de conservación, Firmas y aprobaciones, Reportes de auditoría.
  2. *Separación estricta y prohibición de modificaciones:*
     - Separar consulta de metadatos de la descarga de binarios.
     - Denegar terminantemente: Subir o sustituir documentos, Editar metadatos, Aprobar o rechazar documentos, Firmar documentos, Eliminar o restaurar archivos, Cambiar permisos, Modificar políticas, Alterar registros de auditoría.
     - Alcance configurable: Institucional, Por departamento, Por expediente, Por periodo, Por categoría documental.
     - Registrar consultas y exportaciones de auditores. La revocación del rol no altera los registros históricos generados.
- **Criterios de Aceptación:**
  - [ ] El rol `Auditor` consulta registros y metadatos dentro de su departamento asignado.
  - [ ] Consultas fuera de su departamento son denegadas.
  - [ ] Intentar editar, aprobar, firmar, sustituir o eliminar documentos con rol `Auditor` devuelve denegación de acceso.
  - [ ] Intentar cambiar permisos o invocar mutaciones backend resulta en rechazo inmediato.
  - [ ] El rol `Auditor` no hereda facultades de Administrador o Director.
  - [ ] Las exportaciones realizadas quedan registradas en la bitácora.
- **Dependencias:** F40-Task01, F40-Task08.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6506-6551; clave TASK-153; asignación única: Dirección -->

---

<!-- ID: TASK-153 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-153] [P0] Aislamiento departamental estricto y autorización por ámbito institucional
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 1 (Aislamiento perimetral y autorización basada en atributos - ABAC)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`validateAcademicResponsibilityAndScopeAccess`)
  - `backend/accounting-service/Code.gs` (`validateRolePermission`)
  - `backend/user-service/Code.gs` (`assignRoleScope`, `getUserContextScope`)
  - `ROLE_PERMISSIONS` en todos los servicios backend
  - Estructuras: `ExpedientesInstitucionales`, `DocumentosEstudiante`, `DocumentosLaborales`, `SolicitudesFirmas`
- **Subcapacidades Relacionadas:** F41-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-08), E (E2E-41-09) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los servicios aplican permisos generales mediante `ROLE_PERMISSIONS`, pero no siempre comprueban que el documento o expediente solicitado pertenezca al departamento autorizado para el usuario. Modificar el identificador enviado en una petición directa puede permitir obtener datos generales de otro ámbito o expediente ajeno.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Validación perimetral del ámbito del usuario:*
     - Obtener el departamento y los ámbitos autorizados a partir de la identidad autenticada (`payload._verifiedUserId` / `claims`).
     - No confiar en el departamento ni en el identificador de expediente enviado por el cliente.
     - Comprobar que el usuario mantiene una relación activa con el departamento asignado.
     - Considerar los permisos especiales de Dirección, Administración y otros roles con alcance institucional transversal formalmente autorizados.
  2. *Validación de propiedad del recurso:*
     - Determinar el departamento propietario del documento, expediente o registro antes de devolver datos o aplicar mutaciones.
     - Verificar que el recurso pertenece al ámbito autorizado del solicitante.
     - Repetir la comprobación en operaciones de consulta, modificación, eliminación, descarga, firma y restauración.
  3. *Control granular por operación:*
     - Separar estrictamente permisos para: Consultar metadatos, Consultar contenido, Descargar, Crear, Editar, Eliminar, Aprobar, Firmar, Compartir, Revocar acceso, Exportar y Consultar historial.
  4. *Referencias compartidas autorizadas:*
     - Permitir compartir referencias específicas entre departamentos bajo autorización explícita sin exponer el expediente completo.
     - Definir qué campos y documentos quedan disponibles, registrar quién autorizó el acceso, establecer alcance/vigencia y permitir revocarlo.
     - Verificar nuevamente la vigencia de los permisos al utilizar una referencia compartida.
  5. *Aislamiento en consultas, búsquedas e importaciones:*
     - Aplicar filtros departamentales en el backend; evitar que la búsqueda global o autocompletados revelen registros de otros departamentos.
     - Validar el departamento de destino antes de importar registros; rechazar asignaciones a departamentos no autorizados o archivos que mezclen registros de ámbitos diferentes sin rol institucional global.
  6. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL`: `BLOQUEO_TOTAL_CROSS_DEPARTAMENTO` (por defecto) vs. `PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL`.
- **Criterios de Aceptación:**
  - [ ] Un usuario de un departamento no puede consultar registros de otro mediante manipulación de IDs en peticiones backend.
  - [ ] Las consultas directas a los endpoints aplican las mismas restricciones que la interfaz de usuario.
