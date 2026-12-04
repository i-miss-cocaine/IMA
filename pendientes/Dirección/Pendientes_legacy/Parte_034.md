  4. Presentar con claridad decisiones, fechas, firmas y observaciones registradas.
  5. Separar observaciones públicas (visibles al solicitante) de observaciones internas reservadas.
  6. Permitir localizar el evento de auditoría original a partir de una tarea en la bandeja unificada.
  7. Mantener estricto orden cronológico en la línea de tiempo.
  8. Evitar consultas innecesarias a hojas de cálculo secundarias si no hay eventos registrados.
- **Criterios de Aceptación:**
  - [ ] Consultar expedientes con historiales extensos (> 50 eventos) y verificar paginación fluida.
  - [ ] Aplicar filtros combinados y verificar exactitud de los eventos devueltos.
  - [ ] Comprobar el orden cronológico estricto de las transiciones.
  - [ ] Verificar que los solicitantes no pueden visualizar observaciones internas marcadas como confidenciales.
  - [ ] Comprobar que la paginación no omite ni duplica eventos históricos.
- **Estado:** [ ] Pendiente


---

<!-- ID: TASK-687 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-687] Reparar los contratos API activos sin dispatcher
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-358, MEDIO/P2.
- **Objetivo:** garantizar que las acciones del panel de desarrollador lleguen a un dispatcher y handler reales.
- **Archivos:** js/api.js, js/developer.js, backend/user-service/Code.gs, backend/academic-service/Code.gs.
- **Acción:** implementar o reenrutar USER:getBackupsList, USER:restoreSpreadsheetBackup, USER:runSystemMaintenance y ACADEMIC:exportSchoolYearArchive; revisar wrappers declarados sin consumidores antes de conservarlos.
- **Criterios:** cada llamada activa tiene dispatcher, handler y permiso; la identidad se deriva de la sesión; no se muestra éxito ficticio; errores y respuestas quedan documentados y probados.
- **Estado:** Pendiente.

---

<!-- ID: TASK-688 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-688] Completar handlers referenciados por los dispatchers
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-359, ALTO/P1.
- **Objetivo:** eliminar referencias a funciones inexistentes y evitar escrituras con respuesta de error ambigua.
- **Archivos:** backend/user-service/Code.gs, backend/academic-service/Code.gs, backend/task-service/Code.gs.
- **Acción:** implementar o retirar purgeSecurityCaches, dispatchSecurityEvent, processSecurityEventQueue, getSecurityEventsQueue, generateInstitutionalReport y generateAcademicArchiveZip; hacer atómica o reanudable la actualización de manageAccountState y su evento.
- **Criterios:** ningún case llama un handler ausente; cada handler tiene permiso y persistencia definidos; un error no deja una escritura confirmada con respuesta fallida sin correlación; pruebas cubren fallos antes/después de persistir.
- **Estado:** Pendiente.

---

<!-- ID: TASK-690 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-690] Eliminar el secreto predecible del restablecimiento de contraseña
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-361, CRÍTICO/P0 condicionado a ausencia de Script Property.
- **Objetivo:** impedir la falsificación de tokens de recuperación.
- **Archivos:** backend/user-service/Code.gs, Script Properties, requestPasswordRecovery/resetPassword.
- **Acción:** eliminar IMA-PORTAL-DEVELOPMENT-KEY-UNSECURE como fallback; requerir secreto aleatorio externo al repositorio y fallar cerrado si falta; rotar clave e invalidar tokens previos; introducir JTI/uso único y revocación.
- **Criterios:** sin secreto no se emiten ni aceptan tokens; token alterado/falsificado/expirado/reutilizado se rechaza; un token válido solo cambia la contraseña una vez; no se filtran secretos en logs/frontend.
- **Estado:** Pendiente.


===============================================================================
TAREAS DERIVADAS — AUDITORÍA TASK-639 / C1.302
===============================================================================

