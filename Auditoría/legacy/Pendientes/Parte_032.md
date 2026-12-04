  - `backend/academic-service/Code.gs` (`linkHistoricalDocumentToStudent`, `getUnassignedHistoricalDocuments`)
  - `js/secretary.js`
  - Hoja de Cálculo: `DocumentosHistoricosPendientes`
- **Subcapacidades Relacionadas:** 3.5, 3.4.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.5), Matriz CAR-F39-05 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Documentos históricos de periodos anteriores (actas viejas, constancias de egresados) carecen de identificadores institucionales actuales o presentan variaciones de nombres/apellidos por matrimonios o traslados. Sin una bandeja asistida, estos documentos quedan huérfanos o se asignan erróneamente a alumnos homónimos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección de candidatos y niveles de coincidencia:*
     - Analizar metadatos y texto extraído para detectar posibles referencias a estudiantes, docentes o expedientes.
     - Clasificar coincidencias en: exacta por ID, exacta por nombre completo y fecha, probable por similitud, ambigua entre varios candidatos y sin coincidencia identificable.
     - Prohibir terminantemente la asignación automática en coincidencias ambiguas o basadas únicamente en nombres.
  2. *Bandeja de resolución y confirmación auditada:*
     - Auto-crear la hoja `DocumentosHistoricosPendientes` para documentos no asignados.
     - Proveer interfaz para que el funcionario de Secretaría/Archivo visualice el documento, compare los expedientes candidatos propuestos y confirme o descarte manualmente la asociación.
     - Conservar la identidad histórica original del documento sin modificar sus nombres antiguos para forzar coincidencias.
     - Auditar en bitácora el usuario responsable, fecha, documento, expediente vinculado y candidatos descartados.
- **Criterios de Aceptación:**
  - [ ] Identifica y sugiere candidatos para documentos históricos con variaciones de nombres o sin código oficial.
  - [ ] Evita asignaciones automáticas dudosas requiriendo confirmación humana auditada.
  - [ ] Conserva los datos históricos originales en el documento digitalizado.
  - [ ] Permite corregir o revertir una asociación errónea sin eliminar el archivo original.
- **Dependencias:** F39-Task01, F39-Task03, F39-Task05.
- **Estado:** [ ] Pendiente

---
---
### [TASK-139] [F40-Task01] [P0] Completar el control granular de permisos por operación documental (F40-21)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 1 (Matriz base de autorización por operación)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`ROLE_PERMISSIONS`, `validateRolePermission`)
  - `backend/accounting-service/Code.gs` (`ROLE_PERMISSIONS`, `validateRolePermission`)
  - `backend/user-service/Code.gs` (`ROLE_PERMISSIONS`, `savePermissionMatrix`, `getPermissionMatrix`)
  - `backend/developer-service/Code.gs` (`ROLE_PERMISSIONS`)
  - Hojas de Cálculo: `MatrizPermisosDocumentales`, `ConfiguracionInstitucional`
- **Subcapacidades Relacionadas:** F40-01, F40-02, F40-03, F40-21.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-01) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La matriz actual de permisos no separa suficientemente la lectura de metadatos, la vista previa en pantalla, la descarga de archivos y otras operaciones sensibles. Esto permite que una autorización general de consulta pueda terminar concediendo acceso irrestricto al contenido binario del documento.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Definición de permisos independientes por operación:*
     - Establecer permisos atómicos e independientes para: `Consultar metadatos`, `Ver el historial`, `Visualizar el contenido (vista previa)`, `Descargar el original`, `Descargar una copia derivada`, `Subir documentos`, `Sustituir versiones`, `Restaurar versiones`, `Editar metadatos`, `Cambiar clasificación`, `Aprobar o rechazar`, `Firmar o registrar conformidad`, `Compartir`, `Revocar acceso`, `Archivar`, `Solicitar disposición`, `Autorizar disposición`, `Ejecutar eliminación autorizada`.
  2. *Configurabilidad y ámbito de aplicación:*
     - Permitir configurar permisos por rol, categoría, sensibilidad, departamento y relación con el expediente.
     - Permitir permisos excepcionales temporales con fecha de expiración y motivo justificado.
     - Establecer que los permisos de operaciones críticas no se hereden automáticamente de permisos de consulta.
     - Incorporar una vista de matriz que permita identificar qué roles pueden realizar cada operación.
     - Aplicar las mismas reglas en la interfaz de usuario y en la validación estricta del backend.
     - Permitir revisar los permisos efectivos de un usuario sobre un documento específico.
     - Registrar los cambios de permisos y sus responsables en la bitácora institucional.
     - Establecer reglas de denegación explícita cuando una restricción de sensibilidad o ámbito prevalezca sobre un permiso general.
     - Permitir revocar autorizaciones sin eliminar el historial de accesos anteriores.
  3. *Parametrización en caso de disputa de políticas:*
     - Parámetro en `ConfiguracionInstitucional`: `POLITICA_HERENCIA_PERMISOS_DOCUMENTALES`: `ESTRICTA_SIN_HERENCIA` (por defecto) vs. `HERENCIA_JERARQUICA_EXPRESA`.
