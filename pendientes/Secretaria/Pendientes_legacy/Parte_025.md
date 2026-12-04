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
  - [x] Conceder consulta de metadatos sin descarga permite ver la ficha descriptiva pero deniega la obtención del binario.
  - [x] Conceder vista previa sin edición permite visualizar el documento pero bloquea la sustitución de archivos.
  - [x] Conceder descarga sin modificación permite obtener el archivo pero bloquea la alteración de su contenido.
  - [x] Conceder aprobación sin administración de permisos permite autorizar el trámite sin alterar la matriz de acceso.
  - [x] Al revocar un permiso, las nuevas operaciones quedan denegadas de inmediato.
  - [x] Intentos de ejecutar una operación no autorizada directamente contra el backend devuelven denegación de acceso.
  - [x] La consulta de permisos efectivos muestra con claridad las autorizaciones aplicables y su procedencia.
- **Dependencias:** Matriz de roles y autorización existente.
- **Estado:** [x] Completada en código/CI; BETA-FUNC-167 pendiente para validación real.

- **Resolución definitiva C3.032:** matriz de 18 operaciones independientes y reglas por servicio, rol, usuario, categoría, sensibilidad, departamento, relación y documento; excepciones temporales con vencimiento/motivo; DENY prevalente; herencia estricta por defecto y jerárquica solo expresa; matriz UI institucional en dashboard-direccion.html, simulación efectiva con procedencia, bitácora institucional, revocación sin borrar historial e invalidación de seguridad; validación estricta en USER/ACADEMIC/ACCOUNTING.
- **Compatibilidad:** ConfiguracionInstitucional acepta esquema canónico y legado Clave/Valor, preservando filas y encabezados; aislamiento por InstitutionID o clave tenant-scoped.
- **Evidencia:** Developer Service Registry run 47290256873 (1,254/1,254 Node PASS, 13/13 node --check, diff-check PASS); IMA Critical Data Operations run 47289349088 (109+14+11 PASS, 13/13 node --check, diff-check PASS). Node CLI local NOT RUN por DNS; CI/REMOTO.

- **Separación de roles C3.032:** la gestión documental se trasladó desde la consola Desarrollador a Dirección; solo Director/Administrador pueden gestionar reglas. Desarrollador conserva diagnóstico técnico de solo lectura y no recibe permisos institucionales.
- **Evidencia UI:** Developer Service Registry run 47292483611 SUCCESS; 1,258/1,258 pruebas, 14/14 controles de sintaxis y diff-check PASS.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6066-6103; clave TASK-140; asignación única: Secretaria -->

---

<!-- ID: TASK-140 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-140] [P0] Incorporar clasificación de sensibilidad y protección por categoría documental (F40-11)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6104-6138; clave TASK-141; asignación única: Secretaria -->

---

<!-- ID: TASK-141 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [x] [TASK-141] [P0] Reforzar la autorización por expediente, departamento y ámbito institucional (F40-12)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
  - [x] Consultar un documento dentro del ámbito asignado es permitido.
  - [x] Sustituir un identificador por el de otro expediente ajeno resulta en denegación de acceso.
  - [x] Consultar documentos médicos o disciplinarios sin permiso específico es denegado.
  - [x] Intentar descargar un archivo cuyo listado de metadatos se puede ver aplica la restricción de descarga.
  - [x] Invocar directamente el endpoint sin pasar por la interfaz aplica exactamente las mismas restricciones.
  - [x] Consultar listados con filtros manipulados no retorna registros de otros departamentos.
  - [x] Las respuestas denegadas no revelan contenido ni metadatos sensibles.
- **Dependencias:** F40-Task01, F40-Task02.
- **Estado:** Completada en código/CI (C3.036); validación beta pendiente (BETA-FUNC-171).

- **Cierre C3.036:** autorización por expediente, departamento, relación, categoría/sensibilidad y operación verificada en ACADEMIC, ACCOUNTING y USER; referencias interdepartamentales no devuelven resultados parciales; los endpoints de archivo/restauración/aprobación/adjuntos/vista previa no revelan existencia ni procedencia de denegación; referencias académicas ambiguas fallan cerrado.
- **Evidencia CI:** Developer Service Registry run 47427945194 SUCCESS (1,342/1,342 Node; 16/16 node --check; diff-check PASS). IMA Critical Data Operations run 47427801326 SUCCESS (134/134 contratos; 13/13 node --check; diff-check PASS). Node.js 24.
- **Limitación:** Node CLI local NOT RUN por ausencia de checkout/red; ejecución aislada verificada en GitHub Actions. No se desplegó Apps Script ni se realizaron escrituras reales en Sheets/Drive; BETA-FUNC-171 queda pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6139-6175; clave TASK-142; asignación única: Secretaria -->

---

<!-- ID: TASK-142 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-006.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [x] [TASK-142] [P0] Streaming autenticado y eliminación total de enlaces públicos (F40-01)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** H6.
- **Severidad/Prioridad:** CRÍTICO / P0.
- **Objetivo:** impedir consulta, modificación o descarga de documentos de expedientes ajenos.
- **Archivos/módulos:** backend/academic-service/Code.gs, getStudentDocuments, updateDocumentStatus, getSecureDocumentStream, assertRecordOwnership, doPost; js/secretary.js.
- **Dependencias:** claims de sesión verificados, relación solicitud-expediente, permisos por operación.
- **Alcance:** derivar userId/role de claims; comprobar pertenencia y ámbito en cada acción; no devolver driveUrl ni enlaces directos; registrar y exponer un proxy autenticado realmente despachado; eliminar confianza en userRole/userId enviados por cliente.
- **Criterios de aceptación:** IDs ajenos devuelven 403 sin metadatos; consulta sin expedienteId/solicitudId se rechaza; el proxy comprueba documento, versión, usuario y permiso; las respuestas no contienen URLs directas de Drive; cambiar el ID del documento no permite acceder a otro archivo.
- **Estado operativo:** Completada en código/CI; BETA-FUNC-165 pendiente para Apps Script/Drive/Sheets reales.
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
