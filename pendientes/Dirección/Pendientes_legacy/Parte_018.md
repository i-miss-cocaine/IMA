     - Desviaciones presupuestarias superiores a umbrales configurados por partida.
     - Incrementos inusuales de gastos imprevistos en caja chica o cuentas por pagar.
     - Caídas abruptas en la proyección de ingresos por mensualidades.
     - Acumulación excesiva de trámites administrativos pendientes en secretaría u orientación.
     - Aumento injustificado en los tiempos promedio de resolución de trámites.
  3. Permitir configurar umbrales de activación por período y área responsable.
  4. Definir usuarios y roles destinatarios de las alertas según el departamento afectado.
  5. Incorporar niveles de severidad (`Baja`, `Media`, `Alta`, `Crítica`).
  6. Evitar el despacho repetitivo de alertas ante una misma condición persistente.
  7. Mantener un historial completo de alertas emitidas en hoja `AlertasInstitucionalesLogs`.
  8. Permitir reconocer, documentar revisión y cerrar formalmente una alerta activa.
  9. Identificar con precisión el indicador, período y condición cuantitativa que originaron la alerta.
  10. Mantener estricta separación de acceso entre alertas académicas, financieras y operativas.
  11. Restringir la visualización y gestión de alertas según el perfil y permisos del usuario.
- **Cambios Necesarios:**
  - Extender el evaluador de alertas existente en el backend (`evaluateAndDispatchInstitutionalAlerts`).
  - Integrar las reglas de evaluación con el diccionario centralizado de indicadores.
  - Incorporar interfaz de configuración de umbrales para administradores.
  - Integrar las alertas en los paneles de control y en el centro de notificaciones multicanal.
  - Incorporar máquina de estados para el seguimiento de alertas (`Activa`, `EnRevision`, `Mitigada`, `Cerrada`).
- **Comportamiento Esperado:**
  Cuando un indicador alcance una condición configurada, el sistema generará una alerta para los responsables correspondientes.
  Las alertas deben ser señales de revisión, no conclusiones automáticas de fraude, negligencia o incumplimiento.
- **Criterios de Aceptación:**
  - [ ] Una condición que supera el umbral configurado genera una alerta institucional estructurada.
  - [ ] Una condición que permanece dentro de los rangos normales no genera alertas espurias.
  - [ ] La alerta identifica claramente el indicador, período, valor observado y umbral límite.
  - [ ] Los destinatarios de la notificación corresponden exclusivamente a los roles autorizados para el área.
  - [ ] Una misma condición no resuelta no produce notificaciones duplicadas ilimitadas.
  - [ ] Los responsables autorizados pueden reconocer y cerrar formalmente la alerta.
  - [ ] El historial de alertas conserva todos los cambios de estado y notas de revisión.
  - [ ] Las alertas académicas preexistentes siguen funcionando correctamente sin regresiones.
- **Ampliación de evidencia (C1.42 / FASE2-T07, 2026-11-05):** `calculateLateFeesForAccount` (backend/accounting-service/Code.gs:1223-1278) calcula recargos a partir de `RecargosMoras` y devuelve un resumen en la respuesta; no persiste una alerta, no crea evento y no registra entrega a responsables. La automatización de alertas financieras por mora debe integrarse con el alcance de esta tarea, sin confundir el cálculo de recargo con el despacho de una alerta.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14537-14582; clave TASK-405; asignación única: Dirección -->

---

