- **Subcapacidades Relacionadas:** F30-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-12).
- **Problema Detectado y Riesgos:**
  La habilitación de funciones operativas críticas a nuevos empleados carece de un mecanismo formal para verificar y certificar que han comprendido las políticas institucionales de seguridad, evaluación de notas y manejo de datos confidenciales, originando errores humanos evitables.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Entorno institucional de capacitación guiada:*
     - Rutas formativas asignadas según departamento, cargo y permisos: lecciones, guías paso a paso, videos explicativos, simuladores interactivos de operaciones rutinarias (sin alterar datos de producción) y cuestionarios de evaluación.
     - Escenarios prácticos de errores comunes para asegurar que el personal comprende cómo actuar ante situaciones imprevistas.
  2. *Evaluaciones y umbrales de aprobación paramétricos:*
     - Evaluaciones prácticas con casos de estudio y validación de decisiones.
     - Puntaje mínimo de aprobación configurable según la criticidad del rol (`PUNTAJE_MINIMO_CERTIFICACION_ROL`).
     - Parámetro para definir si la certificación es obligatoria antes de habilitar permisos sensibles (`REQUERIR_CERTIFICACION_PREVIA_OPERACIONES_SENSIBLES`), garantizando que no se bloqueen funciones básicas de consulta.
  3. *Registro institucional de competencias:*
     - Asentar en `CapacitacionesPersonal`: usuario, curso/ruta, versión del material, fechas de inicio y término, intentos, puntaje obtenido, competencias aprobadas y capacitador responsable.
     - Emisión de constancias de certificación interna con fecha de caducidad y recertificación obligatoria ante reformas importantes de software o normativa.
- **Criterios de Aceptación:**
  - [ ] Las rutas de capacitación se asignan automáticamente según el rol del usuario creado o modificado.
  - [ ] Las simulaciones interactivas se ejecutan sin interactuar con la base de datos de producción.
  - [ ] Las certificaciones alcanzadas son consultables por Dirección y Recursos Humanos.
  - [ ] El sistema respeta la política configurable de bloqueo o advertencia ante falta de certificación previa.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15814-15852; clave TASK-438; asignación única: Dirección -->

---

