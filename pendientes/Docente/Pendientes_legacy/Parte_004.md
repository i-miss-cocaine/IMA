<!-- ID: F34-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [ ] [F34-TASK03] Implementar acceso contextual ABAC docente a justificaciones de sus estudiantes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F34-11 y CAR-F34-04; PT-F34-06 no aprobado.
- **Severidad:** Crítica / P0. **Objetivo:** permitir al docente consultar solo justificaciones de estudiantes matriculados en sus asignaturas/secciones vigentes.
- **Implementación:** getTeacherStudentJustifications deriva identidad del token verificado y valida asignación activa, oferta académica, período vigente, matrícula confirmada y sesiones exactas del docente. Se incorporó DTO mínimo, auditoría de accesos, constancias CONOCIMIENTO/CONFORMIDAD idempotentes y evidencia privada condicionada por política institucional fail-closed.
- **Archivos/módulos:** backend/academic-service/Code.gs, teacher-dashboard.html, js/teacher.js, ROLE_PERMISSIONS, AsignacionesDocentes, OfertaAcademica, Matriculas, PeriodosAcademicos, SesionesAsistencia, RegistrosAsistencia y JustificacionesAsistencia.
- **Criterios verificados:** token y rol docente; separación entre profesores/asignaturas; exclusión de matrícula retirada, período vencido, oferta inactiva y alumno sin matrícula; sesiones ajenas denegadas; notas internas y datos familiares no expuestos; acceso a evidencia privada solo con política explícita; auditoría; revocación revalidada antes de escritura; lock e idempotencia.
- **Pruebas:** tests/security/academic-teacher-justification-abac.test.js PASS en Department Scope run 43737615044 (Node.js 24.22.2); sintaxis Apps Script/JS PASS. Task-Service run 43737615057 y Department Reference Consumers run 43737615098 SUCCESS.
- **Límites:** BETA-FUNC-102 pendiente de validación con Apps Script/Sheets/Drive desplegados. Node local NOT RUN porque el entorno no pudo resolver github.com durante el checkout. No se afirma validación productiva ni integridad SHA-256 de adjuntos (F34-Task04).
- **Estado:** Pendiente.
- **Evidencia histórica:** commit 0c4c81d6c5a59bcc2bce78f6e0b9f9dbd4031f38; checkpoint C1.752.
- **Reapertura C1.809:** revisar el ABAC por evidencia/justificación frente al permiso del rol ya definido; conservar actor y datos de registro verificados, retirando controles adicionales que no sean necesarios para procesar el flujo.
- **Revisión C1.813:** no se retiró el ámbito funcional necesario: el token/rol se verifica y cachea una vez; el resolver conserva asignación docente, oferta, período, matrícula y sesiones exactas. La constancia revalida el ámbito dentro del lock por el requisito de revocación antes de escribir. Evidencia CI: Academic-Service run 44155827504 SUCCESS (Node 22.23.4), incluidos academic-teacher-justification-abac.test.js y academic-absence-justification-canonical.test.js. BETA-FUNC-102 continúa Pendiente beta.

---

<!-- ID: F35-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK02] Normalizar tipos, formatos regionales y preservar identificadores
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F35-06; CAR-F35-06.
- **Severidad:** Crítica / P0. **Objetivo:** preservar códigos con ceros iniciales y convertir fechas/importes de forma explícita y reversible.
- **Acción ejecutable:** configurar lectura de identificadores como texto; crear normalizadores por tipo/locale para fecha, decimal, moneda y booleano; exigir selección de formato cuando los valores sean ambiguos; conservar valor bruto y valor normalizado.
- **Archivos/módulos:** `js/teacher.js`, SheetJS, `validateImportPreview`, `importDataWithColumnMapping`, `js/config.js`.
- **Dependencias/riesgos:** F26-Task02 (formateo regional), F35-Task16 (validación); riesgo de convertir fechas/identificadores incorrectamente o perder el valor original.
- **Alcance:** normalización antes de persistir; no modificar identificadores ya almacenados ni inferir locale ambiguo sin confirmación.
- **Criterios de aceptación:** ceros iniciales conservados; fechas DD/MM y MM/DD desambiguadas; decimales coma/punto interpretados según configuración; moneda explícita; valor original disponible para auditoría; pruebas con 00125, fechas ambiguas, 1.250,50, negativos y nulos.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la auditoría confirma conversión de códigos como 00125 a 125 y falta de normalización regional.

---

