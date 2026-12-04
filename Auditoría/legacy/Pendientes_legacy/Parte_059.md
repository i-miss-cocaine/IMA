     - Mantener la estricta distinción entre notas internas administrativas y requerimientos públicos al solicitante.
     - Determinar automáticamente cuándo se han solventado todas las observaciones obligatorias para reanudar el trámite hacia la siguiente fase de aprobación.
  3. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `MODO_SUBSANACION_CAMPOS`: Valores `QUIRURGICO_CONGELAR_VALIDADOS` (por defecto) vs. `REAPERTURA_TOTAL_FORMULARIO` (permite editar cualquier campo durante la corrección).
- **Criterios de Aceptación:**
  - [ ] Marcar un archivo adjunto específico como observado y verificar que los demás documentos del trámite permanecen validados.
  - [ ] Solicitar la corrección de un campo específico y comprobar que el solicitante ve resaltado exactamente qué debe corregir.
  - [ ] Comprobar que los campos aceptados quedan bloqueados contra modificación si la política así lo establece.
  - [ ] Aportar una nueva evidencia subsanada y verificar que se genera una nueva versión sin destruir el archivo inicial.
  - [ ] Confirmar que las observaciones internas no se exponen al remitente en su consola de subsanación.
  - [ ] Resolver una observación y verificar que el estado del trámite avanza solo cuando todas las correcciones obligatorias han sido aprobadas.
- **Dependencias:** F34-Task04 (integridad criptográfica), F34-Task05, motor de decisiones y formularios.
- **Estado:** [ ] Pendiente

---
---
### [TASK-316] [F34-Task06] [P1] Notificaciones multicanal reactivas, preferencias y agrupación de avisos
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 7 (Comunicación oportuna y mitigación de fatiga de avisos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`sendMultiChannelNotification`, `dispatchWorkflowNotification`, `retryFailedNotificationsQueue`)
  - Hoja de Cálculo: `RegistroNotificaciones`, `PreferenciasNotificaciones`
- **Subcapacidades Relacionadas:** F34-06, F34-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-08), Matriz CAR-F34-08 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La integración actual genera notificaciones básicas al presentar una solicitud, pero no comunica de manera automática y reactiva los cambios de estado posteriores (`Requiere Corrección`, `Aprobada`, `Rechazada`). Además, no existe una estrategia para agrupar avisos menores, arriesgando fatiga por saturación de mensajes que induce a los usuarios a ignorar avisos críticos o citaciones institucionales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Despacho reactivo multicanal por eventos de ciclo de vida:*
     - Disparar avisos automáticos vinculados a los acontecimientos clave del documento:
       * Solicitud recibida formalmente.
       * Trámite asignado o reasignado a un responsable.
       * Solicitud observada / Subsanación requerida (indicando plazo e instrucciones).
       * Evidencia complementaria solicitada.
       * Solicitud aprobada o rechazada (con observaciones públicas).
       * Documento firmado oficialmente.
       * Despacho y entrega confirmada.
     - Determinar destinatarios según el rol y su vinculación legal contextual.
     - Enlaces directos seguros que validen credenciales y permisos al abrir el documento.
     - Protección estricta: Jamás incluir notas administrativas internas ni datos confidenciales en el texto de correos o mensajes WhatsApp.
  2. *Agrupación de avisos y preferencias de usuario:*
     - Diferenciar avisos urgentes/críticos (despacho inmediato e individual) de notificaciones informativas de baja prioridad.
     - Implementar mecanismo de digest o resumen consolidado para eventos informativos no urgentes para evitar saturación de bandejas.
     - Registrar el estado de cada notificación: `Generada`, `Pendiente de Envío`, `Enviada`, `Entregada`, `Fallida`.
     - Reintentos controlados con retroceso exponencial sin duplicar envíos exitosos.
  3. *Parametrización configurable en plataforma:*
     - Configuración institucional en `ConfiguracionInstitucional`: `CANALES_NOTIFICACION_TRAMITES`: Lista configurable (`EMAIL`, `SMS`, `WHATSAPP`, `PUSH_INTERNA`) y `FRECUENCIA_RESUMEN_INFORMATIVO` (`INMEDIATO`, `DIARIO_18HRS`).
- **Criterios de Aceptación:**
  - [ ] Cambiar una solicitud a `Requiere Corrección` y verificar que el solicitante recibe la notificación externa con las instrucciones públicas.
  - [ ] Aprobar o rechazar un trámite y verificar el despacho del aviso con el resultado oficial.
  - [ ] Comprobar que las notas internas y comentarios privados jamás se transmiten en mensajes externos.
  - [ ] Verificar que los docentes reciben únicamente notificaciones de justificaciones de sus propios alumnos.
  - [ ] Reintentar un envío fallido y verificar que no se duplica la notificación al destinatario.
  - [ ] Comprobar que la agrupación de avisos informativos no retrasa las alertas críticas o citaciones urgentes.
  - [ ] Abrir el enlace de notificación con un usuario no autorizado y comprobar que el acceso es denegado.
