     - Guardar el formulario convertido como plantilla institucional versionada.
     - Permitir completar datos de prueba y exportar el documento final en PDF comprobando la fidelidad del diseño frente al original.
- **Criterios de Aceptación:**
  - [ ] Un archivo DOCX con tablas y controles de contenido se convierte en un formulario digital interactivo.
  - [ ] Un PDF digital se convierte en formulario conservando sus elementos visuales de referencia.
  - [ ] Los campos detectados automáticamente pueden editarse y reordenarse en el editor visual.
  - [ ] El formulario publicado valida campos obligatorios y genera un PDF final fiel al diseño original.
  - [ ] El documento original utilizado como base permanece inalterado en almacenamiento.
- **Dependencias:** F41-Task05, F41-Task07, F41-Task08.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13885-13909; clave TASK-384; asignación única: Secretaria -->

---

<!-- ID: TASK-548 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-06.md -->
### [ ] [TASK-548] Corregir la comparación entre capacidad física y matrícula efectiva
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-241 / H5.
- **Severidad:** Alta.
- **Objetivo:** comparar la capacidad real del espacio con estudiantes activos de la oferta y período correctos.
- **Acción concreta:** resolver la relación OfertaAcademica -> grado/sección/año/período; contar matrículas activas desde columnas canónicas; no confiar en un conteo arbitrario enviado por el cliente; retirar valores predeterminados de capacidad sin respaldo institucional.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; Matriculas; OfertaAcademica; SedesAulas; HorariosClase.
- **Dependencias:** getAcademicOfferColumnMap, isAcademicOfferActive, checkScheduleConflict y getSectionCapacityAnalyticsReport.
- **Alcance técnico:** mapeo de columnas por encabezado, ámbito temporal, estados de matrícula y política explícita de capacidad.
- **Criterios de aceptación:** el conteo corresponde a la sección/oferta/año/período solicitado; estudiantes inactivos/retirados no cuentan; la capacidad se compara solo con datos válidos y política explícita; no se inventa un cupo.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-616 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-19.md -->
### [ ] [TASK-616] Revalidar horarios afectados después de cada mutación de matrícula
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-256, H3.
- **Severidad:** Alto.
- **Objetivo:** evitar que una modificación de matrícula deje horarios existentes por encima de límites físicos o administrativos sin detección.
- **Acción ejecutable:** crear servicio de impacto que resuelva matrícula/oferta/año/período/sección y horarios/aulas vinculados; invocarlo después de alta, reingreso, promoción, cambio de sección, retiro y traslado; comparar conteo anterior/nuevo con límites efectivos; generar alertas accionables y bloqueos según política; exigir revisión/reubicación antes de publicar o confirmar operaciones que violen límites; persistir actor, motivo, correlación y estado de resolución.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; Matriculas; OfertaAcademica; HorariosClase; MovimientosEstudiante; bitácora/notificaciones; tests/regression.
- **Dependencias y riesgos:** TASK-548/549/551; AUD-NG-236/241/256; TASK-513/514. Evitar que los triggers de mutación creen ciclos recursivos o dupliquen conteos.
- **Alcance:** impacto de cambios en matrícula sobre asignaciones existentes; no sustituye el cálculo canónico de capacidad (TASK-548) ni el motor de recursos (TASK-549).
- **Criterios de aceptación:** cada mutación cubierta identifica horarios afectados; antes/después reproducible; exceso detectado con aula y límite; no se publica silenciosamente; las alertas se pueden resolver y auditar; no hay datos productivos modificados por pruebas.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de pruebas conductuales para alta, movimiento, baja, reingreso, promoción y traslado, más revisión independiente.

---

<!-- ID: TASK-627 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-23.md -->
### [ ] [TASK-627] Integrar impresión estudiante con alcance de matrícula verificado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-272; ampliación de AUD-NG-246.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo y acción:** crear un área imprimible específica del horario estudiante y conectar el botón/modal; derivar estudiante, matrícula, grado y sección desde identidad/relación verificada en servidor, no desde parámetros manipulables; mostrar únicamente los datos permitidos y preparar una salida de impresión que no oculte el contenido.
- **Archivos/módulos:** student-dashboard.html, js/student.js, backend/academic-service/Code.gs, css/style.css.
- **Dependencias:** AUD-NG-246, TASK-567, TASK-584..TASK-589, AUD-NG-161.
- **Criterios verificables:** el modal y el área imprimible existen; imprimir/PDF contiene el horario seleccionado y ningún elemento ajeno; cambiar userId/grado/sección en el payload no permite consultar otra matrícula; una respuesta fallida no produce un documento vacío con apariencia de éxito.
- **Estado:** Pendiente.