<!-- ID: F35-TASK15 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK15] Implementar selección de hoja, detección de encabezados y rangos/columnas de origen
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F35-01/F35-02/F35-05; CAR-F35-01/CAR-F35-02/CAR-F35-05.
- **Severidad:** Crítica / P0. **Objetivo:** permitir importar desde la hoja y rango correctos aunque el archivo contenga varias pestañas, títulos o columnas irrelevantes.
- **Acción ejecutable:** mostrar hojas disponibles; detectar filas candidatas de encabezado con confianza; permitir elegir fila/rango de datos, columnas incluidas/excluidas y vista de muestra antes del mapeo.
- **Archivos/módulos:** `js/teacher.js`, SheetJS, `#modal-excel-importer`, `validateImportPreview`.
- **Dependencias/riesgos:** F35-Task01/04, F35-Task09; riesgo de seleccionar encabezados equivocados o excluir columnas clave.
- **Alcance:** configuración del origen; no modificar archivo original ni confiar en detección automática sin revisión.
- **Criterios de aceptación:** selector de hojas; fila de encabezado editable; rango inicial/final; inclusión/exclusión de columnas; preview con muestra; validación de formato/tamaño/corrupción en cliente y servidor; pruebas con múltiples hojas, títulos, filas vacías, rangos parciales y archivo protegido.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; se lee siempre la primera hoja y se asume encabezado en fila 1, sin MIME real ni selección de rango.

---

<!-- ID: TAREA-F7-IMP-22 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-22] Ampliar la planificación mediante plantillas y reutilización controlada de horarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Dictamen:** NO CUMPLE; la marca [ ] de completadas.md no acredita cumplimiento.
- **Criterios:** CA-F7-133 CUMPLE; CA-F7-134 NO CUMPLE; CA-F7-135 NO CUMPLE; CA-F7-136 CUMPLE; CA-F7-137 NO CUMPLE.
- **Hallazgos:** AUD-NG-265 nuevo CRÍTICO/P0 (tres acciones de plantillas públicas y sin token); AUD-NG-266 nuevo ALTO/P1 (esquema/captura de origen); AUD-NG-267 nuevo ALTO/P1 (conflictos y referencias no bloqueados); AUD-NG-268 nuevo MEDIO/P2 (UI, selección, preview y ajustes ausentes); AUD-NG-269 nuevo MEDIO/P2 (sin trazabilidad y sin pruebas conductuales).
- **Tareas ejecutables derivadas:** TASK-622 seguridad de acciones; TASK-623 esquema y componentes seleccionables; TASK-624 validación/preview/confirmación; TASK-625 UI y pruebas conductuales.
- **Ampliaciones:** AUD-NG-168/AUD-NG-236/AUD-NG-241 para esquema y motor de conflictos; AUD-NG-261/TASK-620 para evento de aplicación; AUD-NG-224/TASK-504 y AUD-NG-145 para historial/bitácora; AUD-NG-161 para coordinación de pruebas.
- **Evidencia:** Code.gs 249, 524-543, 671-681, 6718-6770, 6900-6990, 7493-7691, 13895-14100, 14109-14165; teacher.js 1297-1368; teacher-dashboard.html completo; ChangesLogs 2586 y siguientes; completadas.md 4625-4664.
- **Pruebas:** inspección manual/estática y verificación Git/blob. No ejecutados Apps Script, Sheets productivas, HTTP/OAuth, requests anónimas reales, DOM/navegador, roles reales, concurrencia, Node ni E2E.
- **Documentación:** informe individual IMP-22 y fuente de Fase 7 no existen; auditoría ejecutada directamente desde completadas.md. Pendientes.md lectura ordinaria 0 caracteres; blob 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c recuperado íntegramente (1.782.094 caracteres, 20.182 líneas, 0 U+FFFD, 511 TASK únicos TASK-001..TASK-511); ya está en la rama y no requiere restauración.
- **Siguiente tarea exacta:** TAREA-F7-IMP-23, herramientas de impresión y distribución de horarios.

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-22 (P2 · Plantillas de Horario)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Nueva herramienta de productividad)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `copyClassSchedules`, `HorariosClase`, `F7-IMP-01`, `F7-IMP-02`, `F7-IMP-09`
- **Descripción del Alcance:**
  Desarrollar la capacidad de guardar la estructura de distribución horaria semanal de un período o sección como plantilla reutilizable, permitiendo clonarla hacia otro período con previsualización y re-validación de aulas y docentes.

  Requisitos Funcionales:
  1. Permitir guardar una estructura de horario como plantilla cuando corresponda.
  2. Permitir seleccionar qué elementos se reutilizarán: distribución semanal, períodos horarios, asignaturas, estructura de secciones, preferencias de planificación.
  3. Evitar copiar automáticamente docentes, aulas o asignaciones que deban volver a validarse para el nuevo período.
  4. Identificar las referencias que no existan en el período de destino.
  5. Validar la plantilla antes de aplicarla.
  6. Permitir previsualizar las asignaciones resultantes.
  7. Detectar conflictos con los recursos y docentes del período de destino.
  8. Permitir ajustar la plantilla antes de confirmar.
  9. Registrar el origen de la plantilla y la operación realizada.
  10. Evitar modificar la plantilla original cuando se aplica a otro período.
- **Criterios de Aceptación:**
  - CA-F7-133: Aplicar una plantilla no modifica su versión original.
  - CA-F7-134: Las referencias inexistentes se identifican antes de confirmar.
  - CA-F7-135: Las asignaciones resultantes se validan contra la disponibilidad del período de destino.
  - CA-F7-136: El sistema no publica automáticamente un horario generado sin revisión.
  - CA-F7-137: Los cambios aplicados quedan registrados y pueden identificarse posteriormente.
