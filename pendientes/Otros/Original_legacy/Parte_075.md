- **Ampliación C1.26 / FASE2-T19:** `js/config.js` declara `CACHE_POLICIES`, pero no se observa su consumo en `fetchApi` ni en `PersistenceManager`. Los TTL declarados (roles 21600 s, catálogos 43200 s y permisos de sesión 3600 s) no corresponden al comportamiento observado: no hay escritura de `user_role_`, el estado de cuenta usa 60 s y la matriz dinámica usa 600 s globales. `manageInstitutionalDataCache(FLUSH_GLOBAL)` solo registra un evento y no purga claves; `INVALIDATE_USER` ignora el booleano de `invalidateUserRoleCache` y devuelve éxito aunque la purga falle. La ruta `purgeSecurityCaches` está autorizada y enrutada, pero no existe una definición local en el único `Code.gs` del servicio. No se observó enlace de invalidación/versionado desde `saveSystemConfiguration`. En frontend, `PersistenceManager` conserva `updated_at` pero no aplica TTL ni expone estado de obsolescencia.
- **Criterios adicionales:** La política central debe reflejar los TTL y ámbitos realmente aplicados, ser consumida por backend y frontend y definir invalidación por clave/ámbito. Las operaciones de purga deben eliminar las claves pertinentes y devolver error si no se completan; no deben afirmar éxito por registrar un evento. Probar dos sesiones, cambios globales/departamentales/personales, fuente no disponible, caché local vencida y recuperación de conexión; los datos locales deben marcarse como obsoletos y no presentarse como confirmados.
- **Estado:** [ ] Pendiente

- Unificar SERVICE_VERSIONS, SERVICE_REGISTRY, getSharedConfigVersion, getSharedConfigurationsCatalog y getServiceHealthReport en una fuente autoritativa. Resolver la divergencia entre 1.0.0, v8.4.0 y las versiones indicadas en comentarios/endpoints; incluir DEVELOPER o rechazar servicios no registrados.
- Sustituir el comparador que ignora patch por comparación SemVer estricta (major/minor/patch y política explícita de prerelease); rechazar versiones malformadas y serviceName desconocidos. Ejemplo de regresión obligatoria: servicio 1.0.0 debe ser incompatible con minVersion 1.0.1.
- Incorporar handshake de versión en fetchApi: enviar versión del cliente/contrato, consultar versión autoritativa y bloquear acciones incompatibles antes de operar. No continuar silenciosamente ante endpoint sin versión, servicio desconocido o catálogo indisponible.
- getSharedConfigurationsCatalog debe consultar un catálogo persistente de contratos/configuraciones con id, versión, vigencia, consumidores, versión mínima, compatibilidad, estado deprecado, dependencias y política de migración; legacyVersionSupport no puede ser una bandera sin adaptadores/pruebas.
- getSystemConfigurations debe exponer versión, timestamp y actor verificados. saveSystemConfiguration no debe fijar versión 1.0 ni sobrescribir sin historial: incrementar versión, conservar valor anterior, registrar actor/fecha/ámbito y devolver configVersion nueva.
- Agregar control de concurrencia/optimistic locking: dos ediciones sobre la misma versión no deben sobrescribirse; una versión obsoleta debe recibir conflicto y no escribir.
- Al guardar configuración, invalidar realmente caché en servidor y notificar a consumidores afectados. manageInstitutionalDataCache(FLUSH_GLOBAL) no puede limitarse a registrar un evento; debe purgar las entradas correspondientes y reportar el resultado real.
- Validar versión vigente en operaciones críticas; definir qué cambios requieren recarga completa y cuáles actualización selectiva. Los fallos de sincronización no pueden reportarse como éxito.
- Implementar rollback real por versión/snapshot, con previsualización, autorización, auditoría y conservación de historial; el texto rollbackProcedure no basta.
- Pruebas con cliente actual/obsoleto, major/minor/patch, versiones inválidas, servicio desconocido, servicio nuevo, dos ediciones concurrentes, caché caliente/fría, caída de red, propagación por ámbito, restauración y compatibilidad de registros históricos.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3252-3311; clave TASK-064; asignación única: Otros -->

---

<!-- ID: TASK-358 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-358] Desarrollar la suite de pruebas de regresión e integración de la Fase 11
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Fase 11 (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Aseguramiento de calidad)
- **Archivos Involucrados:**
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Suites de pruebas del desarrollador
- **Descripción del Alcance:**
  Incorporar `runPhase11CommunicationWelfareSupervisionAndFinanceRegressionSuite` para verificar automáticamente los contratos y reglas de las 4 áreas de la Fase 11.
