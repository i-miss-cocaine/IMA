# Plan Maestro IMA — Ciclo 4, parte activa 047
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Retención, anonimización y transporte

### TASK-499 / F40-TASK06 — Ejecución real de políticas de retención, archivo y Legal Hold
**Canónico provisional:** TASK-499 · **Alias:** F40-TASK06 · **P1**. Mismo motor de retención programada, archivo, legal hold, ejecución reanudable y trazabilidad. F40-TASK06 amplía reglas específicas de Drive, hash/ACL, simulación y aprobación de baja; se integran en TASK-499.
**Origen paraguas:** TAREA-F4-P1-02 (retención/archivo/anonimización); no sustituye los subprocesos separados.

**Fuentes:** TASK-499, Otros/Original_legacy/Parte_051.md, blob `e68c61ab76fe7c7c490ae3769b903d754efa9c10`; F40-TASK06, Parte_035.md, blob `cf29a3863f070c2d5e52c9603236db6765bda32f`; TAREA-F4-P1-02, Parte_036.md, blob `48d1051753b91a42682a5922c3b695c66c655733`.

<!-- ID: TASK-499 | Fuentes: Pendientes.md -->
### [ ] [TASK-499] [P1] Implementar ejecución real y programada de políticas de retención y archivo
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; PoliticasRetencionDatos y repositorios de expedientes/finanzas.
- **Origen del Hallazgo:** AUD-NG-146 / TAREA-F4-P1-02.
- **Dependencias Principales:** getRetentionPolicies, saveRetentionPolicy, executeDataRetentionPolicyCheck, USER_SESSIONS, STUDENT_EXPEDIENTS, FINANCIAL_RECORDS, AUD-NG-145, TASK-456 y TASK-398.
- **Problema Detectado:** El motor solo existe en USER y no tiene trigger. USER_SESSIONS no se procesa; STUDENT_EXPEDIENTS/FINANCIAL_RECORDS solo incrementan itemsArchived sin archivar registros. Las políticas admiten días inválidos/categorías arbitrarias y PRESERVE_LEGAL no se ejecuta.
- **Requisitos de Corrección:** Validar categorías y días positivos; implementar acciones efectivas por categoría; archivar con relaciones, metadatos, permisos de solo lectura y trazabilidad; aplicar legal hold; separar logs (AUD-NG-145) y respaldos (TASK-151/152); programar ejecuciones reales con lotes reanudables, exclusión mutua y reporte verificable.
- **Criterios de Aceptación:** Cada categoría tiene prueba de selección, elegibilidad, archivo/retención, legal hold y consulta histórica; itemsArchived coincide con registros efectivamente archivados; ejecuciones programadas quedan registradas; fallos parciales se reanudan sin duplicar ni perder relaciones; no se eliminan registros contables/académicos requeridos.
- **Relaciones y límites:** AUD-NG-145 cubre retención de bitácoras; AUD-NG-146 se amplía a este motor operativo; TASK-456 cubre conservación/disposición documental en Drive; TASK-398 cubre archivo de trámites.
- **Estado:** [ ] Pendiente

---



<!-- ID: F40-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK06] Implementar motor de retención, archivo pasivo y Legal Hold
- **Hallazgo de origen:** F40-11; falta de política y ejecución de conservación.
- **Severidad:** Alta / P1. **Objetivo:** aplicar plazos de retención por categoría y bloquear eliminación cuando exista obligación legal/investigación.
- **Acción ejecutable:** ampliar `AUD-NG-146/TASK-499` con `PoliticasRetencionDocumental`, categorías, plazo, inicio de cómputo, archivo, legal hold, trigger programado, notificación y bitácora; distinguir archivo lógico de borrado.
- **Archivos/módulos:** `backend/user-service/Code.gs`, servicios Academic/Accounting, `PoliticasRetencionDocumental`, `executeDataRetentionPolicyCheck`, Drive.
- **Dependencias/riesgos:** AUD-NG-146/TASK-499, TASK-500 (anonimización), F29-Task15, asesoría legal; riesgo de purgar documentos sujetos a retención o legal hold.
- **Alcance:** política y archivo de documentos; no ejecutar purga irreversible sin autorización y verificación legal.
- **Criterios de aceptación:** reglas por categoría/fecha; trigger real y monitoreado; legal hold bloquea; archivo conserva hash/ACL/relación; simulación previa; aprobación de baja; pruebas de vencimiento, hold, archivo y reanudación.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de TASK-499/AUD-NG-146).
- **Evidencia de cierre:** pendiente; el informe no encuentra motor de purga ni política WORM/Legal Hold ejecutable.

