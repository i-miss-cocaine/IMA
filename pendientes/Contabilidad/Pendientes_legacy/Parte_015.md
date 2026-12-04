- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Recuperación de cuentas por cobrar a empleados y consistencia de amortizaciones)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `requestEmployeeLoanAdvance`
  - `approveEmployeeLoanAdvance`
  - `getLoanAmortizationSchedule`
  - `AnticiposPrestamosEmpleado`
  - `calculatePayrollPeriod`
  - `updatePayrollPeriodStatus`
- **Dependencias Expuestas:** `AnticiposPrestamosEmpleado`, `PlanillasNomenclatura`, `F17-Task02`, `F17-Task07`
- **Descripción del Alcance:**
  La plataforma registra anticipos y préstamos, genera tablas de amortización y calcula cuotas, pero no integra automáticamente esas cuotas en la planilla ni actualiza el saldo pendiente en `AnticiposPrestamosEmpleado` después del cierre formal.
  Requerimientos Funcionales Detallados:
  1. Integración automática de cuotas en nómina:
     - Recuperar las obligaciones aprobadas y vigentes de cada empleado en `AnticiposPrestamosEmpleado`.
     - Identificar la cuota correspondiente al período de la planilla e incorporarla automáticamente en `otrasDeducciones` sin captura manual.
     - Distinguir entre anticipos de salario (recuperables en 1 cuota) y préstamos institucionales (amortizables en N cuotas).
     - Validar que el descuento de la cuota nunca exceda el `SaldoPendiente` de la obligación ni deje un salario neto negativo.
  2. Actualización de saldos al cierre:
     - Actualizar la amortización (reducir `SaldoPendiente` e incrementar cuotas pagadas) única y exclusivamente cuando la planilla alcance el estado `Cerrada` o `Aprobada`.
     - Un cálculo preliminar (`Calculada`) no debe reducir el saldo de la obligación.
     - Si una planilla se anula o revierte, restituir automáticamente el saldo pendiente o registrar el reverso compensatorio.
     - Evitar que un mismo préstamo genere dos descuentos dentro del mismo período de pago.
     - Permitir suspender, renegociar o liquidar anticipadamente una obligación mediante autorización documentada.
- **Criterios de Aceptación:**
  - La cuota aprobada de un préstamo se incorpora automáticamente en la nómina del empleado.
  - El saldo del préstamo en `AnticiposPrestamosEmpleado` permanece intacto mientras la planilla esté en estado preliminar `Calculada`.
  - Al cerrar la planilla, el saldo pendiente disminuye exactamente por el valor de la cuota y se actualiza el número de cuotas restantes.
  - La última cuota de amortización ajusta el saldo restante a exactamente 0.00 marcando el préstamo como `Liquidado`.
  - Reintentar o recalcular la planilla no genera deducciones dobles del mismo préstamo.
  - La anulación de una planilla restituye el saldo del préstamo con auditoría inmutable.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7314-7350; clave TASK-175; asignación única: Contabilidad -->

---

<!-- ID: TASK-175 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-175] Implementar un catálogo dinámico de conceptos salariales, reglas de cálculo y ajustes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección B (B.2) y Sección G (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Flexibilidad salarial, parametrización de ingresos/deducciones y reglas de negocio)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `PlanillasNomenclatura`
  - `PoliticasFiscales`
  - `dashboard-recursos-humanos.html`
  - `dashboard-contabilidad.html`
  - Nueva hoja `CatalogoConceptosPlanilla`
- **Dependencias Expuestas:** `PlanillasNomenclatura`, `PoliticasFiscales`, `AsientosContables`, `F17-Task01`, `F17-Task03`, `F17-Task04`
- **Descripción del Alcance:**
  `PlanillasNomenclatura` contiene conceptos salariales definidos mediante columnas fijas rígidas. No permite administrar adecuadamente conceptos nuevos, bonificaciones personalizadas, comisiones, deducciones voluntarias ni reglas de cálculo dinámicas.
  Requerimientos Funcionales Detallados:
  1. Catálogo administrable de conceptos de nómina:
     - Crear la entidad y hoja `CatalogoConceptosPlanilla` para crear, editar, activar y desactivar conceptos salariales.
     - Clasificación por categorías: Ingresos ordinarios, Horas extras, Bonificaciones fijas/variables, Comisiones, Incentivos, Deducciones legales, Deducciones voluntarias, Aportaciones patronales, Beneficios y Ajustes extraordinarios.
     - Atributos por concepto: código único, nombre, descripción, naturaleza contable (Debe/Haber), tipo de cálculo (Fijo, Porcentaje, Proporcional, Fórmula), base de cálculo, frecuencia, vigencia, tratamiento tributario ISR (gravado/exento), tratamiento seguridad social IHSS/RAP (cotizable/no cotizable), cuenta contable asociada y visibilidad en boleta de pago.
  2. Secuenciación y reglas de cálculo:
     - Permitir conceptos recurrentes y conceptos de aplicación única.
     - Asignación por empleado individual, por departamento, por cargo o por estructura salarial.
     - Establecer orden o prioridad de cálculo cuando un concepto dependa del resultado de otro.
     - Validar que no existan fórmulas circulares ni referencias a conceptos inexistentes.
     - Conservar el histórico de reglas y evitar que una modificación futura altere planillas históricas cerradas.
