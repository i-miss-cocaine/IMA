<!-- Archivo legado dividido del Normas_Desarollo.md anterior. Parte 1/4; contenido original preservado íntegramente. -->

# IMA — Norma de Desarrollo Ágil, Seguro y Continuo (NDASC)
**Versión:** 1.7  
**Vigencia:** 2026-12-02  
**Repositorio:** `i-miss-cocaine/IMA`  
**Rama exclusiva de trabajo:** `NG_beta_0.0.0.1_work`  
**Rama base:** `NG_beta_0.0.0.1` (solo lectura para el agente)

## 1. Propósito y autoridad normativa
Esta norma reemplaza, exclusivamente para IMA, los procedimientos administrativos rígidos que dupliquen análisis, impidan correcciones iterativas o exijan controles no relacionados con el riesgo del cambio. Es la fuente normativa operativa única para el ciclo de desarrollo. Prevalece sobre cualquier instrucción anterior incompatible en `Instrucciones.txt`, `METODOLOGIA_DESARROLLO.md`, el Plan Maestro, checklists, expedientes y checkpoints. Las especificaciones funcionales, de seguridad, accesibilidad, presentación y aceptación de producto siguen vigentes; esta norma no reduce sus requisitos.

**Principio rector:** implementar cambios correctos con rapidez y evidencia proporcional. La calidad se demuestra por el comportamiento, las pruebas, la revisión del diff, la seguridad y la preservación de capacidades; no por la cantidad de documentos, fases o validaciones repetidas.

## 2. Ciclo operativo continuo
El desarrollo mantiene un flujo continuo, pero ninguna implementación de una tarea o unidad funcional comienza sin una auditoría previa focalizada y un plan de implementación registrado. El ciclo obligatorio es:
1. **Entender:** leer los requisitos técnicos y funcionales completos de la tarea, sus criterios de aceptación y las decisiones vigentes; identificar el resultado esperado sin reinterpretar ni reducir el alcance.
2. **Ubicar:** verificar repositorio, rama, HEAD y estado del árbol; localizar los archivos, consumidores y dependencias directamente afectados.
3. **Auditar antes de implementar:** inspeccionar el estado actual del alcance y sus dependencias relevantes sin modificar código. Identificar incumplimientos, defectos, riesgos, duplicaciones, llamadas innecesarias y trabajo válido ya realizado.
4. **Registrar hallazgos:** documentar los hallazgos accionables y su evidencia en los registros de auditoría existentes; vincularlos con la tarea correspondiente. No inventar hallazgos ni duplicar registros ya vigentes.
5. **Diseñar el plan:** antes de editar, definir y registrar una secuencia breve y ejecutable que relacione hallazgos, requisitos técnicos, archivos/componentes afectados, cambios previstos, dependencias, pruebas y criterios de aceptación. Incluir la estrategia para minimizar llamadas a servicios y evitar validaciones redundantes.
6. **Implementar:** comenzar únicamente después de completar la auditoría y el plan. Mantener el cambio enfocado y conservar íntegramente los requisitos técnicos de la tarea.
7. **Verificar:** ejecutar las comprobaciones aplicables según riesgo y disponibilidad; revisar el diff completo y confirmar que se cumplieron tanto los requisitos como el plan.
8. **Corregir y repetir:** corregir los fallos encontrados y repetir solo las pruebas afectadas y las regresiones justificadas.
9. **Consolidar:** documentar lo relevante, actualizar los estados y crear checkpoint/commit cuando corresponda en la rama autorizada.

La auditoría previa es obligatoria para cada tarea o unidad funcional que vaya a implementarse, pero su profundidad es proporcional al alcance: se revisan el código y las dependencias que puedan afectar el resultado, no todo el repositorio por rutina. La auditoría no modifica código fuente. El plan puede ser conciso, pero debe existir antes de la primera edición y conservar la trazabilidad entre requisito, hallazgo, implementación y prueba. Si una tarea ya tiene trabajo válido, se audita su estado actual y se planifica únicamente la brecha pendiente; no se reinicia ni se repite trabajo correcto.

### 2.1 Auditoría previa, hallazgos y plan obligatorio