- **Dependencias:** F34-Task02 (bandeja de salida), F34-Task05 (asignaciones), centro de notificaciones multicanal.
- **Estado:** [ ] Pendiente

---
---
### [TASK-317] [F34-Task07] [P1] Delimitación del alcance de las firmas institucionales y requisitos para mecanismos de firma legal
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 8 (Seguridad jurídica y cumplimiento del Decreto 149-2013)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, `getWorkflowHistory`, `verifyDocumentSignature`)
  - `docs/architecture/`
  - Certificados digitales emitidos y visualizadores de firmas
  - Hoja de Cálculo: `FirmasConformidades`
- **Subcapacidades Relacionadas:** F34-06, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-06), Matriz CAR-F34-06 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El sistema registra conformidades autenticadas mediante `registerDocumentSignature` con tokens pseudo-aleatorios `VERIF-XXXXXXXX`. Sin embargo, estos mecanismos son aprobaciones internas basadas en sesión y no equivalen a una Firma Electrónica Avanzada bajo la Ley sobre Firmas Electrónicas de Honduras (Decreto 149-2013 y Acuerdo 041-2014). Presentarlos erróneamente como "firmas digitales certificadas" expone a la institución a impugnaciones legales de nulidad en contratos laborales, títulos oficiales o actos disciplinarios graves.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Diferenciación conceptual y advertencia legal expresa:*
     - Diferenciar inequívocamente en la base de datos, en la interfaz y en los documentos generados:
       * `Aprobación Administrativa`: Aprobación operativa de paso en el flujo.
       * `Conformidad Digital Institucional`: Consentimiento autenticado en plataforma mediante sesión y token interno `VERIF-`.
       * `Constancia de Conocimiento`: Toma de razón (ej. docente enterado de inasistencia).
       * `Firma Electrónica Avanzada / Certificada`: Firma criptográfica con certificado digital emitido por prestador acreditado.
     - Mostrar una advertencia legal clara en el visor, constancias y documentos generados indicando que la conformidad registrada tiene valor institucional interno conforme al reglamento escolar.
     - Prohibir terminantemente el uso de expresiones engañosas como "Certificado por Autoridad Certificadora" en sellos internos.
  2. *Requisitos de firma según nivel de riesgo y preparación para integración externa:*
     - Catalogar por tipo documental el nivel de firma exigido.
     - Cuando se vincule un mecanismo de firma avanzada externa, registrar: identidad del firmante, documento y versión firmada, evidencia de autenticación PKI, referencia del certificado, resultado de validación CRL/OCSP y hash del documento firmado.
     - Asegurar que la introducción de firmas externas no invalide ni borre el historial de conformidades institucionales previas.
  3. *Parametrización configurable en plataforma:*
     - Configuración institucional en `ConfiguracionInstitucional`: `NIVEL_FIRMA_REQUERIDO_POR_TIPO_TRAMITE`: Mapeo JSON de trámites a niveles (`CONFORMIDAD_SESION`, `CONFORMIDAD_TOKEN_VERIF`, `FIRMA_AVANZADA_CERTIFICADA`).
- **Criterios de Aceptación:**
  - [ ] Registrar una conformidad y verificar que los comprobantes la identifican explícitamente como aprobación interna institucional.
  - [ ] Comprobar que los tokens `VERIF-` no se presenten como certificados digitales emitidos por una autoridad de certificación acreditada.
  - [ ] Modificar el documento con posterioridad y comprobar que la firma previa no se traslada a la nueva versión.
  - [ ] Comprobar que un trámite configurado para requerir firma externa no pueda completarse únicamente con una conformidad simple de sesión.
  - [ ] Consultar el historial de firmas y verificar la conservación inalterable de los registros previos.
  - [ ] Revisar la advertencia legal en comprobantes y validar que describe con precisión técnica su alcance jurídico.
- **Dependencias:** F34-Task04 (integridad criptográfica de documentos), generación de documentos y CUV.
- **Estado:** [ ] Pendiente