- **Criterios de Aceptación:**
  - Se pueden crear y administrar conceptos salariales dinámicos desde la interfaz sin alterar la estructura fija de Sheets.
  - Una bonificación configurada se aplica únicamente a los colaboradores que cumplan las condiciones de elegibilidad.
  - Un concepto configurado como costo patronal se incorpora al asiento contable sin reducir el salario neto del empleado.
  - Los conceptos marcados como no visibles en boleta se procesan para contabilidad sin exponerse al trabajador.
  - Se vincula cada concepto con su respectiva cuenta contable para el asiento automático.
  - Se bloquean fórmulas con dependencias circulares o parámetros incompletos.
  - Desactivar un concepto no altera los registros de planillas cerradas.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7384-7420; clave TASK-177; asignación única: Contabilidad -->

---

<!-- ID: TASK-177 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-177] Implementar la generación masiva y distribución segura de comprobantes de pago
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección B (B.6) y Sección G (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Entrega de comprobantes de pago, privacidad salarial y comunicación al personal)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`generatePayrollReceiptPDF`, `getStaffPayrollReceipt`)
  - `BoletasPago`
  - `PlanillasNomenclatura`
  - `backend/user-service/Code.gs`
  - Portal de autoservicio del empleado
- **Dependencias Expuestas:** `generatePayrollReceiptPDF`, `BoletasPago`, `sendMultiChannelNotification`, Google Drive
- **Descripción del Alcance:**
  La generación individual de boletas PDF está implementada y verificada, pero no existe un flujo de distribución masiva que permita generar y enviar las boletas de pago a toda la planilla de colaboradores de forma controlada y segura.
  Requerimientos Funcionales Detallados:
  1. Generación y distribución en lote:
     - Seleccionar una planilla en estado `Cerrada` y generar en lote todas las boletas de pago en PDF membretado.
     - Enviar los comprobantes por correo electrónico a la dirección institucional de cada empleado registrado en `Usuarios`.
     - Mostrar vista previa de cantidad de boletas, empleados con correo válido e incidencias por correos faltantes antes del envío masivo.
     - Envío individualizado estricto: garantizar que ningún colaborador reciba la boleta de otro empleado.
  2. Seguridad y privacidad del contenido:
     - Prohibir incluir salarios o datos financieros sensibles en el asunto o cuerpo abierto del correo electrónico.
     - Enlace seguro protegido por token de sesión o archivo PDF adjunto con clave.
     - Registrar estado de distribución de cada comprobante: `Pendiente`, `Enviado`, `Fallido`, `Reintentable`.
     - Permitir reintentar únicamente los envíos que hayan fallado sin duplicar los correos ya entregados exitosamente.
     - Mantener la disponibilidad permanente de descarga histórica de la boleta desde el portal de autoservicio (`getEmployeeSelfServicePortal`).
     - Bloquear la distribución masiva si la planilla no ha sido aprobada y cerrada formalmente.
- **Criterios de Aceptación:**
  - Se pueden generar y despachar todas las boletas de una planilla cerrada con una sola acción administrativa.
  - Cada colaborador recibe exclusivamente su propia boleta de pago.
  - Los empleados sin correo institucional válido quedan listados como incidencias a resolver.
  - Un fallo de conexión en el servidor de correo permite reintentar solo los envíos pendientes sin duplicados.
  - El sistema impide despachar boletas de planillas que permanezcan en estado preliminar `Calculada`.
  - La boleta continúa accesible y descargable desde el portal de autoservicio del empleado.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7421-7456; clave TASK-178; asignación única: Contabilidad -->

---

<!-- ID: TASK-178 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-178] Incorporar exportación bancaria para dispersión masiva de salarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección G y Sección H (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Eficiencia en tesorería escolar, pagos ACH y automatización bancaria)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `PlanillasNomenclatura`
  - `ContratosLaborales`
  - `ExpedientesLaborales`
  - `AsientosContables`
  - `dashboard-contabilidad.html`
