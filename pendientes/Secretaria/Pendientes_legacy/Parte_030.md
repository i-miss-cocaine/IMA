- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`, `AuditoriaMigraciones`, generadores de reportes y fuentes de origen.
- **Dependencias/riesgos:** F29-Task01/02/03/06/11/13/15; riesgo de falsos positivos por unidades, monedas, periodos o fórmulas distintas.
- **Alcance:** conciliación por entidad y dimensión; no reducir la validación a conteo global de filas.
- **Criterios de aceptación:** conteos y totales por origen/entidad/período; fórmulas y monedas documentadas; diferencias explicadas y asignadas; acta reproducible con checksum; aprobación humana; No-Go ante discrepancia crítica; pruebas con registros faltantes, duplicados y saldos desiguales.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe reconciliación básica, pero la matriz H la califica parcial y el plan exige acta cuantitativa/cualitativa.

---

<!-- ID: F29-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK14] Migrar asistencia y registros operativos históricos con contexto temporal
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F29-10; sección C.10 y H.
- **Severidad:** Alta / P1. **Objetivo:** preservar registros históricos de asistencia y operación con su periodo, fecha, actor y estado originales.
- **Acción ejecutable:** definir esquema canónico de asistencia histórica; transformar zonas horarias y calendarios; vincular alumno/docente/grupo/periodo mediante correspondencias; importar lotes con validación de duplicados y conservar correcciones como eventos separados.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `RegistrosAsistencia`, calendarios, `AuditoriaMigraciones` y reportes históricos.
- **Dependencias/riesgos:** F29-Task01/06/07/09/13 y F26-Task02 (formateo/zona horaria); riesgo de alterar fechas, duplicar asistencia o mezclar periodos.
- **Alcance:** asistencia y registros operativos anteriores; no recalcular presencia/ausencia ni convertir datos desconocidos en faltas.
- **Criterios de aceptación:** cada registro conserva fuente/periodo/fecha/actor; zona horaria documentada; referencias resueltas; duplicados y correcciones distinguidos; conciliación por alumno/grupo/periodo; pruebas de fechas límite, cambio de horario y registros incompletos.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz H indica falta de consolidados anuales y necesidad de ampliar la migración operativa.

---

<!-- ID: F31-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK06] Implementar motor de lógica condicional y visibilidad dinámica
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F31-05; plan G.6.
- **Severidad:** Alta / P1. **Objetivo:** mostrar u ocultar campos/secciones y ajustar obligatoriedad según respuestas y tipo de trámite.
- **Acción ejecutable:** definir lenguaje declarativo de reglas con AND/OR, operadores y tipos permitidos; evaluar reglas en cliente para UX y revalidarlas en servidor antes de aceptar respuestas; soportar dependencias entre campos.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `FormulariosInstitucionales`, `SolicitudesTramites`, renderizador de formularios y F33.
- **Dependencias/riesgos:** F31-Task02, F26-Task03 y F33 formularios/trámites; riesgo de bypass si la obligatoriedad solo se evalúa en UI.
- **Alcance:** reglas limitadas y versionadas; no ejecutar código arbitrario ni permitir ciclos infinitos de dependencias.
- **Criterios de aceptación:** operadores y tipos definidos; ciclos detectados; reglas revalidadas server-side; adjuntos obligatorios condicionales; respuestas históricas conservan versión; pruebas AND/OR, campos ocultos, datos falsificados y reglas incompatibles.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe indica que la lógica condicional depende de código ad-hoc en cliente.

---

<!-- ID: F31-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK07] Vincular automáticamente documentos emitidos con expedientes institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F31-16; plan G.7.
- **Severidad:** Alta / P1. **Objetivo:** asociar cada PDF oficial con el expediente de estudiante, empleado o trámite correspondiente.
- **Acción ejecutable:** ampliar la emisión para persistir documentId, CUV, targetType, targetId, expediente, categoría, versión, propietario, ACL y metadatos; crear enlace desde expediente y permitir consulta autorizada.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `DocumentosEscolaresEmitidos`, `backend/academic-service/Code.gs`, `DocumentosEstudiante`, `SolicitudesTramites`.
- **Dependencias/riesgos:** F29-Task15 (transferencia documental), F33 trámites y permisos contextuales; riesgo de adjuntar un documento al expediente equivocado o exponerlo.
- **Alcance:** asociación automática tras emisión confirmada; no asumir que un enlace Drive equivale a relación de expediente válida.
- **Criterios de aceptación:** targetType/targetId canónicos; asociación idempotente; CUV y versión preservados; permisos revalidados en lectura; documento visible en expediente autorizado; pruebas de estudiante/empleado/trámite, ID inválido y acceso cruzado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe indexación parcial de targetId/estudianteUserId, pero el plan requiere integración automática completa.

---

<!-- ID: F32-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK06] Generar formulario web interactivo desde plantilla PDF
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** B.7 y plan H.6.
- **Severidad:** Alta / P1. **Objetivo:** permitir que familias y estudiantes diligencien campos PDF desde una interfaz web adaptable.
- **Acción ejecutable:** generar un formulario HTML tipado a partir de la plantilla/overlays; validar obligatorios, tipos, longitudes, fechas y patrones en cliente y servidor; conservar la referencia al PDF y la versión de plantilla.
- **Archivos/módulos:** `js/teacher.js`, `backend/user-service/Code.gs`, `FormulariosInstitucionales`, `SolicitudesTramites`, PDF Overlay.
- **Dependencias/riesgos:** F31-Task02/06, F33 formularios/trámites y F32-Task05/14; riesgo de desalineación entre el formulario y la versión PDF que se emite.
- **Alcance:** formulario generado desde una plantilla PDF; no reemplazar el motor de trámites institucional ni confiar en validación cliente.
- **Criterios de aceptación:** campos derivan de esquema versionado; validación server-side; responsive y accesible; respuestas vinculadas a plantilla/versión; errores conservan datos; emisión reproduce los valores ingresados; pruebas multiusuario, permisos y plantilla modificada.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz CAR-07 muestra validación parcial y el plan pide generación automática del formulario web.

---

<!-- ID: F33-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK06] Añadir validaciones cruzadas institucionales y detección de trámites duplicados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** plan H.6; consistencia entre solicitud y expediente institucional.
- **Severidad:** Alta / P1. **Objetivo:** detectar datos incompatibles y solicitudes activas equivalentes antes de aceptar una nueva presentación.
- **Acción ejecutable:** validar identidad, matrícula, grado, sección, estado de expediente y requisitos contra fuentes canónicas; definir clave de duplicidad por tipo/solicitante/periodo/entidad; mostrar advertencia y bloquear duplicados exactos con opción de revisión autorizada.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `submitInstitutionalFormRequest`, `SolicitudesTramites`, servicios Academic/User y catálogos.
- **Dependencias/riesgos:** F25-Task03 (duplicados/referencias), AUD-NG-036 (representación familiar), AUD-NG-158 (ABAC contextual); riesgo de falsos positivos que impidan solicitudes legítimas o de duplicados por falta de clave estable.
- **Alcance:** validación previa y detección de duplicados; no fusionar solicitudes automáticamente ni confiar en identificadores del cliente.
- **Criterios de aceptación:** validación server-side con fuentes canónicas; clave estable por trámite/periodo; coincidencias exactas y posibles diferenciadas; override autorizado y auditado; pruebas de duplicado exacto, solicitudes similares, distintos periodos y apoderados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el plan exige validaciones cruzadas y detección de solicitudes activas idénticas.

---

<!-- ID: F33-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK07] Completar trazabilidad del legajo documental y firma de conformidad
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** Fase 33-14 y plan H.7.
- **Severidad:** Alta / P1. **Objetivo:** conservar por separado solicitud original, evidencias, subsanaciones, firma y PDF definitivo dentro del expediente.
- **Acción ejecutable:** consolidar manifiesto del legajo con IDs estables y referencias a cada artefacto; registrar versiones de solicitud, adjuntos, observaciones, decisiones, firma/hash y documento final CUV; exponer consulta cronológica autorizada.
- **Archivos/módulos:** `SolicitudesTramites`, `RevisionesDecisionesTramite`, `FirmasConformidades`, `DocumentosEscolaresEmitidos`, expedientes Academic/User.
- **Dependencias/riesgos:** F31-Task07 (asociación documental), F31-Task13 (revisión colaborativa), F29-Task15 (transferencia documental); riesgo de reemplazar evidencia o confundir hash de firma con integridad de todo el expediente.
- **Alcance:** legajo completo y versionado; no alterar documentos emitidos ni duplicar el historial de workflow.
- **Criterios de aceptación:** cada artefacto tiene ID/tipo/versión/actor/fecha; solicitud original inmutable; correcciones anexadas; firma vinculada al hash de versión exacta; PDF final/CUV asociado; ACL por expediente; pruebas de reconstrucción cronológica y acceso restringido.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existen historial, firma y PDF final por separado, pero el plan exige legajo consolidado con trazabilidad de todos los componentes.

---

<!-- ID: F33-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK10] Implementar suite automatizada del ciclo de vida de trámites
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** matriz F24-01..F24-24; plan H.10.
- **Severidad:** Alta / P1. **Objetivo:** verificar los 24 escenarios de trámites y prevenir regresiones en permisos, borradores, subsanación, adjuntos y firmas.
- **Acción ejecutable:** ampliar `AUD-NG-161` con pruebas conductuales de extremo a extremo para cada escenario; usar fixtures aislados, usuarios/roles, expedientes y documentos sintéticos; validar persistencia y efectos, no solo presencia textual.
- **Archivos/módulos:** `tests/regression/academic-grading-suite.js`, servicios User/Academic/Accounting y entorno de pruebas aislado.
- **Dependencias/riesgos:** F33-Task01..Task09, AUD-NG-161, F31/F32 document workflows; riesgo de mutar datos reales o de falsos PASS por tests estructurales.
- **Alcance:** pruebas automatizadas de ciclo de vida; no enviar correos reales, no firmar documentos reales ni escribir en hojas productivas.
- **Criterios de aceptación:** 24 escenarios con fixtures; roles y representación familiar; borradores multi-dispositivo; duplicados; subsanación; adjuntos/ACL; firma/hash/CUV; SLA/bandejas; aislamiento y limpieza; evidencia reproducible por escenario.
- **Prioridad:** P2 en el plan original (aunque es requisito de calidad transversal). **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la bitácora solo registra 53/53 pruebas generales y el plan exige suite específica de 24 escenarios.

---

<!-- ID: F34-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [ ] [F34-TASK06] Enviar notificaciones multicanal reactivas por cambio de estado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Hallazgo de origen:** F34-08 y CAR-F34-08.
- **Severidad:** Alta / P1. **Objetivo:** informar al solicitante cuando el trámite requiere corrección, se aprueba o se rechaza.
- **Acción ejecutable:** conectar transiciones autorizadas del workflow con `sendMultiChannelNotification`; incluir estado, acción requerida, fecha límite y enlace seguro; agrupar notificaciones y deduplicar por solicitud/versión/estado/destinatario.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `processWorkflowDecision`, `createUserNotification`, `sendMultiChannelNotification`, `SolicitudesTramites` y preferencias.
- **Dependencias/riesgos:** TASK-316 (multicanal/preferencias/reintentos), TASK-227 (eventos workflow), TASK-064 (cuotas); riesgo de revelar observaciones internas o enviar avisos duplicados.
- **Alcance:** notificación de transiciones al solicitante; no enviar notas internas ni tratar el envío como prueba de recepción.
- **Criterios de aceptación:** evento solo tras commit de transición; contenido público minimizado; deduplicación; canal según preferencias/consentimiento; reintentos y fallos visibles; pruebas de corrección/aprobación/rechazo, cambio repetido y cuota agotada.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** C1.756; `dispatchWorkflowStatusNotification_` se ejecuta después de liberar el lock y persistir la decisión; deduplicación atómica; notas públicas únicamente; correo con consentimiento explícito; fallos de cuota quedan `Pendiente_Reintento`. Node local y Department Scope Contract PASS; validación Apps Script/MailApp real pendiente.

---

<!-- ID: F34-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [ ] [F34-TASK07] Delimitar legalmente las conformidades digitales y firmas avanzadas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F34-06 y CAR-F34-06; análisis del Decreto 149-2013 de Honduras.
- **Severidad:** Alta / P1. **Objetivo:** evitar que un token interno de aprobación se presente como firma electrónica avanzada certificada.
- **Acción ejecutable:** mostrar leyenda legal en visor/constancias que identifique la conformidad como aprobación digital institucional; clasificar trámites que exigen firma avanzada; definir integración futura con certificados PKI/CAdES/PAdES solo mediante proveedor/acreditación apropiados.