<!-- ID: TASK-691 | Fuentes: AUD-NG-374 / Auditoría/AUDITORIA_TASK-639_C1.302.md -->
### [ ] [TASK-691] Consolidar redefiniciones globales en microservicios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-374, MEDIO/P2.
- **Fase PM:** PM-02 — Arquitectura, datos, contratos y persistencia.
- **Archivos:** backend/task-service/Code.gs; backend/accounting-service/Code.gs; backend/user-service/Code.gs.
- **Objetivo:** eliminar definiciones globales desplazadas y conservar un único contrato/implementación por símbolo.
- **Acción:** reconciliar normalizeString, uploadChunk, manageTransportRoute, getIdempotencyPayloadSignature, getNews, getInstitutionalAnnouncements, createInstitutionalAnnouncement, submitAnnouncementReceiptConfirmation y getAnnouncementReadReport; conservar los comportamientos y validaciones más completos, y actualizar dispatchers/callers solo si el contrato lo requiere.
- **Dependencias:** verificar previamente los controles de identidad/autorización relacionados con TASK-636 y TASK-685; no retirar validaciones vigentes.
- **Criterios:** una sola definición global por símbolo; consumidores y contrato documentados; pruebas de regresión para cargas segmentadas, rutas, noticias, comunicados e idempotencia.
- **Estado:** Pendiente.

---

<!-- ID: TASK-692 | Fuentes: AUD-NG-375 / Auditoría/AUDITORIA_TASK-639_C1.302.md -->
### [ ] [TASK-692] Establecer propiedad única de handlers globales en dashboards
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-375, MEDIO/P2.
- **Fase PM:** PM-02 — Arquitectura, datos, contratos y persistencia.
- **Archivos:** js/secretary.js; js/teacher.js; js/ui-common.js; dashboard-direccion.html; dashboard-secretaria.html y dashboards consumidores.
- **Objetivo:** eliminar colisiones de símbolos globales y la dependencia accidental del orden de carga.
- **Acción:** asignar propietario por handler; separar funciones compartidas de las específicas por rol; consolidar contrato común y revisar cada consumidor.
- **Criterios:** cada símbolo global tiene propietario único; Secretaría, Docente y Dirección invocan el handler correcto; pruebas por dashboard confirman ausencia de sobrescrituras.
- **Estado:** Pendiente.

---

