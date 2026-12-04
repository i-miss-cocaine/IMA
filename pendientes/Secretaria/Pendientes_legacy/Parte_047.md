### [ ] [TASK-457] [P2] Implementar clasificación documental automática asistida (F40-19)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 22 (Clasificación inteligente con validación humana obligatoria)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`suggestDocumentClassification`)
  - `js/teacher.js`, `js/secretary.js`
- **Subcapacidades Relacionadas:** F40-25.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-25) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La clasificación manual provoca omisiones o asignaciones erróneas de sensibilidad, dejando documentos delicados (médicos o disciplinarios) sin la protección correspondiente.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Análisis asistido de contenido:*
     - Analizar metadatos, nombre de archivo, estructura y texto OCR para sugerir: Tipo documental, Categoría, Nivel de sensibilidad, Departamento responsable, Expediente relacionado.
     - Detectar palabras clave e indicadores de contenido médico, financiero, laboral, disciplinario o de identidad.
     - Mostrar sugerencia con nivel de confianza y fundamentos visuales.
  2. *Revisión humana y principio conservador:*
     - Diferenciar sugerencia de clasificación oficial confirmada.
     - Opciones del usuario: Aceptar, Modificar, Rechazar o Solicitar revisión.
     - Una sugerencia automática nunca puede rebajar el nivel de protección de un documento.
     - Ante incertidumbre, asignar clasificación conservadora (`Restringido`) o remitir a revisión.
     - Registrar en auditoría la sugerencia, confianza y decisión humana final.
- **Criterios de Aceptación:**
  - [ ] Contratos laborales sugieren automáticamente categoría laboral y sensibilidad confidencial.
  - [ ] Comprobantes sugieren categoría financiera.
  - [ ] Documentos ambiguos se envían a revisión humana sin rebajar su protección.
  - [ ] Se registra la sugerencia y la decisión del usuario en la bitácora.
- **Dependencias:** F40-Task02, extracción de texto/OCR.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16402-16430; clave TASK-458; asignación única: Secretaria -->

---

<!-- ID: TASK-458 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-458] [P2] Incorporar marcas de agua dinámicas y control de copias visualizadas (F40-20)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 23 (Trazabilidad visual y prevención de fugas de pantalla)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`generateWatermarkedDocumentCopy`)
  - `js/teacher.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** F40-26.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-26) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos descargados o visualizados no incorporan marcas identificatorias. Si un archivo es divulgado mediante captura o impresión, no es posible vincularlo a la sesión que lo obtuvo.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Marcas de agua dinámicas sobre copias derivadas:*
     - Configurar marcas de agua para categorías sensibles con: Identificador/nombre del usuario, Fecha y hora de generación, Identificador de sesión no secreto, Leyenda institucional (ej. "Copia de consulta"), ID parcial del documento.
     - Diferenciar: Visualización protegida, Descarga de copia marcada, y Descarga de original autorizada.
  2. *Preservación del original:*
     - La marca de agua se aplica exclusivamente sobre una copia derivada, sin alterar el binario original ni su hash SHA-256.
     - Evitar cubrir información esencial del documento.
     - Registrar qué usuario generó la copia, fecha y versión.
     - Permitir desactivar la marca en documentos donde interfiera con su validez oficial.
- **Criterios de Aceptación:**
  - [ ] Consultar un documento restringido muestra la marca de agua con los datos del usuario activo.
  - [ ] Descargar una copia marcada registra el evento en auditoría.
  - [ ] El hash del archivo original permanece intacto e inalterado.
  - [ ] La marca de agua no oculta información esencial ni impide la lectura.
- **Dependencias:** F40-Task04, F40-Task06, F40-Task02.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16496-16534; clave TASK-461; asignación única: Secretaria -->

---

<!-- ID: TASK-461 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-461] [P2] Catálogo institucional y administración de plantillas y formularios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 11 (Gobernanza del catálogo de plantillas y ciclo de vida de versiones)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`manageSchoolDocumentTemplateCatalog`)
  - `backend/user-service/Code.gs` (`manageInstitutionalFormCatalog`)
  - Hojas de Cálculo: `PlantillasEscolares`, `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** F41-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-04) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La creación de formularios dinámicos y plantillas CUV carece de una consola de gobernanza centralizada para catalogar formatos por trámite o departamento, controlar versiones activas y evitar que la actualización de una plantilla altere retroactivamente documentos emitidos en periodos anteriores.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Catálogo centralizado y taxonomía:*
     - Organizar plantillas y formularios por trámite, departamento responsable y tipo documental.
     - Asignar responsables, vigencias y niveles de confidencialidad.
     - Permitir duplicar plantillas existentes para acelerar la creación de nuevas variantes.
  2. *Control de versiones y preservación histórica:*
     - Mantener versionado formal (`1.0`, `1.1`, `2.0`).
     - Permitir activar, suspender o archivar plantillas.
     - Una plantilla actualizada genera una nueva versión; los documentos emitidos previamente conservan su vínculo inmutable con la versión exacta de plantilla con la que fueron generados.
     - Plantillas inactivas dejan de estar disponibles para nuevas emisiones pero sus documentos históricos permanecen consultables y verificables mediante CUV.
     - Permitir compartir plantillas específicas entre departamentos bajo autorización formal.