---



**Origen histórico paraguas:**
<!-- ID: TAREA-F4-P1-02 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-02] Implementar el motor automático de retención, archivo y anonimización de datos
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P1-02)
- **Severidad/Clasificación:** Alto · Privacidad · Protección de datos
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
- **Estado:** Pendiente

---



### TASK-500 — Anonimización de cuentas inactivas e integridad relacional
**ID independiente:** TASK-500 · **P1**. Subproceso de privacidad que consume las políticas/Legal Hold de TASK-499; no alias de retención. No anonimizar sin fecha confiable, respetar preservación legal, transformar identificadores directos/indirectos, mantener relaciones y revocar sesiones/cachés.

<!-- ID: TASK-500 | Fuentes: Pendientes.md -->
### [ ] [TASK-500] [P1] Corregir anonimización de cuentas inactivas y preservar integridad relacional
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; Usuarios y relaciones de expedientes/finanzas.
- **Origen del Hallazgo:** AUD-NG-220 / TAREA-F4-P1-02.
- **Dependencias Principales:** executeDataRetentionPolicyCheck, Usuarios, lastAccess, failedAttempts, personaId, preservacionLegal y AUD-NG-145.
- **Problema Detectado:** Si no hay fecha de último acceso, el código usa el contador de intentos fallidos como timestamp. Solo sustituye nombre, correo y teléfono; conserva identificadores y relaciones y no respeta preservacionLegal.
- **Requisitos de Corrección:** Corregir fecha, detener anonimización sin fecha confiable, aplicar legal hold, transformar identificadores directos/indirectos, mantener integridad referencial en servicios académicos/contables e invalidar sesiones/cachés.
- **Criterios de Aceptación:** Cuentas sin fecha no se anonimizan por error; registros bajo preservación legal se excluyen; no hay reidentificación desde campos operativos; relaciones consistentes y operaciones auditadas.
- **Estado:** [ ] Pendiente

---



---

### TASK-208 / F21-TASK11 — Checklist preoperacional de seguridad vehicular
**Canónico provisional:** TASK-208 · **Alias:** F21-TASK11 · **Prioridad en conflicto:** TASK-208 P1 vs F21-TASK11 P2. Mismo checklist previo al viaje, defectos críticos bloquean despacho y generan orden de mantenimiento.

**Fuentes:** TASK-208, Otros/Original_legacy/Parte_033.md, blob `b8e6db115c7a5ea2c5c0aee599fe92f3f155fe39`; F21-TASK11, Parte_058.md, blob `6e1e9e9bf202b6433700ee83eba5f2403836c1ee`.

<!-- ID: TASK-208 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-208] Checklist preoperacional y control de seguridad vehicular diaria
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-39), Sección C (3.4) y Plan de Implementación TAREA 20
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Prevención de accidentes, inspección preoperacional diaria y responsabilidad de choferes)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `recordPreTripInspection`, `getPreTripInspections`)
  - Hoja `TransporteInspecciones`
  - `TransporteVehiculos`
- **Dependencias Expuestas:** `TransporteVehiculos`, `F21-Task05`, `F21-Task07`
- **Descripción del Alcance:**
  No existe una inspección digital diaria obligatoria del estado del vehículo antes de salir a transportar estudiantes.
  Requerimientos Funcionales Detallados:
  1. Inspección preoperacional móvil:
     - El conductor completa una lista de comprobación antes de arrancar la unidad: frenos, neumáticos, luces, cinturones, extintor y botiquín.
     - Registro de kilometraje matutino inicial.
     - Si se reporta un defecto crítico de seguridad, el sistema bloquea el inicio ordinario de la ruta y genera una orden de mantenimiento correctivo inmediata.
