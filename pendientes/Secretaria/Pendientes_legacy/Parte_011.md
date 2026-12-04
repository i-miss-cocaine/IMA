- **Compatibilidad histórica:** adjuntos antiguos sin hash permanecen identificados como `LEGACY_UNVERIFIED`; no se presentan como evidencia verificada y no pueden sustentar una aprobación nueva sin reingreso verificable.

- **Cierre C3.027:** reconciliación documental, sin cambios de código. Se verificó que los criterios ya estaban marcados [x], que la implementación descrita continúa presente y que los contratos relevantes forman parte de la CI vigente.
- **Evidencia actual:** Developer Service Registry run 47219687845 SUCCESS (1,205/1,205 Node; 12/12 node --check); IMA Critical Data Operations run 47219687848 SUCCESS (134/134 pruebas agrupadas; 13/13 node --check); git diff --check PASS. HEAD funcional c0129d305a33d14f5d181f2425fc0731790648b9.
- **Límite:** BETA-FUNC-104 sigue pendiente para la validación de integración real; no se declara ejecutada ni se usa como bloqueo del cierre de código/CI.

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

- **Avance C1.758 (2026-11-15):** el catálogo versionado getUIMetadataCatalog y su fallback local se mantienen; js/ui-common.js ahora marca visualmente los campos required, conserva aria-describedby y ofrece setFieldValidationError/clearFieldValidationError para mostrar errores junto al control sin sustituir la ayuda permanente. Se agregaron metadatos de calificación (0–100, step 0.01) en los dos campos de calificación del dashboard docente, alineados con auditAcademicGradesIntegrity.
- **Confirmaciones críticas:** confirmCriticalOperation permanece independiente de tutoriales; se verificó por inspección el guard antes de la mutación en deleteScheduleBlock y voidCharge. La prueba nueva incluye cancelación, consecuencia y orden de ejecución.
- **Pruebas disponibles:** parseo sintáctico de ui-common.js, teacher-dashboard.html (sin scripts inline modificados), teacher.js, accounting.js y ambos tests de metadatos PASS mediante compilación V8. Se agregó tests/security/ui-common-permanent-help.test.js con fixtures DOM para fallback, idempotencia, required marker, asociación ARIA, errores inline y cancelación crítica. No se pudo ejecutar Node CLI ni confirmar un workflow run desde las herramientas disponibles; la ejecución automatizada queda pendiente y no se declara PASS.
- **Cobertura aún pendiente:** asociar claves a todos los campos reales de admisión/matrícula, importaciones y adjuntos según sus validadores backend; completar labels/help de campos complejos en los dashboards no cubiertos; validar el cierre de actas de calificaciones con su handler real; pruebas manuales de teclado, lector de pantalla, móvil, zoom y cancelación sin mutación.

- **Corrección adicional C1.759:** el buscador de identidades admite DNI, RNE u otros identificadores de origen; se separó su ayuda (identidad.busqueda) de la ayuda de matrícula DNI 13 dígitos. Se evita inducir a error a los operadores que consultan registros RNE. Prueba de contrato ampliada para impedir que vuelva a usarse la guía DNI-only en esos campos.

- **Avance C1.760:** los eventos nativos invalid/input/change ahora se capturan globalmente para mostrar el validationMessage junto al campo y limpiar el error cuando el control vuelve a ser válido, sin perder la ayuda permanente ni otras descripciones ARIA. El workflow ui-accessibility-contract.yml incorpora el test DOM nuevo y amplía sus filtros de rutas a los dashboards y scripts que consume.
- **Ejecución CI:** la definición del workflow y los pasos Node 24 están registrados; el conector no expone los runs de push ni reporta check-runs para este commit. Por tanto, el Node CLI y el resultado de Actions siguen sin evidencia consultable en esta sesión.

- **Prueba automatizada C1.761:** se conectó tests/security/ui-common-permanent-help.test.js a ui-accessibility-contract.yml y department-scope-contract.yml. El test de formularios ahora verifica también calificacion/edit-puntaje con 0–100 y step 0.01. GitHub Actions ima/department-scope-contract SUCCESS tanto en c92724908578f5acf02867e3d51ce24518800876 como en f81732c70468448e1fea395bd595ef663ae61fe4, que incorpora la aserción de rangos.



**Estado operativo del Plan Maestro (ciclo 3):** los estados vigentes son los consignados en cada tarea. Las tareas solo podrán cambiar de estado tras su implementación y verificación conforme al Plan Maestro; la evidencia histórica se conserva.

**Fuentes integradas:** informes de auditoría de `AUDITORIAS/`, `Pendientes.md`, `completadas.md` y los archivos departamentales preexistentes. Los registros con el mismo identificador se reúnen en una sola tarea.

**Integridad:** se conservan los requisitos originales sin resumen ni paráfrasis. Se eliminan líneas exactamente repetidas tras normalizar espacios/capitalización. Los títulos alternativos se conservan como referencia. Las fuentes originales se mantienen sin alteración para trazabilidad.

---

<!-- ID: F10-TASK01 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK01] Fortalecer la confidencialidad y el control de acceso a expedientes sensibles
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea F10-Task01 (P0) y Tarea 10.7
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Privacidad, confidencialidad y protección de datos sensibles)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/exam-service/Code.gs`
- **Dependencias Expuestas:** Expediente del estudiante, casos de seguimiento y permisos por rol
- **Descripción del Alcance:**