- **Criterios de Aceptación:**
  - [ ] El catálogo permite organizar y filtrar plantillas por departamento y trámite.
  - [ ] Actualizar una plantilla crea una nueva versión sin alterar los documentos generados con versiones previas.
  - [ ] Todo documento oficial emitido identifica con precisión la versión de plantilla utilizada.
  - [ ] Plantillas desactivadas son excluidas de nuevos trámites pero mantienen vigentes sus documentos emitidos.
- **Dependencias:** F41-Task06, F41-Task08 y sistema de documentos institucionales.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-639 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK02.md; Auditoría/AUDITORIA_TASK-639_C1.302.md -->
### [ ] [TASK-639] Verificar duplicaciones, símbolos globales y ciclos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Referencia:** AUD-NG-283; resultados C1.302: AUD-NG-374..376.
- **Severidad:** MEDIO.
- **Prioridad:** P2.
- **Estado histórico anterior:** Completada.
- **Estado:** Pendiente.
- **Resultado:** inspección estática de 24 archivos JS y 6 servicios Apps Script; propietarios, redefiniciones, consumidores, acoplamientos y grafo interservicio documentados con referencias exactas. Ciclos estáticos no observados; ciclos runtime no verificables.
- **Expediente principal:** Auditoría/AUDITORIA_TASK-639_C1.302.md.
- **Tareas derivadas:** TASK-691, TASK-692 y TASK-693 en pendientes/Dirección/Pendientes.md.
- **Criterios de aceptación:** satisfechos para el alcance estático; no se modificó código durante la auditoría.

---

<!-- ID: TAREA-F5-019 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-019] Implementar herramientas de seguimiento operativo y análisis de admisiones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P3-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.15, Brecha P3-01)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `dashboard-direccion.html`, `js/teacher.js`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Endpoints `getAdmissionRequests`, `getSecurityAndComplianceDashboardData`
- **Descripción del Alcance:**
  1. Crear un panel de indicadores métricos y analítica de admisiones en `dashboard-direccion.html`.
  2. Calcular métricas clave en tiempo real:
     - Total de Solicitudes Recibidas, En Revisión, Evaluadas, Admitidas, Rechazadas, En Espera y Convertidas.
     - Tasa de Conversión (% de admitidos que completan la matrícula).
     - Tiempo Promedio de Tramitación (Días entre recepción de solicitud y decisión final).
     - Embudo de Conversión por Grado y Nivel Académico.
  3. Desplegar filtros por año lectivo, periodo, nivel y departamento.
  4. Identificar embotellamientos operativos (solicitudes estancadas por falta de documentos o citas de evaluación).
  5. Analizar los motivos principales de rechazo o de abandono de solicitudes de admisión.
  6. Exportación de reportes analíticos en formato CSV/PDF para reuniones de junta directiva.
  7. Garantizar que las consultas analíticas se ejecuten sin alterar los estados o datos de los expedientes.