<!-- ID: TASK-488 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK07.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-12.md ; Pendientes.md -->
### [ ] [TASK-488] Completar los indicadores y accesos operativos de Dirección, Coordinación y dashboards dinámicos por rol
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen:** AUD-NG-191, confirmado en F8-Task07.
- **Componentes:** `app/html/dashboards/dynamic-dashboard.html`, `js/ui-common.js`, `backend/user-service/Code.gs`, contratos de rutas y pruebas.
- **Acciones:** eliminar el mapa rígido y el fallback docente; resolver todas las responsabilidades activas y ámbitos vigentes del usuario autenticado; filtrar módulos mediante capacidades/permisos efectivos; convertir cada tarjeta en enlace/acción real con ruta validada; no mostrar módulos si la consulta de permisos falla.
- **Aceptación adicional:** un rol desconocido/inactivo o sin módulos devuelve acceso denegado/estado vacío explícito; ningún rol recibe módulos docentes por defecto; cada tarjeta conduce a un destino real y autorizado; pruebas cubren roles configurables, múltiples responsabilidades, ámbitos, permisos insuficientes y errores de servicio.
- **Estado:** TASK-488 permanece [ ] Pendiente.
- **Hallazgo de origen:** AUD-NG-191; T-UX-12.
- **Severidad:** Alto.
- **Objetivo:** eliminar indicadores estáticos/falsos y asegurar cobertura de paneles por rol.
- **Acción ejecutable:** conectar indicadores a fuentes reales; corregir los valores que se fijan manualmente en cero o declaran ausencia sin consultar datos; completar navegación y contenido del dashboard dinámico para todos los roles admitidos.
- **Archivos/módulos afectados:** dashboard-direccion.html, dashboard-coordinacion.html, dashboard dinámico y servicios de métricas.
- **Dependencias y riesgos:** TASK-483; autorización contextual por rol.
- **Alcance:** Dirección, Coordinación y dashboards dinámicos.
- **Criterios de aceptación:** cada indicador tiene fuente y cálculo trazable; ningún KPI muestra cero por ausencia de consulta; cada rol autorizado tiene panel funcional y accesos efectivos; pruebas por rol/estado de datos.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de integración y matriz de cobertura por rol.
- **Origen del Hallazgo:** AUD-NG-191 en Auditoria.txt (T-UX-12; paneles departamentales y configuración dinámica de responsabilidades).
- **Severidad/Clasificación:** Alto / P1.
- **Archivos Involucrados:** `dashboard-direccion.html`, `dashboard-coordinacion.html`, `js/secretary.js`, `js/ui-common.js`, `app/html/dashboards/dynamic-dashboard.html`, `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs` y `backend/user-service/Code.gs`.
- **Dependencias Expuestas:** `#pending-approvals-count`, `#approvals-list-container`, `getDiscountScholarshipRequests`, `initCoordinatorDashboard`, `loadCoordinatorDashboardData`, `getCoordinatorOverview`, estados de jornalizaciones/sílabos, `loadDynamicDashboard`, `getUserDynamicDashboardConfig`, catálogo de roles, responsabilidades, módulos y rutas autorizadas.
- **Descripción del Alcance:**
  1. Dirección: conectar el contador y la bandeja de aprobaciones con las solicitudes reales de becas/descuentos y sus estados. El HTML conserva el valor inicial cero y el mensaje estático de ausencia de solicitudes; no se encontró consumidor frontend para esos dos elementos. Existe el servicio `getDiscountScholarshipRequests`, que devuelve `solicitudes`, y debe evaluarse/reutilizarse con el contrato y permisos efectivos.
  2. Coordinación: reemplazar el valor fijo `0 Pendientes` y el mensaje `Todas las jornalizaciones y sílabos están al día` por un cálculo respaldado por estados reales. `getCoordinatorOverview` actualmente devuelve ofertas, asignaciones y horarios, pero no incluye estados de sílabos/jornalizaciones.
  3. Dashboard dinámico: hacer que la configuración presentada corresponda a las responsabilidades y módulos realmente configurados para el rol. La implementación actual utiliza un mapa fijo de seis roles y asigna `mod_mis_clases`/`mod_mis_horarios` como fallback genérico para cualquier rol no incluido.
  4. Convertir cada acceso `Acceder` del dashboard dinámico en un control navegable y autorizado hacia una ruta/módulo real. Actualmente se representa como un `span` visual sin enlace ni manejador de navegación.
  5. Reconciliar los identificadores y alias de roles con los valores realmente persistidos; no asumir que roles con/sin tildes, alias o nombres históricos son equivalentes sin normalización explícita.
  6. Diferenciar cero real, ausencia de datos, carga y error en todos los indicadores; no declarar que no existen pendientes cuando la fuente no se consulta o no contiene el dato.
  7. Mantener los accesos y datos limitados por rol, responsabilidad, ámbito departamental y permisos de servidor; la previsualización administrativa no debe conceder permisos ni mostrar datos reales ajenos.
