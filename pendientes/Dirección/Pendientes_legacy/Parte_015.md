### [ ] [TASK-285] [P1] Actualización Controlada de Dashboards Ejecutivos e Indicadores Institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 15
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `dashboards/dashboard-direccion.html`, `js/ui-common.js`
  - `backend/user-service/Code.gs`, `backend/developer-service/Code.gs`
- **Subcapacidades Relacionadas:** F30-10, F30-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-10).
- **Problema Detectado y Riesgos:**
  Los tableros ejecutivos directivos dependen de refrescos bajo demanda manuales, arriesgando la toma de decisiones basada en información obsoleta. Asimismo, existe el riesgo de que distintos paneles calculen indicadores equivalentes con fórmulas o criterios dispares.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Gobernanza y cálculo unificado de indicadores:*
     - Definir por indicador: fuente oficial única, fórmula matemática estandarizada, frecuencia de corte, responsable y grado de precisión.
     - Prohibir terminantemente que vistas cliente realicen cálculos matemáticos dispares sobre métricas compartidas.
  2. *Actualización y visualización contextual:*
     - Diferenciar claramente datos en tiempo real de agregaciones periódicas o saldos históricos cerrados.
     - Mostrar en la interfaz: fecha y hora de corte del dato (`FechaCorte`), estado de actualización y alertas visuales si la información se encuentra desfasada.
     - Filtros multicriterio: período lectivo, nivel educativo, grado, sección, departamento y centro de costo.
     - Desglose jerárquico (drill-down) desde la cifra consolidada hacia los registros individuales respetando los permisos RBAC.
     - Exportación de reportes asegurando que los archivos generados coincidan exactamente con las cifras en pantalla.
- **Criterios de Aceptación:**
  - [ ] Los indicadores institucionales provienen de fuentes oficiales estandarizadas.
  - [ ] Los paneles de control de distintos roles muestran valores idénticos bajo los mismos criterios y fecha de corte.
  - [ ] Se indica con total claridad la antigüedad y momento de última sincronización de los datos.
  - [ ] Las exportaciones reflejan fielmente las cifras visualizadas en la interfaz directiva.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10849-10882; clave TASK-286; asignación única: Dirección -->

---

<!-- ID: TASK-286 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-286] [P1] Reconciliación Automatizada de Operaciones y Resultados entre Módulos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 16
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`reconcileCrossModuleTransactions`, `resolveTransactionDiscrepancy`)
  - `backend/academic-service/Code.gs`
  - Hoja: `ConciliacionesIntermodulares`, `DiscrepanciasDetectadas`
- **Subcapacidades Relacionadas:** F30-01, F30-02, F30-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-01) y Sección G.
- **Problema Detectado y Riesgos:**
  A pesar de las validaciones relacionales, pueden suscitarse operaciones incompletas que no generaron un error fatal visible en su momento (ej. matrícula creada sin cargo inicial por interrupción de red, o pago asentado sin póliza contable asociada), requiriendo un motor periódico de reconciliación cruzada.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Rutina de reconciliación automatizada intermodular:*
     - Matrículas vs Expedientes y Cargos Arancelarios Iniciales.
     - Pagos vs Cargos Estudiantiles, Comprobantes Fiscales y Asientos de Caja/Bancos.
     - Anulaciones de Pago vs Contrasientos y Saldos en Estado de Cuenta.
     - Compras vs Órdenes, Recepciones, Kardex de Inventario y Cuentas por Pagar.
     - Planillas Salariales vs Marcajes de Asistencia, Deducciones Laborales y Pólizas Contables.
     - Calificaciones Publicadas vs Actas de Notas Cerradas y Boletines Oficiales.
     - Multas/Consumos de Servicios Complementarios vs Cargos Financieros Efectivos.
  2. *Clasificación de discrepancias y resolución asistida:*
     - Detectar: efectos no generados, efectos duplicados, importes divergentes, estados contradictorios o ausencia de documentos de respaldo.
     - Clasificar entre: discrepancia en tránsito normal vs error confirmado de inconsistencia.
     - Asignar discrepancias a responsables departamentales para corrección controlada a través de las interfaces oficiales.
     - Prohibir modificaciones destructivas automáticas sobre datos históricos cuya causa no haya sido certificada.
- **Criterios de Aceptación:**
  - [ ] El motor de conciliación detecta operaciones incompletas o asientos duplicados entre módulos.
  - [ ] Se emite informe de discrepancias con punteros directos a los registros involucrados.
  - [ ] Las acciones correctivas quedan debidamente auditadas y verificadas en la siguiente pasada del motor.
  - [ ] Se generan indicadores cuantitativos de operaciones conciliadas vs discrepantes.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11127-11160; clave TASK-295; asignación única: Dirección -->

