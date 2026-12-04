  - [ ] Archivos borrados en Drive generan alerta de registro huérfano.
  - [ ] Archivos sueltos en Drive sin registro generan alerta de archivo huérfano.
  - [ ] Alteraciones en Drive sin actualización de hash generan alerta de discrepancia de integridad.
  - [ ] Las decisiones de saneamiento quedan registradas con usuario, fecha y motivo.
- **Dependencias:** F40-Task06, F40-Task13, F40-Task07.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12691-12720; clave TASK-346; asignación única: Secretaria -->

---

<!-- ID: TASK-348 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-348] [P1] Ampliar las alertas de vencimiento documental y conservación (F40-16)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 18 (Alertas de vencimiento y revisión de retención)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`checkAndNotifyExpiringStudentDocuments`, `checkDocumentRetentionExpirations`)
  - `backend/accounting-service/Code.gs` (`checkExpiringEmployeeDocuments`)
  - Hoja de Cálculo: `AlertasVencimientoDocumental`
- **Subcapacidades Relacionadas:** F40-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-20) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las alertas de vencimiento actuales se limitan a carnés o identidades de alumnos. No cubren contratos laborales, poderes de representación, pólizas ni fechas derivadas del calendario de retención documental.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Ampliación de categorías y fechas objeto de monitoreo:*
     - Monitorear: Vencimiento de documentos oficiales, Vencimiento de autorizaciones/poderes, Fecha de revisión periódica, Fin de vigencia de plantillas CUV, Fecha de cierre de expediente, Inicio o fin de plazos de retención legal.
     - Configurar anticipación de alertas por tipo documental (ej. 30, 60 o 90 días antes).
  2. *Enrutamiento inteligente de alertas:*
     - Notificar a responsables según categoría y departamento.
     - Evitar notificaciones repetitivas sin cambio de estado.
     - Opciones: Marcar como atendida, Pospuesta o No aplicable con justificación.
     - Integración con Legal Hold: documentos con retención legal nunca deben sugerirse para disposición por simple vencimiento.
- **Criterios de Aceptación:**
  - [ ] Contratos laborales próximos a vencer notifican a Recursos Humanos con la anticipación configurada.
  - [ ] Documentos de identidad estudiantil mantienen sus notificaciones vigentes.
  - [ ] Revisiones de retención documental se programan y notifican oportunamente.
  - [ ] Documentos con retención legal activa son excluidos de sugerencias de destrucción.
- **Dependencias:** F40-Task11.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12843-12871; clave TASK-351; asignación única: Secretaria -->

---

