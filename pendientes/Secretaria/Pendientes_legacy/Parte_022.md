- **Avance C1.758 (2026-11-15):** el catálogo versionado getUIMetadataCatalog y su fallback local se mantienen; js/ui-common.js ahora marca visualmente los campos required, conserva aria-describedby y ofrece setFieldValidationError/clearFieldValidationError para mostrar errores junto al control sin sustituir la ayuda permanente. Se agregaron metadatos de calificación (0–100, step 0.01) en los dos campos de calificación del dashboard docente, alineados con auditAcademicGradesIntegrity.
- **Confirmaciones críticas:** confirmCriticalOperation permanece independiente de tutoriales; se verificó por inspección el guard antes de la mutación en deleteScheduleBlock y voidCharge. La prueba nueva incluye cancelación, consecuencia y orden de ejecución.
- **Pruebas disponibles:** parseo sintáctico de ui-common.js, teacher-dashboard.html (sin scripts inline modificados), teacher.js, accounting.js y ambos tests de metadatos PASS mediante compilación V8. Se agregó tests/security/ui-common-permanent-help.test.js con fixtures DOM para fallback, idempotencia, required marker, asociación ARIA, errores inline y cancelación crítica. No se pudo ejecutar Node CLI ni confirmar un workflow run desde las herramientas disponibles; la ejecución automatizada queda pendiente y no se declara PASS.
- **Cobertura aún pendiente:** asociar claves a todos los campos reales de admisión/matrícula, importaciones y adjuntos según sus validadores backend; completar labels/help de campos complejos en los dashboards no cubiertos; validar el cierre de actas de calificaciones con su handler real; pruebas manuales de teclado, lector de pantalla, móvil, zoom y cancelación sin mutación.

- **Corrección adicional C1.759:** el buscador de identidades admite DNI, RNE u otros identificadores de origen; se separó su ayuda (identidad.busqueda) de la ayuda de matrícula DNI 13 dígitos. Se evita inducir a error a los operadores que consultan registros RNE. Prueba de contrato ampliada para impedir que vuelva a usarse la guía DNI-only en esos campos.

- **Avance C1.760:** los eventos nativos invalid/input/change ahora se capturan globalmente para mostrar el validationMessage junto al campo y limpiar el error cuando el control vuelve a ser válido, sin perder la ayuda permanente ni otras descripciones ARIA. El workflow ui-accessibility-contract.yml incorpora el test DOM nuevo y amplía sus filtros de rutas a los dashboards y scripts que consume.
- **Ejecución CI:** la definición del workflow y los pasos Node 24 están registrados; el conector no expone los runs de push ni reporta check-runs para este commit. Por tanto, el Node CLI y el resultado de Actions siguen sin evidencia consultable en esta sesión.

- **Prueba automatizada C1.761:** se conectó tests/security/ui-common-permanent-help.test.js a ui-accessibility-contract.yml y department-scope-contract.yml. El test de formularios ahora verifica también calificacion/edit-puntaje con 0–100 y step 0.01. GitHub Actions ima/department-scope-contract SUCCESS tanto en c92724908578f5acf02867e3d51ce24518800876 como en f81732c70468448e1fea395bd595ef663ae61fe4, que incorpora la aserción de rangos.




- **Avance C1.763 (2026-11-15):** se amplió el catálogo remoto y fallback local con importacion.xlsx, documentando exactamente el límite de 10 MiB, extensión .xlsx, MIME y validación de cabecera ZIP según validateExcelFileEnvelope; se vinculó al input excel-file-input. Se incorporó ayuda permanente de calendario en evm-fecha-inicio, evm-fecha-fin e identity-search-fecha de Secretaría. Los contratos comprueban metadatos, límite, tipo, obligatoriedad del inicio y carácter opcional del fin.
- **Verificación C1.763:** cuatro contratos UI/metadatos ejecutados en harness JS aislado PASS; sintaxis V8 de backend USER, ui-common, teacher, secretary, accounting y student PASS. No se ejecutó Node CLI nativo en esta sesión. CI del commit 2754939 falló porque la prueba de campos de Secretaría precedió al commit de su HTML; el HTML ya fue actualizado y la prueba corregida, y el commit de corrección 385f59f espera estado verificable. No se declara aún CI PASS para este avance.
- **Pendiente:** ampliar la ayuda en todos los formularios dinámicos de admisión/matrícula e importación que tengan restricciones verificables; revisión de límites en adjuntos restantes; pruebas manuales de teclado, lector de pantalla, móvil, zoom y cancelación sin mutación; ejecutar CI Node 24 sobre el commit corregido.

---

<!-- ID: TASK-132 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [x] [TASK-132] [P0] Implementación del inventario documental institucional y clasificación de archivos legados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 1 (Inventario inicial y clasificación documental institucional)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`registerLegacyDocumentInventory`, `getLegacyDocumentInventory`)
  - `backend/user-service/Code.gs`
  - Hoja de Cálculo: `InventarioDocumentalLegado`
