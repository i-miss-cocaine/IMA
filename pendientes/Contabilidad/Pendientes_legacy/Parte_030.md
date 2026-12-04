- **Criterios de Aceptación:** Tasas y techos configurables/versionados por ejercicio, régimen y tipo de empresa; actualizar tabla ISR SAR 2026; IHSS/RAP/Reserva Laboral conforme a normativa vigente y excepciones aplicables; reglas diferenciadas de horas extras; trazabilidad de fuente/fecha de cada política; pruebas unitarias con casos oficiales y validación por responsable contable/legal.
- **Estado:** [ ] Pendiente

---

<!-- ID: T-UX-11 | Fuentes: completadas.md -->
### [ ] [T-UX-11] Unificar la navegación contextual y conservar el estado de las vistas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 1)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, Dashboards HTML
- **Dependencias Expuestas:** Encabezados institucionales, menú principal, menú lateral de sección, rutas de navegación, listas, vistas de detalle y manejo de sesión.
- **Descripción del Alcance:**
  1. Mantener una estructura de navegación consistente entre los paneles de control.
  2. Mostrar la ubicación actual dentro de la plataforma.
  3. Conservar el contexto de las listas al abrir y cerrar vistas de detalle.
  4. Permitir volver a la sección anterior sin perder innecesariamente el trabajo.
  5. Gestionar las rutas directas, los enlaces inválidos y las sesiones vencidas.
  6. Adaptar las opciones de navegación al rol y a los permisos efectivos.
- **Criterios de Aceptación:**
  - Al abrir un registro desde una lista filtrada, regresar conserva los filtros y la página anterior.
  - Si el registro se abre mediante una ruta directa, la vista funciona sin depender de una navegación previa.
  - Los enlaces y controles de regreso conducen al destino correcto.
  - Una sesión vencida no produce una falsa confirmación de guardado.
  - Las rutas inválidas muestran una salida comprensible.
- **Estado:** Pendiente

---

<!-- ID: T-UX-16 | Fuentes: completadas.md -->
### [ ] [T-UX-16] Unificar los estados de notificaciones, tareas pendientes y aprobaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 11 & 12)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Centro de notificaciones, tareas pendientes, aprobaciones, actividad reciente y servicios de origen.
- **Descripción del Alcance:**
  1. Identificar el tipo, el origen, la fecha y el contexto de cada aviso.
  2. Diferenciar notificaciones informativas de tareas que requieren acción.
  3. Proporcionar acceso directo al registro correspondiente.
  4. Mantener estados coherentes de leído y no leído.
  5. Evitar duplicados innecesarios.
  6. Presentar tareas pendientes y aprobaciones según el rol.
- **Criterios de Aceptación:**
  - Cada notificación contiene contexto suficiente para reconocer el evento.
  - Los enlaces conducen al destino correcto.
  - Los avisos de elementos inaccesibles no revelan información sensible.
  - Las notificaciones leídas y no leídas se mantienen correctamente.
- **Estado:** Pendiente

---

<!-- ID: T-UX-17 | Fuentes: completadas.md -->
### [ ] [T-UX-17] Corregir y completar la protección de cambios no guardados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 6)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** `window.setupUnsavedChangesProtection`, formularios y navegación compartida.
- **Descripción del Alcance:**
  1. Detectar modificaciones reales respecto al estado inicial del formulario.
  2. Diferenciar formularios modificados de aquellos que ya fueron guardados.
  3. Advertir antes de abandonar una vista con cambios pendientes.
  4. Evitar advertencias innecesarias después de guardar correctamente.
  5. Gestionar formularios dinámicos y campos añadidos o eliminados.
- **Criterios de Aceptación:**
  - Modificar un campo y abandonar la vista genera una advertencia.
  - Cancelar la navegación mantiene los datos introducidos.
  - Guardar correctamente elimina la advertencia pendiente.
- **Estado:** Pendiente

---

<!-- ID: T-UX-26 | Fuentes: completadas.md -->
### [ ] [T-UX-26] Incorporar una vista de actividad reciente contextual
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 13)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Paneles de control, centro de notificaciones y registros de actividad disponibles.
- **Descripción del Alcance:**
  1. Identificar si ya existe una función equivalente.
  2. Mostrar elementos recientes pertinentes para cada rol.
  3. Distinguir actividad informativa de tareas pendientes.
  4. Permitir regresar a registros consultados recientemente cuando continúen disponibles.
- **Criterios de Aceptación:**
  - Los elementos mostrados corresponden a actividad real.
  - El orden temporal es correcto.
- **Estado:** Pendiente

---