<!-- ID: TASK-438 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-438] [P2] Protocolo Formal de Autorización de Go-Live y Certificación Departamental
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 20
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitDepartmentalCertificationApproval`, `getDepartmentalCertifications`, `generateGoLiveAcceptanceCertificate`)
  - `dashboard-direccion.html`
  - Hoja: `CertificacionesInstitucionales`, `ActasGoLive`
- **Subcapacidades Relacionadas:** F30-14, F30-15.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección E (CERT-01 a CERT-13) y Sección H.
- **Problema Detectado y Riesgos:**
  El paso a producción de nuevas versiones en Google Apps Script depende de despliegues manuales sin un protocolo colegiado formal que valide y documente el visto bueno de los responsables departamentales (Dirección, Secretaría, Contabilidad, Docencia, TI), arriesgando publicaciones sin consenso institucional.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Ficha formal y estados del despliegue:*
     - Estados: `En_Preparacion`, `En_Validacion_Tecnica`, `Pendiente_Aprobacion`, `Aprobado`, `Rechazado`, `En_Despliegue`, `En_Observacion`, `Completado`, `Revertido`.
     - Ficha de despliegue obligatoria: versión, cambios incluidos, módulos involucrados, migraciones requeridas, análisis de riesgos, resultados de pruebas automatizadas, respaldo previo verificado y estrategia de reversión.
  2. *Checklist automatizado y criterios de reversión:*
     - Validaciones previas de integridad: contratos interservicios, compatibilidad de esquemas, ejecución de suites de regresión al 100% y salud operativa.
     - Bloqueo estricto de aprobación ante fallos críticos pendientes sin excepción formal justificada y autorizada.
     - Criterios objetivos de rollback ante fallos de integridad, degradación severa de rendimiento o interrupción de autenticación.
     - Distinguir entre rollback de código, reversión de configuración y restauración de datos.
  3. *Certificación colegiada por departamento:*
     - Evaluación de las 13 áreas clave: CERT-01 a CERT-13.
     - Registro por departamento: responsable que valida, dictamen (`APROBADA`, `APROBADA_CON_OBSERVACIONES`, `RECHAZADA`), fecha, versión evaluada y pendientes menores aceptados.
     - Generación del Acta Institucional de Certificación y Autorización de Go-Live en PDF descargable con firmas formales.
     - Período de observación post-despliegue con telemetría activa.
- **Criterios de Aceptación:**
  - [ ] Cada despliegue cuenta con su ficha técnica completa y validaciones previas aprobadas.
  - [ ] No es posible autorizar un pase a producción si existen incidencias críticas bloqueantes sin excepción justificada.
  - [ ] Los líderes departamentales emiten y firman digitalmente sus certificaciones de área.
  - [ ] El procedimiento de reversión se encuentra probado y listo para actuar ante contingencias.
  - [ ] Se emite el Acta Oficial de Go-Live y se documentan los resultados del período de observación posterior.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-445 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-445] [F31-T22] [P2] Auditoría Documental Ampliada, Trazabilidad y Métricas Operativas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 24
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getDocumentLifecycleAuditTrail`, `getDocumentOperationalMetrics`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `RegistroEventosDocumentales`, `LogsSistema`
- **Subcapacidades Relacionadas:** F31-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-20) y Backlog de Implementación F31-T22.
- **Problema o Carencia:**
  La plataforma registra eventos en bitácoras generales, pero se requiere un seguimiento especializado del ciclo de vida documental que permita a los directivos reconstruir la historia completa de una plantilla, formulario o certificado desde su creación hasta su archivo.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Eventos del ciclo de vida registrados:*
     - Creación, modificación, duplicación, cambio de versión, envío a revisión, aprobación/rechazo, publicación, emisión individual o por lotes, descargas, impresiones, firmas registradas, consultas CUV, asociación a expedientes y archivado.
     - Metadatos: identificador del evento, usuario responsable, rol activo, fecha/hora, entidad afectada, acción, resultado, motivo y tiempo de procesamiento.
  2. *Consultas directivas e indicadores operativos:*
     - Consultar la línea de tiempo completa del ciclo de vida de un documento o plantilla.
     - Métricas operativas: total de documentos emitidos por departamento, tasa de errores en generación, documentos más solicitados y tiempos promedio de aprobación.
     - Protección inmutable de los registros contra edición manual y sanitización de datos personales en los logs técnicos.
- **Criterios de Aceptación:**
  - [ ] Cualquier acción relevante sobre una plantilla o documento genera un evento trazable en la bitácora.
  - [ ] Es posible reconstruir la secuencia histórica completa de cualquier documento mediante su identificador o CUV.
  - [ ] Los registros de auditoría no pueden ser alterados ni eliminados por usuarios ordinarios.
  - [ ] Los tableros directivos reflejan métricas verídicas de emisión y uso documental.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-456 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-456] [P2] Implementación de políticas institucionales de conservación y disposición documental
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 18 (Gobernanza de archivo, retención y disposición final)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`applyDocumentRetentionPolicies`, `archiveExpiredDocuments`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `PoliticasRetencionDocumental`, `InventarioDocumentalLegado`
- **Subcapacidades Relacionadas:** 3.10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección 4 (4.4), Matriz CAR-F39-10 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos se acumulan indefinidamente en Drive sin políticas de retención, archivo pasivo o disposición final, dificultando búsquedas históricas y arriesgando incumplimientos de plazos legales de conservación de expedientes escolares.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Políticas de retención y ciclo de vida documental:*
     - Auto-crear la hoja `PoliticasRetencionDocumental` (`PoliticaId`, `Departamento`, `TipoDocumental`, `Categoria`, `PlazoConservacionAnos`, `RequiereOriginalPermanente`, `NivelConfidencialidad`, `ProcedimientoDisposicion`).
     - Estados del ciclo de vida: `Activo`, `Historico`, `En_Conservacion`, `Restringido`, `Pendiente_Disposicion`, `Archivado_Permanente`.
     - Establecer cuáles documentos deben conservarse permanentemente en su formato original y cuáles pueden pasar a archivo pasivo.
  2. *Disposición controlada y auditoría:*
     - Identificar documentos que han cumplido su periodo de retención legal sin eliminarlos automáticamente; exigir autorización formal de Dirección antes de cualquier disposición o archivado definitivo.