- **Subcapacidades Relacionadas:** 3.1, 3.9, 3.12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.1), Matriz CAR-F39-01 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe un inventario centralizado que permita identificar qué documentos utiliza cada departamento, dónde se encuentran, qué función cumplen y cuáles deben digitalizarse. Sin un inventario institucional, la migración se realiza a ciegas, arriesgando pérdida de actas históricas, omisión de expedientes antiguos y duplicaciones documentales desordenadas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Registro estructurado de documentos físicos y digitales:*
     - Crear un inventario institucional que permita registrar documentos físicos y digitales, independientemente de que ya estén almacenados en la plataforma.
     - Auto-crear la hoja `InventarioDocumentalLegado` (`DocumentoId`, `DepartamentoPropietario`, `AreaResponsable`, `NombreArchivoOriginal`, `DescripcionProposito`, `FormatoSoporte`, `UbicacionOrigen`, `ResponsableDocumento`, `CantidadRegistrosPaginas`, `FrecuenciaUso`, `FechaCreacionPeriodo`, `NivelConfidencialidad`, `EstadoConservacion`, `CategoriaDocumental`, `EstadoDigitalizacion`, `ExpedienteRelacionadoId`, `ObservacionesHistoricas`, `FechaRegistro`, `UsuarioRegistro`).
  2. *Clasificación documental en tres categorías principales:*
     - *Registros de datos:* Archivos tabulares que contienen información organizada en filas, columnas, tablas o estructuras a convertir en registros institucionales (listados, notas, matrículas, nóminas).
     - *Plantillas:* Documentos reutilizados repetidamente para elaborar constancias, actas, solicitudes, informes y formularios.
     - *Documentos históricos:* Documentación cerrada de periodos anteriores a conservar como evidencia o antecedentes (actas antiguas, expedientes cerrados).
     - Permitir subcategorías configurables por departamento sin limitar el inventario a etiquetas fijas.
  3. *Estados de transición y filtros:*
     - Estados de digitalización admitidos: `Inventariado`, `Pendiente_Revision`, `Pendiente_Digitalizacion`, `En_Proceso_Importacion`, `Importado`, `Pendiente_Validacion`, `Validado`, `Requiere_Correccion`, `Archivado`, `Excluido_Migracion`.
     - Permitir registrar documentos físicos pendientes de escaneo.
     - Modificar clasificación y estado conservando historial (usuario, fecha, valor anterior y nuevo).
     - Filtros por departamento, categoría, formato, responsable, período histórico y estado.
     - Exportar el inventario y generar listados de documentos pendientes para seguimiento directivo.
- **Criterios de Aceptación:**
  - [x] Permite registrar documentos físicos y digitales sin necesidad de cargarlos inmediatamente a Drive.
  - [x] Un documento inventariado conserva su identificador único aunque cambie de ubicación o clasificación.
  - [x] Un mismo documento no genera registros duplicados por cambios de nombre.
  - [x] Los cambios de clasificación conservan usuario, fecha, valor anterior y valor nuevo.
  - [x] Los departamentos consultan su propio inventario sin acceder a información restringida de otras áreas.
  - [x] Dirección puede consultar el inventario consolidado de toda la institución.
- **Dependencias:** Estructura de departamentos, roles, permisos y almacenamiento institucional.
- **Estado:** Completada en código/CI (C3.022); integración beta pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5826-5863; clave TASK-133; asignación única: Secretaria -->

- **Avance C1.762 (2026-11-15):** se implementaron registerLegacyDocumentInventory y getLegacyDocumentInventory en backend/user-service/Code.gs, porque backend/accounting-service/Code.gs está vacío en la rama y el contexto autenticado de roles/ámbitos departamentales reside en USER. No se creó un servicio ACCOUNTING ficticio.
- **Modelo:** hoja InventarioDocumentalLegado auto-creada al registrar y hoja HistorialInventarioDocumentalLegado para auditoría. Incluye los campos originales solicitados, InstitutionID, SubcategoriaDocumental y ClaveOrigen estable. Los soportes FISICO/DIGITAL/MIXTO se registran sin exigir carga a Drive.
- **Clasificación:** categorías REGISTROS_DE_DATOS, PLANTILLAS y DOCUMENTOS_HISTORICOS; estados exactos de transición del requisito; subcategorías de texto libre agrupadas por departamento.
- **Seguridad:** identidad verificada, permiso dinámico/ROLE_PERMISSIONS, getUserContextScope, tenant isolation, departamento propietario inmutable, lectura limitada a ámbitos asignados y consolidado solo para Director/Administrador con ámbito institucional. La deduplicación por ClaveOrigen es institucional y no revela IDs de otros departamentos.
- **Trazabilidad:** DocumentoId estable; cambios de metadatos/clasificación/estado guardan valor anterior/nuevo, actor, rol, fecha y correlationId. ScriptLock serializa escrituras y se compensa la fila si falla el historial. Filtros por departamento/categoría/formato/responsable/período/estado y exportación CSV con neutralización de fórmulas.
- **Pruebas:** tests/security/user-service-legacy-document-inventory.test.js cubre tenant/departamento, ID estable, deduplicación por referencia de origen, historial, filtros, CSV, validación, lock, rollback, RBAC y dispatcher. Harness aislado V8 PASS. GitHub Actions ima/department-scope-contract SUCCESS en commits 54ae2556c82a349b1bc1a4ead829502b33135aa2 y c955fc6ffc51081daed3e85976575865a6f6b8d6. Las aserciones de rollback se agregaron después y requieren confirmar el estado del commit be9a598c6fe4e052bb572a5bb6c9f512469fe102.
- **Pendiente para cierre (nota histórica C1.762):** interfaz/pantalla, pruebas reales y aceptación estaban pendientes en ese checkpoint. La interfaz y CI se completaron en C3.022; las pruebas reales Apps Script/Sheets permanecen Pendiente beta. La integración ZIP, validación documental y SHA-256 corresponde a tareas posteriores y no bloquea TASK-132.