---
---
### [TASK-318] [F34-Task08] [P1] Bandeja personal unificada, indicadores de atención y control de SLA
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 9 (Eficiencia operativa y seguimiento de vencimientos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getUserWorkInbox`, `calculateRequestSlaMetrics`, `getDepartmentalWorkInbox`)
  - `js/student.js`, `js/teacher.js`, `js/accounting.js`
  - Hoja de Cálculo: `ConfiguracionSLA`, `SolicitudesTramites`
- **Subcapacidades Relacionadas:** F34-01, F34-03, F34-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-01), Matriz CAR-F34-01 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe una bandeja departamental mediante `getDepartmentalWorkInbox`, pero no una vista personal unificada que consolide todos los documentos asignados nominalmente a un usuario independientemente del departamento de procedencia. Tampoco existen indicadores para detectar solicitudes próximas a vencer o atrasadas respecto a los tiempos máximos de respuesta (SLA), generando cuellos de botella no detectados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Bandeja personal unificada:*
     - Implementar `getUserWorkInbox(payload)` que reúna todas las tareas y solicitudes asignadas directamente a la persona (`userId`), segregando:
       * Tareas asignadas nominalmente al usuario como responsable principal.
       * Solicitudes asignadas al departamento (pendientes de toma de responsabilidad).
       * Trámites en los que participa como revisor colegiado.
       * Documentos donde solo debe registrar toma de conocimiento.
       * Historial de solicitudes que ya atendió.
  2. *Motor de cálculo de SLA y tiempos de atención:*
     - Auto-crear la hoja `ConfiguracionSLA` (`TipoTramite`, `Departamento`, `Prioridad`, `PlazoMaximoHoras`, `HorasAlertaVencimiento`).
     - Calcular en tiempo real: tiempo transcurrido desde la recepción, tiempo desde la última asignación, tiempo restante antes de vencer el SLA y tiempo de retraso.
     - Categorizar visualmente: `En Plazo`, `Próximo a Vencer` (alerta ámbar), `Vencido` (alerta roja), `Suspendido por Causa Justificada` y `Resuelto`.
     - Permitir suspender justificadamente el cómputo de SLA cuando el trámite esté en espera de información externa requerida al solicitante.
     - Indicadores agregados para Dirección que identifiquen acumulación de solicitudes por departamento o funcionario.
  3. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `CONSIDERAR_DIAS_HABILES_EN_SLA`: Valores `DIAS_HABILES_EXCLUIR_FINES_Y_FERIADOS` vs. `DIAS_CALENDARIO_CORRIDOS`.
- **Criterios de Aceptación:**
  - [ ] Un funcionario consulta en su bandeja personal todos los documentos asignados a su persona provenientes de distintos departamentos.
  - [ ] Los documentos departamentales no asignados nominalmente se distinguen claramente de las tareas personales.
  - [ ] El tiempo restante de atención se calcula con exactitud según la prioridad y el SLA configurado.
  - [ ] Las solicitudes vencidas se identifican con alerta visual destacada y notifican al supervisor si aplica escalamiento.
  - [ ] Suspender una solicitud por requerimiento de subsanación detiene correctamente el cómputo del SLA.
  - [ ] La Dirección puede consultar métricas consolidadas de tiempos de respuesta por departamento.
- **Dependencias:** F34-Task05 (asignaciones estructuradas), sistema de notificaciones y permisos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-319] [F35-Task10] [P1] Perfiles de mapeo reutilizables y configuraciones por origen de datos
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 10 (Eficiencia en cargas recurrentes de fuentes estándar)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`saveImportMappingProfile`, `getImportMappingProfiles`, `deleteImportMappingProfile`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `PerfilesMapeoImportacion`
- **Subcapacidades Relacionadas:** F35-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-14) y Matriz CAR-F35-14.
- **Problema Detectado y Riesgos:**
  No existe un mecanismo para guardar correspondencias y configuraciones. Los usuarios deben configurar repetitivamente las mismas columnas cada vez que reciben archivos periódicos de un banco, proveedor, departamento o fuente oficial (ej. SACE), aumentando la carga operativa y los errores por fatiga.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura persistente de perfiles de mapeo:*
     - Auto-crear la hoja `PerfilesMapeoImportacion` (`PerfilId`, `NombrePerfil`, `EntidadDestino`, `Modulo`, `MapeoColumnasJSON`, `ConfiguracionRegionalJSON`, `ReglasTransformacionJSON`, `Delimitador`, `Codificacion`, `CreadoPor`, `AmbitoUso`, `FechaModificacion`).
     - Permitir almacenar: nombre descriptivo, entidad, correspondencias confirmadas, tipos de datos, configuración regional, delimitador y reglas de duplicados.
  2. *Reutilización automática y detección de variaciones:*
     - Reconocer un perfil por la combinación de entidad, encabezados y estructura del archivo.
     - Aplicar automáticamente las correspondencias guardadas cuando el archivo entrante sea compatible.
     - Detectar cambios en columnas y solicitar confirmación únicamente para los campos modificados, sin invalidar todo el perfil.
     - Permitir perfiles personales y perfiles compartidos institucionalmente con control de permisos.
- **Criterios de Aceptación:**
  - [ ] Un usuario puede guardar un perfil de correspondencias confirmado.
  - [ ] Un archivo recurrente con estructura compatible recupera sus correspondencias automáticamente.
  - [ ] Los cambios en encabezados no provocan asignaciones erróneas y solicitan confirmación puntual.
  - [ ] Los permisos regulan quién puede crear, editar o eliminar perfiles compartidos.
- **Dependencias:** F35-Task02, F35-Task03.
- **Estado:** [ ] Pendiente

---
---
### [TASK-320] [F35-Task11] [P1] Procesamiento por bloques, control de volumen y recuperación de ejecuciones
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 11 (Escalabilidad y resiliencia ante cuotas de infraestructura GAS)
- **Componentes Afectados:**
  - `js/teacher.js`, `backend/accounting-service/Code.gs` (`processImportChunk`, `importDataWithColumnMapping`)
  - `AuditoriaMigraciones`
- **Subcapacidades Relacionadas:** F35-18, F35-19.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-18) y Matriz CAR-F35-18.
- **Problema Detectado y Riesgos:**
