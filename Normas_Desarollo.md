# IMA — Norma de Desarrollo Ágil, Seguro y Continuo (NDASC)

**Versión:** 1.14  
**Vigencia:** 2026-12-14  
**Repositorio:** `i-miss-cocaine/IMA`  
**Rama exclusiva de trabajo:** `NG_beta_0.0.0.1_work`  
**Rama base:** `NG_beta_0.0.0.1` (solo lectura)

## 1. Autoridad normativa
Este archivo es la única fuente normativa operativa y de gobierno del proyecto. Las reglas de proceso que antes estaban repetidas en metodología, instrucciones, auditorías y anexos quedan subordinadas a este documento; no se mantienen reglamentos paralelos. Los anexos históricos de Auditoría/legacy son evidencia de procedencia, no documentos normativos operativos independientes. Si existe contradicción, prevalece esta versión 1.13.

## 2. Ciclo obligatorio de implementación por tarea
El orden es obligatorio y no puede invertirse ni omitirse:
1. **Entender la tarea:** leer la tarea completa en el Plan Maestro, sus requisitos técnicos y funcionales originales, criterios de aceptación, restricciones, dependencias y antecedentes necesarios. No trabajar desde un resumen que omita requisitos.
2. **Verificar el estado real:** confirmar rama autorizada, HEAD, cambios existentes, código, consumidores y pruebas relacionadas. Reutilizar evidencia vigente; no repetir trabajo ya correcto.
3. **Investigar referencias funcionales:** estudiar plataformas reales que resuelvan funciones equivalentes. Identificar cómo se comportan los flujos, estados, permisos, roles, datos, errores, notificaciones, reportes e integraciones; revisar documentación técnica oficial y opiniones de usuarios. La investigación orienta el comportamiento esperado, nunca autoriza copiar código, diseños protegidos, marcas ni datos privados.
4. **Auditoría integrada única:** comparar requisitos + investigación + código actual en una sola revisión focalizada. Identificar brechas comprobadas, riesgos, duplicidades, dependencias y criterios de aceptación. No abrir auditorías sucesivas del mismo alcance.
5. **Registrar hallazgos y plan en el Plan Maestro:** convertir cada hallazgo accionable en una acción concreta dentro de la tarea oficial correspondiente; registrar evidencia y mapear requisito → hallazgo → cambio → prueba. No dejar tareas ejecutables únicamente en documentos de auditoría ni crear un backlog paralelo.
6. **Implementar inmediatamente:** iniciar los cambios al terminar el plan. No esperar confirmaciones para decisiones técnicas ordinarias dentro del alcance autorizado. Completar todos los requisitos de la tarea y no detenerse después de documentar el diagnóstico.
7. **Revisión local estática y corrección:** inspeccionar sintaxis, diff, preservación de código ajeno, flujo lógico, condiciones límite, permisos, efectos secundarios y posibles condiciones de carrera sin ejecutar suites, CLI, Node.js ni CI. Corregir los defectos demostrables y repetir únicamente la inspección del área afectada.
8. **Cierre por evidencia proporcional:** cerrar la implementación cuando los criterios de código estén satisfechos mediante revisión estática documentada. Clasificar el resultado como STATIC_REVIEW_PASS; no confundirlo con prueba de ejecución ni con aceptación beta. Los escenarios que requieran navegador, Apps Script, Sheets, Drive u otro entorno real se registran separadamente como PENDIENTE_BETA o BLOCKED, sin detener tareas independientes.
9. **Checkpoint, commit y continuidad:** registrar evidencia, estado, commit y checkpoint; verificar el HEAD; comenzar automáticamente la siguiente tarea elegible en la misma iteración, sin esperar una nueva instrucción del usuario.

### 2.1 Investigación comparativa obligatoria por tarea
- La ficha de investigación forma parte de la tarea del Plan Maestro, no de un expediente aislado. Registrar fecha de consulta, producto/versión/mercado, URL, función comparada, comportamiento observado, detalle técnico documentado, límites/licencias, fortalezas, problemas reportados, respuesta del proveedor, sugerencias recurrentes y decisión aplicable a IMA.
- Priorizar documentación oficial, guías de administración, API, esquemas de datos, permisos/OAuth, límites, webhooks/eventos, importación/exportación, seguridad, auditoría y notas de versión.
- Contrastar con reseñas verificables y conversaciones de usuarios (por ejemplo Capterra, G2, foros oficiales y Reddit cuando exista discusión relevante). Distinguir opinión anecdótica de tendencia repetida; indicar muestra, fecha y sesgos. No presentar reseñas como prueba técnica.
- Para funciones académicas, considerar según pertinencia Google Classroom, Moodle, Canvas, Schoology/PowerSchool y otras plataformas de gestión estudiantil. Edmodo solo se usa como referencia histórica: su servicio gratuito B2C cerró en 2022.
- Para contabilidad, considerar QuickBooks Online, Xero, Zoho Books, Sage y otras soluciones comparables. Analizar, cuando corresponda, catálogo de cuentas, asientos, diarios, cuentas por cobrar/pagar, facturación, pagos, conciliación bancaria, impuestos, nómina, inventario, cierres, reportes, permisos, API y trazabilidad.
- No asumir que una función existe porque el marketing la mencione. Confirmar comportamiento y disponibilidad por plan, país, licencia o rol. Si no puede verificarse, marcarlo como no confirmado.
- La investigación no debe retrasar cambios independientes: realizar el muestreo suficiente para la tarea actual, registrar vacíos concretos y continuar la implementación.

### 2.2 Prohibición de auditorías repetitivas y prioridad de avance
- Una auditoría integrada por tarea es suficiente. Al cerrar investigación, auditoría y plan, la siguiente acción obligatoria es implementar.
- Solo se permite una revisión adicional, acotada a evidencia nueva, si aparece un riesgo material no identificado para seguridad, privacidad, integridad, autorización o regresión grave.
- Un fallo de prueba no autoriza otra auditoría general; se corrige la causa y se repiten las pruebas afectadas.
- La falta de acceso a un entorno se registra como BLOCKED/NOT RUN y no detiene trabajo independiente ejecutable.
- La prioridad es terminar tareas mediante cambios y pruebas; la documentación es soporte de la implementación, nunca su sustituto.
### 2.3 Política obligatoria de revisión local estática del código

Esta sección sustituye cualquier regla anterior que convierta la ejecución de Node.js, CLI, suites automatizadas o GitHub Actions en paso ordinario de cada tarea.

**Método obligatorio y predeterminado:** toda implementación se revisa localmente mediante lectura e inspección del código y del diff. No se ejecutan comandos de prueba, suites, scripts, compiladores, linters, CLI, Node.js, npm/npx, ni workflows de GitHub Actions como rutina. La revisión estática no se describe como prueba de runtime.

La revisión mínima de cada cambio debe documentar estos controles:

1. **Sintaxis visible:** revisar delimitadores, llaves, paréntesis, corchetes, comillas, plantillas, comas, terminadores, bloques, declaraciones, imports/exports, nombres y referencias; comprobar que el cambio no deje fragmentos incompletos ni estructuras mal cerradas. Si la sintaxis no puede confirmarse por inspección, marcar STATIC_REVIEW_BLOCKED; no afirmar que un parser se ejecutó.
2. **Integridad del diff:** comparar HEAD de entrada con el cambio; leer cada línea añadida, modificada y eliminada. Confirmar que no se eliminó, reemplazó, renombró ni alteró código ajeno al objetivo. Toda eliminación debe estar justificada por requisito y rastreada a un consumidor; de lo contrario, restaurarla.
3. **Preservación de contratos y consumidores:** revisar funciones llamadoras/llamadas, rutas, eventos, selectores, claves de datos, esquemas, nombres públicos, exports, permisos, formatos de respuesta y compatibilidad histórica. No cambiar interfaces compartidas por conveniencia.
4. **Lógica y condiciones:** recorrer mentalmente los caminos positivo, negativo, alternos, vacíos/nulos, límites, duplicados, errores, reintentos, expiración, cancelación y retornos anticipados. Revisar precondiciones, postcondiciones, orden de operaciones y consistencia de estados.
5. **Concurrencia y carreras:** buscar operaciones read-modify-write, escrituras concurrentes, doble envío, doble clic, callbacks tardíos, temporizadores, eventos fuera de orden, promesas pendientes, reintentos simultáneos, estado obsoleto, expiración/revocación durante efectos externos, idempotencia y liberación de locks. Verificar que el lock cubra solo la sección crítica necesaria, que se libere en todos los caminos y que las llamadas externas no queden dentro del lock salvo requisito explícito ya demostrado.
6. **Seguridad e integridad:** revisar identidad, autorización, aislamiento institucional/departamental, validación de entradas, exposición de PII/secretos/URLs, ownership, límites de escritura y efectos externos. Una optimización no puede quitar una protección necesaria.
7. **Regresión focalizada:** inspeccionar únicamente consumidores y módulos con relación demostrable al cambio; no abrir una auditoría general ni recorrer suites completas por rutina.
8. **Registro:** anotar archivos y símbolos revisados, líneas eliminadas/modificadas, riesgos analizados, correcciones, dudas no resueltas y estado de cada control.

Estados permitidos de revisión:
- STATIC_REVIEW_PASS: inspección local completada; no significa que el código se haya ejecutado.
- STATIC_REVIEW_FAIL: defecto encontrado y pendiente de corregir.
- STATIC_REVIEW_BLOCKED: falta contexto o fuente para concluir una revisión estática.
- RUNTIME_NOT_RUN: no se ejecutó código; estado ordinario.
- PENDIENTE_BETA: requiere navegador, dispositivo, Apps Script, Sheets, Drive, servicio externo o entorno desplegado.
- BLOCKED: existe un impedimento concreto que impide incluso la revisión o implementación local.

No utilizar PASS sin calificador para una inspección estática. No inventar resultados de ejecución.

### 2.4 Política estricta antiabuso de Codespaces, CLI, Node.js y GitHub Actions

El objetivo es evitar consumo de tiempo, cuota y recursos por ciclos de pruebas repetitivos. La política predeterminada es **cero ejecuciones** de Codespaces, CLI, Node.js y GitHub Actions por tarea.

- **Codespaces:** no crear, iniciar, reanudar, reconstruir ni reinstalar un Codespace para una revisión de código que pueda realizarse leyendo el repositorio y su diff. No usarlo como terminal de pruebas rutinarias. Solo puede solicitarse para una validación visual/manual que requiera de verdad un navegador o entorno desplegado no disponible por otro medio. Como máximo una sesión de Codespaces por unidad funcional; no repetir intentos ni reconstrucciones. Si falla, registrar el error exacto y continuar con tareas locales independientes.
- **GitHub Actions:** prohibido ejecutar manualmente, despachar, reintentar o volver a ejecutar workflows para validar cada commit o tarea. No crear workflows de prueba nuevos ni convertir suites en checks obligatorios de rutina. Las ejecuciones automáticas preexistentes que GitHub dispare por configuración se registran, pero no se provocan ni se reintentan. No modificar ni borrar workflows existentes sin una tarea específica y una justificación de impacto.
- **Node.js, npm/npx y CLI:** no ejecutar node, npm, npx, comandos de test, linters, compiladores ni scripts para verificar tareas ordinarias. No instalar dependencias para conseguir una prueba que no sea necesaria para la revisión estática.
- **Excepción extraordinaria:** solo ante un defecto crítico, ambiguo y no resoluble mediante inspección estática, cuando la ejecución sea el único medio razonable para discriminar entre dos comportamientos relevantes. Antes de ejecutarla debe registrarse el defecto concreto, hipótesis, comando mínimo, archivos/alcance, costo esperado y por qué no basta la revisión local; requiere autorización explícita del usuario. Una autorización cubre únicamente esa ejecución focalizada, no una suite completa ni futuros commits.
- **Prohibición de repetición:** un fallo de entorno no autoriza ciclos de reintentos. Se realiza un intento, se captura el error, se clasifica y se continúa sin entorno. Solo un cambio material de las condiciones y nueva autorización permiten reconsiderarlo.
- **Conservación:** mantener los archivos de pruebas y workflows existentes como material de referencia; no borrarlos, reescribirlos ni ampliarlos por el mero hecho de no ejecutarlos.
- **No bloquear la cola:** la falta de Codespaces, Actions o runtime nunca detiene la implementación local que pueda avanzar con seguridad. Las validaciones dependientes del entorno quedan en beta, con sus límites claramente registrados.

### 2.5 Registro de reestructura y seguimiento en hoja de cálculo

La hoja de cálculo de seguimiento del proyecto será el reflejo tabular del Plan Maestro, nunca una fuente paralela que contradiga sus requisitos. Después de cada unidad funcional o cambio de estructura se actualizará el registro tabular con, como mínimo:

- ID canónico y aliases preservados.
- Nombre breve de tarea, módulo/departamento y prioridad.
- Estado anterior y estado nuevo, sin cambiar estados históricos por inferencia.
- Dependencias, bloqueos y siguiente tarea elegible.
- Alcance incluido y exclusiones.
- Archivos/componentes afectados.
- Criterios de aceptación y controles de revisión estática.
- Estado de revisión (STATIC_REVIEW_PASS/FAIL/BLOCKED) y runtime (RUNTIME_NOT_RUN/PENDIENTE_BETA/BLOCKED).
- Riesgos de regresión/concurrencia y medidas.
- HEAD/commit de entrada y salida, checkpoint y fecha.
- Referencia al Plan Maestro y evidencia asociada.

Una fila representa una tarea canónica; los aliases se guardan en la misma fila o en una relación explícita, sin borrar procedencia. Las tareas relacionadas pero independientes conservan filas distintas. No marcar completado por tener un commit ni por una revisión estática si quedan criterios de código pendientes.

**Integridad del registro:** identificar el archivo y pestaña oficiales antes de editar una hoja existente. No alterar libros académicos, listas de estudiantes ni plantillas SACE como si fueran el backlog de desarrollo. Si la hoja oficial no está identificada o no puede editarse con las herramientas disponibles, crear un CSV compatible con hojas de cálculo como registro auxiliar versionado, declarar esa limitación y solicitar la ubicación exacta para sincronizar la hoja oficial. No afirmar que un XLSX o Google Sheet fue actualizado si no se modificó y verificó.

### 2.6 Reinicio ordenado de implementaciones

"Reiniciar" significa reiniciar el método y la secuencia de ejecución, no borrar ni reinicializar el repositorio. Quedan prohibidos el reset de rama, force-push, rebase destructivo, eliminación masiva de archivos, recreación de IDs o reapertura/cierre masivo de tareas sin auditoría y autorización.

El reinicio se realiza así:
1. Fijar la rama autorizada y registrar HEAD de entrada; confirmar que la rama base sigue siendo solo lectura.
2. Preservar historial, commits, checkpoints, IDs, aliases, requisitos y evidencia anterior.
3. Revalidar los estados macro activos y sus dependencias, sin heredar cierres históricos automáticamente.
4. Conciliar el Plan Maestro y el registro tabular; marcar explícitamente discrepancias y conteos no confirmados.
5. Ordenar la cola por seguridad/integridad P0, dependencias bloqueantes, funcionalidad P1 y mejoras P2; respetar dependencias reales, no solo el número de ID.
6. Implementar una unidad acotada de extremo a extremo; no iniciar otra auditoría general ni abrir tareas duplicadas.
7. Aplicar la revisión estática de §2.3; actualizar Plan Maestro, hoja/CSV y checkpoint en el mismo ciclo.
8. Crear un commit coherente en la rama de trabajo; verificar el nuevo HEAD y comenzar la siguiente tarea elegible.

La primera iteración de reinicio se dedica a normalizar el gobierno y la cola; después se retoma la tarea P0 de seguridad/entrega documental y se continúa con la deduplicación/normalización que habilita un conteo fiable. Las tareas independientes pueden avanzar en paralelo lógico, pero no se deben mezclar cambios de archivos o criterios sin trazabilidad.
## 3. Preservación de requisitos
La auditoría, el plan, la optimización o la migración documental nunca pueden eliminar, omitir, simplificar ni debilitar requisitos técnicos, funcionales, seguridad, privacidad, integridad, compatibilidad, accesibilidad o aceptación. Si un requisito no está claro, se registra como pendiente; no se reemplaza por una suposición.

## 4. Prioridad de latencia, sesión y economía de llamadas
**Prioridad arquitectónica principal: rapidez de respuesta.** IMA debe minimizar el tiempo entre la solicitud del usuario y la respuesta del servidor, reduciendo llamadas, viajes de red, lecturas/escrituras repetidas, validaciones duplicadas y procesamiento bloqueante.

- **Autenticación una vez por ejecución:** validar identidad y sesión en el límite de entrada (doPost). Durante esa misma ejecución, todos los handlers, helpers y fases del flujo reutilizan el contexto autenticado (__identityVerified, actor, rol, institución y claims). No borrar ese contexto ni volver a ejecutar la verificación del token/session para la misma solicitud, incluso al entrar o salir de un ScriptLock.
- Una nueva solicitud HTTP constituye una nueva ejecución y sigue el mecanismo normal de autenticación de entrada. No convertir la autenticación inicial en una validación repetida por cada subfunción o consulta.
- **Autorización proporcional:** comprobar que la acción solicitada está permitida y mantener el aislamiento institucional/departamental y la propiedad del recurso. Cuando un efecto externo requiera una comprobación posterior, reevaluar el permiso/contexto necesario usando la identidad ya autenticada; no volver a autenticar la sesión.
- **Menos llamadas:** reutilizar Spreadsheet/servicios, actores, ámbitos, resultados y snapshots válidos; agrupar lecturas/escrituras compatibles; evitar abrir el mismo recurso varias veces y eliminar llamadas interservicio o consultas duplicadas.
- **Respuesta rápida:** devolver primero una confirmación precisa de recepción/aceptación cuando el trabajo secundario pueda continuar de forma segura en segundo plano. No presentar aceptación como entrega/recepción final; conservar estados, correlación, idempotencia y recuperación.
- Preferir caché con invalidación clara, operaciones por lotes y paralelismo de tareas independientes cuando no cambien el orden requerido ni creen carreras. Evitar esperas, locks prolongados y llamadas externas dentro de secciones críticas.
- No añadir rondas, protocolos, capas o validaciones avanzadas sin una amenaza concreta o requisito verificable. La optimización no puede eliminar autorización de acciones distintas, aislamiento multiinstitucional, consentimiento, privacidad ni integridad.

## 5. Límite documental obligatorio
Ningún archivo de documentación, tareas, auditoría o checkpoint puede superar **20,000 caracteres Unicode**, incluidos los archivos de `legacy`. **Excepción única:** este archivo Normas_Desarollo.md es el documento normativo unificado y puede superar 20,000 caracteres hasta un máximo de 120,000; ningún otro reglamento paralelo puede crearse. El conteo es por puntos de código Unicode, no por bytes. El objetivo de rollover es 16,000 caracteres.

Cuando un documento se aproxime al límite, detener el append y crear la siguiente parte numerada en un límite semántico. Al reemplazar un monolito, mantener su ruta original como índice compacto y trasladar el contenido anterior a `legacy` en partes de máximo 20,000 caracteres. No truncar, resumir ni cambiar estados de tareas por el mero traslado. Los índices deben enlazar todas las partes y conservar orden y trazabilidad.

La política detallada se encuentra en `Auditoría/POLITICA_TAMANO_DOCUMENTAL_Y_CHECKPOINTS.md` y forma parte de esta norma.

## 6. Política de checkpoints
Cada tarea o unidad funcional cerrada debe tener checkpoint antes de pasar a la siguiente. Debe incluir ID/fecha, repositorio/rama, HEAD de entrada y salida, tarea/alcance, auditoría, plan, archivos, pruebas con evidencia y estado PASS/FAIL/BLOCKED/NOT RUN, limitaciones beta/despliegue, commit funcional y siguiente tarea elegible.

Cada archivo de checkpoints debe permanecer en 20,000 caracteres o menos; crear una parte nueva antes del límite y actualizar el índice. El índice operativo mantiene los diez checkpoints más recientes; los anteriores se trasladan a histórico/legacy segmentados, sin borrar el historial Git ni perder contenido.

## 7. Rama y commits
Trabajar exclusivamente en `NG_beta_0.0.0.1_work`. La rama `NG_beta_0.0.0.1` es solo lectura. Cada unidad coherente debe terminar con revisión, pruebas, checkpoint y commit; nunca declarar una prueba ejecutada si no existe evidencia.

## 8. Estándares técnicos integrados y precedencia
Este archivo es la única norma y reglamento consolidado de IMA. Se integran a continuación los estándares institucionales de presentaciones y diseño de reactivos, conservando sus requisitos técnicos. Las reglas de proceso de estos estándares se interpretan conforme al ciclo NDASC: sus listas de control son criterios de calidad del producto, no autorización para repetir auditorías generales ni crear fases documentales paralelas.
Los antiguos anexos de Normas_Desarollo bajo Auditoría/legacy quedan exclusivamente como respaldo histórico de procedencia. No se consultan como fuentes normativas activas ni se modifican para crear reglamentos paralelos.

### 8.1 Migración de reglamentos y registros
- Consolidar en este archivo todas las reglas de proceso que sigan vigentes en documentos normativos, metodologías, instrucciones y auditorías.
- Los documentos especializados se clasifican como especificación técnica/funcional, no como reglamento independiente.
- Antes de retirar archivos de auditoría, trasladar al Plan Maestro todas las tareas abiertas, hallazgos accionables, dependencias y criterios que no estén ya allí; reconciliar IDs y duplicados; preservar evidencia útil y verificar que ningún requisito se pierda.
- La eliminación de artefactos se ejecuta después de la migración y verificación, en commits acotados. No borrar historia Git ni evidencia única que no haya sido incorporada o referenciada.


---

# ANEXO NORMATIVO A — ESTÁNDARES DE PRESENTACIONES INSTITUCIONALES

**Procedencia:** Normas_Presentaciones.md, versión V2, contenido incorporado íntegramente el 2026-12-05. Se conserva el texto fuente sin corregir inconsistencias internas; las discrepancias se registran como tareas de reconciliación del Plan Maestro y no se resuelven por suposición.

# Normas de Estandarización de Presentaciones IMA (V2)

## Propósito
Este documento define las reglas técnicas, visuales, pedagógicas y de compatibilidad obligatorias para todas las presentaciones HTML del ecosistema educativo IMA. 

Ninguna presentación será válida si no cumple el 100% de estas normas. Es de carácter **obligatorio** tomar el archivo de la presentación aprobada para plantilla. (`Imperativos_Procedurales.html`) debe de ser la **plantilla base** de desarrollo para clonar su estructura de scripts, maquetación y estilos CSS subyacentes. NO EL CONTENIDO ACADEMICO.

---

# 1. Estructura Académica Obligatoria (16 diapositivas exactas)

Toda presentación que se construya a partir de la plantilla debe contener **EXACTAMENTE 16 diapositivas** indexadas de forma nativa (visualizadas como `1 / 16` hasta `16 / 16`).

No se permite:
- Menos de 16 diapositivas.
- Más de 16 diapositivas.
- Reordenamiento o alteración de la secuencia pedagógica establecida.

---

## Diapositiva 1 — Portada Institucional y del Curso 
Elementos obligatorios configurados en el contenedor central la plantilla base ("Imperativos_Procedurales.html") ya contiene esta estructura, solo modificar el nombre del tema y la fecha, verificar el parcial es el correcto y la asignatura:
La presentacion tomada como plantilla debe de contener lo siguiente:
- Logo institucional centrado con tamaño responsivo (`width: 250px;` en escritorio / `width: 100px;` en móviles con margen inferior adaptativo).
- Título principal del tema estructurado con la etiqueta `<h2>`.
- Bloque de metadatos académicos en un contenedor de texto de tamaño grande (`text-lg`) y color gris (`text-gray-500`) que especifique de forma estricta:
  - Asignatura y Unidad correspondiente.
  - Grado, Carrera de Bachillerato Técnico Profesional y Sección.
  - Nombre completo del docente antecedido por su título académico.
  - Fecha exacta de la sesión en formato natural.

---

## Diapositivas 2 a 12 — Desarrollo del Contenido Temático y Práctico
Algunas presentaciones mostraran dos temas, en ese caso las 11 diapositivas deberan dividirse de manera segun la cantidad de contenido de los temas, si es un tema mas extenso necesitara mas diapositivas. las secciones deben ir antes del Quiz.
Secuencia dedicada a la exposición progresiva de conceptos teóricos y aplicaciones:
- **Títulos de Diapositiva:** Deben maquetarse utilizando la etiqueta `<h3>` para preservar la jerarquía visual de la proyección.
- **Cajas de Concepto Clave (`.concept-box`):** Todo concepto central, definición modular o diferenciación de arquitecturas debe encapsularse en bloques de diseño con alineación a la izquierda, fondo sutil (`#f9fafb`) y un borde lateral izquierdo sólido de 8px (grosor adaptable a 4px en móviles). Los colores de borde pueden variar de acuerdo con el contexto pedagógico (azul estándar, azul claro, amarillo de advertencia, verde de éxito o gris neutro).
- **Listas y Elementos Secuenciales:** Se prohíbe el uso de párrafos extensos y saturados sin separación. Las series de pasos lógicos o las descripciones de arquitecturas físicas de hardware/software deben organizarse en listas ordenadas (`<ol>`) o desordenadas (`<ul>`) con tipografía espaciada y legible.
- **Diapositiva 12 (Ejercicio Guiado de ejemplo):** Esta diapositiva se destina al planteamiento de un problema técnico o cotidiano, desglosando una guía ordenada paso a paso para la resolución del mismo, el ejercicio debe ser basico y no ser repedito por algun ejemplo anterior de la presentacion o de otro tema anterior o posterior de la misma asignatura

