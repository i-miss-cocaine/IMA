| R8 nuevas subáreas mediante configuración | No cumple | módulos, carpetas y actions están codificados en objetos/switch. |
| CA-031 | Parcial | carpeta separada sin ACL. |
| CA-032 | Parcial | funciones agrupadas, sin independencia interna y con documentos públicos. |
| CA-033 | Parcial | getOrCreateFolder encuentra primera coincidencia, pero no controla concurrencia ni duplica preexistente. |
| CA-034 | No cumple | referencias cargo/pago/factura/recibo no son transaccionales ni validadas. |
| CA-035 | No cumple | multirol no llega al token ni a la autorización contable. |
| CA-036 | No cumple | un único servicio/archivo y sin pruebas de aislamiento de fallos. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-008 (P1 · Reestructuración de Servicios)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Microservicios administrativos y financieros)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - Estructura de carpetas en Google Drive (`Administracion_Financiera/`)
- **Dependencias Expuestas:** `getStudentFile`, `registerStudentEnrollment`, `createAdmissionCharge`, `processPaymentReceipt`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
  Dividir y estructurar formalmente las responsabilidades entre el microservicio compartido de Dirección y Secretaría y el microservicio financiero-administrativo (Contabilidad, Cobros, Facturación, Recibos, Inventarios, Recursos Humanos, Planillas).

  Requisitos Funcionales:
  1. Dirección y Secretaría comparten microservicio y Spreadsheet cuando corresponda, pero con carpetas de Drive separadas y permisos estrictos por rol.
  2. Crear el microservicio financiero-administrativo con módulos internos independientes (Contabilidad, Cobros, Facturación, Recibos, Cuentas por Pagar, Inventarios, Bancos, RRHH, Planillas, Contratos, Evaluaciones).
  3. Permitir vinculación legítima entre transacciones (cobro -> factura -> recibo) sin duplicar datos de forma inconsistente.
  4. Mantener la estructura jerárquica de Drive (`Administracion_Financiera/Contabilidad/...` y `Administracion_Financiera/Recursos_Humanos/...`) generada de forma automática.
  5. Permitir que un usuario con múltiples roles (ej. Docente + Contador + Encargado Cafetería) ejecute operaciones autorizadas desde una sola cuenta de usuario.
  6. Permitir que personal de Secretaría realice cobros autorizados y emita facturas en ventanilla sin crear segundas cuentas.
  7. Auditar el contexto de autorización de cada transacción.
  8. Permitir incorporar nuevas subáreas mediante configuración sin reconstruir el microservicio.
- **Criterios de Aceptación:**
  - CA-031: Dirección y Secretaría operan mediante microservicio compartido con permisos y carpetas diferenciados.
  - CA-032: Los módulos financieros y de RRHH funcionan con separación interna de responsabilidades y carpetas aisladas.
  - CA-033: La estructura de carpetas en Drive se inicializa automáticamente sin duplicar carpetas existentes.
  - CA-034: Facturas, cobros y recibos mantienen referencias consistentes en todo momento.
  - CA-035: Un usuario con múltiples roles ejecuta operaciones en distintas áreas sin ampliar permisos indebidamente en otras.
  - CA-036: La indisponibilidad de un módulo no bloquea las operaciones independientes de los demás.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-030 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-005.md ; completadas.md -->
