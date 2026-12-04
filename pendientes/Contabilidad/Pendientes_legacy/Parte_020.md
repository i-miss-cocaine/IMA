  - Una respuesta vacía válida muestra cero solo cuando el servicio confirma que no existen registros; un error o dato ausente se representa como no disponible.
  - Los accesos directos conducen a registros/operaciones reales y no a controles decorativos o vistas sin acción.
  - Pruebas reproducibles cubren usuario sin asignaciones, período sin registros, respuestas parciales, error de servicio, datos obsoletos y valores positivos/cero.
- **Relaciones y límites:** T-UX-16 cubre el centro de notificaciones y la diferenciación de avisos/tareas/aprobaciones; TAREA-04 cubre optimización de paneles analíticos y tablas extensas. Se reutilizan sus contratos sin duplicar su alcance. TASK-487 se limita a integrar y hacer correctos los resúmenes de Estudiante, Docente y Contabilidad.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-637 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK02.md -->
### [ ] [TASK-637] Completar el inventario integral de archivos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Referencia:** AUD-NG-281.
- **Severidad:** ALTO.
- **Prioridad:** P1.
- **Estado histórico anterior:** Completada (C1.295; inventario integral reconciliado, autoauditoría y Code Review documental aprobados).
- **Estado:** Pendiente.
- **Objetivo y acción:** generar y mantener un inventario exhaustivo de los 974 archivos versionados, con ruta exacta, tipo, tamaño, SHA, área funcional, propósito y condición de uso; reconciliarlo con el árbol Git vigente y contemplar contenido académico, assets, datos, documentación, pruebas, configuración y backend.
- **Archivos/módulos afectados:** `docs/architecture/repository-inventory.md`, `AUDITORIAS/MapaDependencias.md`, árbol completo del repositorio.
- **Dependencias:** árbol Git de la rama de trabajo, documentación vigente, punto de entrada `index.html`.
- **Criterios de aceptación:** 100 % de las rutas versionadas presentes una sola vez; ningún archivo omitido o inventado; clasificación verificable; diferencias de árbol registradas; no renombrar el punto de entrada.
- **Alcance:** documentación e inventario, sin mover ni alterar archivos fuente.

- **Ampliación por auditoría AUD-NG-344:** el requisito original conserva la cifra histórica de 974; el árbol Git del HEAD auditado contiene 999 blobs versionados. La cobertura se ajusta a los 999 archivos reales, sin borrar el dato original.
- **Aclaración de ruta AUD-NG-346:** la ubicación vigente del mapa es `Auditoría/MapaDependencias.md`; la referencia histórica `AUDITORIAS/MapaDependencias.md` no debe usarse como ruta activa.
- **Evidencia de cierre:** inventario `docs/architecture/repository-inventory.md`, blob SHA `41f8e122eb7171c9f59a0552c9ad13ac4c90f9b0`; Git tree `b0042a7edd424ebf8efab7bcd1aace3641f08b23`; 999 rutas únicas con tamaño y SHA.
- **Pruebas:** 999/999 rutas; unicidad; tamaño/SHA; clasificación; punto de entrada `index.html` sin cambios.
- **Seguimiento C1.283 / AUD-NG-347:** la reauditoría posterior detectó dos informes creados en el commit anterior que no estaban en el snapshot de 999. Se amplía la cobertura a 1.002 rutas, incluyendo el informe de seguimiento C1.283.
- **Estado operativo:** Pendiente; la evidencia histórica se conserva como antecedente y no acredita cierre del Plan Maestro.
- **Evidencia adicional:** tree C1.282 `e052e8781270a0a23aedd2d90177b601d8df063a`; informe `Auditoría/AUDITORIA_TASK-637_C1.283.md` blob `af96fa04c573dbacdb6c3637aeed35dea9462cad`.
- **Seguimiento C1.287 / AUD-NG-348:** el tree de partida `bdce474c52cfc4d85614dcdf6960189748f85ccc` contiene 1.010 blobs (no truncado); la tabla anterior tenía 1.001 filas, omitía 9 rutas y 12 metadatos estaban desactualizados. Se amplía TASK-637 sin duplicar el ID.
- **Evidencia de implementación:** inventario actualizado a 1.011 rutas únicas, incluyendo el informe C1.287 creado en la misma iteración; tamaños y SHA contrastados con Git tree/blob, autorreferencia SELF con tamaño exacto. `index.html` conserva SHA `cd742047cdc4948259dd721119429b04f78330ca`.
- **Estado al cierre C1.287:** implementación documental validada; el estado Completada se confirma en C1.288 conforme a la definición normativa: cierre de implementación y controles internos, sin esperar aprobación del usuario ni certificación beta.

---


- Reapertura C1.294: tree 1.018 blobs; inventario 1.013 rutas; cinco informes C1.289-C1.293 omitidos y once filas con SHA/tamaño desactualizados.
- Acción: regenerar desde tree final, incluir cinco informes y corregir once filas; reconciliar artefactos del commit correctivo.
- Criterios: 100 % blobs, una ruta por fila, cero omisiones/obsoletos, SHA/tamaños exactos, SELF verificado, tree no truncado, index.html intacto, autoauditoría y Code Review.
- TASK-638 queda bloqueada hasta cierre verificado.

