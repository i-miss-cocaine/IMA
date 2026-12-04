- **Severidad:** Crítica. **Objetivo:** mantener trazabilidad de cambios de descripción, clasificación, ubicación, valor y estado de cada activo.
- **Acción ejecutable:** dejar de sobrescribir sin historial los campos patrimoniales; crear versiones/eventos de cambio con valor anterior/nuevo, actor, fecha y motivo; conservar identificador estable y permitir consulta de versiones.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `manageAssetItem`, `getAssetItems`, `ActivosPatrimoniales` y nueva estructura de historial/versionado.
- **Dependencias/riesgos:** custodia, depreciación, garantías, bajas y permisos; riesgo de pérdida de trazabilidad financiera o física.
- **Alcance:** historial de cambios patrimoniales; no duplicar la hoja maestra ni permitir editar versiones históricas.
- **Criterios de aceptación:** cada modificación genera evento/versionado; valores anteriores permanecen recuperables; actor/fecha/motivo obligatorios; cambios críticos requieren autorización; reportes pueden reconstruir el estado a una fecha.
- **Prioridad:** P0 (asignada por severidad crítica de AUD-NG-142). **Estado:** Pendiente. **Tipo:** nueva tarea derivada de hallazgo posterior.
- **Evidencia de cierre:** pendiente; AUD-NG-142 documenta sobrescritura de campos sin historial.

---

<!-- ID: F20-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK01] Implementar las funciones backend de reservas, incidencias y recursos digitales
- **Hallazgo de origen:** secciones A.2, B, E.1, F (PT-20-26, PT-20-32 y PT-20-40) y G P0.
- **Severidad:** Crítica. **Objetivo:** eliminar los errores ReferenceError y habilitar reservas, incidencias y recursos digitales.
- **Acción ejecutable:** implementar `reserveLibraryBook`, `getLibraryReservations`, `recordLibraryIncident`, `getLibraryIncidents`, `manageDigitalResource` y `getDigitalResources`; persistir en hojas específicas; validar ejemplar, usuario, estado, permisos y duplicados; mantener trazabilidad de cada operación.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `ROLE_PERMISSIONS`, `doPost`, `BibliotecaReservas`, `BibliotecaIncidencias`, `RecursosDigitalesBiblioteca`.
- **Dependencias/riesgos:** usuarios, catálogo/ejemplares, estado de circulación, permisos y acceso digital; riesgo de reservas duplicadas, incidencias huérfanas o exposición de recursos.
- **Alcance:** backend de las seis acciones; no asumir que estar declaradas en el router equivale a implementación.
- **Criterios de aceptación:** las seis funciones existen y se despachan; CRUD/consultas persisten correctamente; reserva respeta disponibilidad/lista de espera; incidencias actualizan condición del ejemplar; recursos digitales respetan permisos; errores se devuelven con contrato consistente.
- **Prioridad:** P0. **Estado:** Pendiente de revalidación.
- **Reconciliación:** TASK-023/F20-Task01 registra el plan de acción ejecutado y la implementación de las seis funciones, pero el registro no presenta resultado de prueba ni estado de cierre explícito. Verificar el código vigente y completar evidencia; no reimplementar a ciegas.
- **Evidencia de cierre:** pendiente; no se certifica el cierre solo por la anotación del plan ejecutado.

---

