  - [ ] Al cambiar el nivel de zoom o rotación de página, la posición del campo permanece milimétricamente inalterada.
  - [ ] El ajuste magnético facilita alinear casillas adyacentes sin generar desplazamientos acumulativos al arrastrar.
  - [ ] Las coordenadas guardadas en la plantilla reproducen fielmente la misma posición al reabrir el editor y al generar el PDF.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4565-4599; clave TASK-100; asignación única: Secretaria -->

---

<!-- ID: TASK-100 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-100] [P0] Motor Inteligente de Ajuste Tipográfico y Control de Desbordamiento (Auto-Shrink)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 3
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `js/teacher.js` (`calculateAutoShrinkFontSize`)
  - `backend/accounting-service/Code.gs`
- **Subcapacidades Relacionadas:** F32-05, F32-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (5, 11), Sección G y Backlog F32-Task03.
- **Problema Detectado y Riesgos:**
  Los textos extensos (nombres largos, motivos de excusas, observaciones pedagógicas) quedan truncados o desbordan la caja si las dimensiones son fijas, comprometiendo la legibilidad y validez oficial del certificado.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Ajuste tipográfico automático (Auto-Shrink):*
     - Reducción progresiva y controlada del tamaño de fuente cuando el texto no quepa en el ancho o alto disponible.
     - Configuración de tamaño preferido, tamaño máximo y tamaño mínimo admisible por campo (ej. mínimo 7 pt para garantizar legibilidad en impresión).
     - Cálculo de espacio ocupado mediante métricas tipográficas reales basadas en Canvas `measureText()` y fuentes PDF reales.
  2. *Políticas configurables de desbordamiento:*
     - Opciones disponibles por campo:
       - `REDUCCION_AUTOMATICA`: Reduce el tamaño de fuente hasta el límite mínimo configurado.
       - `AJUSTE_MULTILINEA`: Divide en líneas aprovechando el espacio vertical disponible.
       - `RESTRICCION_LONGITUD`: Limita caracteres impidiendo ingresar más texto del permitido.
       - `AMPLIACION_DINAMICA`: Expande el campo hacia abajo si no invade elementos contiguos.
       - `ADVERTENCIA_BLOQUEANTE`: Advierte durante la previsualización y bloquea la emisión si se pierde contenido.
  3. *Tratamiento de campos multilínea y caracteres especiales:*
     - Respetar saltos de línea explícitos (`
`) y espaciado entre renglones sin superponer caracteres.
     - Soporte completo de acentos, eñes y signos de puntuación en español bajo codificación UTF-8.
- **Criterios de Aceptación:**
  - [ ] Nombres extensos o compuestos se ajustan reduciendo la fuente sin perder apellidos ni truncar caracteres.
  - [ ] El tamaño de fuente respeta estrictamente el umbral mínimo configurado para impedir textos ilegibles.
  - [ ] Los campos multilínea realizan saltos de línea automáticos dentro de los márgenes de la caja sin desbordar el casillero preimpreso.
  - [ ] La previsualización en pantalla y el archivo PDF definitivo muestran exactamente el mismo tamaño y distribución de texto.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4603-4645; clave TASK-102; asignación única: Secretaria -->

---