- **Estado:** Pendiente

---

<!-- ID: TASK-023 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-023] Implementación de funciones backend faltantes para biblioteca
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E (Defecto 1), Sección G y Plan de Trabajo P0
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Funciones cableadas en enrutador doPost y ROLE_PERMISSIONS pero no declaradas, originando errores fatales de ejecución ReferenceError)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `reserveLibraryBook`, `getLibraryReservations`, `recordLibraryIncident`, `getLibraryIncidents`, `manageDigitalResource`, `getDigitalResources`)
  - `BibliotecaReservas`
  - `BibliotecaIncidencias`
  - `RecursosDigitalesBiblioteca`
- **Dependencias Expuestas:** `BibliotecaReservas`, `BibliotecaIncidencias`, `RecursosDigitalesBiblioteca`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
  Los endpoints `reserveLibraryBook`, `getLibraryReservations`, `recordLibraryIncident`, `getLibraryIncidents`, `manageDigitalResource` y `getDigitalResources` están registrados en `ROLE_PERMISSIONS` y en el despachador `doPost` de `Code.gs`, pero no tienen ninguna implementación JavaScript en el backend. Cuando el frontend invoca cualquiera de estas acciones, el servidor arroja un error crítico de función no declarada.
  Requerimientos Funcionales Detallados:
  1. Implementación de Reservas y Listas de Espera:
     - `reserveLibraryBook`: registrar solicitudes de reserva en `BibliotecaReservas` (`ReservaID`, `EjemplarID`, `UserId`, `FechaSolicitud`, `FechaExpiracion`, `EstadoReserva`, `Observaciones`). Validar que el ejemplar se encuentre actualmente en préstamo y que el usuario no tenga ya una reserva activa para la misma obra.
     - `getLibraryReservations`: consultar y filtrar reservas por `userId`, `ejemplarId` o `estadoReserva` (`Pendiente`, `Asignada`, `Completada`, `Cancelada`, `Expirada`).
  2. Implementación de Incidencias y Daños Bibliotecarios:
     - `recordLibraryIncident`: registrar reportes de deterioro, pérdida o páginas rotas en `BibliotecaIncidencias` (`IncidenciaID`, `PrestamoID`, `EjemplarID`, `UserId`, `TipoIncidencia`, `Descripcion`, `Estado`, `Resolucion`, `Observaciones`). Si la incidencia es grave o pérdida, actualizar el estado del ejemplar a `damaged` o `lost` en `BibliotecaEjemplares`.
     - `getLibraryIncidents`: consultar y filtrar incidencias por ejemplar, usuario o estado.
  3. Implementación de Recursos Educativos Digitales:
     - `manageDigitalResource`: registrar o actualizar materiales en `RecursosDigitalesBiblioteca` (`RecursoID`, `Titulo`, `AutorColaboradores`, `Categoria`, `FormatoUrl`, `NivelPermisosJSON`, `Estado`, `Observaciones`). Validar formato y URL autorizada.
     - `getDigitalResources`: consultar recursos filtrando por categoría y nivel de permisos del usuario.
- **Criterios de Aceptación:**
  - Invocar desde el frontend o mediante API cualquiera de las 6 funciones y recibir una respuesta exitosa (`status: "success"`) con persistencia en su respectiva hoja.
  - Al reservar un libro prestado, se genera la reserva con fecha de expiración y orden de lista de espera.
  - Al reportar una incidencia de extravío, el libro deja de figurar como disponible en el catálogo.
  - La consulta de recursos digitales devuelve los materiales activos respetando los permisos del rol.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1627-1652; clave TASK-024; asignación única: Docente -->

---

<!-- ID: TASK-024 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-024] Conexión y activación del módulo de Biblioteca en la interfaz institucional
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E (Defecto 2), Sección G y Plan de Trabajo P0
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Código de frontend huérfano, falta de navegación en dashboards y operatividad de la interfaz)
- **Archivos Involucrados:**
  - `dashboard-contabilidad.html`
  - `dashboard-director.html`
  - `js/accounting.js` (`switchTab`, `renderBibliotecaModule`)
- **Dependencias Expuestas:** `js/accounting.js`, `dashboard-contabilidad.html`, `F20-Task01`
- **Descripción del Alcance:**
  La función `renderBibliotecaModule` está completamente codificada en `js/accounting.js` (con 5 subpestañas: Catálogo & Ejemplares, Préstamos, Reservas, Incidencias, Recursos Digitales), pero no existe el caso `else if (tab === 'biblioteca')` en la función `switchTab` de navegación ni existe un botón en `dashboard-contabilidad.html` para acceder a ella, dejando el módulo inaccesible para los operadores escolares.
  Requerimientos Funcionales Detallados:
  1. Habilitación de la pestaña en `dashboard-contabilidad.html`:
     - Agregar el botón de acceso visual "Biblioteca" con icono representativo (`fas fa-book-reader`) en la barra de navegación de módulos de contabilidad/administración.