- **Auditoría:** inspeccionar el comportamiento actual, los contratos, las rutas de datos, los consumidores directos y las pruebas pertinentes al requisito. Distinguir defectos comprobados, riesgos concretos y observaciones informativas.
- **Registro:** los hallazgos accionables se registran en `Auditoria.txt` y, cuando originen trabajo ejecutable, se vinculan o incorporan en `tareas_auditoria.txt`. Se reutilizan informes y evidencias vigentes; no se crean documentos duplicados para cumplir una formalidad.
- **Plan de implementación:** registrar en la tarea, plan maestro o registro operativo existente el orden de cambios, archivos afectados, requisitos que cubre cada cambio, dependencias reales, pruebas necesarias y resultado esperado. No se requiere crear un documento independiente si el registro existente permite esa trazabilidad.
- **Conservación técnica:** la auditoría y el plan no autorizan a eliminar, omitir, simplificar ni debilitar requisitos técnicos, funcionales, de seguridad, integridad, compatibilidad, accesibilidad o aceptación. Si un requisito parece costoso o redundante, se documenta y se demuestra técnicamente antes de proponer cualquier cambio; no se descarta unilateralmente.
- **Alcance proporcional:** la auditoría se limita al componente, flujo y dependencias que puedan verse afectados. No exige inventarios globales, reauditorías de archivos sin relación ni repetir inspecciones cuya evidencia siga vigente.
- **Separación:** primero se audita y planifica; después se implementa. Los defectos descubiertos durante las pruebas pueden corregirse dentro de la misma tarea, con registro de hallazgo adicional cuando corresponda, sin reiniciar toda la auditoría.

### 2.2 Cierre obligatorio por tarea y continuidad inmediata

- Cuando una tarea del Plan Maestro o de un backlog ya cumpla parcialmente sus requisitos, no se reinicia ni se repite el trabajo válido: se identifica cada criterio pendiente y se completa el alcance faltante hasta satisfacer la tarea.
- Una tarea solo se marca como completada cuando todos sus criterios aplicables tienen evidencia verificable. Las dependencias externas o pruebas imposibles de ejecutar se registran con precisión; no se declaran aprobadas ni se ocultan como tareas terminadas.
- Al completar una tarea, se actualizan su estado y los registros de continuidad afectados, se crea el checkpoint correspondiente y se publica un commit recuperable en la rama autorizada. El commit debe incluir los cambios funcionales, pruebas y documentación estrechamente relacionadas con esa tarea.
- Después de verificar el commit y el checkpoint, se continúa inmediatamente con la siguiente tarea elegible del Plan Maestro, sin esperar una nueva instrucción del usuario. Solo se pausa cuando no exista trabajo ejecutable, haya un bloqueo real de acceso/seguridad/datos externos o se requiera una decisión reservada al propietario.
- Esta regla aplica a tareas completas, no a cada subpaso ni a cada archivo. No autoriza commits vacíos, checkpoints ficticios, fragmentación artificial ni marcar como terminada una tarea con criterios pendientes.

## 3. Alcance de inspección proporcional
- **Bajo riesgo:** texto, documentación, etiquetas o estilos aislados. Revisar el archivo y su contexto inmediato.
- **Riesgo medio:** funciones, componentes, flujos UI o lógica de negocio. Revisar función/componente, consumidores directos, contratos y pruebas relacionadas.
- **Alto riesgo:** autenticación, autorización, aislamiento multiinstitucional, persistencia, migraciones, pagos, archivos, firmas, borrado o recuperación. Revisar límites de confianza, rutas de lectura/escritura, actores, permisos positivos y negativos, integridad, compatibilidad y recuperación.
- **Transversal:** cambios que afecten arquitectura compartida, contratos públicos o múltiples servicios. Ampliar el análisis a los consumidores y capas realmente afectadas.

No se exige revisar línea por línea todo el repositorio por un cambio localizado. Los inventarios y mapas existentes se reutilizan mientras su evidencia siga vigente. Actualizarlos solo cuando el cambio altere la información que describen.

## 4. Autonomía y límites de decisión
El agente debe tomar decisiones técnicas ordinarias y avanzar sin pedir autorización para cada edición, refactorización localizada, prueba o corrección necesaria para cumplir el requisito.