<!-- ID: TASK-351 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-04.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T05.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-351] [P1] Fortalecer la verificación de documentos oficiales mediante CUV e integridad del archivo (F40-23)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** FASE2-04, apartado 3; ampliación de TASK-351.
- **Severidad:** Alto.
- **Objetivo:** evitar exposición pública de datos internos/personales y estados no vigentes.
- **Acción ejecutable:** limitar la respuesta pública a los campos mínimos de autenticidad; retirar datosJSON, IDs internos, enlaces privados, observaciones y datos de firmantes/tokens/IP; validar estadoDoc y estado de firma antes de responder.
- **Archivos/módulos afectados:** backend/accounting-service/Code.gs; verifySchoolDocumentByCUV y PUBLIC_ACTIONS.
- **Dependencias y riesgos:** AUD-NG-059/AUD-NG-061; conservar una ruta privada autenticada para detalles internos.
- **Alcance:** respuesta pública de consulta CUV.
- **Criterios de aceptación:** respuestas públicas no contienen PII, datosJSON, tokens, IP ni identificadores internos; documentos anulados/revocados/sustituidos no se muestran como vigentes; pruebas por rol y estado.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de minimización y matriz de estados.
- **Hallazgo de origen:** requisito 10; exposición en `verifySchoolDocumentByCUV`; reconciliación CUV.
- **Severidad:** Crítica. **Objetivo:** permitir verificación pública limitada sin exponer datos personales, identificadores internos, URLs de Drive, tokens ni metadatos de firma.
- **Acción ejecutable:** definir DTO público mínimo; retirar `datosJSON`, IDs internos, `driveFileId`, `driveUrl`, observaciones sensibles, `firmanteId`, `tokenVerificacion`, `ipOrigen` y `signatureHash`; verificar estado documental vigente y unicidad del CUV antes de responder; diferenciar vigente, revocado, anulado, sustituido, inexistente y alterado; registrar consultas sin filtrar secretos.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`; `PUBLIC_ACTIONS`; `validateRolePermission`; `doPost`; `verifySchoolDocumentByCUV`; `DocumentosEscolaresEmitidos`; `FirmasConformidades`.
- **Dependencias/riesgos:** TASK-039/TASK-040 para integridad y certificado; política de privacidad institucional; riesgo de exposición de PII, tokens y enlaces portadores.
- **Alcance:** respuesta pública del verificador CUV; mantener datos probatorios completos solo en rutas autenticadas y autorizadas.
- **Criterios de aceptación:** respuesta pública contiene solo estado, emisor y datos mínimos aprobados; no incluye tokens, IDs internos, URL/ID Drive ni PII no necesaria; rechaza CUV duplicado, inválido o de documento no vigente; pruebas anónimas de minimización y estados.
- **Prioridad:** P0. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; la auditoría documenta exposición de datosJSON, IDs, URL/Drive y datos de firma, además de ausencia de validación suficiente de estado.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 21 (Autenticación documental integral con hash y correlativo)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`generateSchoolDocument`, `verifySchoolDocumentByCUV`)
  - Hoja de Cálculo: `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F40-07, F40-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-07, F40-09), D (E2E-01) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El CUV valida metadatos pero no comprueba que el PDF presentado sea exactamente el binario emitido. Si alguien sustituye el PDF en Drive con el mismo nombre y correlativo, la consulta CUV puede dar falso positivo de autenticidad.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Asociación de huella SHA-256 al registro CUV:*
     - Conservar la relación probada: Plantilla, Versión, Entidad, Correlativo anual, CUV y Documento emitido.
     - Asociar obligatoriamente el hash SHA-256 del PDF final generado en la columna correspondiente de `DocumentosEscolaresEmitidos`.
  2. *Verificación binaria pública y estados ampliados:*
     - Permitir que la verificación CUV acepte opcionalmente el archivo para cotejar su hash actual.
     - Estados de respuesta: CUV válido y archivo íntegro, CUV válido pero archivo no disponible, CUV válido pero hash discrepante, CUV inexistente o inválido, Documento revocado o anulado formalmente.
     - No exponer datos personales innecesarios en la consulta pública ni dar acceso a expedientes vinculados.
     - Preservar intactos los registros históricos originales al emitir correcciones.
- **Criterios de Aceptación:**
  - [ ] Generar un documento oficial asocia el correlativo anual, CUV y el hash SHA-256 del PDF.
  - [ ] Cotejar el CUV y el archivo original devuelve resultado válido e íntegro.
  - [ ] Modificar el PDF manteniendo el CUV devuelve alerta de hash discrepante.
  - [ ] Documentos anulados reflejan claramente su condición de no vigencia.
- **Dependencias:** F40-Task06, F40-Task10.

- **Ampliación C1.32 / FASE2-04 (2026-11-05):** `verifySchoolDocumentByCUV` está incluido en `PUBLIC_ACTIONS` (línea 218), por lo que `validateRolePermission` lo autoriza sin token. El handler (15151-15235) devuelve públicamente `datosJSON`, `targetEntityId`, `solicitanteUserId`, `driveFileId`, `driveUrl`, observaciones y hash; cuando hay firmas también expone `firmanteId`, `tokenVerificacion`, `ipOrigen` y `signatureHash`. La consulta debe revelar solo un resumen probatorio mínimo, no el expediente ni datos personales/internos.
- **Estados:** al encontrar un CUV, el handler devuelve `status:"success"` sin comprobar `estadoDoc`; no distingue documento vigente, revocado, anulado o sustituido. No declarar válido un documento no vigente.
- **Revaluación de prioridad:** la exposición no autenticada de datos personales y metadatos de firmas puede tener impacto crítico; revisar la prioridad P1 de TASK-351 para tratamiento P0 antes de publicar el portal.
- **Criterios adicionales:** respuesta pública con campos permitidos explícitos (tipo documental, emisor, fecha y estado); nunca devolver `datosJSON`, IDs internos, URL/ID de Drive, tokens, IP ni metadatos de firmas; validar estado y unicidad del CUV; probar consultas anónimas, documentos vigentes/anulados/revocados, campos sensibles y códigos duplicados. Hash binario sigue en AUD-NG-059 y pruebas de colisión/concurrencia en AUD-NG-161; no duplicar.

- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12911-12951; clave TASK-353; asignación única: Secretaria -->

---