<!-- ID: TASK-693 | Fuentes: AUD-NG-376 / Auditoría/AUDITORIA_TASK-639_C1.302.md -->
### [ ] [TASK-693] Formalizar contratos de helpers compartidos y guardas estáticas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-376, MEDIO/P2.
- **Fase PM:** PM-02 — Arquitectura, datos, contratos y persistencia.
- **Archivos:** backend/*/Code.gs; pruebas/reglas de arquitectura.
- **Objetivo:** evitar deriva entre helpers compartidos de servicios independientes y detectar regresiones de estructura.
- **Acción:** versionar contratos para autorización, sesión/HMAC, idempotencia, normalización y persistencia; incorporar análisis estático de redefiniciones globales y ciclos interservicio.
- **Dependencias:** TASK-691 y TASK-692; contratos de identidad/sesión PM-01.
- **Criterios:** propietario y versión contractual por servicio; divergencias intencionales documentadas; guardas distinguen duplicados del mismo ámbito, funciones locales y proyectos aislados; ciclos reales detectados con evidencia.
- **Estado:** Pendiente.


---

<!-- ID: TASK-694 | Origen: Solicitud de producto 2026-11-10; investigación en Auditoría/ARQUITECTURA_UNIVERSAL_MULTIINSTITUCIONAL_INVESTIGACION.md -->
### [ ] [TASK-694] [P0] Especificar la arquitectura universal multiinstitucional y el modelo educativo P-20W
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Objetivo:** definir arquitectura configurable para primera infancia, prebásica, básica, media, técnica, superior y formación continua, sin bifurcar código.
- **Alcance:** investigación SIS/LMS/primera infancia/superior y estándares; modelo tenant/institución/organización; separación de estructuras administrativa, académica, enseñanza y física; trayectoria longitudinal; seguridad/propiedad; configuración; perfiles; interoperabilidad; localización; privacidad; accesibilidad; subplan UNI-S01…UNI-S10.
- **Entregables:** Auditoría/ARQUITECTURA_UNIVERSAL_MULTIINSTITUCIONAL_INVESTIGACION.md; subplan en Plan Maestro; relaciones en MapaDependencias.
- **Tareas existentes reutilizadas:** TASK-153, TASK-060, F26-TASK01, TASK-506, TASK-171, TASK-668, AUD-NG-164, TASK-005, F8-TASK09, FASE2-T04 y F29-TASK17. No duplicar IDs/requisitos.
- **Exclusiones:** sin código, esquemas productivos, migraciones, datos, permisos reales o despliegues; no afirma equivalencia ni cumplimiento legal universal.
- **Criterios de aceptación:** [x] cobertura de niveles/plataformas/estándares; [x] separación tenant/institución/unidad; [x] estructuras separadas; [x] trayectoria longitudinal; [x] ownership y autorización contextual; [x] configuración/perfiles; [x] interoperabilidad/localización/privacidad/accesibilidad; [x] aprovisionamiento/migración/pruebas; [x] UNI-S01…S10 con dependencias/criterios; [x] unicidad verificada en fuentes legibles.
- **Prioridad:** P0. **Fase:** PM-02, diseño documental; no autoriza saltar puertas PM-01.
- **Estado:** Pendiente.
- **Evidencia:** informe, subplan y commit C1.404.


---

<!-- ID: TASK-695 | Fuentes: solicitud de producto 2026-11-10; TASK-694; PLAN-IMA-001 -->
### [ ] [TASK-695] [P0] Descomponer la arquitectura universal en 24 unidades funcionales con requisitos y criterios de aceptación
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Tipo:** diseño/planificación documental PM-02; no equivale a implementación.
- **Objetivo:** convertir la arquitectura universal multiinstitucional P-20W en un plan ejecutable desde primera infancia hasta educación superior, con servicios administrativos y operativos.
- **Entregable:** Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md y vínculo en Auditoría/ARQUITECTURA_UNIVERSAL_MULTIINSTITUCIONAL_INVESTIGACION.md.
- **Descomposición local:** UNI-U01…UNI-U24: tenants; organización; admisiones; primera infancia; expediente/trayectoria; calendario; formación técnica/superior; horarios; asistencia; LMS; evaluación; bienestar; familias; comunicación; finanzas estudiantiles; RR. HH.; ERP; biblioteca; transporte; documentos; analítica; integraciones; configuración/localización; gobierno/migración.
- **Requisitos mínimos:** objetivo/alcance; entidades/relaciones; reglas; roles/ámbitos; estados/vigencias; integridad/idempotencia; auditoría; dependencias; riesgos; interoperabilidad/accesibilidad/localización aplicables.
- **Criterios de aceptación:** cada unidad contiene requisitos y criterios observables; dependencias ordenadas; tareas equivalentes vinculadas; brechas marcadas como candidatas; no se crean IDs duplicados; problemas de usuario convertidos en estrategias; PM-00/PM-01 y fail-closed preservados.
- **Tareas existentes reutilizadas/ampliadas:** TASK-153, TASK-060, F26-TASK01, TASK-506, TASK-171, TASK-668, AUD-NG-164, TASK-005, FASE2-T04, F29-TASK17, TAREA-F5-002/005/007/008/010/011/012/013, F9-TASK03…12, F10/F11, TAREA-F7-IMP-01/02/04/06, TASK-023…027, TASK-029…036, TASK-051/071/072/077/084/086/091…108/129/131/153/159/161/167/173/193/195/196…209/212…217/227/235/263/269/275/276/285/286/288…318/344/345/357/367/382/384…391/397/406…408/415/422/424/432/438/488/506/517/521/522/527/533/534/548/552/553/555/605/613/614/617/668 y tareas F16/F18/F19/F20/F21/F22/F23/F24/F25/F29/F30/F31/F33/F34/F35/F37/F40.
- **Brechas candidatas:** U01 runtime tenant; U04 cuidado infantil; U07 créditos/degree audit/credenciales superiores; U10 LMS completo; U22 adaptadores OneRoster/Edu-API/LTI. U13 requiere ampliar relaciones familiares más allá de recogida en transporte. No crear IDs globales adicionales hasta comprobar código/backlogs.
- **Opiniones:** señales cualitativas de navegación lenta, clics excesivos, sincronización SIS/LMS frágil, discrepancias de notas, carga documental de primera infancia, mensajes fuera de horario, rutas inviables y costos de migración; estrategias/fuentes en el subplan.
- **Dependencias/riesgos:** TASK-694; PM-01/TASK-153; TASK-060/F26-TASK01; TASK-506/TASK-171/TASK-668; AUD-NG-164/TASK-005; FASE2-T04; F29-TASK17. Riesgo de duplicación o de generalizar opiniones aisladas; mitigación mediante matriz y validación institucional.
- **Alcance/exclusiones:** diseño y reconciliación documental; no modificar código, datos, esquemas, permisos, configuración, integraciones ni despliegue; no afirmar paridad con proveedores ni cumplimiento legal universal.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia:** subplan, Plan Maestro §10.78, mapa de dependencias y checkpoint C1.405. Sin pruebas de producto.

---

<!-- ID: TASK-696 | Fuentes: AUD-NG-384; TASK-695/PLAN-IMA-001 UNI-U01 -->
### [ ] [TASK-696] [P0] Implementar registro y aislamiento runtime de tenants (UNI-U01)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Tipo:** implementación de arquitectura y seguridad, PM-02. No es una ampliación de la migración de roles ni de los ámbitos departamentales.
- **Objetivo:** establecer el tenant como frontera de seguridad verificable, con instituciones y sedes subordinadas, grupos opcionales y contexto explícito de tenant en sesión/API.
- **Requisitos:**
  1. Crear un registro de tenants con estado, país, zona horaria, módulos habilitados y relaciones tenant→instituciones→sedes; grupos/consorcios opcionales sin mezclar fronteras de seguridad.
  2. Resolver la membresía tenant del usuario desde una fuente autoritativa; emitir contexto firmado y revalidarlo en servidor. El tenant enviado por el cliente nunca autoriza por sí solo.
  3. Aplicar un guard transversal en USER, ACADEMIC, ACCOUNTING, TASK, EXAM y servicios adicionales; toda acción pública debe tener política tenant explícita.
  4. Enrutar persistencia por tenant y fallar cerrado ante tenant ausente, suspendido o partición no configurada; prohibido el fallback a un Spreadsheet global compartido.
  5. Aislar cachés, claves de idempotencia, locks, archivos, búsquedas, exports, jobs, colas, notificaciones y webhooks por tenant.
  6. Suspender un tenant bloquea nuevas operaciones sin borrar ni alterar su historia.
- **Criterios de aceptación:**
  - Dos tenants sintéticos con instituciones/sedes separadas pueden operar en el mismo entorno sin lectura, escritura, búsqueda, archivo, export o job cruzado.
  - Toda petición protegida exige contexto tenant derivado de sesión/membresía verificada; IDs/tenantIds/fileIds manipulados se rechazan fail-closed.
  - La pertenencia revocada, tenant suspendido o contexto caducado bloquea la operación; no se confía en requesterUserId/requesterRole ni en tenantId del payload.
  - Ningún resolver usa el Spreadsheet principal como fallback entre tenants; cada ruta devuelve tenant/procedencia y versión de esquema.
  - Cachés, idempotencia, archivos, exports, jobs y webhooks no colisionan ni filtran entre tenants.