---

## Diapositiva 13 — Actividad Práctica y Asignación
Sección de aplicación individual autónoma titulada obligatoriamente como **"Actividad en clase"**. Debe contener de forma explícita:
- Las instrucciones detalladas de la actividad técnica a realizar por el alumno.
- El objetivo conceptual de la tarea (vincular el procesamiento matemático, uso de memoria o lógica imperativa estudiada).
- Nota aclaratoria o recordatorio en formato itálico y fuente reducida sobre los criterios específicos de la arquitectura que se evaluará en los apuntes del cuaderno o su trabajo en la computadora segun la clase, para su posterior revisión en la clase práctica.
- la actividad guiada debe ser ejercicio debe ser basico y no ser repedito por algun ejercicio o ejemplo de ejercicio anterior de la presentacion o de otro tema anterior o posterior de la misma asignatura

## Diapositiva 14 — Transición a la evaluación
Diapositiva breve de transición que prepara al estudiante para el cuestionario. La plantilla de referencia `Imperativa_vs_POO.html` contiene este bloque entre la actividad práctica y la evaluación.

---

## Diapositiva 15 — Cuestionario Automatizado de Evaluación
Bloque interactivo controlado dinámicamente por la matriz de datos de la aplicación (`quizData`),debe de contener las 10 preguntas en la misma diapositiva:
- **Diapositiva 15:** Cuestionario de Evaluación (Preguntas 1 a 10).

Reglas críticas de los cuestionarios:
- El examen consta de **10 preguntas de opción múltiple en total**, presentadas secuencialmente en **una única diapositiva (la 15)**.
- Cada pregunta contará con cuatro opciones en forma de botones dinámicos (`.quiz-option`). Solo una opción será matemáticamente correcta.
- Las opciones incorrectas deben operar como distractores académicos plausibles basados fielmente en los textos técnicos estudiados; quedan prohibidas las respuestas de descarte obvio.
- Al interactuar con las opciones, el script bloqueará los botones y renderizará una respuesta visual inmediata cambiando los estilos del botón presionado (Verde `#d1fae5` para aciertos / Rojo `#fee2e2` para fallos) junto con un mensaje explícito de retroalimentación en la parte inferior antes de avanzar automáticamente tras 2 segundos al siguiente reactivo.

---

## Diapositiva 16 — Cierre Institucional de la Presentación
Diapositiva final titulada obligatoriamente **"¡Fin del Tema!"**. Debe incluir de forma indispensable:
- Un bloque conceptual destacado (`.concept-box`) con borde azul que invite a un espacio de preguntas abiertas sobre el enfoque estudiado.
- Instrucciones finales para que los estudiantes preparen sus apuntes, libretas y ejercicios prácticos de cara a las revisiones del taller presencial.

---

# Restricciones de Contenido e Integridad Académica

* **Fuentes Autorizadas:** Únicamente se permite extraer información teórica y técnica de los PDFs oficiales proporcionados en la carpeta de la asignatura correspondiente.
* **Análisis de Planes de Clase:** Es obligatorio identificar el tema correspondiente a la fecha exacta mediante el Plan de Clases oficial del instituto.
* **Coherencia Temporal:** Revisar el tema anterior y el posterior para evitar saltos lógicos o repeticiones innecesarias.
* **Temas Secundarios:** Solo se permite complementar información externa (como ejercicios de PSeInt, sintaxis complementaria o estructuras de control) si están explícitamente mencionados en el plan de clases.
* **Metadatos de Preguntas (CRÍTICO):** Toda pregunta inyectada en el código debe incluir de manera obligatoria un objeto estructurado con las claves exactas: `{ question, options, answer, tema, asignatura, grado, nivel }`. Queda estrictamente **PROHIBIDO** el uso de la palabra `"General"` como comodín en el campo de tema, así como las clasificaciones automáticas por palabras clave o inferencias no académicas. La clasificación se realiza exclusivamente desde el origen de la presentación.

---

# 2. Diseño e Identidad Visual Institucional

## Tipografía Obligatoria (Proyectable y Legible)
Las fuentes se importan desde Google Fonts y se configuran bajo las siguientes reglas de estilo y tamaños responsivos:
- **Títulos de Portada (`<h2>`):** Fuente **Poppins** (peso 800), con un tamaño de visualización proyectable de **3rem** en escritorio y **1.75rem** en dispositivos móviles. Color azul institucional (`#0d6efd`).
- **Títulos de Contenido (`<h3>`):** Fuente **Poppins** (peso 700), con un tamaño de **2.25rem** en escritorio y **1.4rem** en móviles. Color gris oscuro neutro (`#1f2937`) para garantizar un alto contraste.
- **Cuerpo de Texto y Listas (`p`, `li`, `.quiz-option`):** Fuente **Inter** (peso 400/600), con un tamaño de **1.5rem** con interlineado de `1.6` en pantallas de escritorio, adaptándose automáticamente a **1rem** con interlineado de `1.4` en pantallas móviles. El color del texto base debe ser `#4b5563` o `#1f2937`.
- **Bloques de Código y Consolas:** Fuente **Console / monospace** (estilo PSeInt o Code Studio). Se debe mantener una indentación estricta, usar tipografía limpia y no aplicar estilos decorativos distractores.

## Paleta de Colores Institucional
El entorno visual se limita de manera estricta a los siguientes colores base:
- **Azul Principal (`#0d6efd` / `#0b5ed7`):** Utilizado para títulos de portada, bordes de enfoque y botones de navegación activa.
- **Gris de Fondo y Contornos (`#f3f4f6` / `#e5e7eb` / `#9ca3af`):** Empleado en la estructura del canvas de fondo, bordes de opciones de cuestionarios y contadores de navegación.
- **Blanco Puro (`#ffffff`):** Color exclusivo del contenedor central de las diapositivas (`#presentation-container`) para asegurar la máxima nitidez ante proyectores escolares.

---

# 3. Encabezado y Pie de Página Global

La presentación debe integrar los elementos globales de identidad de la plataforma educativa de forma idéntica a la página principal (`index.html`):
- **Encabezado (`<header id="page-header">`):** Fondo blanco con una sombra ligera (`shadow-sm`), alineación flexible que ubica a la izquierda el logo de la institución (`style="width: 150px; height: auto;"` en escritorio / `width: 100px;` en móviles) junto al título de la asignatura; y a la derecha un enlace para "Volver al Inicio" apuntando a `../../index.html`.
- **Pie de Página (`<footer id="page-footer">`):** Bloque de fondo gris oscuro (`bg-gray-900`) y texto blanco centrado que muestra de forma obligatoria la imagen de la bandera de Honduras (`width="60"`) alineada horizontalmente junto al texto de derechos reservados del Instituto María Auxiliadora - Área de Informática.

---

# 4. Sistema de Navegación Global Multidispositivo

El script debe interceptar y procesar las interacciones de los usuarios en entornos de escritorio y móviles bajo las siguientes reglas:

## Dispositivos de Escritorio (Teclado y Ratón)
- **Flecha Derecha o Barra Espaciadora:** Avanzar inmediatamente a la siguiente diapositiva. Para la barra espaciadora, se debe prevenir el comportamiento por defecto del navegador (`e.preventDefault()`).
- **Flecha Izquierda:** Retroceder a la diapositiva anterior.
- **Clic de Ratón Continuo:** Un clic simple en cualquier región libre del contenedor (`#presentation-container`) provocará el avance a la siguiente diapositiva, excepto cuando se interactúe con funciones como el doble clic en la portada de la presentacion para activar el modo pantalla completa o elementos interactivos como  hipervínculos, cajas de texto (`.concept-box`) o botones de cuestionarios (`.quiz-option`).
- **Botones Manuales de Control:** Un contenedor de botones inferior (`#controls-wrapper`) proporciona controles gráficos de *"Anterior"* y *"Siguiente"*. El botón anterior se deshabilita automáticamente en la diapositiva 1, y el botón siguiente hace lo propio al alcanzar la diapositiva 16, en modo panatalla completa deben de ocultarse permitiendo la navegacion con el teclado, gestor y clics, 

## Dispositivos Móviles (Gestos Táctiles y Zonas de Toque)
- **Zonas de Toque Simples:** Al registrarse un toque en una pantalla móvil ($\le$ 768px), el script evaluará la coordenada horizontal del impacto en relación con el ancho total del contenedor. Si el toque ocurre dentro del primer **30% de la pantalla (lado izquierdo)**, la presentación retrocederá. Si ocurre en el **70% restante (lado derecho)**, la presentación avanzará.
- **Gestos de Desplazamiento (Swipe):** El sistema registrará los vectores de movimiento en los ejes $X$ e $Y$. Si el desplazamiento horizontal es predominante y la distancia del deslizamiento supera un umbral estricto de **50 píxeles**, se ejecutará la navegación:
  - **Swipe de derecha a izquierda (Desplazamiento a la izquierda):** Avanzar diapositiva.
  - **Swipe de izquierda a derecha (Desplazamiento a la derecha):** Retroceder diapositiva.

---

# 5. Modo de Pantalla Completa y Control de Zoom Híbrido

## Activación y Comportamiento Base
El modo de pantalla completa nativo se dispara al registrarse un **doble clic** o un **doble toque** continuado sobre cualquier área libre de la portada en la presentación (utilizando la API `requestFullscreen()`).

Al conmutarse el estado de pantalla completa, la interfaz ejecutará las siguientes transformaciones de estado visual mediante la adición de la clase CSS `.hide-element`:
- Ocultar por completo el encabezado institucional (`#page-header`).
- Ocultar por completo el pie de página global (`#page-footer`).
- Ocultar por completo el wrapper de los botones de navegación manual (`#controls-wrapper`).
- Mantener activo el contador de diapositivas (`#slide-counter`), la navegación por teclado y los gestos táctiles.

## Resiliencia y Control del Zoom del Navegador (CRÍTICO)
Debido a que los niveles de zoom del navegador pueden alterarse de forma manual durante una proyección o clase en vivo, el sistema de auditoría de métricas visuales del script (`checkFullscreenMetrics`) está obligado a validar el estado de la interfaz de forma híbrida:

> ### Regla de Control de Redimensión por Zoom:
> La función encargada de vigilar los cambios de escala y dimensiones de la pantalla (`window.addEventListener('resize')`) debe programarse con un retraso de ejecución asíncrono (*debouncing* de 100ms) para recalcular las métricas del visor. 
> 
> Si el script detecta que la ventana del navegador ha alcanzado las dimensiones máximas del monitor producto de una maximización forzada, un cambio de escala o la activación del modo de presentación (evaluando si la altura de la ventana es mayor o igual a la altura física de la pantalla menos un umbral de tolerancia: `window.innerHeight >= (screen.height - 15)`), se forzará la **auto-ocultación absoluta** del encabezado y el pie de página. 
> 
> Esta función tiene como propósito **impedir bajo cualquier circunstancia que el encabezado y el pie de página vuelvan a renderizarse o a desbordarse en la pantalla como consecuencia de aplicar zoom** mientras la presentación se encuentra en modo fullscreen, manteniendo la interfaz limpia y libre de elementos distractores.

---

# 6. Gestión de Componentes Gráficos y Visuales

- **Imágenes Externas:** Toda imagen incorporada en las diapositivas (`<img>`) debe contar con el atributo alternativo (`alt`) obligatorio por motivos de accesibilidad y validación. Deben configurarse con propiedades fluidas para garantizar que sean completamente responsivas y no desborden los límites físicos de la diapositiva.
- **Iconografía Contextual:** En caso de no contar con imágenes externas para un bloque conceptual, se deberá utilizar iconografía vectorial que corresponda directamente al contexto temático de la asignatura.
- **Gráficos y Diagramas Nativos (HTML/CSS/JS):** Si no se dispone de recursos de imágenes externas para ilustrar conceptos complejos o de reforzar el contenido pedagógico, es obligatorio **generar los elementos visuales de forma nativa**. Esto implica construir gráficos, diagramas de flujo, esquemas de memoria y figuras utilizando código estructurado (contenedores HTML, utilidades de Tailwind CSS y lógica en JavaScript) incrustado directamente dentro del cuerpo de las diapositivas de la presentación, priorizando el renderizado limpio sobre los recursos externos.