<!-- ID: TASK-353 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-353] [P1] Motor OCR para documentos escaneados con corrección asistida
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Reconocimiento óptico de caracteres y validación humana)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`processDocumentOCR`, `saveVerifiedOCRData`)
  - `backend/accounting-service/Code.gs`
  - `js/teacher.js`, `teacher-dashboard.html`
  - Almacenamiento: Google Drive institucional
- **Subcapacidades Relacionadas:** F41-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-05), E (E2E-41-06) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existen funciones operativas de OCR en el backend. Los documentos PDF escaneados o fotografías de actas y certificados antiguos requieren transcripción manual obligatoria, limitando la digitalización masiva y generando cuellos de botella operativos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Ingesta y reconocimiento óptico:*
     - Admitir PDFs escaneados e imágenes compatibles (JPG, PNG, TIFF) de una o varias páginas.
     - Validar tamaño, formato y legibilidad; detectar páginas en blanco, rotadas o con resolución deficiente.
     - Reconocer texto impreso en español (tildes, eñes, números, fechas y caracteres especiales).
     - Extraer bloques, líneas, palabras y coordenadas espaciales cuando el motor lo permita.
  2. *Extracción estructurada de entidades:*
     - Definir campos a extraer según el tipo documental (nombre, identidad, fecha, número de acta, notas).
     - Diferenciar valores detectados de valores confirmados; señalar campos dudosos o no reconocidos.
  3. *Interfaz comparativa de revisión humana:*
     - Mostrar el documento original escaneado a la izquierda y los campos extraídos a la derecha.
     - Resaltar en la imagen la ubicación del campo seleccionado para verificación inmediata.
     - Permitir al usuario corregir el texto, confirmar valores, marcar campos ilegibles o descartar el resultado.
     - Prohibir terminantemente que datos dudosos de OCR se asienten en la base de datos sin confirmación humana explícita.
  4. *Trazabilidad y resiliencia:*
     - Registrar usuario responsable, motor utilizado, fecha, texto bruto original y valores corregidos.
     - Procesar documentos extensos por páginas o bloques permitiendo reanudar trabajos interrumpidos.
- **Criterios de Aceptación:**
  - [ ] Un PDF escaneado sin texto vectorial es procesado extrayendo su contenido textual visible.
  - [ ] Documentos de varias páginas se procesan manteniendo la correspondencia página por página.
  - [ ] La interfaz comparativa resalta campos dudosos y permite su corrección manual antes de guardar.
  - [ ] La confirmación de datos queda formalmente asociada al usuario responsable en la bitácora.
  - [ ] El archivo escaneado original permanece intacto en custodia protegida en Google Drive.
  - [ ] Documentos ilegibles generan mensajes claros de error sin inventar datos ficticios.
- **Dependencias:** F41-Task06, almacenamiento documental y controles de seguridad de Fase 40.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12952-12989; clave TASK-354; asignación única: Secretaria -->

---

<!-- ID: TASK-354 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-354] [P1] Conversión de PDF y DOCX a formularios digitales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Transformación de formatos tradicionales en formularios interactivos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`convertDocumentToInstitutionalForm`, `saveInstitutionalForm`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** F41-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-04), E (E2E-41-05) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma permite crear formularios dinámicos JSON manualmente mediante `saveInstitutionalForm`, pero carece de un conversor estructural para transformar documentos Word (DOCX) y PDF existentes en formularios web. Esto obliga a rediseñar desde cero trámites y solicitudes ya aprobados en papel.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Conversión estructural de DOCX:*
     - Interpretar párrafos, tablas, celdas y controles de contenido de Word.
     - Reconocer líneas de completar, casillas de verificación y tablas de datos.
     - Preservar encabezados, márgenes y saltos de página transformándolos en secciones de formulario digital.
  2. *Conversión de PDF (vectorial y escaneado):*
     - Identificar campos de formulario AcroForms existentes y texto seleccionable.
     - Permitir superponer campos editables sobre páginas PDF que sirvan como plantilla de fondo.
     - Derivar a OCR cuando el PDF sea una imagen escaneada pura.
  3. *Detección de campos y editor interactivo:*
     - Proponer tipos de campo: texto corto, texto largo, número, fecha, correo, DNI, selección única/múltiple, casilla, firma y adjunto.
     - La detección genera propuestas editables; el usuario puede agregar, mover, redimensionar o eliminar campos.
     - Definir validaciones, campos obligatorios y permisos de visualización/edición por rol.
  4. *Plantillas reutilizables y generación final:*