- **Criterios de Aceptación:**
  - Dirección muestra el número y detalle de aprobaciones reales; el contador coincide con la bandeja y los cambios de estado se reflejan tras actualizar.
  - La bandeja no presenta un mensaje estático de ausencia de solicitudes cuando existen registros pendientes, ni confunde error de consulta con una lista vacía.
  - Coordinación calcula pendientes de sílabos/jornalizaciones a partir de estados consultados; no fija el contador en cero ni declara cumplimiento total sin evidencia.
  - El dashboard dinámico contempla todos los roles que deban utilizarlo y no asigna módulos docentes por defecto a roles no reconocidos.
  - Cada módulo mostrado dispone de una ruta real y un acceso funcional autorizado; no quedan tarjetas meramente decorativas.
  - Los módulos y datos visibles coinciden con las responsabilidades activas del usuario y con la configuración vigente del servidor.
  - Pruebas reproducibles cubren cada rol soportado, rol desconocido/inactivo, permisos insuficientes, cero registros, pendientes existentes y errores de servicio.
- **Relaciones y límites:** F8-Task12 (antes TAREA-AD-07) es una ampliación administrativa relacionada, pero su consola de roles no sustituye la implementación de los paneles ni demuestra que los módulos configurados se conviertan en accesos reales. T-UX-13/TASK-483 trata la navegación lateral; T-UX-16 trata notificaciones y aprobaciones. No duplicar sus alcances.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-489 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-12.md ; Pendientes.md -->
### [ ] [TASK-489] Corregir el contrato de datos entre el panel de Recursos Humanos y las solicitudes de vacaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-192; T-UX-12.
- **Severidad:** Alto.
- **Objetivo:** alinear el panel de RR. HH. con la respuesta real del backend.
- **Acción ejecutable:** normalizar el DTO entre backend y frontend; alinear solicitudes/data, nombres de campos y estados; validar contadores y listas de vacaciones; manejar estados vacío/error.
- **Archivos/módulos afectados:** backend/user-service/Code.gs, módulo UI de Recursos Humanos y dashboard correspondiente.
- **Dependencias y riesgos:** contrato API versionado de AUD-NG-174; no traducir fallos a lista vacía.
- **Dependencia AUD-NG-174:** satisfecha en código/CI en C1.741: contrato v1.0.0 para Academic/Accounting, validación estricta en fetchApi y errores estructurados; Department Scope 43675111519, Identity Mapping 43675111535, Department Reference Consumers 43675111514 y Task-Service 43675111510 SUCCESS. BETA-FUNC-097 pendiente de despliegue real. TASK-489 queda técnicamente desbloqueada y sigue Pendiente.
- **Alcance:** consulta y renderizado de solicitudes laborales/vacaciones.
- **Criterios de aceptación:** esquema documentado coincide en ambos lados; lista/contador muestran los mismos registros; estados se traducen explícitamente; pruebas de éxito, vacío y error.
- **Prioridad:** P1.
- **Estado histórico anterior:** Completada en código/CI; BETA-FUNC-098 pendiente..
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de contrato y renderizado.
- **Origen del Hallazgo:** AUD-NG-192 en Auditoria.txt (T-UX-12; integridad de indicadores y listas de RR. HH.).
- **Severidad/Clasificación:** Alto / P1.
- **Archivos Involucrados:** `dashboard-recursos-humanos.html`, `backend/accounting-service/Code.gs` y, si se centraliza el contrato, `js/api.js` o el adaptador de datos correspondiente.
- **Dependencias Expuestas:** `loadHRDashboardData`, acción `getLeaveVacationRequests`, wrapper `getVacationRequests`, campos `solicitudes`, `data`, `tipo`, `tipoSolicitud`, `expedienteId`, `userId` y estados de solicitud.
- **Descripción del Alcance:**
  1. Unificar el contrato de respuesta de `getLeaveVacationRequests` y su consumidor. El backend devuelve `{status, solicitudes}`, mientras el dashboard valida `resLeaves.data`; por ello la lista y el contador no se actualizan con la respuesta real.
  2. Alinear los campos representados: el backend entrega `tipo` y `expedienteId`, mientras el HTML intenta leer `tipoSolicitud` y `userId`. No mostrar identificadores o textos genéricos como si fueran el nombre del empleado.
  3. Alinear los estados de negocio. La creación registra `PendienteAprobacion`, pero el contador compara únicamente con `Pendiente`; normalizar o mapear estados de forma explícita y conservar el estado original para trazabilidad.
  4. Representar estados vacíos, error, carga y respuesta incompleta por separado; no dejar el cero inicial como si fuera un recuento confirmado.
  5. Mantener la consulta de RR. HH. y la vista de autoservicio de empleados con contratos distintos y permisos adecuados; no solucionar el problema ampliando exposición de solicitudes de terceros.