---

# 7. Protocolo de Auditoría Técnica Obligatoria

Ninguna presentación de la asignatura de informática será empaquetada ni dada por aprobada en el portal IMA si no supera de forma exitosa los siguientes puntos de control de calidad en el entorno local antes de su despliegue:
1. **Validación Numérica Estricta:** Comprobar que el contador registre exactamente 16 diapositivas en total y que la navegación secuencial no salte ningún índice.
2. **Auditoría de Navegación Multidispositivo:** Verificar que los eventos de teclado (Flechas/Espacio), clics zonales en escritorio, toques y gestos de deslizamiento (*swipe*) en móviles funcionen de manera fluida y sin bloqueos de interfaz.
3. **Control de Cuestionarios:** Validar que los dos bloques de preguntas inyecten los textos de forma correcta, que evalúen la lógica de acierto/error según las hojas de respuestas del PDF y que realicen la transición automática de diapositivas al cumplir el ciclo de 5 preguntas.
4. **Prueba de Resistencia de Pantalla Completa y Zoom:** Activar el modo fullscreen por doble clic, modificar repetidamente el zoom del navegador (escalar a 110%, 125%, 150% y viceversa) y certificar que el encabezado y el pie de página permanezcan completamente ocultos sin corromper la alineación vertical centrada de los contenidos académicos.


---

# ANEXO NORMATIVO B — ESTÁNDARES PSICOMÉTRICOS Y DISEÑO DE REACTIVOS

**Procedencia:** js/Banco_Preguntas/legacy/NORMAS_Y_DISENO_REACTIVOS/Parte_01.md + Parte_02.md, concatenados en orden y sin separadores añadidos. Contenido incorporado íntegramente el 2026-12-05. Las inspecciones por reactivo y criterios psicométricos son controles de calidad del contenido, no auditorías generales repetitivas del desarrollo.

--------------------------------------------------NO AGREGAR MODIFICAR O ELIMAR TEXTO ANTES Y DESPUÉS DE ESTA LINEA---------------------------------
# Manual de Estándares Psicométricos y Especificación Técnica de Reactivos (QuizPro v6.1)

Este documento define de manera estricta los principios pedagógicos, restricciones geométricas de longitud, simetría semántica y estructuras sintácticas de objetos lógicos que deben cumplir todos los archivos distribuidos `.json` dentro del ecosistema de evaluación local de QuizPro. 

Su aplicación es obligatoria para neutralizar la vulneración de las métricas avanzadas (Índice de Confianza de Respuesta [ICR] e Índice de Adivinación) causada por el descarte visual o la asimetría de los distractores.

---

## 1. PROPÓSITO NORMATIVO

Este documento establece los principios pedagógicos, psicométricos y de diseño cognitivo obligatorios para la construcción de reactivos dentro del ecosistema QuizPro.

Su objetivo es garantizar que las respuestas obtenidas reflejen conocimiento real, comprensión conceptual y capacidad de aplicación, evitando que el estudiante obtenga resultados positivos mediante:
* Adivinación aleatoria.
* Descarte visual.
* Identificación de patrones de redacción.
* Reconocimiento de palabras clave.
* Diferencias de longitud.
* Distractores absurdos o fuera de contexto.

El cumplimiento de estas normas es obligatorio para preservar la validez de:
* Índice de Confianza de Respuesta (ICR).
* Índice de Adivinación (IA).
* Nivel de Dominio.
* Analítica de Aprendizaje.
* Recomendaciones Adaptativas.
* Evaluación de Competencias.

---

## 2. PRINCIPIO DE EVALUACIÓN DEL APRENDIZAJE

Todo reactivo debe evaluar conocimiento, comprensión o aplicación. Queda prohibida la construcción de preguntas cuya respuesta pueda deducirse únicamente por:
* Patrones visuales.
* Diferencias gramaticales.
* Longitud de las opciones.
* Uso de palabras técnicas exclusivas.
* Eliminación obvia de distractores absurdos.

Un estudiante debe responder correctamente porque comprende el contenido y no porque detectó una pista involuntaria.

---

## 3. REGLA DE ORO DE LONGITUD Y SIMETRÍA VISUAL

### Restricciones Obligatorias

#### Simetría de caracteres
La diferencia en la longitud total de caracteres entre la opción más larga y la más corta dentro de un mismo reactivo no debe superar el **15%**. Esto neutraliza el sesgo de "extensión equivalente a veracidad".

#### Simetría semántica
Todas las opciones deben presentar un nivel de detalle equivalente.
* **Incorrecto:** * Opción A: Definición técnica completa y detallada con ejemplos contextuales.
  * Opción B: Frase breve.
  * Opción C: Palabra aislada.
  * Opción D: Oración incompleta.
* **Correcto:** Todas las opciones poseen una profundidad conceptual homogénea.

#### Simetría gramatical
Se debe mantener estricta consistencia en la morfología de las respuestas:
* Si la respuesta correcta inicia con un **sustantivo**, todos los distractores deben iniciar con un sustantivo.
* Si la respuesta correcta inicia con un **verbo en infinitivo**, todos los distractores deben iniciar con un verbo en infinitivo.
* Si la respuesta correcta describe una **definición**, todas las opciones deben estructurarse de la misma forma.

---

## 4. PROHIBICIÓN DE PALABRAS CLAVE EXCLUSIVAS

Queda estrictamente prohibido que la respuesta correcta sea la única en incorporar terminología técnica avanzada, acrónimos especializados o nombres de algoritmos presentes literalmente en las guías de estudio, mientras los distractores utilizan lenguaje coloquial.

* **Ejemplo Incorrecto (Evaluación de Encapsulamiento):**
  * A) Ocultar datos mediante modificadores de acceso de tipo private. *(Pista obvia)*
  * B) Crear variables dentro del programa.
  * C) Ejecutar ciclos repetitivos.
  * D) Mostrar mensajes en la consola.
* **Modificación Obligatoria:** Todas las opciones del reactivo deben poseer una complejidad léxica e informática similar para forzar la discriminación conceptual.

---

## 5. REGLA DE CONTEXTUALIZACIÓN HOMOGÉNEA

### Distractores dentro del mismo dominio
Todos los distractores utilizados en una pregunta deben pertenecer estrictamente a la **misma asignatura, al mismo tema y al mismo nivel de abstracción tecnológica**.

* **Prohibido:** En un reactivo de Programación Orientada a Objetos, introducir distractores cruzados que hagan referencia a hardware (impresoras, memorias RAM) o suites de Ofimática para rellenar los índices del array.
* **Permitido:** Si el tema del reactivo es *Relaciones entre Objetos*, todos los distractores deben ser componentes legítimos del mismo dominio: Herencia, Asociación, Composición, Encapsulamiento, Polimorfismo o Instanciación.

---

## 6. CRITERIO DE CONFUSIÓN TÉCNICA (ERRORES PLAUSIBLES)

Los distractores no deben ser opciones disparatadas; deben representar concepciones erróneas comunes o interpretaciones parciales del estudiante. Si un distractor es absurdo, se invalida el peso psicométrico del reactivo.

### Escala de Complejidad por Niveles Académicos

* **Nivel Básico:** Distractores conceptualmente relacionados con el área general pero con diferencias operacionales claras.
* **Nivel Intermedio:** Distractores conceptualmente cercanos que exigen al estudiante comprender la implementación práctica del elemento.
* **Nivel Avanzado:** Distractores pertenecientes al mismo marco conceptual específico, diseñados para evaluar la capacidad de diferenciar términos que se confunden frecuentemente entre sí (ej. *Asociación* frente a *Agregación*).

---

## 7. PROHIBICIÓN DE PATRONES DE POSICIÓN

La respuesta correcta no debe concentrarse de forma sistemática en un índice específico del array de opciones. La distribución estadística en la base de datos debe aproximarse a:
* **Opción A:** 25% | **Opción B:** 25% | **Opción C:** 25% | **Opción D:** 25%
* **Margen de tolerancia máximo admitido:** ±5% de desviación global.

---

## 8. PROHIBICIÓN DE ABSOLUTOS COMO PISTAS

Salvo que la definición del estándar de ingeniería lo exija textualmente, queda prohibido el uso de determinantes absolutos en las opciones de respuesta, tales como:
* `Siempre`, `Nunca`, `Todos`, `Ninguno`, `Únicamente`, `Exclusivamente`.

Estadísticamente, los estudiantes identifican estas palabras como indicadores directos de opciones falsas por simple intuición gramatical.

---

## 9. PROHIBICIÓN DE OPCIONES EVIDENTEMENTE DIFERENTES

Ninguna opción dentro del payload debe resaltar frente a las demás por alteraciones intencionadas o descuidadas en su formato: uso asimétrico de mayúsculas, inclusión aislada de símbolos especiales, números o términos extremadamente avanzados. Visualmente, las cuatro opciones deben ofrecer la misma plausibilidad de elección.

---

## 10. REGLA DE UNA SOLA RESPUESTA CORRECTA

Debe existir única y exclusivamente una respuesta objetivamente correcta y verificable para el enunciado planteado. Las opciones incorrectas (distractores) deben ser técnicamente válidas y coherentes dentro de la informática, pero claramente erróneas o insuficientes para responder a la necesidad específica del enunciado.

---

## 11. REGLA DE EVALUACIÓN DEL DESEMPEÑO (VALIDEZ DE LA ANALÍTICA)

Las preguntas deben diseñarse estructuralmente para que las métricas lógicas de QuizPro puedan aislar y categorizar el estado cognitivo del alumno:
* **Conocimiento sólido:** Selección rápida de la opción simétrica correcta.
* **Conocimiento parcial:** Dudas y oscilación entre distractores plausibles del mismo dominio.
* **Adivinación:** Patrón de respuesta que altera negativamente el Índice de Adivinación al fallar reactivos con simetría homogénea.

Un reactivo que viole la simetría distorsiona los tiempos de respuesta físicos y altera el ICR, destruyendo la fiabilidad de las recomendaciones adaptativas del tablero docente.

---

## 12. RESTRICCIONES DE INTEGRIDAD TÉCNICA Y ANTICORRUPCIÓN DE DATOS

Para preservar la calidad del banco y el respeto al nivel académico de la institución, se establecen tres prohibiciones tecnológicas absolutas sobre los archivos fuentes:

### A. Prohibición de Marcadores de Posición (*Zero Placeholder Policy*)
Queda estrictamente prohibido el uso de cadenas de texto genéricas, vacías o de prueba automatizada para rellenar los índices de preguntas u opciones (ej. *"Pregunta de validación técnica avanzada 49"*, *"Opción Correcta"*, *"Distractor 1"*, o *"Nulo"*). 
* Todo reactivo guardado en el JSON local debe contener un enunciado científico real, coherente con la currícula, e incorporar distractores técnicos auténticos y funcionales. El uso de *placeholders* se considerará una falta grave a la integridad del sistema.

### B. Prohibición Absoluta de Scripts de Automatización de Datos
Está prohibido el uso de scripts, utilidades de conversión automática de archivos (*bulk-parsers*) o algoritmos de inteligencia artificial que realicen cargas masivas sin supervisión humana. 
* El traspaso de reactivos exige una auditoría obligatoria individual, línea por línea. Sin inspección visual humana, es imposible certificar el cumplimiento semántico, corregir ambigüedades o validar el contexto pedagógico exacto del reactivo.

### C. Erradicación de Respuestas Acopladas (*Anti-Hardcoding Rule*)
Se prohíbe el uso de la estructura del formato heredado (*legacy*) donde la respuesta correcta se deducía a través del índice posicional rígido del array. 
* El sistema actual exige la sanitización absoluta del campo `respuesta_correcta_literal`. El valor de este string debe corresponder con exactitud matemática a una de las opciones listadas en el objeto, permitiendo que el motor frontend baraje (*shuffle*) dinámicamente las opciones sin corromper la validación del intento del alumno.

---

## 13. ESPECIFICACIÓN SINTÁCTICA Y COMPOSICIÓN DE OBJETOS (.json)

Todos los reactivos deben estructurarse de forma estricta según el tipo de pregunta, inyectando las etiquetas HTML de formato permitidas y respetando la homogeneidad geométrica de las opciones.

### A. Tipo: Funcionalidad (`funcionalidad`)
Evaluación avanzada de conceptos cruzados homogéneos con restricción de longitud ($< 15\%$ de varianza en caracteres).