---

<!-- ID: TASK-295 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-295] [F31-T14] [P1] Administración Granular de Permisos y Flujos de Aprobación Documental
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 14
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`manageDocumentPermissions`, `processDocumentApprovalStep`)
  - `backend/user-service/Code.gs`
  - Hoja: `PermisosDocumentales`, `FlujosAprobacionDocumentos`
- **Subcapacidades Relacionadas:** F31-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-14) y Backlog de Implementación F31-T14.
- **Problema o Carencia:**
  La plataforma cuenta con permisos por roles generales, pero el sistema documental requiere una granularidad precisa para definir quién puede crear, editar, emitir, aprobar, archivar, descargar o compartir plantillas y documentos específicos según su departamento o confidencialidad.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Matriz granular de permisos documentales:*
     - Operaciones: Crear plantillas, Editar plantillas asignadas, Duplicar, Consultar catálogo, Emitir documentos individuales/masivos, Diseñar formularios, Revisar y aprobar, Publicar versiones, Archivar y Descargar/Imprimir.
     - Alcance de autorización: Por rol, usuario individual, departamento, categoría documental, plantilla específica o expediente institucional.
  2. *Flujos de aprobación multinivel:*
     - Configurar etapas secuenciales de aprobación con responsables asignados.
     - Decisiones: `Aprobar`, `Rechazar` o `Solicitar_Correcciones` con comentarios obligatorios.
     - Notificación automática a los participantes de la siguiente etapa.
     - Impedir la autoaprobación de plantillas cuando la política institucional exija separación de responsabilidades.
     - Delegación temporal de aprobación autorizada vinculada a [F30-Task08].
  3. *Seguridad y aplicación estricta en servidor:*
     - Validación obligatoria en el backend (no limitarse a ocultar botones en el frontend).
     - Bloquear consultas directas o manipulación de parámetros de URL para acceder a documentos fuera de alcance.
     - Revocación inmediata: al retirar un permiso, las peticiones subsiguientes son denegadas automáticamente.
- **Criterios de Aceptación:**
  - [ ] Los permisos se configuran y aplican de forma granular por operación, departamento y plantilla.
  - [ ] Los endpoints del backend rechazan cualquier operación no autorizada mediante validación estricta de sesión.
  - [ ] Las aprobaciones quedan firmadas digitalmente y asociadas a una versión inmutable.
  - [ ] La revocación de permisos surte efecto inmediato en la siguiente llamada a la API.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11574-11603; clave TASK-311; asignación única: Dirección -->

---

<!-- ID: TASK-311 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-311] [P1] Motor de Distribución Dinámica, Asignación Automática y Delegación Temporal
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 6
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`assignRequestToResponsible`, `reassignDepartmentalRequest`, `evaluateRequestRoutingRules`)
  - Hoja: `FlujosAprobacion`, `SolicitudesTramites`, `DelegacionesResponsabilidad`
- **Subcapacidades Relacionadas:** F33-08, F33-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-08, F33-09) y Plan de Implementación F33-Task05.
- **Problema Detectado y Riesgos:**
  Los flujos actuales asignan responsables de forma estática. No existe distribución automática según características del expediente (ej. enrutar solicitudes al coordinador del nivel Primaria o Secundaria) ni delegación automática de atribuciones ante ausencias o vacaciones de funcionarios.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Reglas de distribución y balanceo automático:*
     - Criterios de enrutamiento: departamento competente, grado académico, nivel, jornada, sede o categoría del trámite.
     - Métodos de asignación: a una persona específica, a un grupo de trabajo, a una cola departamental o por distribución equitativa de carga de trabajo (round-robin balanceado).
  2. *Delegaciones temporales por ausencia:*
     - Configurar usuario titular, delegado, período de vigencia (inicio y fin), tipos de trámites cubiertos y facultades delegadas.
     - Durante la vigencia, redirigir automáticamente nuevas asignaciones al sustituto y permitirle despachar la bandeja del titular.
     - Registro de doble identidad: asentar en auditoría que la decisión fue tomada por el delegado en representación del titular.
     - Prevención de delegaciones circulares o a usuarios inactivos sin permisos.
  3. *Reglas de escalamiento por vencimiento de SLA:*
     - Si una solicitud permanece desatendida al alcanzar el 80% del tiempo límite, notificar al supervisor o elevar su prioridad automáticamente.