<!-- ID: F20-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK03] Normalizar el catálogo bibliográfico separando Obras y Ejemplares (FRBR/RDA)
- **Hallazgo de origen:** secciones B, C, D/F20-01..F20-05, E.3 y G P0.
- **Severidad:** Crítica. **Objetivo:** evitar duplicación de metadatos y separar la entidad intelectual de cada copia física.
- **Acción ejecutable:** mantener `BibliotecaCatalogoObras` como maestro de ISBN, título, autores, editorial, año y materias; vincular cada fila de `BibliotecaEjemplares` mediante `ObraID` y guardar solo atributos del ejemplar; migrar registros existentes y adaptar consultas/edición.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `manageBibliographicWork`, `getBibliographicWorks`, `manageLibraryBook`, `getLibraryBooks`, `BibliotecaCatalogoObras`, `BibliotecaEjemplares`, `js/accounting.js`.
- **Dependencias/riesgos:** ISBN, ejemplares, préstamos y reservas; riesgo de perder relaciones o alterar historial de circulación durante migración.
- **Alcance:** normalización relacional y migración; no borrar ni recrear ejemplares con préstamos activos.
- **Criterios de aceptación:** una obra puede tener múltiples ejemplares; metadatos se editan una sola vez; ejemplares conservan ID/ubicación/estado; préstamos mantienen sus referencias; ISBN duplicados se detectan según reglas; métricas agregan disponibilidad por obra.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-025/F20-Task03 registra la hoja de obras, endpoints y adaptación UI. Se conserva la evidencia histórica de implementación; esta iteración documental no reaudita código ni altera el estado.
- **Evidencia de cierre:** registro histórico TASK-025 y verificación global reportada de 188/188 pruebas y 23/23 pruebas; no se ejecutaron de nuevo aquí.

---

<!-- ID: F20-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK04] Configurar políticas de circulación, límites de préstamo y bloqueos por mora
- **Hallazgo de origen:** secciones C.2-C.3, D/F20-11, F (PT-20-17), E.4 y G P0.
- **Severidad:** Crítica. **Objetivo:** aplicar reglas de préstamo diferenciadas por rol y evitar sobrecupo o nuevos préstamos con mora activa.
- **Acción ejecutable:** parametrizar días, cuotas máximas y condiciones por rol/tipo de material en `BibliotecaPoliticasCirculacion`; validar préstamos activos y mora antes de autorizar; calcular vencimiento desde la política vigente.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `processLibraryLoan`, `BibliotecaPoliticasCirculacion`, `BibliotecaPrestamos`.
- **Dependencias/riesgos:** usuarios, rol vigente, préstamos, reservas y políticas por categoría; riesgo de bloquear usuarios incorrectamente o permitir cupos ilimitados.
- **Alcance:** políticas de circulación; no codificar cuotas rígidas dentro de la función.
- **Criterios de aceptación:** cuotas y plazos configurables/versionados; límites por rol aplicados en backend; mora activa bloquea nuevos préstamos; fecha de retorno calculada según política; cambios no alteran préstamos históricos.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-026/F20-Task04 registra `BibliotecaPoliticasCirculacion`, cuotas por rol y bloqueos `LOAN_LIMIT_EXCEEDED` / `ACTIVE_OVERDUE_BLOCK`. Se conserva la evidencia histórica; no se vuelve a ejecutar la suite en esta iteración.
- **Evidencia de cierre:** registro histórico TASK-026 y verificación global reportada de 188/188 y 23/23 pruebas; no reejecutadas aquí.

---

<!-- ID: F20-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK05] Implementar concurrencia e idempotencia en préstamos y reservas
- **Hallazgo de origen:** secciones B, D/F20-10/F20-12/F20-16, F (PT-20-24), E.4 y G P0.
- **Severidad:** Crítica. **Objetivo:** impedir que dos usuarios obtengan el mismo ejemplar o que un reintento cree préstamos/reservas duplicados.
- **Acción ejecutable:** proteger `processLibraryLoan` y `reserveLibraryBook` con `LockService.getScriptLock()`; volver a leer estado bajo lock; aplicar clave de idempotencia y transición de disponibilidad consistente.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `processLibraryLoan`, `reserveLibraryBook`, `BibliotecaPrestamos`, `BibliotecaReservas`.
- **Dependencias/riesgos:** F20-Task01, ejemplares, reservas, reintentos HTTP y estados de préstamo; riesgo de doble préstamo o reserva duplicada.
- **Alcance:** atomicidad de circulación; no mantener locks durante operaciones externas innecesarias.
- **Criterios de aceptación:** dos préstamos concurrentes del mismo ejemplar producen un único éxito; reintento idempotente devuelve resultado previo; reservas no duplicadas; el estado del ejemplar y el préstamo se actualizan coherentemente.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-027/F20-Task05 registra lock, relectura de estado y claves de idempotencia. Se conserva la evidencia histórica; no se declara nueva prueba.
- **Evidencia de cierre:** registro histórico TASK-027 y verificación global reportada de 188/188 y 23/23 pruebas; no reejecutadas aquí.