- **Cierre C3.022 (2026-12-03):** interfaz institucional en `inventario-documental.html` y `js/legacy-document-inventory.js`; registro/edición, filtros, paginación y exportación CSV; enlaces desde Dirección, Secretaría, Contabilidad, Recursos Humanos y Coordinación. La respuesta de lectura incluye únicamente departamentos activos dentro del ámbito autorizado; vista institucional para Director/Administrador/Auditor cuando su scope es institucional.
- **Pruebas:** `tests/contracts/user-legacy-document-inventory.contract.test.js`; creación/edición, ID estable, historial, clave de origen duplicada, propietario inmutable, revocación bajo lock, rollback ante fallo del historial, catálogo departamental ambiguo y cobertura de UI.
- **CI final:** GitHub Actions run 47109311934, SHA exacto `04403a3ab29a0e281c97292f253f515d194f9c7a`, SUCCESS; 1142/1142 Node PASS, 12/12 `node --check` PASS y `git diff --check HEAD^ HEAD` PASS, runner Node.js 24.
- **CLI local:** NOT RUN; Node 22.16.0 disponible, pero `git clone` falló por DNS (`Could not resolve host: github.com`). Evidencia CI/REMOTO, sin atribuirla a ejecución local.
- **Pendiente beta:** BETA-FUNC-161 para Apps Script/Sheets reales y aceptación operativa de Secretaría/Dirección; no bloquea cierre de código/CI.

---

<!-- ID: TASK-133 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [x] [TASK-133] [P0] Implementación de un motor de validación multinivel de archivos y documentos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 2 (Validación profunda previa a cualquier incorporación)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`validateEvidenceFileAndPermissions`)
  - `backend/accounting-service/Code.gs` (`validateImportPreview`)
  - `js/teacher.js`, `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** 3.3.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.3) y Matriz CAR-F39-03.
- **Problema Detectado y Riesgos:**
  La validación actual se limita a verificar la extensión declarada, el tamaño y encabezados tabulares. No existe una validación documental integral para garantizar que los archivos importados sean utilizables y que sus datos sean confiables. Poder abrir un archivo no significa que su contenido sea válido; procesar archivos corruptos o mal estructurados corrompe la base de datos de producción.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Validación física del archivo:*
     - Comprobar que no esté vacío (tamaño > 0 bytes) y pueda leerse completamente sin truncamientos.
     - Verificar correspondencia estricta entre extensión declarada y tipo MIME real analizando cabeceras binarias (Magic Bytes).
     - Detectar archivos dañados, cifrados/protegidos con contraseña que impidan extracción o con contenido potencialmente peligroso.
  2. *Validación estructural por formato:*
     - *Excel:* Libros con múltiples hojas (visibles y ocultas), encabezados desplazados o repetidos, celdas combinadas, filas vacías, fórmulas no resueltas e inconsistencias de tipos.
     - *Word (DOCX):* Estructura interna de párrafos, tablas, controles de contenido y campos de formulario.
     - *PDF:* Cantidad de páginas, páginas vacías, distinción entre texto vectorial seleccionable, páginas escaneadas puras (raster) y documentos mixtos.
  3. *Validación semántica y relacional:*
     - Comprobar que los valores extraídos correspondan al contexto institucional (fechas válidas, identificadores institucionales existentes, catálogos permitidos).
     - Detectar referencias huérfanas a estudiantes o empleados inexistentes y advertir si valores entrantes sobrescriben datos existentes.
  4. *Informe de validación y previsualización:*
     - Diferenciar errores bloqueantes, advertencias y observaciones informativas.
     - Presentar vista de resultados para corregir mapeos antes de cualquier persistencia de negocio.
- **Criterios de Aceptación:**
  - [x] Archivos con discrepancia entre extensión y contenido real son rechazados de inmediato.
  - [x] Documentos dañados, truncados o protegidos son identificados con explicación clara del motivo.
  - [x] Se detecta con precisión si un PDF es vectorial, escaneado o mixto.
  - [x] Las inconsistencias estructurales de Excel y referencias a estudiantes inexistentes se señalan antes de escribir.
  - [x] Los registros válidos no se pierden por errores aislados de otras filas.
  - [x] Los errores nunca se transforman silenciosamente en valores predeterminados.
- **Dependencias:** F39-Task01.
