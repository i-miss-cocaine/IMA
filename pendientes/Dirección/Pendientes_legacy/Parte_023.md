- **Dependencias Expuestas:** assignTeacherToAcademicArea, DocentesAreasAcademicas, CoordinacionesArea
- **Descripción del Alcance:** Cuando cambien fechas, tipo de vinculación o coordinación, cerrar la asignación anterior y crear una nueva versión vinculada, sin sobrescribir los datos históricos.
- **Criterios de Aceptación:** Las rotaciones conservan registros anteriores inmutables; consultas históricas reconstruyen titularidad y vigencias; no existen asignaciones activas duplicadas.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-019 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-019] Calcular nómina por intervalos cuando cambian contratos dentro del período
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-019
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculatePayrollPeriod, ContratosLaborales, ExpedientesLaborales, PlanillasNomenclatura
- **Descripción del Alcance:** Diferenciar contratos realmente superpuestos de contratos sucesivos no superpuestos. Calcular cada intervalo del período con su salario, jornada y condiciones vigentes y sumar los importes proporcionales.
- **Criterios de Aceptación:** Un cambio salarial a mitad de mes aplica ambos salarios por sus días; contratos superpuestos siguen generando incidencia; no se excluyen contratos sucesivos válidos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-020 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-020] Integrar el tratamiento remunerativo de incapacidades médicas en nómina
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-020
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculatePayrollPeriod, IncapacidadesMedicas, PlanillasNomenclatura, incUpdates
- **Descripción del Alcance:** Calcular y registrar el tratamiento salarial/subsidio aplicable a incapacidades aprobadas por IHSS. No marcar una incapacidad como procesada si no se ha aplicado el importe o tratamiento correspondiente.
- **Criterios de Aceptación:** Las incapacidades no se descuentan como ausencias injustificadas; los importes se calculan con reglas vigentes; cada registro se procesa una sola vez y conserva su referencia de origen.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-075 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-075] Incorporar todas las dimensiones de partición en el catálogo y en su clave de resolución
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-075 (TASK-046 / F23-Task03)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; esquema CatalogoSpreadsheets
- **Dependencias Expuestas:** dominioArea, anoLectivo, departamento, servicio, cuenta propietaria, tipo de información y área de responsabilidad.
- **Descripción del Alcance:** Ampliar el modelo y la clave de búsqueda para resolver particiones por dominio, ciclo lectivo, departamento, área, servicio, tipo de información y cuenta propietaria, con reglas explícitas de precedencia y unicidad.
- **Criterios de Aceptación:** Dos fuentes con mismo dominio/año y diferente departamento/servicio se resuelven por contexto sin colisión; las claves únicas y reglas de fallback están documentadas; el catálogo conserva propietario y servicio responsable.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-129 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-129] Unificar matrícula y rematrícula con cargos financieros por periodo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-129 (REQ-EXP-009).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; `backend/accounting-service/Code.gs`; `js/secretary.js`.
- **Dependencias Expuestas:** `convertAdmissionToStudent`, `registerStudentEnrollment`, `createStudentEnrollment`, `renewStudentEnrollment`, `Matriculas`, `CargosEstudiante`.
- **Descripción del Alcance:** Existen dos flujos distintos: la conversión de admisión llama a `registerStudentEnrollment` y genera cargos, mientras `createStudentEnrollment`/`renewStudentEnrollment` crea la matrícula con bloqueo e idempotencia pero no genera ni vincula el cargo del periodo. El control de duplicados del flujo antiguo usa estudiante+concepto, sin periodo como clave explícita. Unificar los flujos y asociar cada matrícula con sus cargos del mismo periodo lectivo.
- **Criterios de Aceptación:** Matrícula inicial y rematrícula generan una sola matrícula por estudiante/periodo y los cargos correspondientes; clave única por estudiante+periodo+concepto; las operaciones repetidas son idempotentes; becas, descuentos y exoneraciones se aplican según vigencia; historial por periodo permanece consultable; pruebas de reintento y concurrencia.