---

<!-- ID: F20-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK14] Implementar suite automatizada de pruebas y regresión integral de Biblioteca
- **Hallazgo de origen:** apartado G P0 Calidad y matriz F PT-20-01..PT-20-55; registro posterior TASK-028.
- **Severidad:** Crítica (calidad). **Objetivo:** verificar el comportamiento real del catálogo, circulación, reservas, incidencias, recursos digitales y permisos.
- **Acción ejecutable:** ampliar `runPhase20LibraryAndResourcesRegressionSuite` para cubrir PT-20-01..PT-20-55, incluyendo persistencia, reservas/listas de espera, daños, mora, límites, concurrencia, renovaciones, recursos digitales, OPAC, integración patrimonial y solicitudes de compra.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `backend/developer-service/Code.gs`, `tests/regression/academic-grading-suite.js`, `modular-dashboard-suite.js`.
- **Dependencias/riesgos:** F20-Task01..13, datos aislados, permisos y contratos API; riesgo de PASS superficial por mocks o cobertura parcial.
- **Alcance:** suite específica de biblioteca; reutilizar harness común y no duplicar infraestructura de pruebas.
- **Criterios de aceptación:** cobertura trazable de 55 escenarios; pruebas conductuales de persistencia/estados/permisos; concurrencia/idempotencia; errores negativos; evidencias reproducibles por caso; no marcar PASS por presencia de símbolos.
- **Prioridad:** P0 Calidad. **Estado:** Pendiente de ampliación.
- **Reconciliación:** TASK-028/F20-Task14 registra suite creada y 188/188 pruebas más 23/23 pruebas reportadas. Sin embargo, el mismo registro describe la batería F20 como PT20-01..PT20-14, mientras el informe enumera PT-20-01..PT-20-55. Conservar el antecedente, pero ampliar y mapear la cobertura completa antes de declarar la tarea cerrada.
- **Evidencia de cierre:** parcial/histórica; suite registrada, pero falta demostrar cobertura de los 55 escenarios del informe.

---

<!-- ID: F21-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK02] Blindar privacidad y aislamiento RBAC/ABAC de asignaciones de transporte
- **Hallazgo de origen:** secciones B, C.1.6, E/F21-31, G.2, I.1 y H P0.
- **Severidad:** Crítica. **Objetivo:** impedir que padres, estudiantes o conductores consulten rutas y ubicaciones de menores ajenos a su ámbito.
- **Acción ejecutable:** filtrar `getTransportAssignments` por usuario autenticado y relaciones familiares verificadas; limitar conductores a su ruta/viaje asignado; auditar intentos no autorizados; impedir consultas públicas de GPS.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `getTransportAssignments`, `ROLE_PERMISSIONS`, `RelacionesFamiliares`, `TransporteAsignaciones`.
- **Dependencias/riesgos:** identidad verificada, relaciones familiares vigentes, rol, ruta y tokens; riesgo crítico de exposición de ubicación y horarios de menores.
- **Alcance:** aislamiento de consultas y acciones; no confiar en filtros enviados por el cliente.
- **Criterios de aceptación:** padre/tutor solo consulta hijos vinculados; estudiante solo su expediente; conductor solo pasajeros de su viaje; rol administrativo autorizado según ámbito; denegaciones quedan auditadas; endpoints no revelan GPS sin sesión válida.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-030/F21-Task02 registra RBAC/ABAC, filtro por `RelacionesFamiliares` y código `UNAUTHORIZED_ACCESS_ATTEMPT`. Se conserva el antecedente; no se reejecutó la prueba de aislamiento.
- **Evidencia de cierre:** registro TASK-030 y resultados reportados de 207/207 pruebas; no reejecutados aquí.

