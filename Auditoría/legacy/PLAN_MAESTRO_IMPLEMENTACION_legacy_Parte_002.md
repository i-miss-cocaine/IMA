<!-- Plan Maestro original; parte 002/071; offsets Unicode [16845,32664); contenido original contiguo. -->

```mermaid
flowchart TD
  A["PM-01 Identidad y seguridad"] --> B["PM-02 Arquitectura, datos y contratos"]
  B --> C["PM-03 Integración y workflows"]
  B --> D["PM-04 Migración y preservación"]
  C --> E["PM-05 Servicios funcionales por área"]
  D --> E
  C --> F["PM-06 Documentos, formularios y firmas"]
  E --> F
  E --> G["PM-07 Portales y analítica"]
  F --> G
  G --> H["PM-08 Integración E2E, resiliencia y regresión"]
  H --> I["PM-09 Piloto, cutover y decommissioning"]
```

Las pruebas de seguridad, unidad y contrato no se posponen hasta PM-08: se ejecutan en cada iteración. PM-08 agrupa la certificación transversal y las tareas cuyo objeto principal es probar o endurecer el sistema.

## 4. Fases del plan maestro

### PM-00A — Fundación del portal y registro de servicios por rol

**Objetivo:** establecer la base operativa del portal existente antes de ampliar módulos departamentales: login único, contexto de sesión reutilizable, navegación por rol, separación Desarrollador/Administrador, alta de puestos y registro de servicios Apps Script por cuenta institucional. Reutilizar los componentes que ya cumplan; no reconstruirlos desde cero.

**Incluye:** login y contexto de sesión; navegación por rol; separación del plano técnico; interfaz del panel de Desarrollador para registrar puestos/servicios; asignación por rol y cuenta Google; registro de URL, Spreadsheet y carpeta Drive; modalidades individuales y compartidas; restricciones académicas/familiares de §1.1.

**Tareas iniciales:** TASK-047 (registro/gestión de servicios y consola de Desarrollador); TASK-004 (catálogo y UI de puestos/responsabilidades); F16-TASK01 (origen de TASK-004, sin implementación duplicada); TASK-505 (integración del catálogo, pendiente de recuperar su bloque original completo).

**Orden recomendado:** TASK-047 → TASK-004 → TASK-505. F16-TASK01 conserva trazabilidad y no constituye una segunda implementación. Verificar dependencias reales antes de cada tarea.

**Avance C3.013:** TASK-047 completada en alcance local/contractual; el escenario real multi-cuenta queda registrado en beta_test.txt. La siguiente tarea elegible es TASK-004. TASK-505 permanece después de TASK-004 y sujeto a la recuperación de su bloque original completo.

**Avance C3.014:** TASK-004 / F16-TASK01 tiene catálogo, asignación multiempleado, vigencias, suplencias, revocación histórica, motivo de auditoría y compatibilidad con usuarios de rol heredado. La corrección de vigencia de fin de mes y las pruebas de contención/liberación de LockService y compensación de auditoría están incluidas. GitHub Actions run 45387732320 — SUCCESS; 68/68 pruebas Node.js PASS, ocho `node --check` y `git diff --check` PASS. Las pruebas locales no se ejecutaron porque el entorno carece de checkout y la clonación falló por DNS; TASK-004 permanece En ejecución hasta obtener PASS local. La integración real USER Apps Script/Sheets está registrada como Pendiente beta.

**Avance C3.015 — cierre TASK-004 y selección TASK-505:** TASK-004 queda Completada en alcance local/código. GitHub Actions run 45389871296 — SUCCESS; suite completa 70/70 Node.js PASS (incluye 21 pruebas del contrato de catálogo/asignaciones), ocho node --check PASS y git diff --check PASS. Se añadieron pruebas de liberación de LockService tras alta exitosa y de rollback del catálogo cuando falla auditoría. El runner aislado ejecutó el código fuente del commit; el intento de checkout local en este entorno sigue sin ser posible por DNS y se registra con precisión, sin etiquetarlo como ejecución en máquina local. La prueba de integración desplegada USER Apps Script/Sheets sigue Pendiente beta y no bloquea el cierre local. Se recuperó de Auditoría/legacy/Pendientes.md el bloque original íntegro de TASK-505 y AUD-NG-225; TASK-505 es la siguiente tarea elegible, con alcance de integridad referencial, no-destructividad, vigencias, historial, UI y dashboard dinámico. F16-TASK01 queda como trazabilidad de origen, sin implementación paralela.