- **Criterios de Aceptación:**
  - El conductor registra el checklist desde su teléfono antes del primer viaje.
  - Los defectos críticos impiden el inicio del recorrido hasta su resolución.
  - Se conserva el historial de inspecciones por unidad vehicular.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8396-8420; clave TASK-209; asignación única: Secretaria -->

---



<!-- ID: F21-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK11] Implementar checklist preoperacional de seguridad vehicular
- **Hallazgo de origen:** secciones C.1.13, D/F21-39 y H P2.
- **Severidad:** Media. **Objetivo:** detectar condiciones inseguras antes de iniciar un recorrido.
- **Acción ejecutable:** registrar inspección diaria de frenos, llantas, luces, cinturones, botiquín, salidas de emergencia y documentación; bloquear salida si hay defecto crítico y crear orden de mantenimiento.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `TransporteVehiculos`, `MantenimientoOrdenes`, UI de conductor.
- **Dependencias/riesgos:** F21-Task05 y mantenimiento; riesgo de habilitar unidad insegura por checklist incompleto.
- **Alcance:** inspección previa por viaje/turno; no reemplazar revisión técnico-mecánica legal.
- **Criterios de aceptación:** checklist fechado por conductor/unidad; campos obligatorios; defectos críticos bloquean despacho; orden de mantenimiento vinculada; auditoría conserva respuestas y responsable.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se acredita checklist preoperacional.

---



---

### TASK-204 / F21-TASK12 — Cambios familiares de parada
**Clasificación:** solapamiento parcial, no alias total. TASK-204 admite cambios temporales/permanentes y distintos cambios de transporte; F21-TASK12 se limita a cambio temporal de parada. Se conserva F21-TASK12 como subrequisito específico de parada, con aprobación previa, vigencia, actualización del manifiesto e historial.

**Fuentes:** TASK-204, Otros/Original_legacy/Parte_032.md, blob `1c0d8f2a495672f72d0568fa8a6d82acf7e48a8e`; F21-TASK12, Parte_058.md, blob `6e1e9e9bf202b6433700ee83eba5f2403836c1ee`.

<!-- ID: TASK-204 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-204] Solicitudes familiares de cambios temporales o permanentes de transporte
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-13), Sección C (1.10) y Plan de Implementación TAREA 16
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Canal digital formal de solicitudes, eliminación de mensajes informales y control de paradas alternas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `requestTransportChange`, `reviewTransportChange`)
  - Hoja `TransporteSolicitudesCambio`
  - `TransporteAsignaciones`
- **Dependencias Expuestas:** `TransporteAsignaciones`, `F21-Task10`, `sendMultiChannelNotification`
- **Descripción del Alcance:**
  Las familias no tienen un medio formal para avisar ausencias de un día o solicitar bajada en una parada alterna, dependiendo de llamadas o mensajes informales al chofer.
  Requerimientos Funcionales Detallados:
  1. Flujo de solicitudes familiares:
     - Solicitar: "No viajará hoy" (evita detenciones innecesarias) o "Bajará en parada alterna autorizada".
     - Establecer vigencia y horario límite de envío matutino y vespertino.
     - Al ser aprobada, actualizar la hoja de ruta del chofer para ese día sin alterar la asignación permanente del alumno.
- **Criterios de Aceptación:**
  - Los padres envían solicitudes de cambio desde su portal web.
  - La hoja de ruta del conductor refleja el cambio temporal automáticamente.
  - La asignación permanente se restituye al expirar la vigencia temporal.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8323-8347; clave TASK-206; asignación única: Secretaria -->

---



<!-- ID: F21-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK12] Gestionar solicitudes familiares de cambio temporal de parada
- **Hallazgo de origen:** secciones D/F21-43 y H P2.
- **Severidad:** Media. **Objetivo:** tramitar cambios temporales de parada con autorización verificable.
- **Acción ejecutable:** permitir que tutor autenticado solicite cambio con estudiante, fecha, parada actual/nueva, motivo y vigencia; someter a aprobación; actualizar manifiesto solo tras aprobar.
- **Archivos/módulos:** portal familiar, `backend/accounting-service/Code.gs`, `TransporteAsignaciones`, nueva entidad de solicitudes/cambios.
- **Dependencias/riesgos:** F21-Task02, F21-Task06, capacidad y horarios; riesgo de entregar menor en parada no autorizada.
- **Alcance:** cambio temporal autorizado; no modificar permanentemente ruta sin proceso administrativo.
- **Criterios de aceptación:** solicitante vinculado al estudiante; aprobación antes de aplicar; cambio con fecha de inicio/fin; conductor ve versión vigente; historial y notificación quedan registrados.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausente el trámite digital.

