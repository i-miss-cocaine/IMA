**Dictamen: CUMPLE.** Evidencia: backend/user-service/Code.gs:839-843. Existe como función global; convierte a texto, minúsculas, normaliza Unicode NFD, elimina marcas diacríticas U+0300-U+036F y aplica trim. parseGrade la utiliza directamente. Calidad: simple y reutilizable; los valores falsy (incluido 0) se convierten en cadena vacía, por lo que el contrato es de normalización textual, no conversión genérica. Sin hallazgo nuevo.
- **Origen:** Auditoría de Code Review de chat history
- **Estado:** Pendiente (Definida en línea 839 de `backend/user-service/Code.gs` y comentada explícitamente).

---

<!-- ID: AUDIT-CR-02 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_LOTE_C0.md ; completadas.md -->
### [ ] [AUDIT-CR-02] toggleRoleMenuAccordionSection
**Dictamen: CUMPLE.** Evidencia: js/ui-common.js:4709-4720. Está expuesta en window, valida el contenedor, limita la consulta a las secciones hijas y conmuta la sección elegida mientras cierra las hermanas. La invocan los controles del acordeón y la selección inicial del drawer. Sin hallazgo nuevo.
- **Origen:** Auditoría de Code Review de chat history
- **Estado:** Pendiente (Definida en línea 4540 de `js/ui-common.js` y comentada explícitamente).

---

<!-- ID: AUDIT-CR-03 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_LOTE_C0.md ; completadas.md -->
### [ ] [AUDIT-CR-03] inserción del drawer
**Dictamen: CUMPLE.** Evidencia: js/ui-common.js:4758-4847. openMobileHamburgerDrawer crea el nodo cuando no existe y lo inserta con document.body.appendChild(drawer); cuando ya existe, lo reutiliza y elimina hidden. El botón móvil llama al método. Sin hallazgo nuevo.
- **Origen:** Auditoría de Code Review de chat history
- **Estado:** Pendiente (Presente en línea 4674 de `js/ui-common.js` con `document.body.appendChild(drawer)`).

---

<!-- ID: AUDIT-CR-04 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_LOTE_C0.md ; completadas.md -->
### [ ] [AUDIT-CR-04] selección del Omnibox
**Dictamen: CUMPLE.** Evidencia: js/ui-common.js:4935-5000. El listener input usa debounce y no llama a focus/select. El bloque focus/select se ejecuta al abrir el modal, fuera del listener de escritura; al cerrar se restaura el foco al disparador si está disponible. Sin hallazgo nuevo.
- **Origen:** Auditoría de Code Review de chat history
- **Estado:** Pendiente (Restringida la llamada focus/select a la apertura inicial del modal en línea 4822 de `js/ui-common.js`).

---

