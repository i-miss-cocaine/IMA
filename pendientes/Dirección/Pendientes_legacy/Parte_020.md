- **Criterios de aceptación:** todos los indicadores se derivan de fuentes reales y documentadas; filtros cambian los resultados y el backend aplica el mismo ámbito; un coordinador solo consulta/revisa registros autorizados; los módulos requeridos son accesibles; el estado de revisión corresponde a los datos reales; se cubren errores y resultados vacíos; pruebas verifican los escenarios de nivel/departamento/carrera y roles múltiples.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión externa.

---

<!-- ID: F10-TASK16 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [F10-TASK16] Ampliar los informes de asistencia, convivencia y seguimiento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.12 (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Informes, reportes y estadísticas)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** RegistrosAsistencia, CasosSeguimiento
- **Descripción del Alcance:**
  Incorporar informes consolidados de asistencia por clase/día, tardanzas acumuladas, incidencias por estado y resumen de compromisos respetando los permisos de rol.
- **Criterios de Aceptación:**
  - Los reportes aplican los filtros seleccionados y excluyen información confidencial de consejería.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 524-538; clave F10-Task17; asignación única: Dirección -->

---

<!-- ID: F10-TASK17 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [F10-TASK17] Optimizar el registro de asistencia laboral del personal
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.13 (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Asistencia de personal laboral)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** AsistenciaPersonal
- **Descripción del Alcance:**
  Optimizar el registro de entrada/salida laboral de empleados, gestión de marcas incompletas y correcciones con trazabilidad sin mezclar datos con la asistencia estudiantil.
- **Criterios de Aceptación:**
  - El registro de asistencia laboral se mantiene aislado e íntegro respecto a los registros académicos.
- **Estado:** Pendiente

---