<!-- ID: TASK-245 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-245] [P1] [Pasarelas de Pago - Recepción Autenticada de Webhooks de Pasarelas de Pago]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - Hojas `IntegracionesPasarelas`, `EventosWebhooksPasarelas`, `MovimientosCajaBancos`, `CargosEstudiante`
- **Estado de Partida:** Implementación parcial.
- **Dependencias Expuestas:** Configuración de pasarelas existente (`configureGatewayIntegration`), seguridad HMAC, contratos API y modelo de cuentas por cobrar.
- **Capacidades Relacionadas:** F25-011, F25-015, F25-016.
- **Problema que Resuelve:**
  La plataforma permite configurar pasarelas y realizar pruebas sintéticas de conexión, pero no dispone de un mecanismo completo para recibir y procesar notificaciones asíncronas de los proveedores. Sin esta capacidad, una transacción puede completarse en el proveedor externo sin que la plataforma reciba y procese automáticamente su resultado.
- **Requisitos Funcionales:**
  1. Implementar un receptor de eventos externos (`handlePaymentGatewayWebhook`) para procesar notificaciones de las pasarelas configuradas.
  2. Adaptador específico por proveedor (tarjetas, transferencias bancarias, pasarelas locales e internacionales).
  3. Recepción de eventos:
     - Recibir solicitudes HTTP POST del proveedor externo.
     - Identificar la pasarela de origen mediante endpoint o payload.
     - Identificar el tipo de evento (`payment.succeeded`, `payment.failed`, `charge.refunded`).
     - Identificar la transacción externa única.
     - Validar la autenticidad del mensaje.
     - Interpretar su contenido y registrar la recepción.
     - Determinar si el evento ya fue procesado previamente.
     - Enviar el evento a procesamiento financiero seguro.
  4. Validación de autenticidad:
     - Verificar firmas criptográficas (HMAC-SHA256 / RSA) según especificación del proveedor.
     - Validar secretos o tokens de autenticación compartidos.
     - Comprobar los encabezados requeridos (Timestamp, Signature).
     - Validar la integridad del contenido recibido.
     - Verificar correspondencia con la integración registrada en `IntegracionesPasarelas`.
     - No utilizar una simple comparación de parámetros del cliente como confirmación de pago.
  5. Idempotencia obligatoria:
     - Cada evento debe tener una referencia externa única o clave de idempotencia.
     - Evitar doble registro de pago, doble aplicación a cuentas por cobrar, doble actualización de saldo, doble notificación o doble asiento contable.
  6. Procesamiento financiero:
     - Relacionar transacción externa con referencia de pago interna y estudiante/responsable.
     - Validar importe, moneda y fecha efectiva.
     - Distinguir estados: `Pendiente`, `Confirmado`, `Rechazado`, `Cancelado`, `Reembolsado`, `En disputa`, `Pendiente de conciliación`.
     - No considerar pago confirmado hasta superar validaciones de autenticidad, importe y estado.
  7. Reintentos y eventos fuera de orden:
     - Manejar reenvíos del proveedor sin duplicar operaciones.
     - Manejar eventos recibidos fuera de orden o incompletos.
     - Conservar todos los eventos recibidos en `EventosWebhooksPasarelas` para auditoría y recuperación.
- **Cambios Necesarios:**
  1. Incorporar la recepción de webhooks en `doPost` de `accounting-service`.
  2. Implementar un adaptador para cada proveedor soportado.
  3. Incorporar verificación de firmas criptográficas.
  4. Crear hoja `EventosWebhooksPasarelas` para persistir eventos crudos.
  5. Implementar control de idempotencia estricto por `transaccionExternaId`.
  6. Relacionar eventos con cargos en `CargosEstudiante`.
  7. Incorporar validación de importe, moneda y referencia antes de liquidar.
  8. Registrar movimientos financieros confirmados en `MovimientosCajaBancos`.
  9. Incorporar estados de procesamiento y cola de recuperación.
  10. Integrar el resultado con las herramientas de conciliación bancaria existentes.
- **Comportamiento Esperado:**
  Cuando una pasarela confirme una transacción, la plataforma debe recibir el evento, verificarlo, identificar la operación interna y actualizar su estado de manera controlada.
  Si la notificación no puede verificarse o no coincide con la transacción esperada, debe quedar pendiente de revisión y no modificar los saldos financieros.
