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
  - [x] Iniciar un formulario en computadora, guardar y recuperarlo intacto desde un teléfono móvil con la misma cuenta.
  - [x] Borrar los datos del navegador local y comprobar que el borrador del servidor sigue disponible para su recuperación.
  - [x] Interrumpir la conexión durante la edición y verificar que se informe qué cambios están pendientes sin perder datos.
  - [x] Abrir el mismo borrador en dos sesiones simultáneas y comprobar que se detecta el conflicto de edición.
  - [x] Un usuario no puede consultar borradores de otros estudiantes manipulando identificadores de petición.
  - [x] Al presionar enviar formalmente, el borrador se convierte en solicitud definitiva sin duplicidad de datos.
- **Estado:** [x] Implementación de código y contratos CI completada; validación beta real pendiente (BETA-FUNC-168).
- **Resolución C3.033:** endpoints USER con autorización de rol y verificación de identidad/relación bajo lock; hoja versionada con esquema aditivo; adjuntos temporales privados con SHA-256; compare-and-swap, replay idempotente, una sola fila activa por propietario/formulario/versión, conciliación Enviando/Convertido y compensación; autoguardado serializado con debounce, LocalStorage e IndexedDB; recuperación cross-device, resolución de conflictos y protección contra pérdida de anexos durante guardados concurrentes. `js/student.js` y `js/ui-common.js` se conservaron intactos para evitar cambios fuera del flujo real de formularios.
- **Evidencia:** commits `f2216574bc9cc7d7e67c2b136f3378dc475d0ced`, `91a987f619363383bc8b13b5d3499ccefa1dc139`, `1c9bdc466931b19c1055b4ad06df0a4cc440e0ef`, `f607f4870774ea35597a2d574f02ca4ece172760`, `cd9c2103ecbb2e3665e3e4739740cd8547c03fce`, `9dd0fc9e46597a5d973e539e91d0c2a2c3fb0a85` y `8f96bb7f4028051e8b74e41201f9910a11497fe5`. Contratos específicos TASK-103: 22/22 PASS. Developer Service Registry run 47330860525: 1,277/1,277 Node PASS, 14/14 `node --check`, `git diff --check` PASS. IMA Critical Data Operations run 47330860505: 134/134 contratos PASS, verificaciones de sintaxis y diff-check PASS. El commit de mantenimiento 8f96bb7 corrigió el fixture de expiración fija de las pruebas de backup para que la suite sea determinista; solo cambia datos de prueba.
- **Node CLI local:** Node v22.16.0 disponible; la suite local no se ejecutó porque el entorno no pudo resolver GitHub al clonar el repositorio. Las pruebas se ejecutaron en GitHub Actions con Node.js 24.
- **Beta:** BETA-FUNC-168 pendiente para deployments Apps Script/Sheets/Drive, dos dispositivos y sesiones reales, desconexión/reconexión con anexos, concurrencia, versión del formulario y limpieza automática.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4683-4716; clave TASK-104; asignación única: Secretaria -->

---

<!-- ID: TASK-104 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [x] [TASK-104] [P0] Subsanación Granular y Congelamiento de Campos Validados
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
  - [x] Solicitar la corrección de un único campo y comprobar que solo ese control quede editable en la interfaz del usuario.
  - [x] Intentar modificar un campo bloqueado mediante petición directa a la API; el servidor rechaza la modificación.
  - [x] Corregir un dato y verificar que el valor anterior se conserve intacto en el historial para auditoría.
  - [x] Reenviar la solicitud corregida conservando el identificador único del expediente.
  - [x] El revisor puede comparar las versiones y confirmar que cada observación fue atendida satisfactoriamente.
- **Estado:** [x] Completada en código/CI; BETA-FUNC-169 pendiente de aceptación en entorno beta.

- **Implementación verificada C3.034:** observaciones por campo/sección/documento/general; snapshots versionados de respuestas; congelamiento en UI y backend; control compare-and-swap e idempotencia; revisión individual; hash-chain de auditoría; etapas sustantivas reactivadas selectivamente y cambios menores sin reinicio; adjuntos sustituidos con versionado e integridad.
- **Archivos:** `backend/user-service/Code.gs`, `js/student.js`, `js/secretary.js`, `dashboard-secretaria.html`, `tests/contracts/form-correction-workflow.contract.test.js`, `.github/workflows/developer-service-registry.yml`.
- **Contratos TASK-104:** 16/16 PASS. Developer Service Registry run 47335555210 SUCCESS: 1,293/1,293 Node PASS, 16/16 `node --check`, `git diff --check` PASS. IMA Critical Data Operations run 47335555201 SUCCESS: 109+14+11 contratos PASS, 13/13 `node --check`, `git diff --check` PASS (Node.js 24).
- **Límite:** no se desplegó Apps Script ni se ejecutaron operaciones contra Sheets/Drive reales. BETA-FUNC-169 queda pendiente y no se declara ejecutada.
- **Commits de implementación, endurecimiento y pruebas:** 8206eda3691d0a67efc53fcd90c8f3f98c217e49; 6d10fde6da46bab460679bd7eaefa53645596ea7; d99f1452f7e08fc4c656032b61ff09436333575f; d6bccd338567e60be921b185c68a77ad83040e52; 78da03a651745e080fd0e69ea960a28859f2ab78; e352e14aa518a50cd6e13de7aaecd578a7b2023c; b7a857fff80e3ee1dc61fb7013cfdf6c79b5ba13; 29150284bdf7ce3b633ca451e313cb1ff866a750; be614db46987484c1202c470e999c91784889757; 02996345cef3af373e43a688cb430139516f685a; d034b89bcc32728178e1bb2e6bcd414b130ef155; 4918677aae972e07f581710f1ba391876a69b284.
<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4779-4831; clave TASK-106; asignación única: Secretaria -->

---

<!-- ID: TASK-106 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [x] [TASK-106] [P0] Integridad criptográfica, versionado y protección contra sustitución de evidencias documentales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Completada en código/CI; BETA-FUNC-104 pendiente beta.
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 2 (Garantía de inmutabilidad previa a aprobaciones y firmas)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitInstitutionalFormRequest`, `submitStudentAbsenceJustification`, `verifyDocumentEvidenceIntegrity`)
  - `backend/academic-service/Code.gs` (`submitAttendanceJustification`)
  - `backend/accounting-service/Code.gs`
  - Hojas de Cálculo: `SolicitudesTramites`, `JustificacionesAsistencia`, `EvidenciasDocumentales`
- **Subcapacidades Relacionadas:** F34-05, F34-09, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-10), Matriz CAR-F34-05 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los archivos adjuntos se almacenan en Google Drive y se referencian mediante URLs o IDs de archivo, pero no se calcula ni se almacena un hash SHA-256 del contenido binario recibido. Si un archivo es sustituido, editado o corrompido en el almacenamiento externo, el sistema carece de mecanismos para detectar que la evidencia actual difiere de la aportada originalmente, comprometiendo la legalidad de autorizaciones, excusas médicas y resoluciones disciplinarias.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Cálculo y persistencia de hash criptográfico SHA-256:*
     - Calcular obligatoriamente el hash SHA-256 del contenido binario de cada archivo en el momento exacto de su recepción en servidor.
     - Almacenar junto al registro documental estructurado:
       * Identificador del archivo (`evidenciaId`).
       * Identificador de la solicitud (`solicitudId`).
       * Nombre original del archivo.
       * Tipo MIME verificado.
       * Tamaño exacto en bytes.
       * Fecha y hora ISO de recepción.
       * Usuario que lo aportó (`userId`).
       * Hash criptográfico SHA-256 en hexadecimal.
       * Identificador de versión (`versionNumero`).
       * Ubicación y referencia segura de almacenamiento en Google Drive.
  2. *Auditoría activa y verificación de integridad:*
     - Comprobar la integridad del archivo al consultarlo, revisarlo o descargarlo en operaciones críticas.
     - Detectar discrepancias entre el hash del contenido actual en Drive y el hash registrado originalmente.
     - Registrar los fallos de integridad como incidencias de seguridad (`EVIDENCE_TAMPERING_DETECTED`) y evitar que el sistema presente el archivo como evidencia válida cuando no pueda verificarse.
  3. *Inmutabilidad y versionado ante subsanaciones:*
     - Impedir la sustitución silenciosa o sobrescritura de un documento que haya servido de base para aprobar o firmar una solicitud.
     - Si el solicitante aporta una fotografía o documento corregido tras una observación, almacenar una nueva versión documental vinculada (`v2`, `v3`) conservando intacta la versión previa para auditoría histórica.
     - Permitir múltiples archivos adjuntos por solicitud, conservando cada uno su propio hash y metadatos independientes.
     - Mantener la protección de privacidad de los archivos en Drive, garantizando que la comprobación de integridad no requiera hacer públicos los enlaces.
  4. *Parametrización configurable en plataforma:*
     - Ajuste institucional en `ConfiguracionInstitucional`: `BLOQUEO_AUTOMATICO_POR_DISCREPANCIA_HASH` (Valores: `ESTRICTO_BLOQUEAR_ACCESO_Y_NOTIFICAR_AUDITORIA` vs. `ADVERTENCIA_VISUAL_REVISOR`).
- **Criterios de Aceptación:**
  - [x] Subir un archivo y comprobar que se calcula y almacena su hash SHA-256.
  - [x] Descargar el mismo archivo y comprobar que el hash recalculado coincide exactamente.
  - [x] Sustituir o modificar el archivo en el almacenamiento y verificar que el sistema detecta y alerta la discrepancia.
  - [x] Presentar una nueva evidencia subsanada y comprobar que la original sigue disponible y consultable por los roles autorizados.
  - [x] Aprobar una solicitud y comprobar que la decisión queda vinculada a los hashes de las evidencias efectivamente revisadas.
  - [x] Verificar que un usuario sin permisos no puede sustituir ni eliminar archivos aprobados.
  - [x] Simular un fallo al calcular o verificar el hash y comprobar que el archivo no se marca como verificado.
  - [x] Comprobar que cada adjunto de una solicitud mantiene un identificador y hash independiente.
  - [x] Verificar que los enlaces privados continúan protegidos contra accesos no autenticados.
  - [x] Comprobar que las evidencias históricas pueden verificarse sin alterar su contenido ni marcas temporales.
- **Dependencias:** Almacenamiento documental existente, sistema de permisos, F34-Task01.
- **Estado:** [ ] Pendiente

- **Implementación verificada:** USER registra SHA-256 y metadatos por archivo, soporta varios adjuntos, versionado y subsanación con rollback; ACADEMIC vincula la decisión y su historial al conjunto exacto de evidencias y permite cambiarlo solo desde `RequiereInformacion`; ACCOUNTING verifica, versiona y protege comprobantes de pago, conserva versiones históricas y bloquea sustituciones tras aprobación.
- **Verificaciones:** Department Scope run 43746597438 SUCCESS (Node.js y contratos de integridad/versionado, adjuntos privados, justificaciones canónicas y sintaxis Apps Script); Identity Mapping run 43746563028 SUCCESS; Department Reference Consumers run 43746563035 SUCCESS. Node local NOT RUN; no existe `package.json` ni CLI independiente en el repositorio.
- **Validación beta:** BETA-FUNC-104 preparada en `beta_test_Parte_0002.txt`; pendiente ejecutar contra Apps Script, Sheets y Drive desplegados. No se realizó despliegue ni se modificó producción.