---

<!-- ID: F10-TASK18 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK18] Completar la documentación funcional y operativa de la Fase 10
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.17 (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Documentación funcional)
- **Archivos Involucrados:**
  - `docs/architecture/`
- **Dependencias Expuestas:** Especificaciones operativas
- **Descripción del Alcance:**
  Documentar las modalidades de asistencia, tablas de transiciones de incidencias y modelos de delegación para la consulta institucional.
- **Criterios de Aceptación:**
  - La documentación funcional refleja con exactitud las capacidades operativas de la Fase 10.
- **Estado:** Pendiente

---

<!-- ID: F22-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK09] Incorporar OCR asistido con revisión humana obligatoria
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones D/F22-30 y H P2.
- **Severidad:** Media. **Objetivo:** precargar datos de documentos escaneados reduciendo digitación sin aceptar extracción automática como verdad.
- **Acción ejecutable:** integrar OCR para certificados/partidas; presentar campos extraídos con nivel de confianza y referencia a página/imagen; exigir confirmación humana antes de persistir.
- **Archivos/módulos:** servicio documental, `FormulariosInstitucionales`, `SolicitudesTramites`, almacenamiento privado y UI de Secretaría.
- **Dependencias/riesgos:** F22-Task01, proveedor OCR, privacidad y revisión humana; riesgo de datos erróneos o extracción de información sensible.
- **Alcance:** asistencia de captura; no tomar decisiones de admisión ni sustituir verificación de documentos.
- **Criterios de aceptación:** extracción con confianza; campos editables; confirmación humana; archivo original preservado; permisos por expediente; registro de correcciones.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara OCR ausente.

---

<!-- ID: F23-TASK15 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK15] Habilitar desistimiento del solicitante y archivo gobernado de trámites
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F23-019/F23-020 y J (cancelación ausente, archivo manual).
- **Severidad:** Media. **Objetivo:** permitir desistir de una solicitud elegible y conservar trámites finalizados según retención.
- **Acción ejecutable:** implementar cancelación con actor verificado, motivo y estado permitido; notificar; automatizar archivo de trámites terminales con retención y búsqueda.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `SolicitudesTramites`, `RevisionesDecisionesTramite`, archivo documental y bandeja.
- **Dependencias/riesgos:** F23-Task01/F23-Task03, retención y F22-Task05; riesgo de cancelar trámites resueltos o eliminar evidencia.
- **Alcance:** desistimiento/archivo lógico; no borrar historial ni documentos probatorios.
- **Criterios de aceptación:** solo solicitante autenticado desiste en estados permitidos; motivo obligatorio; decisiones previas conservadas; notificación/auditoría; archivo automático por política; búsqueda/restauración autorizada.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la tabla J registra cancelación ausente y archivo manual.

---

<!-- ID: F29-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK11] Verificar integridad criptográfica de documentos y expedientes migrados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F29-08; secciones C.8, E e I.
- **Severidad:** Media / P2. **Objetivo:** demostrar que PDFs y archivos conservan su contenido durante extracción, transferencia y almacenamiento.
- **Acción ejecutable:** calcular SHA-256 antes y después del traslado; mantener manifiesto con archivo origen/destino, MIME, tamaño, propietario, ACL, fecha y checksum; verificar permisos y referencias desde expedientes.
- **Archivos/módulos:** servicios Academic/User/Developer, Google Drive, manifiesto de archivos, `AuditoriaMigraciones` y expedientes.
- **Dependencias/riesgos:** F29-Task01/06/07/15, F27-Task03 y TASK-151/152; riesgo de compartir archivos públicamente o de validar checksum sin verificar ACL y vínculo documental.
- **Alcance:** integridad binaria y asociación documental; no publicar enlaces ni copiar permisos más amplios que los autorizados.
- **Criterios de aceptación:** SHA-256 coincide antes/después; archivos faltantes/corruptos quedan bloqueados; propietario y ACL revisados; vínculos de expediente resuelven al archivo destino; manifiesto auditable; pruebas de corrupción, archivo ausente, duplicado y permisos.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz H describe referencias de Drive, pero no acredita verificación criptográfica integral del traslado.