- **Criterios de Aceptación:**
  - [ ] Permite configurar periodos de retención legal según departamento y tipo documental.
  - [ ] Identifica documentos que han alcanzado su plazo de retención para revisión directiva.
  - [ ] Bloquea eliminaciones no autorizadas de documentos bajo custodia histórica obligatoria.
  - [ ] Registra en bitácora toda acción de cambio de estado de conservación o disposición final.
- **Dependencias:** F39-Task01, F39-Task05, F39-Task10.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16781-16806; clave TASK-471; asignación única: Dirección -->

---

<!-- ID: TASK-492 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-18.md -->
### [ ] [TASK-492] Normalizar contrato visual y semántico de campos de formulario
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-208 (MEDIO/P2); coordinación con AUD-NG-211 de T-UX-19.
- **Severidad:** Media. **Objetivo:** mantener coherencia de etiquetas, controles, ayudas, validación y mensajes entre formularios de todos los dashboards.
- **Acción ejecutable:** definir clases y/o helper común para campo, label, control, ayuda, error, éxito, disabled y required; normalizar espaciado, tipografía y estados visuales; asociar cada control con label e instrucciones/errores mediante IDs, `for`, `aria-describedby` y `aria-invalid`; migrar formularios representativos sin duplicar validaciones de negocio.
- **Archivos/módulos:** `js/ui-common.js`; `css/style.css`; formularios en `student-dashboard.html`, `teacher-dashboard.html`, `dashboard-recursos-humanos.html`, `dashboard-secretaria.html` y vistas adicionales verificadas.
- **Dependencias/riesgos:** TASK-307 (validaciones de negocio), TASK-130 (ayudas), TASK-258 (accesibilidad) y TASK-430 (sistema de diseño); riesgo de romper estilos locales y duplicar mensajes.
- **Alcance:** contrato de presentación y semántica de campos; no sustituye reglas de validación de dominio ni sistema de diseño general.
- **Criterios de aceptación:** controles equivalentes comparten patrón visual; labels se asocian al control; errores y ayudas se anuncian y vinculan semánticamente; estados inválido/deshabilitado/éxito son consistentes; pruebas en formularios de varios roles, teclado y lector de pantalla.
- **Prioridad:** P2 (hallazgo AUD-NG-208). **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; no se encontró contrato común de campos y se observaron patrones divergentes entre vistas.

---

<!-- ID: TASK-631 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-24.md -->
### [ ] [TASK-631] Aislar preferencias por usuario y proteger eventos críticos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgos:** AUD-NG-275 y AUD-NG-276.
- **Severidad/Prioridad:** MEDIO/P2 y ALTO/P1.
- **Objetivo:** mantener preferencias personales sin contaminación entre cuentas ni ocultación de alertas esenciales.
- **Acción:** asociar preferencias a identidad autenticada; restaurarlas al cargar y tras cada render; exponer reset; definir categorías permitidas; mantener cancelaciones y cambios críticos identificables.
- **Archivos:** teacher-dashboard.html, student-dashboard.html, js/teacher.js, js/student.js y módulo de preferencias si se separa.
- **Dependencias:** TASK-630, AUD-NG-252 y AUD-NG-161.
- **Criterios:** dos cuentas en el mismo navegador conservan estados independientes; preferencias sobreviven a recarga/refresh; reset restaura valores iniciales; eventos críticos permanecen visibles/identificables; ningún toggle modifica registros académicos.
- **Estado:** Pendiente.

---

<!-- ID: AUD-NG-015 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-015] Corregir tarifas faltantes y deduplicación de generación masiva de cargos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-015
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** previewBatchMonthlyCharges, generateBatchMonthlyCharges, TarifasPlanPago, ConceptosCobro, CargosEstudiante, applyApprovedScholarshipsToCharges
- **Descripción del Alcance:** Eliminar la tarifa fallback fija de L 1,200 y bloquear o excluir con incidencia los estudiantes sin tarifa autorizada. La clave de deduplicación debe incluir estudiante, concepto, período y año lectivo; registrar fallos de aplicación de becas y no informar éxito total si hubo errores.
- **Criterios de Aceptación:** Estudiantes sin tarifa no generan cargos; dos conceptos distintos del mismo estudiante/período se procesan independientemente; reintentos no duplican el mismo concepto; descuentos aprobados quedan reflejados o el lote reporta fallo explícito.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-018 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-018] Preservar historial inmutable de asignaciones docentes a áreas académicas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-018
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs
