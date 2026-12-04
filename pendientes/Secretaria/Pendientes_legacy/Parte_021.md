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
- **Compatibilidad histórica:** adjuntos antiguos sin hash permanecen identificados como `LEGACY_UNVERIFIED`; no se presentan como evidencia verificada y no pueden sustentar una aprobación nueva sin reingreso verificable.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4882-4941; clave TASK-108; asignación única: Secretaria -->

---

<!-- ID: TASK-108 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-108] [P0] Bandeja de salida institucional y control de entregas con acuses de recibo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 4 (Trazabilidad y fehaciencia de comunicaciones despachadas)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getDepartmentalOutbox`, `recordDocumentDeliveryReceipt`, `recordDocumentOpenReceipt`, `sendInstitutionalDispatch`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `EntregasDocumentales`
- **Subcapacidades Relacionadas:** F34-02, F34-09, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-02), Matriz CAR-F34-02 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe consulta de trámites enviados por usuarios mediante `getAdministrativeRequests`, pero no existe una bandeja formal de salida para que Secretaría, Dirección, Contabilidad y otros departamentos puedan controlar los documentos que emiten y verificar qué ocurrió después del envío. Actualmente no se diferencian de forma suficiente el envío solicitado, la entrega, la apertura, la lectura y la recepción formal, dejando a la institución sin respaldo legal probatorio ante citaciones o notificaciones oficiales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Bandeja de salida personal y departamental:*
     - Incorporar vistas de bandeja de salida personal (`mis despachos`) y departamental (`despachos del departamento`).
     - Registrar y consultar cada emisión con:
       * Identificador único de entrega (`entregaId`).
       * Identificador del documento (`documentoId`).
       * Identificador del trámite o expediente relacionado (`tramiteId`).
       * Remitente (`emisorUserId`).
       * Departamento de origen.
       * Destinatario o destinatarios (individual o lista).
       * Fecha y hora ISO de emisión y despacho.
       * Documento y versión exacta enviada.
       * Archivos adjuntos y sus hashes asociados.
       * Medio o canal de entrega (portal institucional, correo, notificación push).
       * Estado individualizado de cada destinatario.
  2. *Diferenciación rigurosa de estados y acontecimientos de entrega:*
     - Diferenciar inequívocamente y sin equiparaciones automáticas:
       * `Preparado`: Documento elaborado en borrador.
       * `Envío Solicitado`: Encolado para despacho.
       * `Enviado`: Emitido por el servidor.
       * `Entregado`: Depositado en el canal o casilla del destinatario.
       * `Abierto o Consultado`: El destinatario abrió o descargó el documento.
       * `Recibido Formalmente`: El destinatario confirmó la recepción expresa.
       * `Respondido`: El trámite derivó en una contestación.
       * `Devuelto o Rechazado`: Rebotado por dirección inválida o rechazo.
       * `Fallido`: Error técnico de transmisión.
     - Regla estricta: La apertura de una notificación o recepción de un correo jamás debe interpretarse como recepción formal de un documento oficial vinculante.
  3. *Acuses de recibo verificables y reenvíos:*
     - Generar acuse de recibo con identificador único, marca temporal, IP y hash del documento recibido al momento en que el destinatario confirme la recepción.
     - En envíos multidestinatario, conservar el estado de entrega y lectura independiente para cada uno.
     - Permitir reenviar documentos ante fallos de entrega sin sobrescribir ni borrar los intentos fallidos previos.
     - Mantener la relación con el expediente original evitando generar copias huérfanas.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `MODALIDAD_ACUSE_RECIBO_NOTIFICACIONES`: Valores `EXPLICITO_CLIC_CONFIRMACION` (exige botón de aceptación de recibido) vs. `AUTOMATICO_POR_LECTURA` (toma la apertura como recepción con advertencia).
- **Criterios de Aceptación:**
  - [ ] Emitir un documento desde un departamento y comprobar que aparece de inmediato en su bandeja de salida.
  - [ ] Verificar que remitente, destinatario, fecha, versión documental y hashes quedan registrados en `EntregasDocumentales`.
  - [ ] Comprobar que un fallo de transmisión no se marque falsamente como entrega exitosa.
  - [ ] Abrir el documento desde la cuenta del destinatario y verificar que se registra la consulta sin marcarlo automáticamente como "Recibido Formalmente".
  - [ ] Confirmar formalmente la recepción y comprobar la generación del acuse con IP y marca de tiempo.
  - [ ] Enviar a múltiples destinatarios y verificar que cada uno conserva su propio estado de lectura y entrega.
  - [ ] Intentar consultar la bandeja de salida de otro departamento sin autorización y verificar que el acceso es denegado (error 403).
  - [ ] Comprobar que un reenvío conserva el historial del intento previo sin destruirlo.
  - [ ] Modificar una copia posterior del documento y verificar que el acuse original permanece vinculado a la versión efectivamente recibida.
- **Dependencias:** F34-Task04 (integridad criptográfica), F34-Task06 (notificaciones de envío y entrega), historial institucional.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5723-5755; clave TASK-130; asignación única: Secretaria -->

- **Avance C1.757 (2026-11-15):** se agregaron bandeja personal del emisor (getMyDepartmentalOutbox), alias sendInstitutionalDispatch, lote de despachos con un registro/acuse independiente por documento y destinatario, canales PLATAFORMA/CORREO con consentimiento explícito, modalidad tenant-scoped MODALIDAD_ACUSE_RECIBO_NOTIFICACIONES, y reconciliación del estado de correo al completar reintentos. Se conservan eventos de intentos previos y la apertura automática se etiqueta por separado; no se falsifica FechaConfirmacion.
- **Verificación de código/CI:** parseo USER y test de contrato PASS; GitHub Actions ima/department-scope-contract SUCCESS en Node 24. Harness de contrato aislado en V8 PASS para lote multi-documento, consentimiento, bandeja personal, filtro anti-impersonación y modo automático.
- **Brechas no cerradas:** Apps Script Web App no expone una IP cliente confiable en el contexto actual; no se registra una IP inventada. accounting-service/Code.gs está vacío y no existe fuente canónica de comprobantes contables para conectar. No hay proveedor push ni modelo de múltiples adjuntos en la emisión actual; el despacho por lote requiere un documento emitido canónico por destinatario para preservar ownership.
---

<!-- ID: TASK-130 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-130] [P0] Integración de ayudas permanentes y descripciones completas en formularios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 3 (Instrucciones visibles y confirmaciones independientes)
- **Componentes Afectados:**
  - Formularios de matrícula, cobros, calificaciones y trámites en dashboards
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F38-04, F38-11, F38-13.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-04, F38-13), Matriz CAR-F38-04, CAR-F38-13 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los formularios de matrícula, calificaciones, importaciones y operaciones administrativas carecen de explicaciones contextuales suficientes. Se ocultan requisitos indispensables de formato (ej. DNI hondureño de 13 dígitos, importes monetarios o tipos de archivo) en placeholders o modales de soporte, provocando envíos fallidos y frustración del usuario por validaciones tardías.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Instrucciones visibles permanentes junto al campo:*
     - Incorporar micro-instrucciones permanentes (`help-text` visible bajo el control) para campos complejos o con restricciones legales/institucionales.
     - Sustituir los placeholders utilizados como única explicación por etiquetas claras y ayudas independientes.
     - Mostrar ejemplos reales aceptados por el backend (ej. `Formato: 0801-1990-12345 o 13 dígitos continuos`).
     - Diferenciar visualmente campos obligatorios (asterisco rojo y atributo `required`) de opcionales.
     - Aclarar formatos numéricos, rangos permitidos, fechas y restricciones temporales del ciclo lectivo.
  2. *Información en archivos e importaciones:*
     - En campos de subida de archivos, indicar formatos admitidos (PDF, PNG, JPG, XLSX), tamaño máximo real y advertir sobre condiciones de legibilidad.
  3. *Independencia absoluta de advertencias críticas:*
     - Las confirmaciones de operaciones sensibles (eliminar horarios, anular pagos, cerrar actas de calificaciones) deben presentarse mediante diálogos modales obligatorios que jamás puedan ser suprimidos por haber descartado tutoriales o guías previas.
     - Explicar las consecuencias exactas de la acción antes de ejecutarla (si es irreversible, si afecta a un registro o a un período completo).
- **Criterios de Aceptación:**
  - [ ] Las restricciones y formatos críticos son visibles permanentemente sin depender de abrir burbujas flotantes.
  - [ ] Descartar guías interactivas o tutoriales no suprime las advertencias o confirmaciones obligatorias de seguridad.
  - [ ] Los ejemplos de formato mostrados son validados exitosamente por el backend sin contradicciones.
  - [ ] Los mensajes de error de validación aparecen junto al campo correspondiente y no sustituyen la ayuda descriptiva.
  - [ ] Una operación crítica cancelada por el usuario no altera ningún dato en la plataforma.
- **Dependencias:** F38-Task01, F38-Task02.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5788-5825; clave TASK-132; asignación única: Secretaria -->