- **Cierre C1.295 / AUD-NG-362:** inventario reconciliado con 1.021 blobs del tree final; 1.021 rutas únicas, cero omisiones, rutas obsoletas o SHA/tamaños desactualizados. Se incorporan los informes C1.289-C1.294, el checkpoint Parte_0002 y el informe C1.295.
- **Verificaciones internas:** tipo, tamaño UTF-8 en bytes y SHA de cada blob; autorreferencia SELF con tamaño exacto y SHA externo; resumen por área recalculado; `index.html` conserva SHA `cd742047cdc4948259dd721119429b04f78330ca`.
- **Code Review:** aprobado para el alcance documental; no se modificaron archivos de código, rutas, servicios ni `index.html`.
- **Pruebas beta:** no aplican al cierre documental; escenarios funcionales permanecen en su catálogo y no se declaran ejecutados.
- **Dependencia:** TASK-638 se reanudará después de verificar este commit A y completar su auditoría preimplementación; no se mezcla en este commit.
<!-- ID: TASK-638 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK02.md -->
### [ ] [TASK-638] Trazar dependencias estáticas y dinámicas de extremo a extremo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Referencia:** AUD-NG-282.
- **Severidad:** ALTO.
- **Prioridad:** P1.
- **Estado histórico anterior:** Completada (C1.301; matriz estática de dependencias, consumidores, dispatchers, handlers, persistencia y contratos documentada en Auditoría/MapaDependencias.md, sección C1.301; limitaciones de deployments y pruebas runtime declaradas).
- **Estado:** Pendiente.
- **Objetivo y acción:** documentar por archivo las dependencias HTML `script/link`, CSS, imágenes, fuentes, imports, referencias dinámicas, rutas, endpoints, acciones backend, contratos y servicios externos; distinguir referencias comprobadas de inferidas y registrar consumidores/proveedores.
- **Archivos/módulos afectados:** HTML, JS, CSS, JSON, GAS, configuración, documentación y recursos del repositorio; `AUDITORIAS/MapaDependencias.md`.
- **Dependencias:** TASK-637, catálogo completo de archivos.
- **Criterios de aceptación:** cada dependencia explícita tiene origen y destino exactos; referencias relativas y sensibles a mayúsculas quedan identificadas; rutas dinámicas y endpoints tienen contrato documentado; no se declaran rutas funcionales sin evidencia verificable.
- **Alcance:** auditoría y documentación; no cambiar rutas ni contratos durante la auditoría.

---

<!-- ID: TASK-660 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK06.md -->
### [ ] [TASK-660] Inventariar ubicaciones y limpiar temporales huérfanos de forma segura
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-305.
- **Severidad:** ALTO/P1.
- **Objetivo:** identificar los destinos de materiales, entregas, versiones, proyectos y cargas temporales y evitar acumulación de residuos.
- **Acción:** definir catálogo de carpetas con ID/propósito/propietario; registrar la ubicación real y relación de cada archivo con su entrega/material/versión; implementar reconciliación de sesiones expiradas y temporales sin referencia; exigir antigüedad, estado terminal y ausencia de vínculo antes de limpiar; poner en cuarentena y generar reporte antes de eliminar; nunca enviar a papelera archivos académicos válidos automáticamente.
- **Archivos/módulos:** backend/task-service/Code.gs; js/student.js; administración de almacenamiento; documentación de carpetas.
- **Dependencias:** TASK-656 y TASK-659.
- **Alcance:** inventario, reconciliación y limpieza controlada de temporales; no purgar archivos productivos en la primera fase.
- **Criterios de aceptación:** todas las rutas utilizadas aparecen en catálogo; archivos válidos se conservan; huérfanos se identifican con evidencia; temporales vencidos se ponen en cuarentena; toda limpieza es auditable y reversible; pruebas con fixtures.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: AUD-NG-173 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-173] Integrar y completar la vista de actividad reciente contextual
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoría de tareas completadas, T-UX-26; evidencia en `js/ui-common.js` y `ChangesLogs.txt` (octubre de 2026).
- **Severidad/Clasificación:** Medio (P2; integración funcional, navegación y privacidad de actividad).
- **Archivos Involucrados:** `js/ui-common.js`, paneles de control por rol, módulos que generan actividad, pruebas de regresión; relacionado con TASK-067 y TASK-221.
- **Problema Detectado:** T-UX-26 implementó `recordRecentActivity`, `getRecentActivity` y `renderContextualRecentActivity`, pero la auditoría no encontró llamadas a esas funciones ni integración del renderizador en los paneles principales revisados (Dirección, Coordinación, Secretaría, Contabilidad, Docente, Estudiante y Desarrollador). Por tanto, el bloque de código existe, pero no se demuestra una vista visible ni un flujo real de registro. El almacenamiento utiliza una clave global de localStorage sin identidad de usuario/institución; el filtrado solo por rol no aísla cuentas. La navegación solo llama a `switchActiveView`; no se demuestra que `targetId` abra o restaure el registro concreto. El renderizado concatena `title` y `description` en `innerHTML` sin escape contextual.
- **Alcance y requisitos:**
  1. Integrar el panel en los dashboards pertinentes por rol y conectar eventos reales de módulos, sin inventar actividad ni registrar datos sensibles.
  2. Asegurar aislamiento por `authUserId` e `institucionId`, coordinado con TASK-067; las reglas de visibilidad deben basarse en permisos vigentes, no solo en valores de rol almacenados localmente.
  3. Distinguir claramente entradas informativas de tareas pendientes y enlazar las tareas accionables con la bandeja institucional TASK-221, evitando duplicar su fuente de verdad.
  4. Hacer que el destino valide la existencia y autorización del registro; el `targetId` debe ser consumido por el módulo destino para abrir el elemento concreto, o mostrar una alternativa clara si ya no está disponible.
  5. Insertar títulos/descripciones como texto seguro (por ejemplo, `textContent`/nodos DOM) y validar timestamps, límites y estructura de cada entrada.
  6. Definir retención, límite y limpieza de actividad, incluyendo cambio de cuenta, cierre de sesión y datos obsoletos.
  7. Añadir pruebas automatizadas y de navegador para registrar, filtrar, ordenar, renderizar, navegar, cambiar de usuario y manejar destinos inexistentes.