- **Criterios de Aceptación:**
  - La lista de vacaciones procesa el arreglo que realmente devuelve el backend y muestra los campos correctos.
  - Las solicitudes en estado pendiente de aprobación se cuentan correctamente, independientemente de la etiqueta interna usada por el backend, mediante un mapeo documentado.
  - Solicitudes aprobadas/rechazadas no se cuentan como pendientes y se presentan con su estado correcto.
  - Una respuesta vacía válida muestra cero; un error, ausencia de campo o respuesta malformada muestra un estado de error/no disponible.
  - Pruebas reproducibles cubren solicitudes pendientes, aprobadas, rechazadas, arreglo vacío, campos incompletos y fallo de servicio.
- **Relaciones y límites:** T-UX-12 requiere que los indicadores reflejen datos reales y distingan valores no disponibles de cero. TASK-489 corrige exclusivamente el contrato del panel de RR. HH.; la autorización y aislamiento entre empleados se registra por separado en TASK-490.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-490 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-12.md ; Pendientes.md -->
- **Evidencia C1.742:** backend DTO data[] y alias solicitudes; empleadoNombre por PersonaID; estados normalizados; UI con carga/vacío/error/incompleto; privacidad autoservicio; pruebas Node de dashboard y ownership; CI 43675596189/43675596202/43675596211 SUCCESS.

### [ ] [TASK-490] Aislar en servidor los expedientes y solicitudes laborales de cada empleado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-193; T-UX-12.
- **Severidad:** Alto.
- **Objetivo:** impedir que un empleado autenticado consulte datos laborales de otros empleados.
- **Acción ejecutable:** derivar identidad del token verificado; filtrar en servidor por titular para rol Empleado; permitir consultas globales solo a roles administrativos explícitamente autorizados; eliminar confianza en targetUserId del payload.
- **Archivos/módulos afectados:** backend/user-service/Code.gs; endpoints de expedientes y solicitudes laborales.
- **Dependencias y riesgos:** controles RBAC/ABAC existentes y auditoría de accesos.
- **Alcance:** lectura de datos laborales y expedientes.
- **Criterios de aceptación:** empleado no puede leer otro UserId manipulando payload; roles administrativos autorizados mantienen su alcance; accesos denegados se registran; pruebas IDOR por rol.
- **Prioridad:** P1.
- **Estado histórico anterior:** Completada en código/CI; beta pendiente.