- **Criterios de Aceptación:**
  - La suite valida los 18 componentes funcionales de la Fase 11 con 100% de éxito.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13226-13263; clave TASK-364; asignación única: Otros -->

---

<!-- ID: TASK-364 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-364] Suite integral de pruebas financieras, fiscales y de regresión de la Fase 15
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección J (P2) y Sección F (CA-01 a CA-95)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media-alta (Aseguramiento de calidad, prevención de regresiones e integridad tributaria)
- **Archivos Involucrados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Suites de pruebas del ecosistema, contratos de API de todos los servicios
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase15FinancialAndBillingRegressionSuite` que valide exhaustivamente los 95 criterios de aceptación (CA-01 a CA-95) y los 10 escenarios integrales (A a J).
  Requerimientos Funcionales Detallados:
  1. Batería de pruebas automatizadas organizadas por áreas:
     - Configuración financiera (conceptos, tarifas, cuotas y validaciones).
     - Generación de cargos (matrículas, mensualidades masivas, duplicados y retiros).
     - Descuentos, becas y recargos por mora.
     - Estados de cuenta individuales y consolidados familiares.
     - Registro de pagos, pagos parciales y liquidación en cascada.
     - Comprobantes bancarios, almacenamiento en Drive y aprobación.
     - Pasarelas de pago y webhooks con idempotencia.
     - Facturación fiscal SAR, exención del 15% de ISV en colegiaturas, CAI y rangos.
     - Notas de crédito, reversión de pagos y reembolsos.
     - Billetera y saldos a favor familiares.
     - Conciliación bancaria, cierres de caja y asientos contables.
     - Notificaciones multicanal y seguridad RBAC/ABAC.
  2. Cobertura de escenarios complejos: simulación de concurrencia de pagos, doble click, cortes de conexión, pagos conjuntos familiares de tres o más estudiantes y retiros a mitad de año lectivo.
  3. Reporte estructurado con porcentaje de éxito, evidencias y detección de regresiones en las fases anteriores (F9, F10, F11).
- **Criterios de Aceptación:**
  - La suite de regresión valida los 95 criterios de aceptación y los contratos de la Fase 15 con el 100% de pruebas satisfactorias.
  - No introduce ninguna regresión en las pruebas de las Fases 9, 10 y 11 (53/53 pruebas actuales permanecen intactas).
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-368 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-368] Desarrollar una suite automatizada de pruebas funcionales, integridad, seguridad y concurrencia de la Fase 16
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección H (P2) y Sección G
- **Prioridad:** P2
- **Severidad/Clasificación:** Media-alta (Aseguramiento de calidad, prevención de regresiones e integridad laboral)
- **Archivos Involucrados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Suites de pruebas del sistema, endpoints de personal, contratos y permisos
- **Descripción del Alcance:**
  Incorporar una suite integral automatizada `runPhase16HumanResourcesRegressionSuite` que valide de manera continua los contratos, vacaciones del Art. 348, desvinculación en cascada, prevención de jerarquías circulares y seguridad ABAC de la Fase 16.
  Requerimientos Funcionales Detallados:
  1. Batería de pruebas por componentes:
     - Expedientes y contratos: creación, deduplicación, renovaciones y cálculo de días para vencer.
     - Estructura organizativa: departamentos, cargos y detección de grafos circulares en dependencias.
     - Roles internos y áreas académicas: asignación múltiple de áreas sin oferta lectiva y delimitación de coordinadores.
     - Onboarding y offboarding: checklist obligatorio y revocación en cascada de accesos/sesiones al desvincular.
     - Vacaciones y asistencia: cálculo de antigüedad por escala legal hondureña, proyección futura y deducción exacta.
     - Seguridad y ABAC: verificación de que roles no autorizados no puedan acceder a expedientes ajenos ni a diagnósticos médicos.
     - Concurrencia e integridad: pruebas de aprobación simultánea de permisos y llamadas repetidas con idempotencia.
  2. Reporte de resultados con desglose de pruebas ejecutadas, casos superados, fallos y tiempo de ejecución.
- **Criterios de Aceptación:**
  - La suite de regresión valida los contratos y reglas de la Fase 16 con el 100% de éxito en entorno controlado.
  - Las pruebas operan sobre datos aislados sin alterar los registros reales de empleados.
  - No se introduce ninguna regresión sobre las suites de pruebas de fases anteriores (Fases 9, 10, 11 y 15).
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-369 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-369] Implementar una suite automatizada de pruebas de cálculo, integración y regresión de planillas
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección G y Sección H (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media-alta (Aseguramiento de calidad, prevención de regresiones y precisión matemática salarial)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Suites de pruebas del sistema, endpoints de nómina, horas extras y contabilidad
- **Descripción del Alcance:**
  Incorporar una suite integral automatizada `runPhase17PayrollAndCompensationRegressionSuite` que valide de manera continua la exactitud matemática de las planillas, retenciones hondureñas, horas extras, amortización de préstamos y la integración contable.
  Requerimientos Funcionales Detallados:
  1. Batería de pruebas por áreas temáticas:
     - Salarios contractuales: salarios diferenciados por empleado, vigencias contractuales y proporcionalidad en ingresos/salidas intermedias.
     - Horas extras y novedades: recargos del Art. 330 (25% diurna, 50% nocturna), deducciones de tardanzas y permisos sin goce.
     - Deducciones de ley y aportes patronales: techos y alícuotas del IHSS (3.5% obrero / ~7.2% patronal), RAP (1.5% obrero / 1.5% patronal) e INFOP (1.0% patronal).
     - ISR progresivo: proyección anual, deducción médica de L 40,000.00 y aplicación de tramos del Art. 22 de la Ley del ISR.
     - Amortización de préstamos: deducción de cuota y actualización de saldo al cierre sin duplicaciones.
     - Décimo tercer y décimo cuarto mes: cálculo completo y proporcional con anticipos deducidos.
     - Integración contable: verificación de balance por partida doble en el asiento generado (`totalDebe === totalHaber`).
     - Boletas y autoservicio: generación de PDF y aislamiento estricto ABAC frente a accesos ajenos.
  2. Reporte de resultados con desglose de pruebas ejecutadas, métricas de cobertura y prevención de regresiones en las Fases 9, 10, 11, 15 y 16.
- **Criterios de Aceptación:**
  - La suite de regresión valida los cálculos de planilla con 100% de éxito en entorno controlado.
  - Se ejecutan pruebas de estrés con salarios extremos y empleados con múltiples novedades sin desbordamientos aritméticos.
  - Las pruebas operan sobre datos aislados sin alterar las planillas reales de producción.
  - La suite no produce regresiones en las 53 pruebas previas verificadas del sistema.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-389 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-389] Importación y exportación de datos de rutas, paradas y padrón de transporte
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.21) y Plan de Implementación TAREA 27
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Productividad administrativa, carga masiva de inicio de ciclo y migración segura)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `importTransportAssignmentsCSV`, `exportTransportRoster`)
  - `TransporteAsignaciones`
  - `TransporteParadas`
- **Dependencias Expuestas:** `TransporteAsignaciones`, `F21-Task01`
- **Descripción del Alcance:**
  No se pueden cargar ni descargar masivamente las asignaciones de transporte al inicio de ciclo, obligando a digitación manual individual.
  Requerimientos Funcionales Detallados:
  1. Importación estructurada por CSV/Excel:
     - Validar previamente identificadores de alumnos, rutas y cupos disponibles antes de procesar el archivo.
     - Mostrar vista previa con resumen de filas válidas y reporte de errores por fila.
     - Exportar el padrón oficial de pasajeros con datos de contacto y paradas.
- **Criterios de Aceptación:**
  - Se importan asignaciones masivas con validación previa de cupos.
  - Se reportan y bloquean filas con identificadores erróneos o rutas inexistentes.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14273-14304; clave TASK-399; asignación única: Otros -->

---

<!-- ID: TASK-431 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-431] [P2] Interoperabilidad con Bases de Datos Relacionales y Fuentes Externas
- **Orden de Ejecución:** 17
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`importStructuredRelationalDump`)
  - Especificaciones de esquemas de datos
- **Subcapacidades Relacionadas:** F29-01, F29-02.
- **Estado de Partida:** Ausente.
- **Dependencias Principales:** [F29-Task01], [F29-Task03], [F29-Task04], [F29-Task10].
- **Problema Detectado y Riesgos:**
  La migración desde sistemas con bases de datos MySQL/PostgreSQL depende de transformaciones manuales en hojas de cálculo, aumentando el tiempo y el riesgo de corromper claves foráneas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Intercambio estructurado multiformato:*
     - Admitir paquetes JSON/CSV relacionales respetando claves primarias y foráneas.
     - Mapear claves foráneas hacia las correspondencias internas resueltas.
  2. *Extracciones incrementales seguras:*
     - Soportar marcas de tiempo (*timestamps*) para extraer únicamente datos nuevos o modificados sin duplicar.
     - Prohibición de incluir credenciales o conexiones en bitácoras o exportaciones.
- **Criterios de Aceptación:**
  - [ ] Se importa un paquete de tablas relacionadas resolviendo correctamente las claves foráneas.
  - [ ] Las extracciones incrementales no duplican registros previamente procesados.
  - [ ] Ninguna credencial de conexión queda expuesta en logs.
- **Estado:** [ ] Pendiente