- **Criterios de Aceptación:**
  - [ ] Recibir un evento válido desde un entorno de pruebas de pasarela y procesarlo exitosamente.
  - [ ] Rechazar inmediatamente peticiones con firma inválida o adulterada (401/403).
  - [ ] Rechazar eventos correspondientes a una integración desconocida o deshabilitada.
  - [ ] Repetir el mismo evento y comprobar que no se duplica el pago ni la liquidación de saldos.
  - [ ] Probar importes y monedas diferentes a los registrados y verificar marcación como conflicto.
  - [ ] Probar referencias inexistentes y comprobar encolamiento para revisión manual.
  - [ ] Probar eventos de pago rechazado, cancelado y reembolsado actualizando el estado correspondiente.
  - [ ] Probar eventos recibidos fuera de orden sin corromper la máquina de estados financiera.
  - [ ] Interrumpir el procesamiento y verificar que el evento puede recuperarse desde la bitácora.
  - [ ] Comprobar que la recepción no modifica saldos antes de validar íntegramente la transacción.
  - [ ] Verificar que cada evento queda asociado a su transacción interna y comprobante.
  - [ ] Comprobar que las operaciones financieras resultantes mantienen su trazabilidad contable.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10450-10475; clave TASK-270; asignación única: Contabilidad -->

---

<!-- ID: TASK-409 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-409] [P2] [Control Presupuestario - Seguimiento de Objetivos Presupuestarios y Desviaciones Financieras]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** Diccionario (`F24-Task02`), metas (`F24-Task12`), alertas (`F24-Task14`), fuentes normalizadas (`F24-Task04`).
- **Capacidades Relacionadas:** F24-A05, F24-006.
- **Problema Detectado:**
  La auditoría confirma que ya existen mecanismos de disponibilidad presupuestaria y ejecución presupuestaria. Sin embargo, estas capacidades deben integrarse con el sistema general de indicadores, metas y paneles para facilitar el seguimiento de desviaciones.
- **Requisitos Funcionales:**
  1. Reutilizar e integrar los mecanismos presupuestarios existentes en el marco analítico institucional.
  2. Integrar en un cuadro comparativo unificado:
     - Presupuesto institucional aprobado por partida y centro de costo.
     - Presupuesto comprometido en órdenes de compra y contratos vigentes.
     - Presupuesto ejecutado y devengado en asientos contables.
     - Saldo disponible real en tiempo real.
     - Ingresos proyectados según tarifas de cobro y matrícula.
     - Ingresos efectivamente confirmados en caja y bancos.
     - Gastos proyectados versus gastos reales devengados.
  3. Permitir analizar las desviaciones financieras por:
     - Período o ejercicio fiscal.
     - Código de cuenta contable.
     - Categoría de gasto o ingreso.
     - Departamento institucional.
     - Proyecto o unidad operativa, cuando exista.
  4. Calcular automáticamente variaciones absolutas y porcentuales entre lo presupuestado y lo ejecutado.
  5. Identificar y clasificar situaciones de sobreejecución y subejecución presupuestaria.
  6. Incorporar alertas configurables ante desviaciones que superen los márgenes de tolerancia institucionales.
  7. Permitir la consulta interactiva de los movimientos contables individuales que originaron una desviación.
  8. Conservar de forma histórica e inalterable los períodos fiscales anteriores cerrados.
- **Cambios Necesarios:**
  - Integrar los informes presupuestarios existentes (`getBudgetExecutionReport`, `checkBudgetAvailability`) con el diccionario de indicadores.
  - Incorporar componentes visuales de seguimiento presupuestario (gráficos de ejecución vs presupuesto).
  - Integrar las metas financieras en los paneles de administración y contabilidad.
  - Extender el sistema de alertas tempranas hacia las desviaciones presupuestarias no justificadas.
  - Reutilizar las reglas contables existentes de doble partida sin duplicar cálculos de saldos.
- **Comportamiento Esperado:**
  Contabilidad y dirección podrán conocer cuánto se ha presupuestado, comprometido y ejecutado, así como identificar diferencias y consultar sus movimientos de origen.
- **Criterios de Aceptación:**
  - [ ] Los valores consolidados coinciden exactamente con los informes presupuestarios y contables existentes.
  - [ ] Los montos comprometidos no se confunden ni se suman erróneamente a los gastos efectivamente ejecutados.
  - [ ] Los saldos disponibles se calculan con exactitud (`Aprobado - Comprometido - Ejecutado`).
  - [ ] Las desviaciones reflejan fidedignamente sus valores absolutos y porcentuales.
  - [ ] La suma de los movimientos de detalle coincide al 100% con el total de la partida presupuestaria.
  - [ ] Los ejercicios fiscales anteriores conservan sus resultados históricos inalterables.
  - [ ] Los usuarios sin permisos contables no pueden consultar información presupuestaria restringida.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15664-15687; clave TASK-432; asignación única: Contabilidad -->

- **Cierre operativo C1.288:** TASK-637 pasa a **Completada**. La implementación, autoauditoría, verificación de inventario y Code Review interno están documentados en C1.287. La campaña funcional beta del portal queda separada y se registrará en `docs/testing/PRUEBAS_FUNCIONALES_BETA.md`; no es condición pendiente de esta tarea documental.