<!-- ID: F16-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK07] Desarrollar el organigrama interactivo y directorio jerárquico
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Media (Visualización institucional)
- **Componentes Afectados:** `dashboard-recursos-humanos.html`, `js/accounting.js`.
- **Descripción:** Renderizar un organigrama dinámico basado en SVG o nodos HTML que ilustre la jerarquía de departamentos, coordinaciones, jefaturas y colaboradores asignados con filtros por área y departamento.
- **Hallazgo de origen:** F.5, tabla E/F16-22, H.3 y J.
- **Severidad:** Media. **Objetivo:** permitir a Dirección consultar visualmente la cadena de mando y dependencias institucionales.
- **Acción ejecutable:** renderizar organigrama SVG/HTML con departamentos, coordinaciones, jefaturas y colaboradores; añadir filtros por área/departamento y estados vigentes.
- **Archivos/módulos:** `dashboard-recursos-humanos.html`, `js/accounting.js`, endpoints de estructura y directorio.
- **Dependencias/riesgos:** catálogo de cargos/departamentos, relaciones acíclicas, permisos y vigencia; riesgo de mostrar relaciones obsoletas o datos personales sin autorización.
- **Alcance:** visualización/consulta; no sustituir el mantenimiento de la estructura.
- **Criterios de aceptación:** organigrama representa relaciones persistidas; filtros/navegación funcionan; nodos sin jefatura se muestran; datos respetan permisos y se actualizan tras cambios.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Reconciliación:** C1.82 vincula organigrama con TASK-365. Mantener F16-Task07 como origen y ampliar/verificar TASK-365; no duplicar componente.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F16-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK08] Exportar expedientes laborales y boletas de liquidación con filtros avanzados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Media (Gestión documental)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `js/accounting.js`.
- **Descripción:** Permitir descargar el expediente laboral completo en PDF membretado y exportar nóminas consolidadas a Excel con desglose de retenciones IHSS, RAP e ISR.
- **Hallazgo de origen:** backlog H.3. La tabla E/F16-19 agrega filtros cruzados en exportaciones; se integra como ampliación sin crear otro ID.
- **Severidad:** Media. **Objetivo:** facilitar descarga controlada de expedientes y reportes de personal con información financiera desglosada.
- **Acción ejecutable:** exportar expediente laboral completo a PDF membretado y nóminas/boletas a Excel con desglose IHSS, RAP e ISR; incorporar filtros cruzados.
- **Archivos/módulos:** accounting-service, `js/accounting.js`, dashboard RR. HH. y módulos de reportes/exportación.
- **Dependencias/riesgos:** permisos RR. HH./contabilidad, datos laborales/financieros, plantillas y filtros; riesgo de fuga de salarios o exportaciones inconsistentes.
- **Alcance:** exportación documental y reportes; no ampliar accesos ni alterar cálculos de nómina.
- **Criterios de aceptación:** PDF identifica empleado; Excel concilia con fuentes y desglosa retenciones; filtros aplican antes de exportar; usuarios no autorizados reciben denegación; exportaciones auditadas.
- **Prioridad:** P2. **Estado:** Pendiente (estado operativo de migración; el informe no declara estado histórico explícito).
- **Procedencia adicional:** F16-19 figura en tabla E, pero no tiene tarea propia en H/J; se integra aquí para evitar duplicación.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F16-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK10] Automatizar la conversión de candidatos seleccionados a empleados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** tabla E/F16-05: reclutamiento completo, pero conversión de candidato a empleado manual; omitida de H/J.
- **Severidad:** Media (P2 en tabla E). **Objetivo:** enlazar selección aprobada con creación del expediente laboral.
- **Acción ejecutable:** crear transición candidato-seleccionado a empleado que valide aprobación, evite duplicados, transfiera datos autorizados y conserve vínculo al proceso de reclutamiento.
- **Archivos/módulos:** accounting-service, `VacantesLaborales`, `CandidatosVacantes`, `ExpedientesLaborales` e interfaz RR. HH.
- **Dependencias/riesgos:** identidad, expediente, contrato y onboarding; riesgo de duplicar empleados o convertir candidatos no aprobados.
- **Alcance:** conversión de candidatos seleccionados; no automatizar decisión de contratación ni sustituir F16-Task04.
- **Criterios de aceptación:** solo candidatos aprobados se convierten; operación idempotente; expediente conserva vínculo; datos se transfieren con permisos; duplicados rechazados.
- **Prioridad:** P2. **Estado:** Pendiente. **Tipo:** nueva tarea derivada de la tabla E.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F29-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK10] Habilitar pilotos controlados por departamento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F29-14; secciones C.14, I y J.
- **Severidad:** Media / P2. **Objetivo:** validar procesos y datos en departamentos seleccionados antes de ampliar el Go-Live.
- **Acción ejecutable:** definir feature flags por institución/departamento, cohortes piloto, métricas, criterios de salida y procedimiento de reversión; habilitar operación paralela sin permitir doble escritura no conciliada.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `ConfiguracionSistema`, controles de acceso, dashboards y procedimientos operativos.
- **Dependencias/riesgos:** F29-Task06/07/08/16/17; riesgo de que piloto modifique datos oficiales o mezcle resultados de cohortes.
- **Alcance:** piloto limitado y reversible; no desplegar en toda la institución ni usar feature flags como sustituto de permisos.
- **Criterios de aceptación:** departamentos/cohortes definidos; bandera evaluada server-side; datos aislados y etiquetados; métricas de calidad/uso/incidencias; rollback ensayado; criterios de expansión aprobados por responsables.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz H declara ausente la capacidad de piloto departamental.

---

<!-- ID: F32-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK11] Crear suite de fidelidad PDF y detección de desplazamientos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** CAR-13/CAR-15 y plan H.11.
- **Severidad:** Media / P2. **Objetivo:** detectar desplazamientos geométricos entre preview, archivo emitido e impresión en diferentes visores.
- **Acción ejecutable:** crear fixtures PDF con coordenadas conocidas, textos de longitud variable y rotaciones; comparar posiciones/rasterizados del resultado en navegadores/visores; verificar CUV/hash y regresiones de exportación.
- **Archivos/módulos:** `tests/regression`, PDF Overlay, `generateSchoolDocument`, `DocumentosEscolaresEmitidos`.
- **Dependencias/riesgos:** F32-Task01/02/03/07 y AUD-NG-161; riesgo de pruebas que solo inspeccionen existencia de funciones.
- **Alcance:** pruebas geométricas y de salida PDF; no usar documentos personales productivos.
- **Criterios de aceptación:** fixtures versionados; tolerancia geométrica definida; pruebas multipágina/tamaño/rotación; preview y PDF final comparados; regresión detecta offsets; resultados reproducibles.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz DOC/PDF no acredita suite dedicada de fidelidad y desplazamiento en distintos visores.

