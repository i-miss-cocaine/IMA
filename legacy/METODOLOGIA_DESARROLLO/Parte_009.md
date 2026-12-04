# 21. ESTADO DE IMPLEMENTACIÓN Y PLAN DE PRUEBAS FUNCIONALES BETA

## 21.1 Significado normativo de «Completada»
1. **Completada** describe exclusivamente la implementación de la tarea: todos los requisitos de su alcance están desarrollados, integrados y documentados.
2. Para marcarla Completada deben realizarse autoauditoría, verificaciones técnicas internas aplicables y Code Review interno aprobado, sin defectos bloqueantes abiertos; debe existir evidencia y commit/checkpoint publicado.
3. No se requiere aprobación del usuario, aceptación institucional ni ejecución previa de la campaña beta.
4. No marcar Completada si faltan requisitos de implementación, hay cambios parciales, errores bloqueantes conocidos, Code Review pendiente/reprobado o evidencia insuficiente.
5. Un hallazgo posterior que demuestre incumplimiento de implementación permite reabrir la tarea. La ausencia de pruebas beta por sí sola no.
6. La certificación funcional beta tiene estado y evidencia separados; Completada no significa «aceptada en beta».

## 21.2 Archivo maestro de pruebas beta
El catálogo y registro maestro es `beta_test.txt` en la raíz del repositorio. `docs/testing/PRUEBAS_FUNCIONALES_BETA.md` es histórico y no recibe nuevos casos. El catálogo raíz se amplía durante el desarrollo y se ejecuta cuando IMA entre formalmente en fase beta. Cada caso incluirá ID único, módulo/rol, requisito e ID de tarea, objetivo, prioridad, precondiciones, ambiente/build, datos sintéticos/anonimizados, pasos, resultado esperado/real, estado (Pendiente/PASS/FAIL/BLOCKED/No aplica), severidad, evidencia, fecha, responsable e incidencia/tarea derivada.

## 21.3 Familias de pruebas a preparar para beta
- Smoke, disponibilidad, login/logout y navegación crítica.
- Flujos funcionales por rol: Dirección, Secretaría, Contabilidad, Docente, Estudiante, Padre y Otros; permisos positivos y negativos.
- CRUD, reglas de negocio, validaciones, transiciones y estados inválidos.
- Persistencia, reconstrucción tras recarga, integridad, unicidad, relaciones y conciliación.
- Integración/API, contratos, autenticación interservicio, errores, timeouts, reintentos e idempotencia.
- E2E interdepartamental y workflows de solicitud, aprobación, rechazo, subsanación y cierre.
- Documentos, formularios, PDF, versiones, firmas, acuses, permisos y retención.
- Notificaciones, eventos, destinatarios, deduplicación y recuperación.
- Seguridad, privacidad, RBAC/ABAC, IDOR, aislamiento institucional y sesiones.
- Concurrencia, consistencia, doble envío, conflictos y transacciones.
- Migración/importación, conteos, hashes, huérfanos, conciliación y rollback.
- Compatibilidad de navegadores/dispositivos, responsive, accesibilidad y usabilidad.
- Rendimiento, carga, picos, cuotas y límites de Apps Script/servicios.
- Resiliencia, fallos de red/servicio, respaldo, restauración y continuidad.
- Regresión funcional transversal por módulos y roles.
- Auditoría, trazabilidad, logs, métricas y alertas sin exponer datos sensibles.