<!-- ID: FASE2-T01 | Fuentes: completadas.md -->
### [ ] [FASE2-T01] Verificar y reforzar la autorización institucional y la vigencia de los permisos entre servicios
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 1)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/task-service/Code.gs`, `backend/exam-service/Code.gs`, `js/auth.js`, `js/api.js`
- **Dependencias Expuestas:** Mecanismos actuales de autenticación, `getUserVerifiedRole`, caché de permisos y puntos de entrada de los servicios.
- **Descripción del Alcance:**
  1. Identificar cómo se autentican las solicitudes y cómo se determina la identidad real del usuario.
  2. Separar la autenticación, que identifica al usuario, de la autorización, que determina las operaciones que puede realizar.
  3. Verificar los permisos en el servidor para cada operación protegida, incluidos los accesos directos a los microservicios.
  4. No confiar exclusivamente en "authUserId", "authRole" ni otros atributos enviados por el cliente.
  5. Definir cómo se propagan las revocaciones, los cambios de rol, las desactivaciones y las modificaciones de permisos.
  6. Revisar la caché utilizada por "getUserVerifiedRole", sus claves, su ámbito, su tiempo de vida y sus mecanismos de invalidación.
  7. Evitar que un fallo de consulta de permisos se interprete como autorización válida.
  8. Aplicar el principio de mínimo privilegio a los procesos automáticos y a las comunicaciones entre servicios.
  9. Registrar los rechazos de autorización con información suficiente para investigar incidentes, sin exponer credenciales ni datos personales innecesarios.
  10. Mantener las sesiones y los permisos de cada usuario aislados, evitando que una respuesta almacenada en caché se reutilice para otra identidad.
  11. Unificar convergentemente la validación de rol del servidor con opciones configurables en la plataforma en caso de disputa de políticas de caché.
- **Criterios de Aceptación:**
  1. Una solicitud válida de un usuario autorizado se ejecuta correctamente.
  2. Una solicitud con identidad falsificada o rol manipulado se rechaza.
  3. Un usuario cuyo acceso haya sido revocado pierde el acceso dentro del plazo de revocación definido y comprobado.
  4. Una cuenta desactivada no puede ejecutar operaciones protegidas mediante una sesión anterior.
  5. Una indisponibilidad del servicio de autorización no concede permisos implícitamente.
  6. Las rutas protegidas se comportan igual ante llamadas desde la interfaz y llamadas directas al backend.
  7. Los intentos de acceso no autorizado generan registros de auditoría adecuados.
  8. Las pruebas confirman que la caché no mezcla permisos entre usuarios ni mantiene autorizaciones obsoletas fuera de la política aprobada.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T02 | Fuentes: completadas.md -->
### [ ] [FASE2-T02] Garantizar la idempotencia de las operaciones y evitar duplicaciones por reintentos HTTP
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 5)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `js/api.js`, `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** `fetchApi`, contratos de comunicación y operaciones de escritura de los servicios implicados.
- **Descripción del Alcance:**
  1. Clasificar las operaciones por su comportamiento: lectura, escritura idempotente y operación no idempotente.
  2. Reintentar automáticamente las lecturas y las operaciones seguras para repetir.
  3. Para operaciones con efectos secundarios, utilizar claves de idempotencia u otro mecanismo equivalente que permita reconocer solicitudes repetidas.
  4. Asociar cada clave de idempotencia con la identidad de la operación, el resultado y el ámbito correspondiente.
  5. Impedir que la misma clave se reutilice con datos incompatibles.
  6. Definir el tiempo de conservación de las claves y las condiciones en que una solicitud puede volver a ejecutarse.
  7. Gestionar solicitudes simultáneas con la misma clave sin producir efectos duplicados.
  8. Distinguir un fallo anterior a la ejecución de un fallo posterior a una escritura ya completada.
  9. No considerar un objeto de fallback como una confirmación de éxito.
  10. Mantener la compatibilidad con las operaciones existentes que ya sean idempotentes.
- **Criterios de Aceptación:**
  1. Una lectura que falla temporalmente se reintenta dentro del límite configurado.
  2. Una operación de escritura que recibe una respuesta perdida no genera una segunda entidad al repetirse con la misma clave.
  3. Dos solicitudes concurrentes con la misma clave producen un único efecto de negocio.
  4. Una clave reutilizada con un contenido incompatible se rechaza.
  5. Una operación que nunca llegó a ejecutarse puede recuperarse sin generar duplicados.
  6. Una operación que ya se completó puede consultarse o reconocerse sin repetir sus efectos.
  7. Los errores permanentes de validación o autorización no provocan reintentos innecesarios.
  8. Los intentos, los reintentos y el resultado final pueden distinguirse en los registros.
  9. Las pruebas incluyen emisión de documentos, pagos, matrículas, planillas y otras escrituras de consecuencias relevantes.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T03 | Fuentes: completadas.md -->
### [ ] [FASE2-T03] Establecer contratos API verificables y pruebas automáticas de compatibilidad
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 2)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/api.js`, `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** `js/api.js`, puntos de entrada de los microservicios y consumidores identificados.
- **Descripción del Alcance:**
  1. Inventariar las operaciones expuestas por cada servicio y sus consumidores reales.
  2. Definir para cada operación su propósito, parámetros, tipos, campos obligatorios, restricciones, respuesta satisfactoria y errores posibles.
  3. Documentar los requisitos de autenticación y autorización, los efectos secundarios y las reglas de repetición.
  4. Establecer un formato común para errores de validación, autorización, ausencia de datos, conflicto, cuota y fallo interno.
  5. Diferenciar claramente una respuesta satisfactoria de una respuesta incompleta, vacía, fallida o de respaldo.
  6. Incorporar validación de solicitudes y respuestas, sin depender exclusivamente de las comprobaciones de la interfaz.
  7. Definir una estrategia de compatibilidad para cambios en contratos, incluidos los campos nuevos, los campos opcionales y las modificaciones incompatibles.
  8. Proporcionar pruebas automatizadas que detecten discrepancias entre los contratos y la implementación real.
  9. Permitir que las operaciones devuelvan información de paginación, correlación o idempotencia cuando corresponda.
- **Criterios de Aceptación:**
  1. Cada operación incluida en el alcance tiene parámetros y respuestas documentados.
  2. Las solicitudes con campos obligatorios ausentes, tipos incorrectos o valores fuera de rango son rechazadas por el servidor.
  3. Una respuesta de error no se interpreta como éxito.
  4. Los cambios incompatibles en una respuesta hacen fallar una prueba de contrato antes de desplegarse.
  5. Las operaciones protegidas conservan sus controles de autorización.
  6. Las respuestas HTML, vacías o malformadas se gestionan sin provocar falsos éxitos.
  7. Las pruebas cubren casos válidos, inválidos, límites y errores de dependencias.
  8. Los consumidores existentes siguen funcionando después de un cambio compatible de contrato.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T04 | Fuentes: completadas.md -->