```json
{
  "id": "Q-12-POO-AV-001",
  "grado": "Duodecimo",
  "asignatura": "Programacion_Orientada_a_Objetos",
  "tema": "Relaciones entre Objetos",
  "tipo_pregunta": "funcionalidad",
  "enunciado": "¿Qué representa la asociación en la programación orientada a objetos?",
  "opciones": [
    "Una relación donde un objeto puede interactuar o utilizar otro objeto.",
    "Una técnica para heredar atributos y métodos de otra clase externa.",
    "Un mecanismo para ocultar datos lógicos mediante encapsulamiento.",
    "Un proceso para crear múltiples objetos a partir de una misma clase."
  ],
  "respuesta_correcta_literal": "Una relación donde un objeto puede interactuar o utilizar otro objeto."
}

```
### B. Tipo: Completación (completacion)
Inyección segura de componentes de código empleando la etiqueta <code> para aislar la sintaxis real.
```json
{
  "id": "Q-12-PRG2-BAS-015",
  "grado": "Duodecimo",
  "asignatura": "Programacion_2",
  "tema": "Sintaxis",
  "tipo_pregunta": "completacion",
  "enunciado": "En lenguajes estructurados de la familia C, el operador empleado para realizar el incremento compacto en una unidad de una variable numérica se codifica como <code>________</code>.",
  "opciones_visibles": ["++", "+=", "==", "&&"],
  "respuesta_correcta_literal": "++"
}

```
### C. Tipo: Verdadero o Falso (verdadero_falso)
Estructura binaria simétrica para la validación de postulados de arquitectura de sistemas.
```json
{
  "id": "Q-10-INF-INT-022",
  "grado": "Decimo",
  "asignatura": "Informatica",
  "tema": "Hardware",
  "tipo_pregunta": "verdadero_falso",
  "enunciado": "La memoria volatil de acceso aleatorio (RAM) conserva los datos de ejecucion y las instrucciones del sistema operativo de forma permanente tras interrumpirse el flujo electrico.",
  "opciones": ["Verdadero", "Falso"],
  "respuesta_correcta_literal": "Falso"
}

```
## 14. MAPA CURRICULAR Y DISTRIBUCIÓN DE TEMAS OBLIGATORIOS
### 10.° GRADO — Asignatura: Informática
 * **Nivel Básico:** Historia y evolución de la computación; arquitectura básica del ordenador (Hardware y Software); clasificación y funciones de periféricos (Entrada, Salida y Almacenamiento).
 * **Nivel Intermedio:** Fundamentos de Internet, redes de datos y protocolos; introducción al Internet de las Cosas (IoT); operación de hardware de interfaz humana; unidades de memoria volátil y no volátil (RAM, ROM, HDD, SSD); componentes internos (CPU, Placa Base, Tarjeta de Red).
 * **Nivel Avanzado:** Taxonomía del Software (Sistema, Aplicación, Programación); Seguridad Informática (Tipos de malware, software antivirus y protección); Sistemas Operativos (Windows, Linux, macOS, Android).
### 11.° GRADO — Asignatura: Informática Aplicada
 * **Nivel Básico:** Arqueología tecnológica (Tubos al vacío, transistores, circuitos integrados); evolución de medios de almacenamiento magnéticos y ópticos; cronología y evolución de Sistemas Operativos; orígenes de Internet (ARPANET a la WWW).
 * **Nivel Intermedio:** Sistemas de numeración (Binario, Hexadecimal y conversión); codificación ASCII; entornos de Interfaz Gráfica de Usuario (GUI) y operaciones del sistema de archivos; formatos multimedia y de documentos; gestión de entornos (instalación y desinstalación); higiene digital y descarga segura.
 * **Nivel Avanzado:** Entornos de Interfaz de Línea de Comandos (CLI); sintaxis de comandos de administración de directorios; automatización mediante scripts por lotes (.bat); configuración de firmware (BIOS/UEFI); procesos de mantenimiento (formateo lógico, bootloaders e instalación limpia).
### 11.° GRADO — Asignatura: Ofimática
 * **Nivel Básico:** Fundamentos de la automatización de oficinas; ergonomía y técnicas de mecanografía; métodos abreviados de teclado globales; procesadores de texto (interfaz, formato y persistencia); hojas de cálculo básicas (celdas, filas, columnas y fórmulas aritméticas); editores de presentaciones.
 * **Nivel Intermedio:** Maquetación avanzada en procesadores de texto (tablas de contenido, encabezados, marcas de agua); análisis profundo en hojas de cálculo (tablas dinámicas, funciones lógicas/matemáticas complejas, formato condicional).
 * **Avanzado:** Modelado de datos relacionales (*Power Pivot*); establecimiento de cardinalidad y relaciones lógicas entre tablas; automatización mediante Macros (grabación, edición y depuración de instrucciones estructuradas).
### 11.° GRADO — Asignatura: Programación
 * **Nivel Básico:** Fundamentos del desarrollo de software e historia de la programación (Alan Turing y bases teóricas); diseño de instrucciones (algoritmos y lógica); álgebra de Boole y evaluación de expresiones lógicas/aritméticas; técnicas de representación (diagramas de flujo, lenguaje natural); clasificación de lenguajes por nivel de abstracción.
 * **Nivel Intermedio:** Representación mediante Pseudocódigo; gestión de estados (declaración de variables, tipos de datos, entrada/salida); sintaxis y palabras reservadas; estructuras de control de flujo (condicionales y bucles); paradigmas de programación; fundamentos de persistencia (modelos relacionales básicos).
 * **Nivel Avanzado:** Estructuras de datos lineales homogéneas (vectores y matrices); modularización (funciones, subrutinas y paso de parámetros); sistemas empotrados o embebidos; análisis comparativo de sintaxis de alto nivel; transición al paradigma orientado a objetos.
### 11.° GRADO — Asignatura: Análisis y Diseño de Sistemas
 * **Nivel Básico:** Fundamentos de los Sistemas de Información y ciclo de vida del software (SDLC); ingeniería de requerimientos (funcionales y no funcionales); modelado de negocios (DFD contextual y descomposición).
 * **Nivel Intermedio:** Análisis estructurado y orientado a objetos (UML); construcción de diagramas estáticos y dinámicos (casos de uso, actividades); diseño de interfaces de usuario (UI/UX) y prototipado de baja fidelidad (*wireframes*).
 * **Nivel Avanzado:** Diseño de arquitectura de software (capas, cliente-servidor); diseño de datos detallado (transformación al modelo lógico y reglas de normalización: 1FN, 2FN, 3FN); estrategias de validación (pruebas de caja blanca/negra, unitarias, integración) y metodologías de despliegue.
### 12.° GRADO — Asignatura: Diseño Web
 * **Nivel Básico:** Arquitectura frontend cliente-servidor y ciclo HTTP/HTTPS; semántica estructural con HTML5 y validación de marcado; estilos de presentación con CSS3, cascada, herencia y el modelo de caja.
 * **Nivel Intermedio:** Diseño web adaptable (Media Queries, Flexbox, CSS Grid); interactividad nativa mediante JavaScript y manipulación estructurada de eventos del DOM; optimización de recursos web (WebP, SVG, compresión y rendimiento).
 * **Nivel Avanzado:** Despliegue y control de versiones (Git, flujos de desarrollo y alojamiento estático en GitHub Pages); programación asíncrona y consumo de APIs (fetch y flujos JSON); arquitectura PWA (Service Workers, manifiestos y ejecución offline).