Detenerse y consultar al usuario únicamente cuando:
- falte una decisión funcional que cambie sustancialmente el resultado;
- exista riesgo concreto de pérdida irreversible, exposición de datos o daño a un entorno real;
- se requiera una operación externa/productiva, gasto, publicación o acto que necesite autorización;
- haya conflicto de requisitos que no pueda resolverse preservando compatibilidad y seguridad.

No son bloqueos: ausencia de documentos institucionales para desarrollar capacidades genéricas; organigramas o cargos aún no configurados; falta de datos reales para probar con fixtures; ausencia de protección técnica de la rama base; una tarea documental pendiente que no sea prerrequisito técnico; o un ciclo de dependencias que no afecte al subflujo que se pretende implementar.

## 5. Prevención de degradación y regresiones
Todo cambio debe preservar, salvo requisito explícito en contrario:
- contratos y compatibilidad de APIs, eventos, esquemas y persistencia;
- capacidades existentes y flujos no incluidos en el cambio;
- autenticación, autorización, separación de instituciones y privacidad;
- integridad, unicidad, propiedad, trazabilidad y recuperabilidad de datos;
- accesibilidad, responsive y comportamiento de interfaces afectados;
- historial Git y cambios previos válidos.

No realizar reescrituras, limpiezas masivas ni cambios cosméticos ajenos al objetivo. Se permiten refactorizaciones locales cuando reduzcan riesgo o sean necesarias para una implementación mantenible; deben quedar cubiertas por pruebas pertinentes. No revertir cambios preexistentes solo porque no pertenezcan a la tarea actual.

Antes de publicar, revisar el diff completo y detectar cambios inesperados, secretos, datos reales, artefactos temporales y archivos generados no destinados al repositorio. No borrar archivos del usuario ni cambios previos para limpiar el árbol.

## 6. Verificación basada en riesgo
Las pruebas se seleccionan por el comportamiento y la superficie modificada:
- Ejecutar pruebas unitarias, contratos, sintaxis, lint, tipos o validaciones estáticas cuando existan y sean pertinentes.
- En lógica de negocio, probar resultados válidos, límites y entradas inválidas relevantes.
- En seguridad, probar acceso permitido y denegado, identidad/ámbito verificados y aislamiento entre instituciones.
- En persistencia, probar escritura, lectura, unicidad, relaciones y recuperación en entorno aislado.
- En UI, verificar el flujo afectado y estados de carga, error, vacío y responsive cuando apliquen.
- En contratos o integraciones, probar productores/consumidores y compatibilidad relevante.
- Usar automatización, scripts, CI, mocks, fixtures y análisis estático cuando aporten evidencia; la inspección manual complementa, no sustituye, estas pruebas.

No ejecutar suites completas o E2E de toda la plataforma por cambios menores si no aportan cobertura adicional razonable.

**Qué significa prueba local (obligatoria):** una prueba local verifica el código y el comportamiento de la unidad modificada sin depender de que la plataforma o el servicio estén desplegados. Incluye, según el alcance, sintaxis/parseo, compilación o build local, lint, tipos, análisis estático, pruebas unitarias, lógica de negocio, contratos, integración aislada con mocks/fixtures, autorización y propiedad con identidades sintéticas, regresiones y validaciones de seguridad ejecutables en el entorno de desarrollo. Estas pruebas deben poder ejecutarse sobre el código fuente o en un entorno local/aislado; no requieren una URL pública ni un servicio beta operativo.

**Ejecución local obligatoria:** ejecutar todas las verificaciones locales pertinentes y disponibles para el cambio antes de considerar terminada la tarea. Si la lógica nueva o modificada carece de cobertura pertinente, crear o ampliar pruebas locales y ejecutarlas. Registrar resultados verificables y repetir las pruebas afectadas después de corregir fallos. No basta con añadir pruebas, inspeccionar el código o confiar únicamente en CI.