### [ ] [TAREA-F6-030] Crear los microservicios administrativos y financieros con separación por responsabilidades
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
| Criterio | Dictamen | Motivo |
|---|---|---|
| CA-053 Dirección/Secretaría compartido, permisos diferenciados y sin duplicar entidades | Parcial | servicio/roles/carpeta existen; no hay ACL y la acción de inicialización no está autorizada en ROLE_PERMISSIONS. |
| CA-054 módulos financieros con separación interna | Parcial | funciones por dominio, pero un Code.gs, un dispatcher y una fuente de datos común. |
| CA-055 carpetas sin duplicados | Parcial | comprobación getFoldersByName; sin lock ni reconciliación de duplicados existentes. |
| CA-056 documentos asociados a área/subárea | No cumple | cargas de comprobantes y RRHH se guardan en carpetas genéricas fuera de la jerarquía. |
| CA-057 acceso restringido | No cumple | ANYONE_WITH_LINK y ausencia de ACL por carpeta/rol. |
| CA-058 referencias factura/cobro/recibo | No cumple | reciboCajaId opcional sin validación y recibo no generado como PDF. |
| CA-059 nuevas subáreas configurables | No cumple | carpetas/roles/actions hardcodeados. |
| CA-060 indisponibilidad de un módulo no bloquea otros | No cumple | un único servicio y ejecución; sin aislamiento ni pruebas de fallos. |
| CA-148 múltiples roles desde una identidad | Parcial | hay catálogo/ámbitos, pero no se convierten en roles activos de sesión. |
| CA-149 permisos de subárea no se extienden | No cumple | la autorización contable no evalúa roles/subáreas activas independientes. |
| CA-150 trazabilidad con responsabilidades múltiples | No cumple | pagos/facturas no registran actor/rol/contexto verificados. |
- **Origen del Hallazgo:** F6-008 / Reestructuración de servicios
- **Prioridad:** P1
- **Estado:** Pendiente
- **Severidad/Clasificación:** Alta (Reestructuración de servicios)
- **Archivos Involucrados:** Dirección, Secretaría, Contabilidad, Cobros, Facturación, Recibos, Inventarios, Recursos Humanos, Planillas y módulos administrativos relacionados.
- **Descripción del Alcance:**
  A. Microservicio compartido de Dirección y Secretaría:
  Dirección y Secretaría podrán compartir un mismo microservicio y spreadsheet cuando las operaciones y los datos institucionales sean comunes, sin que esto implique conceder a ambos roles los mismos permisos.

  Requisitos funcionales:
  - Mantener un microservicio compartido para las funciones de Dirección y Secretaría.
  - Permitir que ambos roles utilicen el mismo spreadsheet cuando corresponda.
  - Crear carpetas de Drive separadas para Dirección y Secretaría.
  - Crear carpetas compartidas únicamente para documentos que deban ser accesibles a ambos roles.
  - Aplicar permisos por usuario, rol, área, módulo y operación.
  - Mantener las funciones institucionales de gestión de estudiantes, expedientes, matrículas, traslados, retiros, reingresos, graduaciones y demás procesos administrativos.
  - Evitar duplicar estudiantes, expedientes o matrículas por el hecho de que diferentes usuarios consulten o actualicen los mismos datos.
  - Permitir que una persona autorizada desempeñe simultáneamente funciones de Secretaría, Dirección u otras áreas, sin duplicar su identidad institucional.
  - Permitir que las operaciones autorizadas de Secretaría se extiendan a otras áreas, como Cobros o Facturación, cuando el usuario tenga asignadas las responsabilidades correspondientes.
  - Mantener registros de auditoría que permitan identificar al usuario, el rol o contexto operativo utilizado y la operación ejecutada.

  B. Microservicio financiero-administrativo:
  Contabilidad, Cobros, Facturación, Recibos, Inventarios, Recursos Humanos y Planillas podrán compartir un mismo microservicio, con módulos internos independientes y permisos específicos.

  1. Crear un microservicio financiero-administrativo que pueda gestionar: Contabilidad, Cobros y cuentas por cobrar, Facturación, Recibos, Cuentas por pagar, Inventarios, Bancos y conciliaciones, Recursos Humanos, Planillas y nómina, Acciones de personal, Contratos, permisos, ausencias y evaluaciones laborales, y Nuevas subáreas que se incorporen posteriormente.
  2. Organizar los módulos mediante componentes independientes, cada uno con sus operaciones, validaciones, permisos y registros.
  3. Permitir el intercambio de información cuando exista una relación funcional legítima. Por ejemplo, un cobro debe poder asociarse con su factura y recibo sin generar copias independientes e inconsistentes de la misma transacción.
  4. Mantener controles de acceso específicos por rol, área, módulo y operación. Tener acceso al microservicio no debe conceder automáticamente acceso a toda la información financiera o laboral.
  5. Separar los documentos de Recursos Humanos de los documentos contables y financieros.
  6. Evitar que los documentos laborales, las planillas y los datos financieros queden expuestos mediante carpetas raíz o permisos excesivamente amplios.
  7. Permitir que un usuario tenga responsabilidades en varias subáreas. Por ejemplo, una persona puede ser docente, contador y encargado de cafetería, con permisos diferenciados para cada función.
  8. Permitir que una secretaria autorizada realice cobros en efectivo y emita facturas sin tener que crear una segunda cuenta de usuario.
  9. Registrar cada operación con el usuario y el contexto de autorización correspondiente, sin asumir que todas las operaciones realizadas por una misma persona pertenecen a su rol principal.
  10. Permitir incorporar nuevas subáreas mediante configuración, sin reconstruir el microservicio.

  Estructura inicial de Google Drive:
  - `Administracion_Financiera/`
    - `Contabilidad/`
      - `Facturacion/`
      - `Cuentas_por_Cobrar/`
      - `Cuentas_por_Pagar/`
      - `Recibos/`
      - `Inventarios/`
      - `Bancos_y_Conciliaciones/`
      - `Reportes/`
      - `Otros_Modulos/`
    - `Recursos_Humanos/`
      - `Expedientes_Laborales/`
      - `Planillas/`
      - `Acciones_de_Personal/`
      - `Contratos/`
      - `Permisos_y_Ausencias/`
      - `Evaluaciones/`

  La estructura deberá generarse automáticamente al inicializar el servicio. Las nuevas subáreas se incorporarán mediante configuración, sin duplicar carpetas existentes ni reconstruir las que ya contienen documentos.