- **Criterios de Aceptación:**
  - [ ] Conceder consulta de metadatos sin descarga permite ver la ficha descriptiva pero deniega la obtención del binario.
  - [ ] Conceder vista previa sin edición permite visualizar el documento pero bloquea la sustitución de archivos.
  - [ ] Conceder descarga sin modificación permite obtener el archivo pero bloquea la alteración de su contenido.
  - [ ] Conceder aprobación sin administración de permisos permite autorizar el trámite sin alterar la matriz de acceso.
  - [ ] Al revocar un permiso, las nuevas operaciones quedan denegadas de inmediato.
  - [ ] Intentos de ejecutar una operación no autorizada directamente contra el backend devuelven denegación de acceso.
  - [ ] La consulta de permisos efectivos muestra con claridad las autorizaciones aplicables y su procedencia.
- **Dependencias:** Matriz de roles y autorización existente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-140] [F40-Task02] [P0] Incorporar clasificación de sensibilidad y protección por categoría documental (F40-11)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 2 (Taxonomía formal y reglas de sensibilidad)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`uploadStudentDocument`, `getStudentDocuments`)
  - `backend/accounting-service/Code.gs` (`uploadEmployeeDocument`, `getEmployeeDocuments`)
  - Hojas de Cálculo: `DocumentosEstudiante`, `DocumentosLaborales`, `CategoriasDocumentalesConfig`
- **Subcapacidades Relacionadas:** F40-02, F40-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-02) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos no poseen una clasificación formal y uniforme de sensibilidad. En particular, los expedientes académicos no diferencian adecuadamente documentos médicos, disciplinarios, financieros, laborales y de identidad que demandan un tratamiento reservado.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Taxonomía y niveles de sensibilidad configurables:*
     - Incorporar una clasificación documental independiente del tipo o nombre del archivo.
     - Niveles de sensibilidad configurables: `Público institucional`, `Uso interno`, `Confidencial`, `Restringido`, `Especialmente protegido`.
     - Categorías documentales específicas: `Académica`, `Médica`, `Disciplinaria`, `Financiera`, `Laboral`, `Identidad personal`, `Legal`, `Administrativa`.
  2. *Reglas de protección y acceso condicional:*
     - Asociar a cada documento una categoría y un nivel de sensibilidad.
     - Establecer permisos predeterminados por combinación de categoría, sensibilidad, rol y ámbito.
     - Aplicar restricciones especiales a documentos médicos, disciplinarios, financieros y laborales.
     - Evitar que el acceso general a un expediente permita consultar automáticamente todos los documentos sensibles que contiene.
     - Permitir excepciones justificadas y temporales con responsable, motivo, alcance y fecha de vencimiento.
     - Mostrar advertencias de sensibilidad en las vistas documentales y antes de descargar o compartir.
     - Mantener un historial completo de cambios de clasificación.
     - Permitir revisión manual de clasificaciones dudosas y registrar quién confirmó la categoría oficial.
- **Criterios de Aceptación:**
  - [ ] Un documento médico clasificado como `Restringido` es inaccesible para usuarios sin autorización médica específica aunque tengan acceso general al expediente del alumno.
  - [ ] Un contrato laboral clasificado como `Confidencial` no puede ser descargado por personal docente sin permisos de Recursos Humanos.
  - [ ] Consultar un documento desde una cuenta autorizada funciona según las reglas de categoría y ámbito.
  - [ ] Al cambiar la clasificación de un archivo se registra el responsable, fecha y valor anterior.
  - [ ] Los intentos de modificar la clasificación sin autorización son rechazados.
  - [ ] Las excepciones temporales funcionan durante el periodo autorizado y se revocan al expirar.
  - [ ] Búsquedas, vistas previas y exportaciones respetan estrictamente la clasificación asignada.
- **Dependencias:** F40-Task01.
- **Estado:** [ ] Pendiente

---
---
### [TASK-141] [F40-Task03] [P0] Reforzar la autorización por expediente, departamento y ámbito institucional (F40-12)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 3 (Control de acceso basado en atributos y contexto - ABAC)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`assertRecordOwnership`, `validateAcademicResponsibilityAndScopeAccess`)
  - `backend/accounting-service/Code.gs` (`validateRolePermission`)
  - `backend/user-service/Code.gs` (`assignRoleScope`)