- **Criterios de Aceptación:**
  - [ ] El cuadro de mando despliega métricas exactas calculadas desde los registros reales de `SolicitudesAdmision`.
  - [ ] Los indicadores permiten filtrar dinámicamente por año lectivo y grado.
  - [ ] Se calculan con precisión los tiempos promedios de atención y las tasas de conversión.
  - [ ] La exportación de datos genera reportes sanitizados sin exponer contraseñas ni secrets.
  - [ ] La generación de reportes no degrada el rendimiento de las operaciones ordinarias.
- **Estado:** Pendiente

---

<!-- ID: AUD-NG-035 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-035] Incorporar vigencia, programación y segmentación autenticada en comunicados institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-035 (F11-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** createInstitutionalAnnouncement, getInstitutionalAnnouncements, ComunicadosInstitucionales, validateRolePermission, _verifiedUserId, _verifiedRole
- **Descripción del Alcance:** Ampliar el modelo con inicio/fin de vigencia y estados de borrador, programado, publicado y retirado. Validar fechas y transiciones en servidor. Resolver audiencia y permisos desde la sesión verificada y relaciones institucionales persistidas, no desde el payload. Excluir comunicados fuera de vigencia o cuya fecha de publicación no haya llegado.
- **Criterios de Aceptación:** Se pueden guardar borradores; los programados no aparecen antes de su inicio; los vencidos dejan de mostrarse; los cambios de estado requieren permisos verificados; manipular audiencia o rol no permite consultar comunicados ajenos; se prueban límites temporales y transiciones inválidas.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-061 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-061] Persistir y emitir certificados probatorios solo para procesos de firma completados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-061 (TASK-040 / F22-Task03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/accounting-service/Code.gs; FirmasConformidades; DocumentosEscolaresEmitidos; Google Drive
- **Dependencias Expuestas:** generateSignatureAuditCertificate, registerDocumentSignature, checkAdvancedSignatureStatus y verifySchoolDocumentByCUV.
- **Descripción del Alcance:** Definir estados terminales y transiciones válidas; generar automáticamente el certificado al completar todas las firmas requeridas; persistirlo como artefacto independiente y vincularlo al documento/versión y expediente. Incluir solo firmantes y eventos confirmados, ordenar por timestamp/orden de flujo, incorporar CUV y hash real del PDF, y conservar hash del certificado para verificación posterior. No etiquetar Pendiente, Cancelada, Rechazada o Expirada como completada.
- **Criterios de Aceptación:** Solo una transacción efectivamente completada genera certificado; el archivo persiste y puede recuperarse; su hash se verifica; estados cancelados/rechazados/vencidos no aparecen como completados; la pista coincide con el historial real y conserva el orden de firma.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-062 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-062] Implementar comunicación real y verificación criptográfica de proveedores PSC
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-062 (TASK-041 / F22-Task04)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; integración PSC; TransaccionesFirmaAvanzada; ConfiguracionFirmaAvanzada
- **Dependencias Expuestas:** createAdvancedSignatureRequest, checkAdvancedSignatureStatus, UrlFetchApp, HMAC/firma del proveedor, certificados X.509 y sellado de tiempo.
- **Descripción del Alcance:** Implementar adaptadores reales por proveedor para crear, consultar y recuperar transacciones/documentos. Autenticar callbacks o respuestas mediante el mecanismo oficial del PSC; validar emisor, firma, cadena de certificados, vigencia, revocación, sellado de tiempo y hash del documento. Rechazar cualquier cambio de estado originado por datos de cliente no autenticados y aplicar idempotencia/transiciones terminales.
- **Criterios de Aceptación:** No se crea una transacción como enviada sin confirmación del proveedor; un callback manipulado es rechazado; una firma solo se marca completada tras validar evidencia del PSC y hash coincidente; reintentos no duplican operaciones; se conservan respuestas/certificados verificables.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-064 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-064] Sustituir pruebas superficiales de Fase 22 por pruebas funcionales verificables
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-064 (TASK-042 / F22-Task13)
- **Severidad/Clasificación:** Alto