**Puerta de salida:** el portal inicia sesión una sola vez; el contexto se reutiliza sin prompts redundantes; Desarrollador y Administrador están separados; el panel permite registrar puestos/servicios; las modalidades y restricciones de privacidad están verificadas localmente. Despliegues reales se validan en beta. TASK-004 cerrada localmente en C3.015; TASK-505 completada en C3.016; TASK-068 (PM-01, P0, orden 1) es la siguiente tarea elegible, sujeta a revalidar la evidencia histórica vigente.

### PM-00T — Inventario, triage y resolución de dependencias

**Objetivo:** cerrar la ambigüedad antes de programar. Confirmar que cada ID representa una tarea ejecutable, una ampliación de otra tarea o un encabezado/agrupador.

**Entregables:** matriz ID → tarea madre → departamento → fase → prerrequisitos; inventario de archivos y dependencias; lista de IDs sin criterio ejecutable; relación de tareas que amplían criterios existentes.

**Regla:** los registros PM-00 no se ejecutan directamente. Se incorporan a su tarea madre o se reclasifican mediante evidencia. TASK-637, TASK-638 y TASK-639 forman el bloque inicial de inventario, mapa de dependencias y revisión manual de símbolos/ciclos.

### PM-01 — Identidad, seguridad y gobierno de acceso

**Objetivo:** disponer de una identidad única y verificable y de una autorización consistente entre todos los servicios.

**Incluye:** autenticación y claims; sesiones y revocación; RBAC/ABAC; permisos por operación; ámbitos institucionales/departamentales; roles simultáneos; propiedad de registros y archivos; aislamiento entre estudiantes, familias, docentes, departamentos e instituciones; protección de datos sensibles; auditoría de accesos.

**Requisito transversal obligatorio de rendimiento/UX de sesión:** aplicar `Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md` → “Autenticación de inicio de sesión y continuidad de sesión”: credenciales se validan al iniciar sesión; durante la sesión se reutiliza el contexto confiable sin repetir autenticación completa ni reconstruir roles/permisos/responsabilidades en cada operación ordinaria. Conservar integridad, expiración, logout, revocación y protección de recursos mediante controles ligeros y proporcionales.

**Familias y grupos principales:** TAREA-F4; F8 (seguridad/autorización); F16 (roles y responsabilidades como modelo, separando función de permiso); F40 (seguridad documental, en su parte de autorización); TASK-068/153/636/682 y los registros AUD-NG que describen bypasses, IDOR, permisos o exposición de datos.

**Puerta de salida:** todas las rutas sensibles derivan actor, rol y ámbito desde identidad verificada en servidor; ninguna autorización depende de `authRole` o IDs manipulables del payload; permisos positivos y negativos probados en cada servicio; revocación y expiración efectivas.

### PM-02 — Arquitectura, datos, contratos y persistencia

**Objetivo:** establecer las estructuras y reglas compartidas que evitan divergencias entre servicios.

**Incluye:** inventario de código y activos; mapa estático/dinámico de dependencias; modularización con contratos compatibles; IDs canónicos; catálogos maestros; fuente de verdad por entidad; esquemas y relaciones; integridad referencial; transacciones e idempotencia; configuración jerárquica versionada; persistencia; provisión real de recursos; límites y adaptadores entre servicios.

**Familias y grupos principales:** F8 (inventario, rutas, modularización); F26; F35-ID; F37; FASE2; parte de F30; TASK-637/638/639/679/680; AUD-NG y TASK asociados a IDs, esquemas, catálogos, persistencia y fuente única de verdad.

**Puerta de salida:** cada entidad tiene propietario de escritura, ID estable, esquema, relaciones y consumidores documentados; contratos versionados y validados; no existen escrituras cruzadas sin autoridad ni mutaciones parciales; las pruebas de concurrencia/idempotencia son reproducibles.