- **Ampliación C1.33 / FASE2-05 (2026-11-05):** `registerStudentEnrollment` (Academic, 12670) no adquiere LockService ni reserva una clave idempotente. Primero actualiza/añade la fila de `Matriculas` y después añade cargos a `CargosEstudiante` mediante escrituras separadas, sin rollback ni estado recuperable si falla una escritura intermedia. `existingCargos` se lee una sola vez antes del bucle y no se actualiza tras cada alta, por lo que conceptos repetidos en el mismo payload pueden superar la deduplicación local. La ruta nueva `createStudentEnrollment` sí bloquea, pero admite `skipLock`; doPost solo lo elimina cuando `isInternalCall` es falso y no acredita que esa bandera provenga de una llamada interna autenticada.
- **Criterios adicionales:** unificar ambas rutas en una operación atómica o con saga/reanudación explícita; bloquear la lectura-verificación-escritura de matrícula y cargos; reservar clave idempotente por estudiante+periodo+concepto; evitar duplicados dentro del mismo lote; no aceptar banderas de omisión de lock desde payload externo; reconciliar fallos parciales sin duplicar matrícula ni cargos.

- **Avance C1.681:** configuración institucional por año/grado con modos MANUAL, MATRICULA_ONLY y ALL_ACTIVE_TARIFFS, panel de Contabilidad y contrato CI PASS.
- **Avance C1.682:** ACADEMIC consume la política desde registerStudentEnrollment, createStudentEnrollment y renewStudentEnrollment; MANUAL conserva la ruta explícita, MATRICULA_ONLY genera la tarifa seleccionada y ALL_ACTIVE_TARIFFS genera las tarifas activas válidas. Clave idempotente estudiante+periodo+concepto, lock compartido por las rutas, journal de compensación, reintento que reconcilia cargos ausentes, descuentos/becas aprobados dentro de vigencia y exoneración por saldo cero. La conversión de admisión mantiene referencia del cargo aunque el esquema tenga Observaciones y ClaveUnicaDedupe; el historial expone periodo desde la clave.
- **Verificación:** contrato de integración ACADEMIC y regresiones de matrícula/historial/admisión/ACCOUNTING; Department Scope CI 43417167222 SUCCESS (Node.js 24.22.2; sintaxis de servicios PASS). Mock local Node.js 22.16.0 PASS para modos, dedupe, compensación y beneficios; no hubo despliegue ni lectura/escritura de datos reales.
- **Limitación:** TarifasPlanPago continúa sin InstitutionID, antecedente ya documentado en C1.681; la integración filtra por año/grado y por política institucional, pero no afirma aislamiento institucional del catálogo de tarifas. BETA-FUNC-057 valida la configuración real en despliegue.
- **Estado:** Pendiente.

---