---

<!-- ID: F21-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK03] Registrar abordaje, descenso y cierre seguro con confirmación de cero pasajeros
- **Hallazgo de origen:** secciones A.1.5-A.1.9, B, C, E/F21-09/F21-40, G.3 y H P0; ampliación histórica TASK-034.
- **Severidad:** Crítica. **Objetivo:** mantener manifiesto fiable del viaje y evitar que un autobús cierre recorrido con menores a bordo.
- **Acción ejecutable:** registrar abordaje y descenso por estudiante/viaje/parada con QR o lista asistida; validar que el estudiante pertenece a la ruta y no fue abordado antes; exigir descenso previo y barrido físico confirmado antes de cerrar.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `recordStudentBoarding`, `recordStudentAlighting`, `getTripPassengerManifest`, `finalizeTransportTrip`, `TransporteViajes`, `TransporteAsistenciaViajes`.
- **Dependencias/riesgos:** F21-Task01, F21-Task04, rutas, asignaciones y estado del viaje; riesgo crítico para la seguridad física de menores.
- **Alcance:** trazabilidad de pasajeros y cierre del viaje; no sustituir la entrega segura a adulto autorizado.
- **Criterios de aceptación:** no se aborda estudiante ajeno a ruta; no hay doble abordaje; descenso exige abordaje previo; manifiesto se actualiza en tiempo real; cierre ordinario se bloquea si quedan pasajeros; barrido físico obligatorio; excepciones quedan justificadas.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-031/F21-Task03 registra abordaje/descenso y manifiesto. TASK-034 se etiqueta F21-Task06, pero su contenido implementa `finalizeTransportTrip` y el barrido físico; por alcance pertenece a esta tarea de seguridad de viaje, no a las rutas asimétricas F21-Task06. Se conserva el ID externo y se documenta la correspondencia sin renombrarlo.
- **Evidencia de cierre:** registros TASK-031/TASK-034 y resultados reportados de 207/207 pruebas; no reejecutados aquí.

---

<!-- ID: F21-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK04] Validar personas autorizadas para la recepción y entrega de menores
- **Hallazgo de origen:** secciones A.1.5, B, C.1.8, E/F21-08, G.3, I.2 y H P0.
- **Severidad:** Crítica. **Objetivo:** entregar estudiantes únicamente a adultos autorizados y dejar evidencia de quién autorizó/recibió.
- **Acción ejecutable:** mantener `TransportePersonasAutorizadas` ligada al expediente familiar; validar vigencia y parentesco/autorización al registrar entrega; almacenar receptor, documento, actor autorizante, fecha/hora y excepción aprobada.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `getAuthorizedPickupPersons`, `recordStudentSafeDelivery`, `TransportePersonasAutorizadas`, `RelacionesFamiliares`.
- **Dependencias/riesgos:** identidad, expediente familiar, permisos y F21-Task03; riesgo crítico de entrega indebida.
- **Alcance:** control de entrega/recepción; no aceptar autorización verbal no registrada como regla ordinaria.
- **Criterios de aceptación:** solo adultos autorizados y vigentes reciben al menor; receptor se verifica; excepción de Dirección documentada; operación registra usuario autorizante, identidad del receptor y timestamp; rechazo queda auditado.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-032/F21-Task04 registra `TransportePersonasAutorizadas`, `getAuthorizedPickupPersons` y bloqueo `UNAUTHORIZED_PICKUP_PERSON`. Se conserva el antecedente sin reejecutar pruebas.
- **Evidencia de cierre:** registro TASK-032 y resultados reportados de 207/207 pruebas; no reejecutados aquí.

---

<!-- ID: F21-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