- **Criterios de Aceptación:**
  - [ ] Las solicitudes se dirigen automáticamente al departamento o coordinador correspondiente según el grado del estudiante.
  - [ ] Las delegaciones programadas se activan y expiran en las fechas estipuladas sin intervención manual.
  - [ ] El sustituto solo puede actuar dentro del alcance expresamente delegado.
  - [ ] El escalamiento ante vencimiento de plazos notifica a los supervisores correspondientes.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11662-11709; clave TASK-314; asignación única: Dirección -->

---

<!-- ID: TASK-314 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-314] [P1] Historial de asignaciones, reasignaciones y revisión individual o colegiada
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 5 (Coordinación administrativa multidepartamental)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`reassignAdministrativeRequest`, `getWorkflowHistory`, `saveApprovalWorkflow`, `processWorkflowDecision`)
  - Hoja de Cálculo: `HistorialAsignacionesTramites`, `FlujosAprobacion`
- **Subcapacidades Relacionadas:** F34-04, F34-07, F34-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-04), Matriz CAR-F34-07 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El sistema permite modificar el responsable mediante `siguienteAsignadoA` y `updateRequestStatus`, pero no conserva un historial estructurado de los traspasos (se sobrescribe el responsable actual). Tampoco existe soporte para asignar un trámite a varios responsables que deban revisar o aprobar de forma concurrente o colegiada (ej. Secretaría + Orientación + Dirección), arriesgando aprobaciones unilaterales en trámites que requieren consenso.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Bitácora estructurada de asignaciones y traspasos:*
     - Registrar en la hoja `HistorialAsignacionesTramites`:
       * Identificador de asignación (`asignacionId`).
       * Documento o solicitud (`solicitudId`).
       * Departamento de origen y departamento de destino.
       * Responsable anterior y nuevo responsable (`userId`).
       * Usuario que ordenó la asignación o traspaso.
       * Fecha y hora ISO exacta.
       * Motivo fundamentado del cambio.
       * Tipo de asignación: inicial, reasignación, delegación temporal o transferencia departamental.
     - Validar que el usuario destinatario esté activo en el sistema y pertenezca al departamento correspondiente antes de procesar el traspaso.
  2. *Revisión colegiada y reglas de aprobación configurables:*
     - Permitir asignar un trámite a múltiples responsables concurrentes o secuenciales.
     - Implementar motor de resolución según reglas configurables en el flujo:
       * `TODOS_DEBEN_APROBAR` (unanimidad obligatoria).
       * `BASTA_UNO` (primer responsable que apruebe libera el trámite).
       * `MAYORIA_SIMPLE` (más del 50% de las decisiones emitidas deben ser favorables).
       * `NUMERO_FIJO` (requiere un mínimo de N aprobaciones).
     - Mostrar qué responsables ya completaron su intervención y cuáles siguen pendientes en la bandeja de trabajo.
     - Evitar que una decisión individual cierre o apruebe definitivamente un proceso que requiere múltiples aprobaciones colegiadas.
     - Registrar delegaciones temporales de funciones con fecha de inicio y caducidad automática.
  3. *Parametrización configurable en plataforma:*
     - Ajuste por tipo de trámite en `FlujosAprobacion`: `REGLA_APROBACION_COLEGIADA` (`TODOS`, `UNO`, `MAYORIA`) y `PERMITIR_REASIGNACION_POR_REVISOR` (Valores: `SOLO_SUPERVISOR_O_ADMIN`, `CUALQUIER_INTEGRANTE_DEPARTAMENTO`).
- **Criterios de Aceptación:**
  - [ ] Asignar una solicitud y comprobar que se registra autor, destinatario, fecha y departamento en la bitácora.
  - [ ] Reasignar la solicitud y verificar que se conservan el responsable anterior y el motivo sin sobrescribir la historia.
  - [ ] Intentar asignar a un usuario inactivo o ajeno al departamento y comprobar que la operación es rechazada.
  - [ ] Asignar un documento a varios responsables colegiados y verificar que cada uno registra su decisión independiente.
  - [ ] Comprobar que una aprobación individual no finaliza un trámite configurado como unánime o colegiado.
  - [ ] Verificar que una regla de mayoría simple se resuelve de forma matemáticamente exacta al registrar las decisiones.
  - [ ] Comprobar que las delegaciones temporales expiran automáticamente pasada la fecha límite autorizada.
  - [ ] Consultar el historial y comprobar la secuencia cronológica completa de traspasos y decisiones colegiadas.
- **Dependencias:** Motor de flujos de aprobación, sistema de usuarios y departamentos, F34-Task08.
- **Estado:** [ ] Pendiente