<!-- ID: AUD-NG-132 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-132] Corregir el motor de cargos mensuales y su deduplicación por periodo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-132 (REQ-EXP-010).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`; pruebas de generación de cargos.
- **Dependencias Expuestas:** `previewBatchMonthlyCharges`, `generateBatchMonthlyCharges`, `Matriculas`, `CargosEstudiante`, tarifas y conceptos.
- **Descripción del Alcance:** El preview interpreta columnas de `Matriculas` con índices que no corresponden al esquema escrito por `registerStudentEnrollment`/`createStudentEnrollment` (grado, sección, periodo, tipo, estado, beca y observaciones). Además, la deduplicación añade claves genéricas estudiante+concepto y estudiante+mes+año, bloqueando periodos futuros o conceptos distintos del mismo mes. Cuando no encuentra tarifa, aplica un monto fijo de 1200 en vez de reportar falta de configuración. Corregir el mapeo por encabezados y usar una única clave estudiante+concepto+mes+año; no inventar tarifas.
- **Criterios de Aceptación:** El preview usa campos correctos; puede generar el mismo concepto para meses distintos y varios conceptos para un mismo mes; no duplica el mismo concepto/periodo; tarifa faltante produce error/pendiente sin cargo; pruebas con varios grados, secciones, años y conceptos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-140 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-140] Vincular autoservicio, asistencia y recibos de nómina a la identidad verificada
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-140 (REQ-EXP-014).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `getEmployeeSelfServicePortal`, `recordStaffCheckIn`, `getStaffAttendanceLogs`, `generatePayrollReceiptPDF`, `_verifiedUserId`, `_verifiedRole`.
- **Descripción del Alcance:** El autoservicio confía en `authRole` y `authUserId` del cliente; el registro de asistencia acepta `empleadoId` y horario esperado desde payload; el empleado puede consultar logs sin indicar empleadoId y obtener registros globales; la generación de recibo acepta empleadoId arbitrario y devuelve una URL de PDF no generada.
- **Criterios de Aceptación:** Empleado usa siempre `_verifiedUserId`; el horario esperado proviene de contrato/horario autorizado; solo RRHH/roles autorizados registran asistencia de terceros; el empleado solo consulta su asistencia/boleta; PDF real y privado; pruebas IDOR y suplantación.
- **Avance C1.672:** el portal integra listado de períodos y descarga/recuperación de boletas PDF privadas. Empleado y RecursosHumanos consultan mediante getStaffPayrollReceipt con identidad firmada y ownership/ámbito; el cliente usa getPayrollReceiptPDFFile/generatePayrollReceiptPDF y descarga Base64 como Blob. Contrato ACCOUNTING PASS en CI run 43359254980.
- **Avance C1.673:** el autoservicio incorpora la pestaña Mi Asistencia. El cliente resuelve effectiveUserId desde getEmployeeSelfServicePortal y consulta getStaffAttendanceLogs para ese empleado; harness aislado de identidad/render/vacío/error/XSS PASS. Commits f54fb207 y c149f321.
- **Verificación C1.676/C1.677:** GitHub Actions Department Scope run 43364730161 (Node.js 24.22.2) ejecutó el contrato ACCOUNTING completo, incluidos autoservicio, identidad, asistencia, PDF y cliente; todos los 19 pasos SUCCESS. El run Task-Service 43364715823 (Node.js 22.23.4) también SUCCESS. La suite completa del repositorio no pudo ejecutarse en el CLI local por DNS; la evidencia CI sí cubre los contratos Node aplicables.
- **Estado:** Pendiente.

---

<!-- ID: T-UX-12 | Fuentes: completadas.md -->
### [ ] [T-UX-12] Consolidar los paneles de control por rol y departamento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 2)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/student.js`, `js/teacher.js`, `js/accounting.js`
- **Dependencias Expuestas:** Paneles de estudiantes, docentes, dirección, recursos humanos y contabilidad; servicios de datos y permisos asociados.
- **Descripción del Alcance:**
  1. Definir el contenido funcional de cada panel según las responsabilidades reales del rol.
  2. Mostrar información prioritaria, tareas pendientes, avisos y accesos frecuentes.
  3. Diferenciar los indicadores de resumen de las listas operativas.
  4. Evitar mostrar datos irrelevantes, duplicados o desactualizados como si fueran actuales.
  5. Permitir acceso directo a las tareas que requieren atención.
  6. Respetar permisos tanto en la interfaz como en los servicios.
- **Criterios de Aceptación:**
  - Cada rol existente tiene un panel definido y comprobado.
  - Los indicadores corresponden al contexto, período y usuario correctos.
  - Los datos no disponibles se distinguen de los valores cero.
  - Los accesos conducen a operaciones reales.
  - Las acciones visibles respetan los permisos efectivos.
- **Estado:** Pendiente

---

<!-- ID: T-UX-15 | Fuentes: completadas.md -->
### [ ] [T-UX-15] Implementar filtros avanzados, vistas guardadas y paginación coherente
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 5)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Tablas, listas, filtros, ordenamiento, paginación y preferencias de usuario.
- **Descripción del Alcance:**
  1. Permitir filtrar registros mediante campos pertinentes a cada módulo.
  2. Combinar varios filtros con resultados predecibles.
  3. Mostrar los filtros activos y permitir eliminarlos.
  4. Mantener los filtros durante la paginación y la navegación al detalle.
  5. Guardar vistas reutilizables cuando exista una necesidad real.
  6. Diferenciar vistas personales de vistas compartidas.
- **Criterios de Aceptación:**
  - La combinación de filtros produce resultados correctos.
  - El usuario puede eliminar filtros individualmente y restablecer la consulta.
  - La paginación conserva los criterios activos.
  - El ordenamiento es coherente con los datos mostrados.
- **Estado:** Pendiente

---

<!-- ID: T-UX-25 | Fuentes: completadas.md -->
### [ ] [T-UX-25] Incorporar preferencias de usuario y personalización controlada de vistas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 20)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Paneles de control, vistas guardadas, menús, preferencias y almacenamiento de configuración por usuario.
- **Descripción del Alcance:**
  1. Permitir guardar preferencias útiles de visualización y consulta.
  2. Mantener los valores predeterminados definidos por la institución.
