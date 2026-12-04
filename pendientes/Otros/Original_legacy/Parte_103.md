  - [ ] Las imágenes en tablas extensas no se descargan hasta que el usuario se desplaza cerca de ellas en pantalla.
  - [ ] Se comprueba una reducción mínima del 75% en el uso de ancho de banda en la carga de imágenes respecto a la línea base.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15569-15601; clave TASK-429; asignación única: Otros -->

---

<!-- ID: TASK-434 | Fuentes: Pendientes.md -->
### [ ] [TASK-434] BLOQUE 3. DOCUMENTACIÓN, CAPACITACIÓN Y PREPARACIÓN INSTITUCIONAL (P2)


---

<!-- ID: TASK-439 | Fuentes: Pendientes.md -->
### [ ] [TASK-439] BLOQUE 3. EXPERIENCIA, VERIFICACIÓN Y CAPACIDADES AVANZADAS — PRIORIDAD P2


---

<!-- ID: TASK-446 | Fuentes: Pendientes.md -->
### [ ] [TASK-446] BLOQUE 3. RECONOCIMIENTO AUTOMÁTICO Y PROCESAMIENTO INTELIGENTE (P2)


---

<!-- ID: TASK-450 | Fuentes: Pendientes.md -->
### [ ] [TASK-450] BLOQUE 3. AUTOMATIZACIÓN AVANZADA Y AMPLIACIÓN DE CAPACIDADES (P2)


---

<!-- ID: TASK-470 | Fuentes: Pendientes.md -->
### [ ] [TASK-470] P3 — PRIORIDAD BAJA


---

<!-- ID: TASK-473 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-473] [P3] [Calidad y Testing - Ampliación de Pruebas Automatizadas de Integración y Regresión]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas implementadas de la Fase 23 (`F23-Task01` a `F23-Task26`).
- **Capacidades Relacionadas:** F23-032 y todas las subcapacidades de la Fase 23.
- **Problema Detectado:**
  La suite de pruebas existente está implementada parcialmente y no cubre suficientemente los escenarios de concurrencia, multicuenta, recuperación y ejecución distribuida.
- **Requisitos Funcionales:**
  1. Ampliar las pruebas automatizadas de definiciones, validación estructural y transiciones de flujos.
  2. Validar exhaustivamente permisos y roles RBAC/ABAC sobre cada etapa.
  3. Ejecutar pruebas de estrés con decisiones simultáneas concurrentes para validar `LockService`.
  4. Probar escenarios de solicitudes duplicadas para verificar el motor de idempotencia.
  5. Probar procesos paralelos con compuertas de bifurcación y convergencia AND/OR.
  6. Validar condiciones de enrutamiento basadas en reglas de negocio y montos.
  7. Probar temporizadores, vencimientos de SLA y escalamiento jerárquico automático.
  8. Probar delegaciones temporales de aprobación por ausencia.
  9. Probar comunicación autenticada entre microservicios de diferentes cuentas mediante HMAC.
  10. Probar revocación de credenciales y aislamiento de servicios no autorizados.
  11. Probar simulación de servicios caídos o desconectados.
  12. Validar colas de reintentos con retroceso exponencial.
  13. Probar recuperación y reanudación de trabajos extensos interrumpidos.
  14. Verificar la integridad de la cadena criptográfica de hash en el historial de auditoría.
  15. Probar compatibilidad hacia atrás entre diferentes versiones publicadas de un mismo workflow.
  16. Probar resolución dinámica de fuentes de datos mediante `resolveSpreadsheetSource`.
  17. Asegurar no regresión de todas las funcionalidades y suites previas (Fases 9, 10, 11, 15, 16, 17, 18, 19, 20, 21, 22).
- **Comportamiento Esperado:**
  Las nuevas implementaciones deberán contar con pruebas reproducibles que permitan comprobar que las capacidades existentes continúan funcionando y que las nuevas no introducen regresiones en el ecosistema.
- **Criterios de Aceptación:**
  - [ ] Ejecutar la suite completa y verificar resultados 100% reproducibles y exitosos.
  - [ ] Comprobar que los casos multicuenta se ejecutan en cuentas y servicios de prueba independientes.
  - [ ] Verificar que los escenarios de concurrencia e idempotencia se cubren y pasan satisfactoriamente.
  - [ ] Comprobar que cualquier regresión en funcionalidades previas bloquea la aprobación de la entrega.
  - [ ] Generar un reporte estructurado de resultados por subcapacidad y cobertura de pruebas.
  - [ ] Todas las pruebas de regresión previas (53/53) se mantienen aprobadas al 100%.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-501 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK07.md ; Pendientes.md -->
### [ ] [TASK-501] Matriz de permisos por módulo y ámbito
- **Origen:** AUD-NG-221, dependencia de CA-AD-102.
- **Componentes:** USER Code.gs y motor de autorización compartido.
- **Acciones:** evaluar role+module+action+scope y resolver conflictos/denegaciones explícitas; invalidar caché al cambiar reglas; exponer al dashboard solo capacidades efectivas y no el catálogo completo.
- **Aceptación adicional:** el mismo rol puede acceder a un módulo/ámbito y ser rechazado en otro; falta de regla, módulo desconocido o error de consulta no concede acceso.
- **Estado:** TASK-501 permanece [ ] Pendiente.
- **Problema:** Se ignoran módulo/ámbito, el upsert colisiona por rol+acción y no existe UI; el editor no tiene guardia interna de rol.
- **Corrección:** aplicar dimensiones en cinco servicios, validar catálogos, restringir editor, implementar UI y versionar/auditar cambios.
- **Aceptación:** reglas del mismo rol/acción con módulos/ámbitos distintos funcionan; perfiles no autorizados no editan; pruebas positivas/negativas pasan en USER/ACADEMIC/ACCOUNTING/TASK/EXAM.
- **Estado:** [ ] Pendiente