**Concurrencia y condiciones de carrera (verificación local):** cuando el cambio pueda verse afectado por ejecuciones simultáneas, reintentos, duplicidad de solicitudes, escrituras concurrentes, orden de eventos, locks, transacciones o estados compartidos, diseñar y ejecutar pruebas locales reproducibles para esos escenarios. Usar procesos/hilos, promesas, mocks, fixtures, barreras o controladores deterministas según la tecnología. Verificar invariantes, idempotencia, aislamiento, ausencia de efectos duplicados, consistencia y recuperación ante intercalaciones/fallos. Estas pruebas forman parte de la aprobación local; no se posponen a beta por el hecho de que el escenario también pueda ocurrir en producción. Si una propiedad no puede reproducirse localmente por depender de infraestructura real, probar localmente el contrato y la lógica aislable, y registrar únicamente la validación dependiente del despliegue como pendiente beta.

**Separación estricta entre aprobación local y beta:** el cierre de una tarea de implementación se decide exclusivamente con las verificaciones locales aplicables al código y su revisión. Las pruebas que requieren desplegar uno o varios servicios, utilizar URLs/infraestructura remota, credenciales de un entorno desplegado o comprobar el comportamiento real entre servicios ya desplegados se reservan para la versión beta y se ejecutan cuando los servicios estén efectivamente desplegados y el entorno beta esté disponible. No se exige ni se intenta un despliegue para aprobar tareas individuales. La clasificación no permite diferir pruebas de lógica, sintaxis, contratos aislables, regresión, seguridad local ni concurrencia reproducible: esas deben aprobarse antes del cierre. Registrar los escenarios beta en `beta_test.txt` conforme al apartado siguiente, sin convertir su estado Pendiente beta en bloqueo de implementación.

**Qué NO es una prueba local:** una prueba cuya ejecución necesita desplegar la plataforma o un servicio, acceder a una URL/infraestructura remota, utilizar credenciales o permisos de un entorno desplegado, validar el comportamiento real del navegador contra ese despliegue, consumir integraciones externas vivas, cuotas o propiedades remotas. Aunque el escenario se describa como “funcional”, “E2E” o “integración”, si depende de esas condiciones es una prueba de despliegue/beta, no una prueba local. La clasificación depende de sus precondiciones técnicas reales, no del nombre de la prueba.

**Criterio obligatorio de cierre:** una tarea puede marcarse **Completada** cuando la implementación está terminada y todas las pruebas/verificaciones locales pertinentes y ejecutables sobre el código hayan sido ejecutadas con PASS, junto con la revisión del diff y los demás criterios aplicables. Un FAIL local relevante debe corregirse antes del cierre. Una prueba local no ejecutada solo impide cerrar si es pertinente, ejecutable en el entorno local disponible y necesaria para verificar el cambio; si está ausente, debe crearse o ampliarse. No convertir en bloqueo una prueba que por naturaleza requiere despliegue, infraestructura remota, credenciales reales o un servicio vivo. No es requisito disponer de un checkout conectado a un servicio desplegado para completar tareas de código.

**Pruebas de despliegue/beta:** todas las verificaciones que requieren las condiciones descritas en “Qué NO es una prueba local” se registran en el archivo maestro `beta_test.txt` de la raíz, con ID, módulo/rol, tarea/requisito, objetivo, precondiciones, pasos, resultado esperado, estado Pendiente beta y evidencia requerida. No añadir casos nuevos al archivo histórico `docs/testing/PRUEBAS_FUNCIONALES_BETA.md`. Estas pruebas se ejecutan cuando exista una versión beta y el entorno correspondiente. Su estado pendiente, la inexistencia del despliegue o la falta de acceso a ese entorno **nunca bloquean ni impiden marcar como completada una tarea de implementación** si las verificaciones locales de código aplicables han pasado. No clasificar como beta un defecto que puede detectarse y corregirse localmente.

**Honestidad de resultados:** diferenciar PASS, FAIL, BLOCKED y NOT RUN para las pruebas que correspondan a cada entorno. Nunca declarar aprobada una prueba no ejecutada. Los resultados beta pendientes se mantienen explícitamente como Pendiente beta, sin presentarlos como PASS ni usarlos como condición de cierre de implementación. Un defecto local reproducible que afecte al requisito o a seguridad/integridad debe corregirse antes de cerrar el cambio.