---

<!-- ID: F31-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK14] Ampliar el catálogo de documentos institucionales y trámites
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F31-22; matriz B, estado parcialmente implementado y próximo paso de ampliar contratos laborales y circulares directivas.
- **Severidad:** Media / P2. **Objetivo:** cubrir tipos documentales institucionales más allá de constancias, certificados y recibos.
- **Acción ejecutable:** inventariar categorías y propietarios; añadir contratos laborales, circulares directivas y documentos complementarios con plantillas, variables, permisos, flujo de aprobación, retención y asociación al expediente correspondiente.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `PlantillasEscolares`, `DocumentosEscolaresEmitidos`, `backend/user-service/Code.gs`, expedientes laborales/estudiantiles y catálogos de trámites.
- **Dependencias/riesgos:** F31-Task07/08/13, F33 formularios/trámites y F40 seguridad documental; riesgo de emitir contratos o circulares con permisos, firmas o retención incorrectos.
- **Alcance:** ampliar catálogo de tipos; no crear documentos jurídicos sin plantilla aprobada ni duplicar módulos de trámites existentes.
- **Criterios de aceptación:** catálogo con tipo/propietario/plantilla/flujo; contratos y circulares con versiones aprobadas; variables validadas; permisos/firmas/retención; vínculo a expediente; pruebas de emisión, aprobación, acceso y archivo.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz B confirma catálogo parcial y falta de contratos laborales/circulares.

---

<!-- ID: F33-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK08] Crear paquetes de trámites agrupados y solicitudes recurrentes anuales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** plan H.8; agrupación de matrícula, ficha médica, transporte y otros trámites relacionados.
- **Severidad:** Media / P2. **Objetivo:** simplificar solicitudes relacionadas con progreso y seguimiento consolidado.
- **Acción ejecutable:** crear definición de paquete con trámites hijos, dependencias, vigencias, requisitos y estados agregados; permitir iniciar/repetir paquete anual con datos históricos precargados y confirmación del solicitante.
- **Archivos/módulos:** `FormulariosInstitucionales`, `SolicitudesTramites`, `FlujosAprobacion`, portal familiar y bandejas administrativas.
- **Dependencias/riesgos:** F33-Task01/02/04/06, F31-Task02 y ciclo anual académico; riesgo de enviar parcialmente el paquete o copiar datos obsoletos.
- **Alcance:** orquestación de solicitudes relacionadas; no convertir un paquete en una transacción monolítica ni enviar cada hijo sin consentimiento.
- **Criterios de aceptación:** paquete versionado; trámites hijos y dependencias visibles; progreso consolidado; validación independiente por hijo; precarga revisable; envío idempotente; pruebas de paquete incompleto, rechazo parcial, renovación anual y cancelación.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe no acredita paquetes agrupados ni solicitudes recurrentes.

---

<!-- ID: F33-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK09] Generar constancia de recepción física con código QR
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** plan H.9; recepción en ventanilla de documentos físicos.
- **Severidad:** Media / P2. **Objetivo:** entregar comprobante verificable de radicación y vincular la documentación recibida al expediente.
- **Acción ejecutable:** al registrar recepción física, emitir PDF con folio, fecha, oficina, trámite, lista de documentos y QR de consulta de estado; no incluir PII en el QR; registrar actor receptor y evidencia de digitalización.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `SolicitudesTramites`, `DocumentosEscolaresEmitidos`, `generateSchoolDocument`, portal CUV/consulta.
- **Dependencias/riesgos:** F33-Task01/07, F31-Task11, F32-Task07; riesgo de QR que revele datos personales o constancias duplicadas.
- **Alcance:** recibo de radicación física; no confundirlo con aprobación del trámite ni con documento final.