- **Subcapacidades Relacionadas:** F40-03, F40-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-03) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La validación de pertenencia existente no garantiza que todas las operaciones comprueben la relación entre el usuario, el expediente y el documento solicitado. Manipular un identificador en la petición puede exponer registros ajenos si el rol posee acceso genérico a la función.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Evaluación multidimensional de atributos en el backend:*
     - Validar en cada operación: Identidad del usuario, Rol y permisos, Departamento o área, Expediente, Relación del usuario con el expediente, Categoría y sensibilidad documental, Operación solicitada, Estado de conservación y seguridad del documento.
     - Aplicar comprobaciones en el backend de forma independiente a los filtros visuales de la interfaz.
     - Verificar la autorización en consultas individuales, listados, búsquedas, descargas, vistas previas, restauraciones y exportaciones.
  2. *Prevención de manipulación de identificadores (IDOR):*
     - Impedir que un usuario altere identificadores de expediente, documento, solicitud o archivo para acceder a información ajena.
     - Diferenciar los permisos de acceso al expediente de los permisos sobre cada documento individual que este contiene.
     - Permitir autorizaciones excepcionales con justificación, responsable y periodo de vigencia.
     - Respuestas de error controladas ante accesos denegados que no revelen la existencia de documentos que el usuario no está facultado a conocer.
     - Registrar en auditoría los intentos de acceso fuera del ámbito autorizado.
- **Criterios de Aceptación:**
  - [ ] Consultar un documento dentro del ámbito asignado es permitido.
  - [ ] Sustituir un identificador por el de otro expediente ajeno resulta en denegación de acceso.
  - [ ] Consultar documentos médicos o disciplinarios sin permiso específico es denegado.
  - [ ] Intentar descargar un archivo cuyo listado de metadatos se puede ver aplica la restricción de descarga.
  - [ ] Invocar directamente el endpoint sin pasar por la interfaz aplica exactamente las mismas restricciones.
  - [ ] Consultar listados con filtros manipulados no retorna registros de otros departamentos.
  - [ ] Las respuestas denegadas no revelan contenido ni metadatos sensibles.
- **Dependencias:** F40-Task01, F40-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-142] [F40-Task04] [P0] Streaming autenticado y eliminación total de enlaces públicos (F40-01)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 4 (Aislamiento de almacenamiento físico en Google Drive)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`uploadEmployeeDocument`, `uploadPaymentVoucher`)
  - `backend/academic-service/Code.gs` (`uploadStudentDocument`, `getSecureDocumentStream`)
  - Google Drive institucional (`DriveApp`)
- **Subcapacidades Relacionadas:** F40-01, F40-13, F40-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-13), D (E2E-02, E2E-04) y G (Riesgo Crítico 1).
- **Problema Detectado y Riesgos:**
  Las funciones de carga de documentos laborales y comprobantes habilitan acceso público con `DriveApp.Access.ANYONE_WITH_LINK`. Cualquier persona con la URL puede consultar el archivo sin iniciar sesión. La revocación en la aplicación no anula esos enlaces públicos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Eliminación de permisos públicos en Google Drive:*
     - Eliminar toda invocación de `DriveApp.Access.ANYONE_WITH_LINK` en procesos que almacenen documentos privados o institucionales.
     - Configurar los archivos para que permanezcan privados en Drive y solo accesibles mediante operaciones autenticadas.
  2. *Mecanismo centralizado de streaming seguro:*
     - Centralizar la entrega mediante streaming seguro validando: sesión activa, permisos sobre el documento específico, ámbito/expediente/departamento, ausencia de bloqueos o revocaciones, y registro previo de la operación.
     - Diferenciar permisos de consulta, vista previa y descarga; la consulta de metadatos no debe conceder acceso al binario.
     - Evitar que las respuestas devuelvan enlaces directos permanentes de Google Drive.
  3. *Tokens temporales efímeros:*
     - Generar tokens de corta duración vinculados a documento, versión, usuario y operación. Validación estricta en servidor.
     - Invalidar tokens al expirar, revocar permiso, cerrar acceso o cambiar el estado de seguridad del archivo.
     - Proteger contra rutas alternativas, miniaturas o enlaces en caché.
     - Mantener acceso público exclusivamente para documentos declarados formalmente como tales; la emisión de CUV no convierte automáticamente el archivo original en público.
- **Criterios de Aceptación:**
  - [ ] Subir un contrato laboral y un comprobante de pago: ambos quedan privados en Drive.
  - [ ] Abrir sus URLs directas desde una sesión anónima: el acceso es denegado.
  - [ ] Intentar consultar el documento con un usuario sin permisos: la solicitud es denegada.
  - [ ] Intentar descargarlo con un usuario que solo tiene permiso de consulta de metadatos: la descarga es denegada.
  - [ ] Revocar el permiso de un usuario y reutilizar su enlace: el acceso es denegado.
  - [ ] Reutilizar un token vencido, revocado o asociado a otra versión: el servidor rechaza la solicitud.
  - [ ] Ningún proceso de carga privado vuelve a establecer `ANYONE_WITH_LINK`.
- **Dependencias:** F40-Task01, F40-Task03.
- **Estado:** [ ] Pendiente

---
---