## 21.4 Reglas de ejecución y salida beta
1. Ejecutar solo en beta/staging aislado con datos sintéticos o anonimizados; nunca pruebas destructivas en producción.
2. Antes de iniciar, registrar build/commit, ambiente, módulos, roles, responsables, ventanas, respaldo, criterios de entrada/salida y navegadores/dispositivos objetivo.
3. Priorizar seguridad, privacidad, integridad, persistencia y flujos institucionales críticos.
4. Cada escenario no ejecutado permanece Pendiente; nunca inferir PASS por inspección de código o pruebas unitarias.
5. Todo FAIL requiere pasos reproducibles, evidencia, severidad e incidencia/tarea correctiva. Bloquear salida beta ante defectos de seguridad, datos o procesos críticos.
6. Las tareas implementadas pueden estar Completadas mientras los escenarios beta relacionados siguen Pendientes. Un defecto beta puede abrir una corrección sin falsificar el historial.
7. La salida beta exige escenarios críticos ejecutados, cero P0 abiertos, tratamiento explícito de P1, regresión crítica, seguridad/integridad, respaldo/restauración y decisión documentada de continuar/corregir/detener. No equivale a que cada tarea individual esté Completada.


## 21.5 Regla obligatoria: pruebas locales y pruebas diferidas a beta
1. **Ninguna prueba funcional que dependa de un servicio desplegado, deployment remoto, credenciales/propiedades de un entorno externo, infraestructura institucional o datos/recursos reales puede bloquear la finalización de una tarea de implementación.** Tampoco se exige desplegar un servicio para marcar la tarea Completada.
2. Antes de cerrar una tarea, deben ejecutarse todas las pruebas y verificaciones locales aplicables al alcance: análisis sintáctico/parseo; lint y formato cuando estén configurados; revisión estática; resolución de imports/dependencias; análisis de tipos y esquemas; revisión de contratos; pruebas unitarias; pruebas de lógica y reglas de negocio; pruebas deterministas con mocks/stubs/fixtures locales; pruebas de seguridad reproducibles localmente; pruebas de regresión local; y Code Review. Si no existe una prueba pertinente para lógica nueva o modificada, crearla o ampliar el contrato correspondiente y ejecutarlo. No omitir ni diferir una prueba local por existir una futura campaña beta.
3. Una tarea no puede marcarse Completada si alguna prueba o verificación local aplicable está FAIL, BLOCKED o NOT RUN. Si una prueba local aplicable no puede ejecutarse por limitación técnica, registrar la causa y mantener la tarea En ejecución o Bloqueada según corresponda; no se considera satisfecha ni se sustituye por CI. Todo defecto reproducible debe corregirse y las pruebas afectadas deben volver a ejecutarse.
4. Se consideran **pruebas diferidas a beta**, entre otras: despliegue/publicación de Apps Script o microservicios; smoke test contra URLs desplegadas; HTTP real entre servicios; integración con Drive/Sheets/servicios externos reales; pruebas E2E en navegador contra la plataforma desplegada; flujos interdepartamentales con servicios vivos; pruebas de carga/concurrencia sobre infraestructura desplegada; y validación de cuotas, permisos o propiedades remotas. Se registran en `beta_test.txt` y permanecen Pendientes beta hasta que exista el entorno autorizado.
5. Cada prueba diferida debe registrarse con ID único, tarea y requisito de origen, módulo/servicio, escenario, objetivo, precondiciones, ambiente requerido, datos sintéticos, pasos, resultado esperado, prioridad/severidad, estado, evidencia y responsable. No registrar secretos, credenciales ni datos personales reales.
6. **Estados separados:** la tarea puede estar Completada cuando la implementación está terminada y todas las pruebas/verificaciones locales aplicables fueron ejecutadas con PASS; el caso remoto correspondiente permanece Pendiente beta. No convertir esa espera en tarea Bloqueada ni dejar la tarea de implementación En ejecución por ausencia de deployment.
7. Un FAIL detectado durante beta genera el hallazgo/tarea correctiva correspondiente. Solo se reabre la tarea original cuando la evidencia demuestra que su implementación no cumplía el alcance o los criterios originales; la mera ausencia de ejecución beta no justifica reabrirla.
8. Esta sección prevalece sobre cualquier criterio, backlog, informe o instrucción anterior que condicione el cierre de una tarea a despliegues, pruebas E2E remotas o integraciones funcionales que requieren servicios desplegados. No elimina requisitos de implementación, seguridad, integridad ni verificaciones locales posibles.