- **Criterios de aceptación:**
  - La vista aparece en cada dashboard que corresponda y muestra solo actividad real y autorizada.
  - El registro de actividad está conectado a eventos reales; el feed no permanece vacío por falta de productores.
  - Dos usuarios/instituciones que compartan navegador no pueden ver ni sobrescribir actividad ajena.
  - Los elementos informativos y pendientes se distinguen y los pendientes remiten a la fuente de verdad.
  - Abrir un elemento navega al registro exacto autorizado; un registro eliminado o inaccesible se maneja sin error ni fuga.
  - Contenido de texto malicioso no se interpreta como HTML ejecutable.
  - Las pruebas cubren orden temporal, roles, permisos, cambio de cuenta y navegación.
- **Estado:** [ ] Pendiente

---

<!-- ID: F11-TASK16 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md -->
### [ ] [F11-TASK16] Ampliar reportes contables y balance de comprobación
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** sección 16 (backlog unificado); no se documenta una brecha técnica individual adicional en las secciones 1-4.
- **Severidad:** Media. **Objetivo:** ofrecer reportes contables consolidados y verificables para control financiero.
- **Acción ejecutable:** especificar y desarrollar reportes requeridos y balance de comprobación a partir de asientos contabilizados, con filtros por periodo/cuenta/centro de costo y conciliación de totales.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `AsientosContables`, `getChartOfAccounts` y reportes financieros.
- **Dependencias/riesgos:** integridad de F11-Task02, catálogo de cuentas y periodos cerrados; riesgo de reportes que no concilien con el libro contable.
- **Alcance:** reportes y balance de comprobación; no crear datos contables derivados que sustituyan los asientos fuente.
- **Criterios de aceptación:** débitos y créditos cuadran por periodo; filtros y saldos son reproducibles; totales concilian con asientos fuente; se preservan periodos cerrados.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe solo registra esta mejora en el backlog.

---

<!-- ID: F17-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK09] Crear interfaz gráfica de administración de políticas fiscales y techos salariales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Media (Parametrización contable)
- **Componentes Afectados:** `dashboard-recursos-humanos.html`, `dashboard-contabilidad.html`.
- **Solución Propuesta:** Panel interactivo para actualizar techos del IHSS y tramos del ISR sin editar la base de datos.
- **Hallazgo de origen:** backlog G.3; tabla D/F17-04 y sección C describen parámetros fiscales que requieren actualización por ejercicio.
- **Severidad:** Media. **Objetivo:** permitir que roles autorizados administren políticas fiscales con vigencia y trazabilidad.
- **Acción ejecutable:** crear panel en RR. HH./Contabilidad para consultar, versionar y actualizar techos IHSS, tramos ISR y parámetros relacionados; validar rangos, fechas efectivas y usuario aprobador.
- **Archivos/módulos:** `dashboard-recursos-humanos.html`, `dashboard-contabilidad.html`, `backend/accounting-service/Code.gs`, `configureFiscalPolicy`, `getFiscalPolicies`, `PoliticasFiscales`.
- **Dependencias/riesgos:** fuentes oficiales, permisos financieros, versionado y períodos cerrados; riesgo de cambios fiscales no autorizados o aplicados retroactivamente.
- **Alcance:** interfaz de configuración de políticas; no sustituye la validación normativa ni altera planillas ya cerradas.
- **Criterios de aceptación:** roles autorizados pueden crear nueva versión con vigencia; valores se validan; cada cálculo conserva versión usada; cambios auditados y no retroactivos.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe describe endpoints de política, pero no una interfaz gráfica de administración.

---

<!-- ID: F17-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