### PM-03 — Integración interservicio, eventos y workflows

**Objetivo:** coordinar operaciones que atraviesan módulos sin duplicar efectos ni dejar estados parciales.

**Incluye:** contratos API; autenticación HMAC entre servicios; enrutamiento de destinos; eventos persistentes; colas y reintentos; idempotencia de extremo a extremo; Sagas/compensaciones; workflows y transiciones de estado; notificaciones; bandejas de trabajo; SLA; integraciones externas y webhooks.

**Familias y grupos principales:** F23, F25, F30, F34 (integración de justificaciones, bandejas y eventos), parte de F37, TASK-681, AUD-NG-069/071 y las tareas de integración/notificación/aprobación.

**Puerta de salida:** operaciones distribuidas con correlación, deduplicación, estados recuperables y compensación; fallos y reintentos observables; ningún evento se considera entregado sin persistencia/acuse verificable.

### PM-04 — Migración, importación y preservación de datos

**Objetivo:** llevar datos y documentos existentes a los modelos canónicos sin pérdida ni exposición.

**Subetapas obligatorias:**
1. Inventario de fuentes, responsables, sensibilidad y volumen.
2. Correspondencia de IDs, mapeo de columnas/campos y reglas de transformación.
3. Validación previa, detección de duplicados y referencias huérfanas.
4. Staging aislado, anonimización de datos sensibles y respaldo verificable.
5. Importación por lotes reanudables, idempotentes y reversibles.
6. Conciliación cuantitativa/cualitativa y revisión de excepciones.
7. Piloto por departamento y aprobación de propietarios de datos.
8. Sincronización delta y transición, después de la puerta PM-09.

**Familias y grupos principales:** F29, F35, F39, F41; TASK-068, 071, 073, 079, 081, 109, 118, 132–138 y tareas de importación, archivo, OCR, conciliación y respaldo.

**Puerta de salida:** cada lote conserva procedencia, conteos, hashes, errores, relaciones y resultado; las diferencias quedan conciliadas y aprobadas; rollback probado; no se expone información real en pruebas.

### PM-05 — Servicios funcionales por área institucional

Se ejecuta por subflujos, no por una migración masiva de todos los departamentos. Los servicios comunes de PM-01 a PM-03 deben estar aprobados antes de integrar operaciones reales.

**PM-05A — Secretaría, admisiones y expediente del estudiante**
1. Solicitud/admisión, validación, entrevistas, lista de espera y decisión.
2. Alta de estudiante, identidad, expediente, documentos y relaciones familiares.
3. Matrícula, reingreso, traslado, retiro, cambios de sección y ciclo de vida.
4. Servicios de Secretaría y seguimiento de trámites.
5. Integración con facturación, asistencia, docentes y portal familiar.

**PM-05B — Estructura académica y operación docente**
1. Catálogo curricular, planes, áreas, asignaturas, grados, secciones y oferta.
2. Asignaciones docentes y responsabilidades académicas.
3. Calendario, aulas, recursos, carga laboral y horarios sin conflictos.
4. Asistencia, justificaciones, convivencia y seguimiento.
5. Evaluaciones, exámenes, rúbricas, calificaciones, aprobación y publicación.
6. Boletines, certificados, historiales e informes académicos.

**PM-05C — Recursos humanos**
1. Departamentos, cargos, organigrama y roles organizativos.
2. Expediente laboral, contratos, incorporación, adscripciones y vigencias.
3. Asistencia laboral, vacaciones, permisos y sustituciones.
4. Desvinculación/offboarding con revocación coordinada.
5. Nómina, deducciones, beneficios, aportaciones legales y boletas.

**PM-05D — Contabilidad y finanzas**
1. Políticas y tarifas versionadas por período.
2. Cargos, becas, descuentos, morosidad y cuentas por cobrar.
3. Pagos, abonos, pasarelas, webhooks y recibos.
4. Facturación fiscal, CAI, correlativos y comprobantes.
5. Caja, bancos, conciliación y cierres por sesión/cuenta.
6. Compras, proveedores, recepción, cuentas por pagar y presupuesto.
7. Activos, inventario, depreciación, almacenes y reportes financieros.