---

<!-- ID: TASK-365 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-365] Desarrollar un organigrama institucional interactivo y directorio de personal
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección F (Brecha F.5) y Sección H (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Supervisión directiva, claridad organizativa y experiencia de usuario)
- **Archivos Involucrados:**
  - `dashboard-recursos-humanos.html`
  - `js/ui-common.js`
  - `js/accounting.js`
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `CatalogoDepartamentos`
  - `CatalogoCargos`
  - `HistorialAdscripciones`
  - `AsignacionesAmbitosRoles`
  - `CoordinacionesArea`
  - `AreasCurricularesExtensiones`
- **Dependencias Expuestas:** `CatalogoDepartamentos`, `CatalogoCargos`, `HistorialAdscripciones`, `CoordinacionesArea`, `F16-Task01`, `F16-Task06`
- **Descripción del Alcance:**
  El panel de Recursos Humanos presenta información organizativa mediante tablas, pero carece de una representación gráfica dinámica de la estructura institucional que permita a la Dirección y Coordinación visualizar la cadena de mando y las academias docentes.
  Requerimientos Funcionales Detallados:
  1. Componente visual interactivo:
     - Renderizar un organigrama basado en nodos DOM / SVG que muestre departamentos, subdepartamentos, jefaturas, coordinaciones de área y colaboradores adscritos.
     - Controles interactivos: expandir/contraer ramas, zoom, paneo, búsqueda rápida de empleados por nombre/cargo y filtros por departamento y área académica.
     - Diferenciación visual clara entre líneas jerárquicas administrativas y coordinaciones académicas funcionales.
  2. Directorio institucional y privacidad:
     - Permitir alternar entre vista de organigrama jerárquico y vista de directorio telefónico/correo institucional.
     - Si un empleado tiene múltiples responsabilidades (ej. docente y coordinador), mostrarlo como un único colaborador con sus diferentes atribuciones vinculadas.
     - Carga progresiva y optimizada para no saturar memoria ni transferir datos confidenciales de nómina o expedientes médicos.
- **Criterios de Aceptación:**
  - El organigrama se genera dinámicamente desde los datos reales de departamentos y adscripciones.
  - Los cambios en jefaturas o adscripciones se reflejan de inmediato en la visualización.
  - No se producen bucles visuales en la representación de la estructura.
  - Un colaborador con múltiples asignaciones mantiene su identidad única sin duplicar fichas.
  - El visor opera de manera fluida y responsiva en dispositivos de escritorio y móviles.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13306-13339; clave TASK-366; asignación única: Dirección -->

---

<!-- ID: TASK-366 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-366] Implementar exportación avanzada de expedientes laborales, reportes y documentos de liquidación
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección B (F16-19) y Sección H (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Gestión documental, archivo institucional y exportación para auditorías)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `dashboard-recursos-humanos.html`
  - `js/accounting.js`
  - `ExpedientesLaborales`
  - `ContratosLaborales`
  - `SolicitudesVacaciones`
  - `EvaluacionesDesempenoRegistros`
  - `CapacitacionesCursos`
- **Dependencias Expuestas:** Generadores de documentos, Google Drive, `ExpedientesLaborales`, `ContratosLaborales`
- **Descripción del Alcance:**
  La plataforma cuenta con reportes en pantalla, pero necesita ampliar las opciones de exportación estructurada en PDF y Excel para trámites oficiales, auditorías laborales y archivo físico institucional.
  Requerimientos Funcionales Detallados:
  1. Expediente individual en PDF con membrete institucional:
     - Generar PDF completo o modular permitiendo seleccionar secciones: datos personales, historial de puestos y departamentos, contratos y renovaciones, asistencias consolidadas, vacaciones, capacitaciones, evaluaciones de desempeño y medidas disciplinarias (solo para roles autorizados).
  2. Reportes de personal en Excel:
     - Exportaciones tabulares de personal activo/inactivo, docentes por área académica, contratos por vencer, ausencias e incapacidades con filtros aplicados.