- **Dependencias Expuestas:** `PlanillasNomenclatura`, `ExpedientesLaborales`, Datos bancarios de empleados
- **Descripción del Alcance:**
  No existe una función de exportación bancaria que permita preparar y generar archivos estructurados de pago masivo (formato ACH o transferencias interbancarias de Honduras) a partir de una planilla aprobada y cerrada.
  Requerimientos Funcionales Detallados:
  1. Generador de archivos de dispersión de fondos:
     - Seleccionar una planilla en estado `Cerrada` y preparar el archivo de dispersión bancaria para su carga en banca corporativa.
     - Recuperar los salarios netos aprobados y los datos bancarios validados del empleado (banco destino, número de cuenta, tipo de cuenta, DNI/RTN).
     - Formatos estructurados configurables según el banco receptor (ej. BAC Credomatic, Banco Ficohsa, Banco Atlántida o formato estándar ACH).
     - Validación previa: identificar y separar empleados con cuentas bancarias incompletas o inválidas antes de generar el archivo.
  2. Control de tesorería y seguridad:
     - Resumen previo: cantidad de transferencias, importe total a dispersar y empleados excluidos.
     - Evitar que una misma planilla genere archivos de pago duplicados sin una advertencia explícita al operador.
     - Auditoría estricta: registrar quién generó el archivo, timestamp y hash del contenido para conciliar con el extracto bancario.
     - Protección de datos bancarios: limitar la exportación y visualización a roles autorizados (`Contador`, `Director`, `Administrador`).
     - Diferenciar claramente la generación del archivo plano de la confirmación efectiva de las transferencias.
- **Criterios de Aceptación:**
  - La sumatoria de las transferencias del archivo bancario generado coincide exactamente con el total neto de la planilla cerrada.
  - Los colaboradores con datos de cuenta bancaria incompletos se excluyen y se presentan en un reporte de incidencias.
  - El archivo generado respeta las especificaciones técnicas del formato bancario seleccionado.
  - Se bloquea la generación duplicada accidental del mismo lote de pago bancario.
  - Los datos bancarios y salarios netos permanecen estrictamente protegidos bajo permisos RBAC.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7457-7488; clave TASK-179; asignación única: Contabilidad -->

---

<!-- ID: TASK-179 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-179] Integrar correctamente las obligaciones patronales con la contabilidad por partida doble
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección B (B.7), Sección E y Sección G (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Consistencia contable, balance por partida doble y provisiones laborales)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`updatePayrollPeriodStatus`, `recordAccountingJournalEntry`)
  - `AsientosContables`
  - `PlanillasNomenclatura`
  - `dashboard-contabilidad.html`
- **Dependencias Expuestas:** `recordAccountingJournalEntry`, `AsientosContables`, `PlanillasNomenclatura`, `F17-Task03`, `F17-Task07`
- **Descripción del Alcance:**
  La integración contable actual asienta únicamente salarios brutos (5101), deducciones obreras (2101) y neto por pagar (1101). Al incorporar aportaciones patronales de ley (IHSS, RAP, INFOP) y nuevos conceptos salariales, la integración debe ampliarse para contabilizar el costo patronal institucional completo sin desbalancear la partida doble.
  Requerimientos Funcionales Detallados:
  1. Asiento contable integral de nómina:
     - Conservar el asiento equilibrado existente ampliándolo con líneas contables para aportaciones patronales.
     - Cuentas de Gasto (Debe): Salarios ordinarios (5101), Horas extras y recargos (5102), Aportaciones patronales IHSS (5103), Aportaciones patronales RAP (5104), Aporte patronal INFOP (5105).
     - Cuentas de Pasivo por Pagar (Haber): Retenciones obreras IHSS por pagar (2101), Retenciones obreras RAP por pagar (2102), Retenciones ISR por pagar (2103), Obligaciones patronales IHSS por pagar (2104), Obligaciones patronales RAP por pagar (2105), INFOP por pagar (2106), Préstamos y anticipos por cobrar (1105 - acreditación de saldo), y Sueldos netos por pagar / Bancos (1101).
  2. Verificación de balance y trazabilidad:
     - Validar que la sumatoria total del Debe sea idéntica a la sumatoria del Haber (`Math.abs(totalDebe - totalHaber) <= 0.01`).
     - Vincular el identificador del asiento contable generado (`AST-...`) con el `planillaId` en `PlanillasNomenclatura`.
     - Evitar generar asientos contables duplicados ante reintentos o consultas de estado de la planilla.
     - Manejo de correcciones: si una planilla cerrada se rectifica, generar un asiento de ajuste contable compensatorio documentado sin alterar el asiento original.
- **Criterios de Aceptación:**
  - El asiento contable generado refleja el gasto laboral completo (salarios brutos + aportes patronales) equilibrado contra pasivos y bancos.
  - La sumatoria de débitos y créditos coincide con una tolerancia máxima de 0.01 Lempiras.
  - Las obligaciones patronales incrementan el gasto institucional y no reducen el salario neto de los colaboradores.