### [ ] [FASE2-T04] Establecer una fuente de verdad institucional para catálogos, configuraciones y referencias
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 3)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/config.js`, `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `js/config.js`, servicios que mantienen catálogos, almacenamiento institucional y consumidores de referencias.
- **Descripción del Alcance:**
  1. Inventariar los catálogos, parámetros, referencias y definiciones compartidas por varios servicios.
  2. Determinar cuál es la fuente autorizada de cada elemento y qué componente puede modificarlo.
  3. Diferenciar configuraciones institucionales persistentes de constantes técnicas que legítimamente pertenecen al cliente.
  4. Evitar mantener reglas de negocio duplicadas en múltiples controladores.
  5. Establecer mecanismos para obtener los catálogos vigentes y validar las referencias en el servidor.
  6. Definir cómo se publican cambios, cómo se invalidan las cachés y cómo se detectan versiones incompatibles.
  7. Mantener identificadores estables aunque cambien los nombres visibles.
  8. Permitir configuraciones específicas por nivel educativo, departamento o contexto institucional cuando sea necesario.
  9. Evitar que una lista local desactualizada permita crear registros inválidos.
  10. Conservar los valores históricos necesarios para interpretar correctamente los registros antiguos.
- **Criterios de Aceptación:**
  1. Los catálogos compartidos tienen una fuente autorizada y documentada.
  2. Dos módulos que consultan el mismo catálogo reciben definiciones compatibles.
  3. Una referencia inválida enviada manualmente al backend se rechaza aunque no aparezca en la interfaz.
  4. Un cambio de catálogo se refleja según una política de actualización comprobable.
  5. Una caché obsoleta no permite persistir silenciosamente referencias inválidas.
  6. Cambiar el nombre visible de una entidad no altera su identidad.
  7. Las configuraciones obligatorias ausentes producen errores identificables, no valores predeterminados peligrosos.
  8. Las diferencias legítimas entre configuraciones institucionales, académicas y técnicas se conservan.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T05 | Fuentes: completadas.md -->
### [ ] [FASE2-T05] Unificar y validar el sistema de identificadores institucionales
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Almacenamiento de entidades, generación de documentos, registros académicos y servicios que relacionen datos institucionales.
- **Descripción del Alcance:**
  1. Inventariar los identificadores reales utilizados por cada entidad.
  2. Diferenciar la clave interna de la entidad, el número correlativo visible, el identificador externo y el código público de verificación.
  3. Definir qué identificadores son permanentes y cuáles pueden cambiar.
  4. Establecer reglas de unicidad, generación, validación y tratamiento de colisiones.
  5. Evitar que nombres, correos electrónicos, números de fila o posiciones en hojas de cálculo actúen como identidad permanente.
  6. Modelar correctamente las relaciones entre personas, cuentas de acceso, familias, matrículas, documentos y transacciones.
  7. Mantener referencias históricas cuando una entidad se desactive, se archive o se corrija.
  8. Definir un procedimiento seguro para detectar y resolver duplicados.
  9. Verificar las relaciones entre identificadores internos y CUV de documentos.
  10. Evitar exponer datos personales innecesarios mediante identificadores públicos.
- **Criterios de Aceptación:**
  1. Cada entidad crítica tiene una clave identificable y una regla de unicidad.
  2. Dos entidades diferentes pueden compartir un nombre sin confundirse.
  3. Cambiar el correo o el nombre no cambia la identidad interna.
  4. La repetición de una operación no genera una segunda entidad con la misma identidad lógica.
  5. Una referencia inexistente o incompatible se rechaza.
  6. Las relaciones entre personas, cuentas y documentos se mantienen al modificar datos descriptivos.
  7. La verificación de un CUV detecta documentos inexistentes o códigos alterados conforme al algoritmo real.
  8. Los procedimientos de corrección de duplicados preservan las relaciones y los historiales que deban conservarse.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T06 | Fuentes: completadas.md -->
### [ ] [FASE2-T06] Corregir y formalizar la concurrencia y la consistencia entre servicios
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 5)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Servicios académico y contable, operaciones críticas de escritura, mecanismos de idempotencia y claves de las entidades.
- **Descripción del Alcance:**
  1. Inventariar las operaciones concurrentes y sus recursos compartidos.
  2. Determinar el ámbito real de cada bloqueo y los servicios que quedan fuera de él.