---



---

### TASK-384 / F21-TASK13 — Transporte extraordinario, excursiones y eventos
**Canónico provisional:** TASK-384 · **Alias:** F21-TASK13 · **Prioridad:** P2. Mismo flujo de viaje fuera de ruta regular, autorización previa, vehículo/conductor vigentes, capacidad, manifiesto, acompañantes y entrega/cierre físico seguro.

**Fuentes:** TASK-384, Otros/Original_legacy/Parte_044.md, blob `a491fdc95c678ece81026f00c0a75a16096c7451`; F21-TASK13, Parte_058.md, blob `6e1e9e9bf202b6433700ee83eba5f2403836c1ee`.

<!-- ID: TASK-384 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-384] Gestión de transporte extraordinario, excursiones y eventos deportivos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-38), Sección C (3.8) y Plan de Implementación TAREA 22
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Movilidad fuera de sede, visitas pedagógicas, torneos y autorizaciones firmadas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `createExtraordinaryTrip`, `getExtraordinaryTrips`)
  - Hoja `TransporteViajesEspeciales`
  - `ActividadesExtracurriculares`
  - `SolicitudesAutorizacion`
- **Dependencias Expuestas:** `TransporteVehiculos`, `TransporteConductores`, `ActividadesExtracurriculares`
- **Descripción del Alcance:**
  No existe un módulo para organizar viajes fuera de las rutas regulares (visitas culturales, torneos intercolegiales).
  Requerimientos Funcionales Detallados:
  1. Viajes extraordinarios y autorizaciones:
     - Registrar destino, fecha/hora de ida y vuelta, docente responsable, vehículo y chofer habilitados.
     - Padrón de estudiantes participantes con verificación obligatoria de autorización firmada por los padres en el portal familiar (`SolicitudesAutorizacion`) antes de permitir el abordaje.
     - Lista de abordaje y regreso exclusiva con confirmación de cierre seguro de viaje.
- **Criterios de Aceptación:**
  - Se pueden crear viajes especiales sin desconfigurar las rutas regulares.
  - Se bloquea el abordaje de alumnos que no tengan autorización firmada de sus tutores.
  - Se genera el listado oficial de pasajeros para fines de seguro y logística.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13910-13933; clave TASK-385; asignación única: Secretaria -->

---



<!-- ID: F21-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK13] Administrar transporte extraordinario, excursiones y eventos deportivos
- **Hallazgo de origen:** secciones A.1.9, D/F21-36..F21-38 y H P2.
- **Severidad:** Media. **Objetivo:** gestionar viajes especiales con controles equivalentes de seguridad.
- **Acción ejecutable:** crear solicitud de viaje especial con destino, fecha/hora, pasajeros, autorización, vehículo, conductor, acompañantes, ruta y lista de entrega; validar seguros/licencias/capacidad y aprobación.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `TransporteRutas`, `TransporteVehiculos`, `TransporteViajes`, portal familiar y permisos.
- **Dependencias/riesgos:** F21-Task03/F21-Task04/F21-Task05; riesgo de excursiones sin autorización o sin control de pasajeros.
- **Alcance:** viajes fuera de ruta regular; no omitir abordaje, entrega autorizada ni cierre físico.
- **Criterios de aceptación:** autorización previa; unidad/conductor vigentes; cupo validado; manifiesto y responsables; entrega segura; cierre con barrido físico.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausente la gestión de viajes extraordinarios.

---



## Límites
- TASK-499 ejecuta retención/archivo; TASK-500 anonimiza con legal hold y fecha confiable.
- TASK-208 inspecciona vehículo antes de despacho; TASK-204 modifica asignación/parada; TASK-384 gestiona viajes especiales. No colapsar los tres flujos.