**PM-05E — Servicios complementarios**
- Biblioteca: catálogo, ejemplares, inventario, préstamos, reservas, devoluciones, multas, OPAC y notificaciones.
- Transporte: rutas, paradas, vehículos, conductores, asignaciones familiares, control de abordaje, incidencias, seguridad y cobros.

**Familias principales:** F5–F7, F9–F11, F16–F21, F18–F19, F20–F21 y tareas TASK/TAREA relacionadas con cada flujo.

**Puerta de salida:** cada módulo persiste en su fuente autorizada, respeta los permisos y relaciones, registra eventos, soporta estados inválidos y ofrece pruebas de negocio positivas/negativas. No se habilita una pantalla antes de validar el servicio que la alimenta.

### PM-06 — Documentos, formularios, firmas y trámites

**Objetivo:** disponer de un ciclo documental institucional seguro, trazable y legalmente controlado.

**Orden recomendado:**
1. Inventario, clasificación, metadatos, propietario y sensibilidad.
2. Almacenamiento privado, acceso autenticado, hash, versionado y custodia.
3. Catálogo de plantillas, campos y formularios; borradores y validaciones.
4. Renderizado, paginación, PDF binario, CUV y verificación.
5. Solicitudes, bandejas, revisiones, subsanación y aprobaciones.
6. Firma, múltiples firmantes, certificados, acuses de entrega/lectura.
7. Retención, bloqueo legal, archivo, búsqueda y OCR asistido.
8. Integración de documentos con expedientes, pagos, RR. HH. y portales.

**Familias principales:** F22, F31, F32, F33, F34 y las partes documentales de F39/F40/F41.

**Puerta de salida:** originales y versiones preservados; acceso privado por expediente/ámbito; integridad criptográfica comprobada; firmas y acuses verificables; ninguna URL pública como sustituto de autorización.

### PM-07 — Portales, experiencia, paneles y analítica

**Objetivo:** exponer procesos ya estables mediante experiencias coherentes para cada perfil.

**Orden:** componentes comunes de navegación y sesión → vistas y formularios por rol → portales de Secretaría/Dirección/Contabilidad/Docente/Estudiante/Padre → filtros, paginación y preferencias → notificaciones y actividad reciente → reportes e indicadores.

**Familias principales:** T-UX, F24, F38 y tareas de dashboards, vistas, ayuda, accesibilidad, reportes y analítica.

**Puerta de salida:** cada vista usa datos reales del servicio autorizado; los filtros respetan ámbito; el estado se reconstruye después de recargar; no hay datos de demostración en resultados institucionales.

### PM-08 — Pruebas integrales, resiliencia y observabilidad

**Objetivo:** certificar el comportamiento del portal como un sistema integrado.

**Incluye:** pruebas unitarias de negocio; contratos API; integración; E2E por rol; concurrencia; idempotencia; persistencia; permisos negativos; aislamiento de datos; regresión visual/funcional; cuotas Apps Script; rendimiento; monitoreo; respaldo/restauración; pruebas de fallo y recuperación.

**Familias y grupos principales:** F27, F28, F41 (calidad/recuperación), tareas de pruebas de F8/F9/F24/F29/F30/F37/F40 y TASK-633/634/635.

**Puerta de salida:** reporte reproducible con PASS/FAIL/BLOCKED, datos aislados, evidencias, métricas y regresiones identificadas. Un test de presencia textual o un mensaje de éxito no acredita comportamiento.

### PM-09 — Piloto, cutover y retiro controlado de legado

**Objetivo:** activar el sistema sin pérdida de datos ni interrupción no controlada.

**Secuencia:** aprobación de criterios → piloto acotado → conciliación → capacitación/soporte → respaldo completo → congelamiento de escrituras legadas → delta sync → cambio de fuente de verdad → monitoreo intensivo → aceptación institucional → archivo de legado en solo lectura → decommissioning autorizado.

**Incluye:** tareas de cutover, pilotos, aprobaciones de migración, RPO/RTO, contingencia y retiro formal. No se ejecuta antes de superar PM-01 a PM-08 y obtener aceptación de cada propietario funcional.

## 5. Dependencias críticas entre áreas