- **Criterios de Aceptación:**
  - CA-053: Dirección y Secretaría operan mediante el microservicio compartido, con permisos diferenciados y sin duplicación de entidades.
  - CA-054: Los módulos financieros y administrativos funcionan dentro del microservicio compartido con separación interna de responsabilidades.
  - CA-055: La estructura de carpetas se crea sin duplicar carpetas existentes.
  - CA-056: Cada documento queda asociado con su área y subárea.
  - CA-057: Un usuario sin autorización no puede consultar ni modificar información restringida.
  - CA-058: Facturas, cobros y recibos mantienen referencias consistentes.
  - CA-059: Las nuevas subáreas pueden incorporarse mediante configuración.
  - CA-060: La indisponibilidad de un módulo no bloquea las operaciones independientes de los demás.
  - CA-148: Un usuario con varios roles puede ejecutar operaciones autorizadas en distintas áreas desde una sola identidad institucional.
  - CA-149: Los permisos de una subárea no se extienden automáticamente a las demás.
  - CA-150: Los documentos y las transacciones conservan su trazabilidad al ser utilizados por usuarios con distintas responsabilidades.

---

<!-- ID: TASK-159 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-159] Materialización automática de recargos por mora y administración de morosidad
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección B (B.3) y Sección J (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Recaudación, incentivo de pronto pago y gestión de morosidad)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `RecargosMoras`
  - `CargosEstudiante`
  - `TarifasPlanPago`
  - `js/accounting.js`
- **Dependencias Expuestas:** `RecargosMoras`, `CargosEstudiante`, `getStudentAccountStatement`
- **Descripción del Alcance:**
  `calculateLateFeesForAccount` calcula recargos proyectados en memoria, pero no los materializa automáticamente como cargos exigibles en `CargosEstudiante`.
  Requerimientos Funcionales Detallados:
  1. Implementar `applyLateFeesBatch` en `backend/accounting-service/Code.gs`.
  2. Permitir configurar reglas por concepto, nivel educativo, grado, año lectivo, días de gracia, porcentaje o cantidad fija, límite máximo y frecuencia de aplicación.
  3. Admitir modalidades parametrizables: recargo único tras vencimiento, porcentual, fijo, periódico o escalonado por antigüedad de deuda.
  4. Crear cargos individuales de mora (`CRG-MORA-...`) vinculados al cargo original.
  5. Registrar fecha de vencimiento original, días de atraso, regla aplicada, base de cálculo, porcentaje e importe generado.
  6. Impedir la duplicación de recargos para un mismo período o mes de cálculo.
  7. Permitir suspender, exonerar o revertir recargos mediante autorización documentada de Dirección.
  8. Incorporar una vista de simulación previa antes de materializar recargos masivos.
  9. Mostrar por separado capital original, recargos acumulados y total adeudado.
  10. Integrar los recargos con los estados de cuenta, reportes de morosidad y distribución de pagos.
- **Criterios de Aceptación:**
  - Un cargo vencido genera el recargo correspondiente una vez agotados los días de gracia.
  - Un cargo pagado dentro del período de gracia no genera recargo por mora.
  - La ejecución repetida no duplica recargos sobre el mismo cargo y período.
  - Los recargos quedan asentados permanentemente en `CargosEstudiante`.
  - Los pagos pueden aplicarse a capital y mora según la política de amortización configurada.
  - Las exoneraciones de mora conservan el historial del importe original y el usuario autorizador.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6795-6828; clave TASK-160; asignación única: Contabilidad -->

---

<!-- ID: TASK-160 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-160] Desarrollo de la consola administrativa de cobranza, caja y revisión de comprobantes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección E (Brecha E.5) y Sección J (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Operatividad de la tesorería escolar y productividad contable)
- **Archivos Involucrados:**
  - `dashboard-contabilidad.html`
  - `js/accounting.js`
  - `backend/accounting-service/Code.gs`
  - `ComprobantesPago`
  - `CargosEstudiante`
  - `PagosAbonos`
- **Dependencias Expuestas:** `dashboard-contabilidad.html`, `js/accounting.js`, `ComprobantesPago`, `reviewPaymentVoucher`
- **Descripción del Alcance:**
  Las secciones `cobrar` y `comprobantes` carecen de una interfaz administrativa completa en `dashboard-contabilidad.html`. La funcionalidad de backend no está aprovechada mediante una consola interactiva.
  Requerimientos Funcionales Detallados:
  1. Panel principal de cobranza con indicadores actualizados: total facturado, total recaudado, total pendiente, total vencido, total en revisión, total de pagos parciales, saldos a favor y cantidad de estudiantes morosos.
  2. Bandeja de comprobantes: listar comprobantes pendientes mostrando estudiante, tutor, fecha, importe, método, banco, referencia, desglose multihijo y estados `Pendiente`, `Aprobado`, `Rechazado`.
  3. Filtros avanzados: por estudiante, tutor, grado, sección, fecha, importe, banco, referencia, estado y año lectivo.
  4. Revisión documental: visor integrado con ampliación y rotación, datos del pago junto al documento, controles de aprobación/rechazo, motivo obligatorio de rechazo y detección de referencias repetidas.