<!-- ID: TASK-102 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [x] [TASK-102] [P0] Motor de Modalidades de Trámite: Formulario en Línea, Descarga Vacía e Impresión Física
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 1
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getFormBlankTemplatePdf`, `registerPhysicalFormReception`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `FormulariosInstitucionales`, `SolicitudesTramites`, `DocumentosEstudiante`
- **Subcapacidades Relacionadas:** F33-01, F33-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-01, F33-03) y Plan de Implementación F33-Task01.
- **Problema Detectado y Riesgos:**
  La plataforma permite completar y enviar formularios digitalmente, pero las modalidades de descarga en blanco e impresión física no están completamente desarrolladas. La prueba de descarga del formulario vacío fue satisfactoria, pero la versión imprimible requiere ajustes de maquetación para asegurar espacios suficientes de escritura manual a tinta e instrucciones de presentación física en ventanilla escolar.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Mecanismo de presentación configurable por trámite:*
     - Completar y enviar en línea desde el portal web.
     - Descargar formulario vacío en PDF oficial.
     - Generar versión imprimible optimizada para diligenciamiento manual a tinta.
     - Registrar posteriormente la recepción física del formulario y sus anexos digitalizados en ventanilla.
     - Configuración por formulario: definir cuáles modalidades están habilitadas (`MODALIDADES_PERMITIDAS`: `SOLO_ONLINE`, `SOLO_FISICA`, `HIBRIDA_ONLINE_Y_FISICA`).
  2. *Generación de formulario vacío limpio:*
     - Generar el PDF vacío a partir de la definición vigente, sin respuestas de usuarios, datos personales ajenos, valores privados ni información de borradores.
  3. *Versión imprimible de alta fidelidad:*
     - Identidad visual institucional completa (encabezados, logotipos, membretes, títulos y advertencias legales).
     - Márgenes y áreas seguras de impresión con líneas continuas/punteadas y espacios amplios para escritura manual.
     - Casillas de verificación con dimensiones adecuadas para marcar con bolígrafo.
     - Campos de fecha, DNI/identidad, firmas y recuadro de observaciones.
     - Saltos de página controlados y numeración formal de páginas.
     - Contraste optimizado para legibilidad en impresión monocromática (blanco y negro).
  4. *Instrucciones y radicación de trámites físicos:*
     - Instrucciones de diligenciamiento impresas: secciones obligatorias, documentos requeridos y ventanilla de entrega.
     - Registrar la recepción física asociándola a un trámite existente o creando un expediente nuevo:
       - Tipo de trámite, persona que presenta, estudiante/titular relacionado, fecha y hora exacta, funcionario receptor, documentos entregados, observaciones iniciales y archivo escaneado/fotografiado adjunto.
     - Conservar inmutable la versión de la definición del formulario utilizada para generar el documento descargable o impreso.
- **Criterios de Aceptación:**
  - [ ] Generar un formulario vacío y comprobar que no incluya respuestas, datos ajenos ni información residual de borradores.
  - [ ] Imprimir formularios de una y varias páginas y verificar que no existan campos cortados, superpuestos o sin espacio para escribir.
  - [ ] Comprobar que la impresión en escala de grises conserve total legibilidad y nitidez.
  - [ ] Desactivar la modalidad física en un trámite y verificar que se oculten las opciones de descarga para impresión física.
  - [ ] Registrar una recepción física en ventanilla y verificar que se vincule al expediente correcto con sus adjuntos escaneados.
  - [ ] Una modificación posterior de la plantilla no altera los documentos descargados o radicados bajo versiones previas.
- **Estado:** [x] Implementación y CI completadas; aceptación de despliegue pendiente (BETA-FUNC-166).
- **Seguimiento:** cierre técnico y endurecimiento documentados en C3.028/C3.029, en el primer registro de TASK-102 de este archivo.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4646-4682; clave TASK-103; asignación única: Secretaria -->

---

<!-- ID: TASK-103 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-103] [P0] Persistencia de Borradores en Servidor y Sincronización Multidispositivo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 2
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`saveFormDraftSubmission`, `getFormDraftSubmission`, `discardFormDraft`, `resolveDraftConcurrencyConflict`)
  - `js/student.js`, `js/ui-common.js`
  - Hoja: `BorradoresTramites`
- **Subcapacidades Relacionadas:** F33-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-04) y Plan de Implementación F33-Task02.
- **Problema Detectado y Riesgos:**
  Los borradores se conservan principalmente en `LocalStorage`. Esto permite recuperar el trabajo en el mismo navegador, pero no garantiza continuidad entre dispositivos y expone al usuario a perder información si limpia los datos del navegador, cambia de equipo o utiliza otra sesión.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Persistencia de borradores en el backend (`BorradoresTramites`):*
     - Estructura: `[draftId, formId, versionFormulario, userId, estudianteId, respuestasJSON, adjuntosTemporalesJSON, fechaCreacion, fechaUltimaModificacion, estadoBorrador, versionEdicion, fechaUltimoGuardadoConfirmado]`.
     - Permitir iniciar el trámite en una computadora y continuarlo en un teléfono móvil recuperando datos y adjuntos.
  2. *Autoguardado inteligente y estados de sincronización:*
     - Autoguardado tras cambios relevantes, cambio de sección o abandono de campo sin saturar la red con peticiones por tecla.
     - Indicador visual claro del estado: `Guardando...`, `Guardado`, `Pendiente de sincronización` o `Error de conexión`.
     - Guardado manual explícito como alternativa para el usuario.
  3. *Control de concurrencia y recuperación ante fallos de conexión:*
     - Control mediante número de versión de edición (`versionEdicion`). Detectar y advertir si dos sesiones modifican el mismo borrador antes de sobrescribir.
     - Mantener cambios locales temporalmente si se interrumpe la red, sincronizando al reanudar sin duplicar registros.
     - Distinguir archivos adjuntos temporales de los archivos formalmente presentados con la solicitud definitiva.
     - Reglas de expiración y limpieza automática de borradores abandonados (configurable, por defecto 30 días, `DIAS_EXPIRACION_BORRADORES`).
     - Tratamiento ante cambios de versión del formulario: advertir si el borrador necesita actualización o migración.
     - Privacidad estricta: los borradores solo son accesibles por su propietario y no aparecen en bandejas de solicitudes recibidas.
- **Criterios de Aceptación:**
  - [ ] Iniciar un formulario en computadora, guardar y recuperarlo intacto desde un teléfono móvil con la misma cuenta.
  - [ ] Borrar los datos del navegador local y comprobar que el borrador del servidor sigue disponible para su recuperación.
  - [ ] Interrumpir la conexión durante la edición y verificar que se informe qué cambios están pendientes sin perder datos.
  - [ ] Abrir el mismo borrador en dos sesiones simultáneas y comprobar que se detecta el conflicto de edición.
  - [ ] Un usuario no puede consultar borradores de otros estudiantes manipulando identificadores de petición.
  - [ ] Al presionar enviar formalmente, el borrador se convierte en solicitud definitiva sin duplicidad de datos.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4683-4716; clave TASK-104; asignación única: Secretaria -->

---

<!-- ID: TASK-104 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-104] [P0] Subsanación Granular y Congelamiento de Campos Validados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 3
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`requestFormCorrectionStep`, `submitFormCorrectionRevision`, `validateSubsanacionPermissions`)
  - `js/student.js`
  - Hoja: `SolicitudesTramites`, `RevisionesDecisionesTramite`
- **Subcapacidades Relacionadas:** F33-10, F33-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-10) y Plan de Implementación F33-Task03.
- **Problema Detectado y Riesgos:**
  La plataforma permite solicitar correcciones mediante `SOLICITAR_CORRECCION` y el estado `Requiere_Informacion`, pero la reapertura del formulario no garantiza que únicamente puedan modificarse los campos observados. Esto expone información ya validada a cambios innecesarios o no autorizados.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Mecanismo de observaciones vinculadas a campos y adjuntos:*
     - Registrar por observación: campo/sección/documento observado, valor original, motivo, instrucción de subsanación, revisor responsable, fecha de solicitud, plazo límite de respuesta y estado de la observación.
  2. *Reapertura dirigida y congelamiento de datos válidos:*
     - Habilitar para edición exclusivamente los campos o documentos observados.
     - Bloquear en modo solo lectura (`read-only`) todos los campos previamente validados, tanto en interfaz como mediante validación estricta en el backend.
     - Permitir observaciones generales sin que ello habilite automáticamente la edición de todo el formulario.
     - Estados individuales por observación: `Pendiente`, `Corregida`, `Validada`, `No_Subsanada`.
  3. *Comparación de versiones e impacto en aprobaciones:*
     - Al reenviar, generar nueva versión de las respuestas conservando el `solicitudId` original e indexar en el historial.
     - Presentar al revisor un comparador visual que destaque: campos modificados, valores previos vs nuevos y archivos sustituidos.
     - Permitir aceptar o rechazar individualmente cada subsanación.
     - Regla de impacto en aprobaciones previas: cambios menores (datos de contacto) no reinician aprobaciones sustantivas previas; cambios sustantivos reactivan únicamente las etapas del flujo afectadas (`REINICIO_SELECTIVO_APROBACIONES`).
- **Criterios de Aceptación:**
  - [ ] Solicitar la corrección de un único campo y comprobar que solo ese control quede editable en la interfaz del usuario.
  - [ ] Intentar modificar un campo bloqueado mediante petición directa a la API; el servidor rechaza la modificación.
  - [ ] Corregir un dato y verificar que el valor anterior se conserve intacto en el historial para auditoría.
  - [ ] Reenviar la solicitud corregida conservando el identificador único del expediente.
  - [ ] El revisor puede comparar las versiones y confirmar que cada observación fue atendida satisfactoriamente.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4779-4831; clave TASK-106; asignación única: Secretaria -->

---

<!-- ID: TASK-106 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-106] [P0] Integridad criptográfica, versionado y protección contra sustitución de evidencias documentales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 2 (Garantía de inmutabilidad previa a aprobaciones y firmas)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitInstitutionalFormRequest`, `submitStudentAbsenceJustification`, `verifyDocumentEvidenceIntegrity`)
  - `backend/academic-service/Code.gs` (`submitAttendanceJustification`)
  - `backend/accounting-service/Code.gs`