### 12.° GRADO — Asignatura: Programación II
 * **Nivel Básico:** Transición de entornos lógicos a código real; sintaxis estricta de lenguajes compilados de la familia C (C, C++ o C#); configuración e interfaz de IDEs escolares (Dev-C++, Code::Blocks); estructura fundamental de un programa (librerías, #include, main y uso del ;); tipado de datos rígido nativo.
 * **Nivel Intermedio:** Implementación en código de estructuras condicionales avanzadas (if, else if, switch); bucles e iteraciones dinámicas (for, while, do-while, contadores); captura y formateo de datos por terminal (cin/cout, scanf/printf); operadores avanzados de asignación compuesta e incremento/decremento.
 * **Nivel Avanzado:** Declaración, llenado y lectura de arreglos unidimensionales (vectores) y bidimensionales (matrices) en código compilado; modularización práctica mediante funciones con retorno y paso de parámetros; introducción a la sintaxis limpia y tipado dinámico en Python; depuración manual de errores de sintaxis y lógica en consola.
### 12.° GRADO — Asignatura: Programación Orientada a Objetos (POO)
 * **Nivel Básico:** El paradigma orientado a objetos y abstracción del mundo real; anatomía de componentes (Clases, Objetos, Atributos y Métodos); ciclo de vida de instancias (constructores parametrizados y destructores); principio de encapsulamiento y modificadores de acceso (Público, Privado, Protegido) con métodos *Getters* y *Setters*.
 * **Nivel Intermedio:** El pilar de la Herencia (jerarquías, reutilización y uso de super/base); el pilar del Polimorfismo (sobrecarga en compilación y sobreescritura en ejecución); clases abstractas e interfaces como contratos estrictos de comportamiento.
 * **Nivel Avanzado:** Relaciones complejas de objetos en memoria (Asociación, Agregación y Composición); aplicación práctica de los principios de diseño SOLID; introducción al uso de patrones de diseño creacionales y estructurales básicos (Singleton, Factory Method).
## 15. CHECKLIST DE VALIDACIÓN OBLIGATORIA (FILTRO DE CALIDAD)
Antes de aprobar e integrar cualquier reactivo en los archivos de almacenamiento local, el auditor debe verificar manualmente el cumplimiento de los siguientes indicadores:
 * [ ] **Criterio de Unicidad:** Existe única y exclusivamente una respuesta correcta y objetiva para el enunciado.
 * [ ] **Homogeneidad de Dominio:** Todas las opciones pertenecen estrictamente al mismo campo conceptual y asignatura.
 * [ ] **Simetría Geométrica:** La variación de caracteres entre la opción más extensa y la más corta es estrictamente menor al 15%.
 * [ ] **Simetría Morfológica:** Todas las opciones presentan la misma estructura gramatical (coherencia en verbos, sustantivos o definiciones).
 * [ ] **Ausencia de Absurdos:** No existen distractores burdos, obsoletos o ajenos a la tecnología evaluada.
 * [ ] **Léxico Equivalente:** Ninguna opción destaca visualmente por incorporar palabras clave o términos técnicos de forma exclusiva.
 * [ ] **Plausibilidad de Fallo:** Los distractores representan errores lógicos reales realizables por un alumno con conocimiento incompleto.
 * [ ] **Alineación de Nivel:** La complejidad del reactivo se corresponde estrictamente con el grado y corte temático establecido en la malla.
 * [ ] **Ausencia de Placeholders:** El reactivo está libre de textos genéricos de relleno o datos nulos de simulación.
 * [ ] **Desacoplamiento Posicional:** La validación se realiza exclusivamente por respuesta_correcta_literal, erradicando índices *hardcoded*.
*Si el reactivo falla en cualquiera de los puntos anteriores, es rechazado inmediatamente para su reestructuración manual.*
```
---

El documento técnico ha sido actualizado y se encuentra blindado bajo los rigurosos estándares metodológicos requeridos por la institución.
---
```
------------------------------------------------NO AGREGAR, MODIFICAR O ELIMINAR TEXTO ANTES DE ESTA LINEA--------------------------------------


---

# ANEXO NORMATIVO C — REQUISITOS TÉCNICOS DETALLADOS Y PROCEDIMIENTOS HISTÓRICOS INTEGRADOS

**Procedencia:** cuatro partes del texto íntegro NDASC 1.7, incorporadas aquí para que no exista un reglamento externo activo. Se conserva el contenido técnico y los requisitos de seguridad, privacidad, pruebas, concurrencia, Apps Script, despliegue y desbloqueo. En caso de conflicto de proceso, prevalecen los apartados actuales 1.10, especialmente §§2, 2.1, 2.2 y 8.1: investigación antes de auditoría; una auditoría integrada; tareas y hallazgos en el Plan Maestro; implementación inmediata; sin cadenas de auditoría ni registros paralelos. Los requisitos funcionales/técnicos restantes se conservan.



## Fuente histórica integrada — Parte 1/4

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



## Fuente histórica integrada — Parte 2/4

<!-- Archivo legado dividido del Normas_Desarollo.md anterior. Parte 2/4; contenido original preservado íntegramente. -->

## 7. Hallazgos y defectos
Clasificar los hallazgos como:
- **Crítico:** exposición de datos, bypass de autorización, corrupción/pérdida de datos o riesgo irreversible. Detener la publicación del cambio afectado.
- **Alto:** incumplimiento de requisito o regresión relevante. Corregir antes de publicar el componente afectado.
- **Medio:** defecto relacionado o deuda técnica no bloqueante. Corregir en la misma iteración si es pequeño, seguro y claramente relacionado; de lo contrario, registrar una acción futura.
- **Bajo/informativo:** mejora opcional. No bloquea ni obliga a crear tarea.

Registrar en `Auditoria.txt` solo hallazgos accionables, riesgos relevantes, decisiones técnicas no obvias y evidencia necesaria. Crear o ampliar una tarea en `tareas_auditoria.txt` únicamente para trabajo independiente que realmente deba planificarse; no crear tareas para cada observación menor, errata o corrección resuelta en la misma implementación.

## 8. Code Review y correcciones
La revisión de código es proporcional al riesgo y puede ser interna. Revisión independiente/externa se reserva para cambios de alto riesgo, contratos críticos o cuando el proyecto disponga de un proceso de PR que aporte control real; no es una puerta universal para cada cambio.

Una observación se resuelve de forma focalizada:
1. comprobar si es válida y si el cambio actual la introdujo;
2. corregir el bloque afectado;
3. ejecutar pruebas pertinentes y regresión asociada;
4. actualizar la evidencia existente.

No reiniciar auditorías, documentación ni pruebas completas por una corrección localizada. No auditar una auditoría ni crear cadenas recursivas de revisión documental.

## 9. Dependencias y Plan Maestro
Una dependencia es **bloqueante** solo si existe una relación técnica necesaria y demostrable: contrato requerido, dato/estado previo, control de seguridad, migración, componente compartido o requisito funcional que no puede satisfacerse sin ella.

Distinguir:
- **Obligatoria:** impide ejecutar el alcance dependiente hasta que el prerrequisito esté disponible.
- **Condicional:** aplica solo a una variante, entorno, dato real o flujo concreto.
- **Informativa:** orden recomendado, relación histórica o posible consumidor; no bloquea.

No bloquear tareas independientes por una dependencia ajena, por ciclos en el grafo o porque una fase anterior tenga documentación pendiente. En un ciclo, aislar el subflujo seguro, definir el contrato mínimo y resolver el ciclo con cambios compatibles; bloquear únicamente la operación que dependa de la parte no resuelta. PM-00 es clasificación/triage, no una puerta universal que impida desarrollar trabajo independiente.

La secuencia PM-00→PM-09 es una guía de capas y orden recomendado. Puede avanzarse fuera de la fase nominal cuando la independencia técnica esté demostrada, sin omitir prerrequisitos reales ni comprometer seguridad o integridad. Registrar en el plan solo cambios de orden relevantes y su justificación.

## 10. Commits, checkpoints y recuperación
- Trabajar exclusivamente en `NG_beta_0.0.0.1_work`; nunca escribir, fusionar ni publicar en `NG_beta_0.0.0.1` u otra rama.
- Verificar HEAD antes de publicar y usar actualización de referencia con control de concurrencia. No reescribir historia ni usar force push.
- Crear commits por **unidad coherente y recuperable**, no por archivo ni por cada microtarea. Un commit puede incluir código, pruebas y documentación estrechamente relacionadas. Se permiten varios commits en una sesión cuando representen unidades completas distintas; no crear commits vacíos o fragmentar artificialmente un cambio.
- Un checkpoint se agrega al completar un hito significativo, antes de una pausa/handoff, antes de una operación de riesgo o cuando sea necesario preservar un estado recuperable. No se exige checkpoint por cada subpaso, archivo, prueba o mensaje.
- Mantener un índice operativo de un máximo de diez checkpoints recientes. Al crear el undécimo, retirar del árbol de trabajo el checkpoint más antiguo y actualizar el índice; conservar siempre un checkpoint de recuperación válido. No reescribir la historia Git ni usar force push.
- En un reinicio extraordinario de ciclo autorizado expresamente por el propietario, se permite limpiar los checkpoints, registros de auditoría y artefactos de prueba del ciclo anterior, preservando tareas, requisitos, criterios, dependencias y código funcional. Tras la limpieza se crea un nuevo checkpoint base. Esta excepción no autoriza limpiezas durante la implementación ordinaria.
- Git es el respaldo principal: el blob/commit de partida debe ser alcanzable desde la rama autorizada y recuperable. No se exige copia duplicada por archivo si el respaldo Git íntegro está verificado.
- Antes del commit: revisar diff, pruebas y archivos incluidos. Después: verificar commit, árbol, HEAD y que la rama base siga intacta. Si el HEAD cambió concurrentemente, volver a inspeccionar el diff y reconciliar; no forzar la actualización.

El checkpoint debe resumir: objetivo/ID si existe; HEAD inicial y final (el final se confirma tras publicar); archivos cambiados; decisiones; pruebas y resultados; riesgos/limitaciones; estado; siguiente acción concreta. No repetir el contenido íntegro de informes o registros.

## 11. Documentación mínima y fuentes de verdad
- Requisito funcional: backlog departamental/origen del requisito.
- Orden y estado global: Plan Maestro.
- Normas operativas: este documento.
- Hallazgos: `Auditoria.txt` y expediente principal existente cuando corresponda.
- Cambios publicados: `changueslogs.txt`.
- Continuidad: checkpoints e índice.
- Dependencias técnicas: `MapaDependencias.md`, solo para relaciones verificadas y útiles.

Actualizar únicamente los registros afectados. No duplicar el mismo texto en varios documentos; usar IDs y referencias cruzadas. No crear informe completo para una corrección documental pequeña. Preservar íntegramente los registros históricos existentes.

## 12. Autonomía institucional y neutralidad de plataforma
IMA es una plataforma/portal/herramienta multiinstitucional, no una institución. No define un organigrama, cargos, autoridades, estatutos ni políticas universales. Cada institución configura sus propios departamentos, jerarquías, roles, responsables, políticas y datos.

La ausencia de decisiones o documentos institucionales no bloquea el diseño, implementación ni prueba local de motores genéricos configurables. La aprobación institucional solo se exige para registrar o ratificar datos reales, elegir fuentes canónicas institucionales, ejecutar asignaciones productivas, migrar datos reales o realizar actos jurídicos/administrativos en nombre de una institución. El bloqueo debe limitarse a ese dato o acto concreto.

## 13. Rama base y responsabilidad del propietario
La protección de `NG_beta_0.0.0.1` es una configuración que corresponde exclusivamente al propietario/administrador. El usuario confirma que la rama base está protegida desde su lado. Si la API, el conector o una consulta del repositorio devuelve `protected=false`, no muestra rulesets o no permite verificar la configuración, ese dato describe únicamente lo que la herramienta puede observar y **no demuestra que la rama esté desprotegida ni contradice la confirmación del usuario**. El agente debe registrar, si resulta pertinente, que la API no refleja/no permite verificar la protección; nunca cuestionar al usuario, exigir que cambie la configuración ni bloquear tareas por ese indicador. El agente no modifica la protección salvo instrucción expresa. Su obligación es trabajar exclusivamente en `NG_beta_0.0.0.1_work`, no escribir en la rama base y verificar que la rama base permanezca intacta.

## 14. Cierre y estados
Una unidad de trabajo puede cerrarse cuando su alcance está implementado, las verificaciones pertinentes fueron ejecutadas o sus limitaciones quedaron explícitas, el diff fue revisado y existe evidencia suficiente. No requiere aprobar trámites administrativos no relacionados ni ejecutar pruebas beta remotas pendientes.

Estados:
- **Completada:** todos los requisitos de implementación están cumplidos, las pruebas y verificaciones locales pertinentes y ejecutables sobre el código fueron ejecutadas con resultado PASS, la revisión interna exigida está aprobada y existe evidencia verificable. Las pruebas que requieren despliegue, servicios vivos, infraestructura/URLs remotas o credenciales del entorno beta se registran en `beta_test.txt` y no impiden completar la implementación.
- **En ejecución:** queda trabajo del alcance o alguna prueba/verificación local pertinente, ejecutable en el entorno de desarrollo y necesaria para verificar el código pendiente de ejecución, corrección o aprobación.
- **Bloqueada:** existe un prerrequisito técnico o autorización externa imprescindible, identificado y probado, que impide avanzar en el alcance afectado.
- **Pendiente:** aún no iniciada.
- Las pruebas funcionales que requieren despliegue/servicios vivos se registran por separado en \`beta_test.txt\` y conservan estados beta independientes; su ausencia no bloquea una implementación cuyas pruebas locales aplicables hayan pasado.

## 15. Reglas de aplicación y mantenimiento
Esta norma aplica solo al repositorio IMA. Las reglas específicas de producto (seguridad, privacidad, requisitos funcionales, accesibilidad, contenidos y beta) continúan vigentes cuando no contradicen el proceso operativo aquí definido. Si una regla antigua impone auditoría total, fases rígidas, copia redundante, registro exhaustivo, reinicio completo, commit único obligatorio o bloqueo por dependencia meramente documental, prevalece esta NDASC.

Los cambios futuros a esta norma deben ser explícitos, versionados y compatibles con el historial. No se permite usarla para justificar omitir controles de seguridad, integridad, pruebas relevantes o revisión del diff.


## 16. Fuente normativa única y lectura obligatoria antes de modificar archivos

Este documento es la **única fuente de normas operativas y de gobierno del desarrollo de IMA**. Su lectura es obligatoria antes de iniciar cualquier cambio en cualquier archivo del repositorio, incluidos código, pruebas, configuraciones, documentación, auditorías, planes, backlogs, checkpoints e índices. Si una sesión continúa después de una pausa o cambia de alcance, se vuelve a consultar la sección pertinente antes de editar.

Ningún otro archivo debe crear, copiar, mantener ni modificar una normativa paralela. Los documentos auxiliares pueden incluir únicamente una referencia a este archivo y las reglas mínimas de conservación propias de su función. Si se propone cambiar una norma, se modifica primero este documento, se versiona y se registra el cambio; después se alinean las referencias afectadas. Ante contradicción, prevalece esta norma.

### 16.1 Función de los demás documentos

- `Instrucciones.txt`: acceso directo a esta norma; no contiene una segunda normativa para IMA.
- `METODOLOGIA_DESARROLLO.md`: conserva especificaciones y criterios técnicos/funcionales del producto, seguridad, calidad y beta. No gobierna el flujo operativo; cualquier regla de proceso se interpreta conforme a este documento.
- `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`: conserva planificación, secuenciación, estado y dependencias de tareas; no crea normas de desarrollo.
- `Auditoria.txt` y `changueslogs.txt`: conservan sus registros históricos. Sus encabezados remiten a esta norma; no contienen normativa duplicada.
- Informes, mapas, backlogs, checkpoints e índices: conservan evidencia, requisitos, decisiones y continuidad. Antes de modificarlos se consulta esta norma y se respetan sus reglas de conservación e historial.

### 16.2 Regla de lectura y modificación

Antes de modificar cualquier documento auxiliar, leer esta norma y la parte del documento auxiliar que corresponda al cambio. No es necesario volver a leer íntegramente todo el repositorio ni todos los documentos: la lectura se limita al alcance y riesgo definidos aquí. Las referencias de los documentos auxiliares no sustituyen la lectura del archivo maestro.

Esta sección no elimina requisitos funcionales, técnicos, de seguridad, privacidad, accesibilidad ni aceptación del producto. Distingue esos requisitos de las normas operativas, cuya fuente única es este archivo.


## 17. Alcance funcional de seguridad y optimización de rendimiento

### 17.1 Principio de seguridad proporcional al uso académico

IMA es una plataforma de gestión académica. Su seguridad debe proteger el acceso por identidad y rol, la separación de los espacios institucionales y la integridad básica de los registros, sin convertir operaciones académicas ordinarias en flujos de validación transaccional o controles redundantes. La seguridad se aplica en el punto de entrada de cada acción y conforme al permiso requerido; no se repiten controles equivalentes en cada archivo, fragmento, imagen, video o evidencia cuando la autorización de la acción y el contexto ya fueron comprobados.

Este apartado actualiza el alcance de producto de las secciones 1, 5, 6, 7 y 15. No elimina los requisitos mínimos de autenticación, autorización por rol, separación institucional, protección de sesiones ni integridad de los datos. Ante una regla previa que exija validaciones redundantes o seguridad desproporcionada para un flujo académico ordinario, prevalece este apartado.

### 17.2 Acciones académicas y registro de datos

- Los usuarios pueden crear aportes y registros académicos, registrar calificaciones y adjuntar archivos, imágenes, videos y materiales conforme a los permisos de su rol.
- La aplicación debe capturar los campos enviados por el formulario y asociar al registro la fecha/hora de creación y la identidad/nombre del usuario que lo realizó. La identidad debe proceder de la sesión autenticada, no de un nombre libremente declarado por el cliente.
- No se requiere una autorización entre servicios ni una validación de legitimidad transaccional adicional para cada registro ordinario. El servicio que recibe la acción aplica la autorización correspondiente al rol y al ámbito institucional, valida los campos indispensables para procesar correctamente el formulario y persiste el registro.
- Evitar dobles consultas, verificaciones repetidas de permisos, cadenas de aprobación técnica y llamadas entre servicios que no aporten una garantía necesaria al requisito.
- Las operaciones de guardado deben ser directas, con respuestas ágiles y sin bloquear al usuario por controles que no cambian el resultado de la operación.
- Los tutoriales no forman parte del flujo operativo obligatorio de registro, carga o presentación de evidencias. No deben imponerse como paso previo para completar una acción académica.

### 17.3 Carga y consulta de archivos y evidencias

- La carga debe integrarse de forma fluida con el formulario y con el registro académico al que pertenece.
- No ejecutar validaciones de seguridad duplicadas por cada archivo, imagen, video, fragmento o reintento de carga si ya se validó la acción, la identidad y el contexto de destino.
- Mantener únicamente las comprobaciones operativas indispensables para que la carga funcione y el archivo pueda asociarse y recuperarse correctamente, como los límites técnicos configurados por la plataforma y la referencia al registro destino.
- No introducir flujos de aprobación entre servicios, análisis costosos o controles adicionales por defecto que no respondan a un requisito concreto del producto.
- Las reglas de acceso por rol y ámbito se aplican al acceso a la acción y a la consulta del recurso. La implementación debe evitar repetirlas innecesariamente dentro de cada etapa técnica de una misma carga.

### 17.4 Autenticación, sesión y controles de cuenta

Los controles de seguridad de cuenta requeridos para este alcance son:

1. Inicio de sesión con usuario y contraseña, almacenando contraseñas únicamente mediante un algoritmo de hash de contraseñas actual y adecuado.
2. Autorización de las acciones según los roles y permisos ya definidos. Cada acción protegida debe comprobar el permiso correspondiente; no se deben agregar capas equivalentes redundantes.
3. Cierre de sesión remoto y revocación de sesiones activas del usuario. La aplicación debe invalidar también el estado autenticado y los datos privados almacenados en su caché local tan pronto como el cliente reciba la señal de revocación o en su siguiente comunicación con el servidor.
4. Al eliminar una cuenta, revocar sus sesiones y credenciales activas para impedir nuevos accesos con esa cuenta. Las sesiones ya emitidas no deben seguir siendo válidas después de que la revocación sea efectiva.
5. Bloqueo temporal del acceso después de varios intentos fallidos consecutivos, con umbral y duración razonables y configurables, para reducir intentos repetidos y consumo innecesario de recursos.

La revocación remota no debe describirse como capacidad de borrar instantáneamente la caché de un dispositivo desconectado: el servidor puede invalidar la sesión de inmediato, pero la limpieza de la caché del cliente se ejecuta cuando el cliente recibe la instrucción o vuelve a conectarse. Los datos privados locales deben quedar inaccesibles al perder vigencia la sesión.



## Fuente histórica integrada — Parte 3/4

<!-- Archivo legado dividido del Normas_Desarollo.md anterior. Parte 3/4; contenido original preservado íntegramente. -->

### 17.5 Rendimiento y estrategia de validación

- Priorizar el menor tiempo de respuesta razonable, menos llamadas de red, menos consultas repetidas y menos pasos de interacción.
- Validar una vez en el límite de la acción los datos y permisos necesarios. Reutilizar el contexto autenticado y autorizado durante toda la operación en lugar de recalcularlo en cada subpaso.
- **No revalidar la sesión dentro de la misma operación:** una vez autenticada y establecido el contexto confiable, reutilizarlo entre funciones y servicios participantes. No añadir una segunda validación de sesión, reautenticación, consulta de identidad o comprobación equivalente dentro de locks, subfunciones o pasos internos, salvo que un requisito técnico explícito y verificable lo exija.
- No validar de nuevo la legitimidad de una transacción académica ordinaria ni solicitar permisos entre servicios si el flujo no lo requiere. Las comprobaciones de autorización propias de una acción distinta se realizan en su punto de entrada, sin duplicarlas dentro de la misma operación.
- **Economía de llamadas:** mantener únicamente las llamadas a servicios realmente necesarias para satisfacer los requisitos técnicos. Reutilizar resultados ya obtenidos, agrupar lecturas/escrituras compatibles, evitar consultas repetidas y no hacer llamadas interservicio si el dato o la operación pueden resolverse correctamente en el servicio propietario.
- **Seguridad proporcional:** no introducir mecanismos de seguridad superpuestos, protocolos personalizados, verificaciones criptográficas adicionales, rondas de autorización, consultas de sesión repetidas ni capas de validación avanzada por defecto. Solo se incorporan cuando un requisito técnico, una amenaza concreta demostrable o una obligación normativa los haga necesarios. No se eliminan controles mínimos requeridos de autenticación, autorización, aislamiento institucional, privacidad o integridad.
- Conservar las validaciones que evitan errores reales de formulario, asociaciones incorrectas, escrituras inválidas o acciones fuera del rol. La optimización no significa aceptar datos mal formados ni permitir operaciones no autorizadas.
- Medir y corregir latencias, consultas duplicadas, serialización innecesaria, procesamiento bloqueante y controles repetidos. No sacrificar la corrección de los datos ni la autorización efectiva para mejorar una métrica aislada.
- Las pruebas deben verificar tanto el comportamiento funcional como que el flujo no introduce validaciones, consultas o llamadas redundantes. No se deben reducir, falsear ni debilitar las pruebas para obtener una aprobación.

### 17.6 Estrategia ante fallos de pruebas y CI

Un fallo de Node.js, CLI, GitHub Actions u otra herramienta no constituye por sí solo una razón para detener el trabajo. El agente debe:

1. Identificar si el fallo proviene del código, de la prueba, de la configuración, de la herramienta, de la red o del entorno.
2. Revisar logs, comandos, versiones, dependencias, fixtures y precondiciones.
3. Reintentar de forma razonada cuando el fallo sea transitorio; si persiste, probar una vía equivalente y reproducible que mantenga el mismo criterio de aceptación.
4. Ejecutar las pruebas directamente con Node.js o CLI cuando el wrapper o workflow no esté disponible, y aislar las pruebas pertinentes cuando una suite amplia falle por una causa ajena al cambio.
5. Corregir el código o la prueba cuando exista un defecto real. Ajustar una prueba solo si se demuestra que el propio test es incorrecto o está desactualizado, preservando la intención y cobertura originales.
6. No eliminar casos, reducir aserciones, omitir escenarios, alterar resultados esperados ni modificar código ajeno para forzar un PASS.
7. Registrar con precisión PASS, FAIL, BLOCKED o NOT RUN, incluyendo el método alternativo usado y la limitación restante.

El objetivo es encontrar una manera válida de verificar el requisito, no conseguir una marca verde a cualquier costo. La búsqueda de métodos alternativos nunca autoriza a presentar como ejecutada una prueba que no se pudo correr.


**Regla obligatoria de continuidad hasta el cierre de la tarea (no detenerse por fallos de herramientas):**

- Una vez iniciada una tarea elegible, el agente debe continuar trabajando en la misma iteración hasta completar todos sus requisitos, ejecutar las verificaciones locales pertinentes, corregir los defectos encontrados, revisar el diff y dejar la tarea formalmente cerrada con su commit y checkpoint. No debe detenerse tras una implementación parcial ni dejar como pendiente una prueba local pertinente solo porque el primer método de ejecución falló.
- Los errores de herramientas, pérdida de comunicación, fallos de red, wrappers, CLI, runners o GitHub Actions son obstáculos técnicos que deben diagnosticarse y resolverse durante la misma iteración; por sí solos no justifican pausar, abandonar, declarar bloqueada ni cerrar parcialmente la tarea.
- Ante cada impedimento, investigar logs y causa raíz, reintentar cuando corresponda y probar métodos alternativos equivalentes y reproducibles. Según la tecnología y disponibilidad, usar ejecución directa de Node.js/CLI, terminal o contenedor local, instalación/restauración de dependencias, ejecución aislada de pruebas, scripts reproducibles, un runner de GitHub Actions u otra vía técnica que ejecute realmente el código fuente y las pruebas. Si un método no funciona, cambiar de método; no limitarse a repetir indefinidamente la misma operación.
- La alternativa debe conservar el alcance, las aserciones, los datos de prueba, las condiciones de carrera y el criterio de aceptación originales. Está prohibido debilitar el código, eliminar validaciones, reducir cobertura, omitir escenarios, convertir pruebas en comprobaciones superficiales o alterar resultados esperados para conseguir PASS.
- Después de cada corrección se deben volver a ejecutar las pruebas afectadas y las regresiones pertinentes. La tarea solo se cierra cuando las verificaciones locales pertinentes hayan sido realmente ejecutadas y aprobadas, el diff haya sido revisado y los registros/estados/checkpoint reflejen fielmente la evidencia. Un resultado CI remoto no debe etiquetarse falsamente como ejecución en la máquina local; se registra como runner/CI, aunque puede servir como método alternativo válido de ejecución aislada del código fuente cuando satisface el mismo criterio.
- Solo una limitación externa genuina que no pueda resolverse con ningún método alternativo disponible —por ejemplo, una autorización reservada al propietario, una credencial institucional que no puede generarse legítimamente o una operación productiva que exige aprobación— permite dejar constancia de un bloqueo real. Antes de hacerlo, se deben agotar y documentar las alternativas técnicas no destructivas. Nunca se inventan resultados ni se declara cerrada una tarea que carezca de evidencia requerida.
- La obligación de continuidad no autoriza a modificar la rama base, exponer secretos, usar datos productivos sin permiso ni realizar operaciones irreversibles no autorizadas. Se mantiene íntegra la normativa de seguridad, calidad y rama exclusiva.

### 17.7 Revisión y conservación de integridad

Las revisiones de código, sintaxis, lógica, regresiones y concurrencia siguen siendo aplicables en proporción al cambio. Deben concentrarse en los riesgos reales y no introducir controles de producto adicionales que contradigan este alcance. Proteger el código no relacionado, conservar las pruebas relevantes y revisar el diff completo antes de cada commit. Esta optimización no autoriza a borrar líneas, capacidades o validaciones necesarias fuera del alcance de la tarea.

### 17.8 Servicios Apps Script: despliegue simple y ciclo de sesión único

Este apartado concreta el requisito transversal `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` y prevalece sobre cualquier registro operativo anterior que describa una arquitectura incompatible:

- **Un solo login interactivo:** el portal autentica al usuario en el inicio de sesión. El contexto de sesión ya establecido se reutiliza en las llamadas y funciones posteriores según el rol/puesto; ninguna función debe abrir un segundo flujo, pedir que el usuario vuelva a verificar su sesión ni solicitar credenciales para saltar entre servicios.
- **Autorización funcional sin desafíos repetidos:** las funciones consumen el contexto de identidad/rol ya disponible y aplican el alcance funcional correspondiente una sola vez en el límite de entrada de la acción. No se deben añadir revalidaciones de sesión dentro de la misma operación, prompts de autorización entre servicios ni validaciones de identidad independientes en cada subfunción. Los límites de visibilidad de información académica descritos en el requisito siguen siendo obligatorios.
- **Sin revalidación de sesión por llamada interna:** no consultar repetidamente el estado de sesión ni volver a autenticar al usuario al pasar entre funciones o servicios que participan en una misma operación. Se conserva la gestión de revocación y expiración exigida por los requisitos de cuenta, pero su implementación no debe convertirse en rondas redundantes de validación durante la operación.
- **Servicios personales por defecto:** cada profesor, coordinador de área, secretaria y contador tendrá un proyecto/despliegue Apps Script propio, Spreadsheet propia, carpeta Drive propia y cuenta Google institucional propia. Cada despliegue se ejecutará desde la cuenta institucional asignada a ese empleado/puesto.
- **Servicios compartidos permitidos:** padres y estudiantes podrán compartir una cuenta Google institucional, proyecto/despliegue, Spreadsheet y carpeta Drive. Los puestos de utilidades (tienda, cafetería y transporte) podrán compartir un servicio, despliegue, Spreadsheet y carpeta Drive según la configuración institucional. No generalizar el uso compartido a los demás puestos.
- **Registro maestro por URL:** el servicio maestro registra la URL de cada despliegue y sus metadatos de rol/puesto, responsable, modalidad individual/compartida y recursos asociados. El portal enruta al servicio registrado según el rol/puesto del usuario. El servicio maestro no necesita ser propietario de la cuenta Google que desplegó cada servicio.
- **Comunicación directa y mantenible:** no introducir claves secretas, tokens compartidos creados por el proyecto, Script Properties, propiedades de comandos, pasos manuales especiales ni mecanismos de autorización interservicio que impidan la comunicación prevista. No añadir bloqueos artificiales que impidan al coordinador o al portal acceder a servicios registrados. La configuración de despliegue debe ser reproducible mediante los pasos ordinarios de Apps Script y la cuenta institucional correspondiente.
- **No público:** los servicios pertenecen a cuentas institucionales y no deben configurarse como servicios públicos abiertos. La implementación debe usar la modalidad de despliegue institucional compatible con el acceso requerido; no sustituirla por credenciales secretas personalizadas. Si una limitación real de Google Apps Script impide una comunicación privada entre cuentas con la configuración ordinaria, documentar el límite técnico concreto y proponer la alternativa menos compleja, sin introducir silenciosamente secretos ni afirmar que el flujo ya funciona.
- **Alta desde el panel Desarrollador:** el panel permite crear/configurar un puesto a partir de los roles definidos, registrar el proyecto y URL de despliegue, seleccionar modalidad individual/compartida y asociar Spreadsheet/carpeta Drive. Desarrollador es distinto de Administrador. El proceso debe ser guiado, corto y sin configuración oculta por servicio.
- **No confundir sesión con permisos de datos:** el login es único; la visibilidad sigue las reglas del requisito: Secretaria, Dirección, Coordinador y Administrador pueden consultar información transversal conforme a sus funciones; el profesor solo consulta notas y datos de sus clases/grado-sección; el estudiante solo sus notas, métricas y tareas; el padre/tutor solo las calificaciones, métricas y notas de sus hijos/encargados. Los documentos académicos protegidos incluyen notas, calificaciones, resultados de exámenes, jornalizaciones, sílabos, planes de clase, guías de estudio y exámenes.

**Criterio de despliegue fácil:** un servicio nuevo debe poder quedar registrado y utilizable con su proyecto Apps Script, Spreadsheet, carpeta Drive, cuenta institucional y URL; no debe requerir editar propiedades secretas, insertar comandos o copiar claves entre servicios. Las pruebas locales deben verificar el contrato de registro, selección por rol y reutilización del contexto de sesión; las pruebas que requieran cuentas institucionales y despliegues reales se documentan como beta.




## Fuente histórica integrada — Parte 4/4

<!-- Archivo legado dividido del Normas_Desarollo.md anterior. Parte 4/4; contenido original preservado íntegramente. -->

### 17.9 Procedimiento obligatorio de desbloqueo y registro de soluciones

El primer fallo de una prueba, herramienta, conexión, checkout, CLI o runner inicia un diagnóstico; no autoriza a abandonar la verificación ni a detener la tarea. El agente debe mantener el objetivo y el criterio de aceptación, cambiando el medio de ejecución cuando sea necesario.

**Secuencia mínima de desbloqueo:**

1. **Capturar evidencia inicial:** anotar rama, SHA exacto, herramienta/comando, fecha, salida completa relevante, código de salida y etapa que falló. Distinguir fallo de red/DNS, permisos, wrapper/API, dependencias, configuración, fixture, test o código de producción.
2. **Descartar transitoriedad:** reintentar una vez cuando el error sea compatible con fallo temporal; no repetir indefinidamente la misma operación. Comprobar conectividad, disponibilidad del servicio, permisos y estado real de la rama/commit.
3. **Cambiar de canal:** si falla el checkout/CLI local por DNS o conectividad, usar la API Git del proveedor para consultar archivos, blobs, commits y referencias; si no se puede ejecutar localmente, usar un runner remoto autorizado (por ejemplo GitHub Actions) que descargue el SHA de la rama de trabajo y ejecute el mismo código y las mismas pruebas. Si falla un wrapper especializado, consultar el endpoint equivalente mediante otra herramienta/API de solo lectura disponible.
4. **Encontrar y verificar la ejecución:** consultar las ejecuciones por rama y SHA, no depender de un listado que filtre solo eventos pull_request. Obtener los jobs, pasos y logs completos. Confirmar que el head_sha del run corresponde al commit que contiene el cambio y que los pasos requeridos terminaron en success. No atribuir al HEAD actual una ejecución de un SHA anterior si existen cambios funcionales posteriores.
5. **Resolver fallos reales:** identificar la primera aserción/stack trace relevante; comparar el contrato con el comportamiento requerido. Corregir producción si hay defecto. Corregir fixtures o expectativas solo cuando estén obsoletos o contradigan el requisito demostrado; mantener los escenarios positivos, negativos, de aislamiento y concurrencia. Reejecutar la suite y las comprobaciones después de cada corrección.
6. **Escalar la alternativa sin degradar evidencia:** priorizar, según disponibilidad, ejecución directa local, contenedor, runner CI existente, workflow_dispatch autorizado, runner alternativo o suite aislada más suite de regresión. Una prueba aislada no sustituye la suite completa cuando esta sea pertinente. No añadir workflows o dependencias permanentes solo para sortear un incidente puntual sin justificar su mantenimiento.
7. **Cerrar el registro:** anotar el bloqueo original, causa raíz, alternativas intentadas y sus resultados, solución aplicada, SHA probado, URL/ID de ejecución, conteo PASS/FAIL, comprobaciones de sintaxis/diff y limitaciones que sigan pendientes. Etiquetar cada evidencia como LOCAL, CI/REMOTO o BETA; no intercambiar esas categorías.

**Registro de caso resuelto — TASK-153 / USER + ACADEMIC (2026-12-02):**

- **Bloqueo inicial:** el checkout mediante `git clone` no pudo resolver `github.com` (error DNS: `Could not resolve host: github.com`), por lo que no era posible ejecutar Node CLI en el contenedor local. Además, el método especializado de consulta de ejecuciones por commit no mostraba ejecuciones push.
- **Alternativa aplicada:** se consultaron los archivos y commits por la API GitHub; se inspeccionó el workflow existente `.github/workflows/developer-service-registry.yml`, que ejecuta Node 24, `git diff --check`, once comprobaciones `node --check` y `node --test tests/contracts/*.test.js` en push a la rama autorizada. Para superar el filtro pull_request del método especializado, se consultó el listado REST de Actions por rama, y luego se recuperaron los jobs y logs de cada ejecución.
- **Fallo detectado y corrección:** la ejecución `46790721054` sobre SHA `77de6e9728c2ad6af7ab2730d53797bf4789709d` ejecutó 701 pruebas: 698 PASS y 3 FAIL. Los tres contratos ACADEMIC aún esperaban una segunda autorización/revalidación dentro del lock, expectativa incompatible con el requisito de autorización única ya implementado. Se revisaron las aserciones y fixtures y se actualizó el contrato para comprobar una autorización en el límite de entrada y reutilización del contexto verificado. No se retiraron escenarios ni se redujeron aserciones de seguridad.
- **Verificación de salida:** el push del commit `50fde6f197a53541192228cdc50610ea1e806ef4` disparó la ejecución `46790767684` (run 311), cuyo SHA coincide exactamente con el commit de contratos corregidos. Resultado: 701/701 pruebas PASS, 0 FAIL; once pasos `node --check` PASS y `git diff --check HEAD^ HEAD` PASS. El job `contract` terminó en success.
- **Resultado y alcance:** bloqueo de ejecución local superado mediante CI remoto reproducible; queda registrado como CI/REMOTO, no como ejecución local. La validación cubre el código y contratos de los commits hasta `50fde6f...`; no afirma que la beta Apps Script/Sheets/Drive real haya sido probada ni que un commit documental posterior haya ejecutado otra suite.
- **Lección operativa:** consultar directamente Actions por rama/SHA y descargar logs/jobs es una alternativa válida cuando el checkout local o un wrapper limitado impiden verificar el cambio. A partir de este caso, el diagnóstico debe continuar por una vía equivalente en la misma iteración.



**Registro de caso resuelto — TASK-153 / auditorías, documentos y reportes (2026-12-02):**

- **Bloqueo y diagnóstico 1:** la primera suite de auditoría de planificación terminó en run `46795734846` con 706/708 PASS. Se revisaron las dos aserciones fallidas, se corrigió el mapeo del esquema de historial y el fixture de actores, y se mantuvieron los escenarios de aislamiento y redacción.
- **Bloqueo y diagnóstico 2:** el contrato de importación masiva de horarios terminó en run `46796573230` con 725/727 PASS. El patrón de hora quedó doblemente escapado al construir el archivo y el grupo de minutos no estaba capturado. Se inspeccionó el texto exacto del patrón, se corrigió el escape y se capturaron hora/minuto; se añadieron pruebas de hora fuera de rango y fin anterior al inicio. No se desactivó ninguna validación.
- **Bloqueo y diagnóstico 3:** la ruta de reportes institucionales terminó en run `46798049638` con 760/761 PASS. El contrato mostró que el generador no verificaba explícitamente `rolesPermitidos` del catálogo. Se añadió esa comprobación en producción; no se cambió la expectativa para hacerla pasar.
- **Correcciones funcionales consolidadas:** lecturas de auditoría USER/ACADEMIC limitadas por identidad y ámbito; conciliación de identidades serializada; acceso a Drive condicionado por ownership; notificaciones documentales dirigidas al userId real; escrituras y restauración documental con preflight y revalidación bajo lock; importación/exportación de horarios con año lectivo validado; reportes de migración protegidos; catálogos filtrados por rol verificado.
- **Ruta heredada de reportes:** `USER.generateInstitutionalReport` quedó fail-closed porque consultaba hojas de otros dominios sin ownership, interpretaba calificaciones con un esquema obsoleto y generaba filas ficticias. Responde con el servicio y acción propietarios: `ACADEMIC.getCurricularAnalyticsReport` o `ACCOUNTING.getPaymentVouchers`. La integración/ruta de interfaz hacia esas acciones sigue pendiente; no se presenta la ruta heredada como funcional.
- **Verificación final:** GitHub Actions run `46798190723`, SHA `8cef1fcdaae7e7b079fa3d1b3977159968257063`: **761/761 Node tests PASS**, 0 FAIL; **11/11 node --check PASS**; `git diff --check HEAD^ HEAD` PASS; job `contract` SUCCESS (Node.js 24).
- **Clasificación:** CI/REMOTO. Node CLI local NOT RUN por fallo DNS del checkout (`Could not resolve host: github.com`). No se ejecutó beta real de Apps Script, Sheets ni Drive; esa evidencia queda Pendiente beta.
- **Continuidad:** TASK-153 sigue En ejecución. C3.017 permanece como último checkpoint formal; no se crea C3.018 mientras falten criterios. La rama base no se modifica.

**Registro de caso resuelto — TASK-153 / rutas docentes, calendario y reportes (2026-12-02):**

- **Superficies ACADEMIC de asignación:** se cerraron las escrituras por oferta y sección y el alta de suplencias con identidad verificada, ownership de oferta activa, ámbito departamental, ScriptLock y revalidación bajo lock. Se protegió también la consulta de historial de suplencias: el profesor solo consulta sus registros; personal institucional queda limitado a ofertas dentro de su ámbito; las referencias sin ownership resoluble fallan cerradas.
- **Calendario:** getAcademicCalendar ya no acepta visibilidad del rol suministrada por el cliente. Deriva el filtro del rol de sesión verificado y no crea la hoja cuando falta.
- **Reportes:** el UI invoca explícitamente ACADEMIC.getCurricularAnalyticsReport o ACCOUNTING.getPaymentVouchers; los informes sin acción propietaria no se simulan. El visor escapa valores dinámicos. El catálogo de comprobantes se alineó con los roles admitidos por ACCOUNTING y deja de describir un listado de comprobantes como estado de resultados consolidado.
- **Fallos de prueba diagnosticados:** run 46878756933 detectó una fixture UI con comillas escapadas dos veces; se corrigió la cadena. Run 46879129802 detectó una comparación deepStrictEqual entre objetos de distintos realms VM; se sustituyó por una aserción de contenido. Run 46879818893 detectó el mismo problema de realm con un array vacío; se comprobó la longitud. No se eliminaron pruebas ni se redujo cobertura.
- **Verificación final:** GitHub Actions run 46879931440, SHA exacto 519606186c782dedbe0f0576ec9b0f093c542df6: **824/824 Node tests PASS**, 0 FAIL; **11/11 node --check PASS**; git diff --check HEAD^ HEAD PASS; job contract SUCCESS.
- **Clasificación:** CI/REMOTO. Node CLI local NOT RUN (bloqueo DNS ya registrado). Apps Script/Sheets real y beta siguen Pendiente beta. Las pruebas contractuales verifican lógica de lock y autorización, no concurrencia real del runtime Google.
- **Continuidad:** TASK-153 permanece En ejecución; C3.017 sigue siendo el último checkpoint formal. No crear C3.018 hasta cerrar todos los criterios. Rama base intacta.
