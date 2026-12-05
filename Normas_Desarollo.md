# IMA — Norma de Desarrollo Ágil, Seguro y Continuo (NDASC)

**Versión:** 1.10  
**Vigencia:** 2026-12-05  
**Repositorio:** `i-miss-cocaine/IMA`  
**Rama exclusiva de trabajo:** `NG_beta_0.0.0.1_work`  
**Rama base:** `NG_beta_0.0.0.1` (solo lectura)

## 1. Autoridad normativa
Este archivo es la única fuente normativa operativa y de gobierno del proyecto. Las reglas de proceso que antes estaban repetidas en metodología, instrucciones, auditorías y anexos quedan subordinadas a este documento; no se mantienen reglamentos paralelos. Los anexos históricos de Auditoría/legacy son evidencia de procedencia, no documentos normativos operativos independientes. Si existe contradicción, prevalece esta versión 1.10.

## 2. Ciclo obligatorio de implementación por tarea
El orden es obligatorio y no puede invertirse ni omitirse:
1. **Entender la tarea:** leer la tarea completa en el Plan Maestro, sus requisitos técnicos y funcionales originales, criterios de aceptación, restricciones, dependencias y antecedentes necesarios. No trabajar desde un resumen que omita requisitos.
2. **Verificar el estado real:** confirmar rama autorizada, HEAD, cambios existentes, código, consumidores y pruebas relacionadas. Reutilizar evidencia vigente; no repetir trabajo ya correcto.
3. **Investigar referencias funcionales:** estudiar plataformas reales que resuelvan funciones equivalentes. Identificar cómo se comportan los flujos, estados, permisos, roles, datos, errores, notificaciones, reportes e integraciones; revisar documentación técnica oficial y opiniones de usuarios. La investigación orienta el comportamiento esperado, nunca autoriza copiar código, diseños protegidos, marcas ni datos privados.
4. **Auditoría integrada única:** comparar requisitos + investigación + código actual en una sola revisión focalizada. Identificar brechas comprobadas, riesgos, duplicidades, dependencias y criterios de aceptación. No abrir auditorías sucesivas del mismo alcance.
5. **Registrar hallazgos y plan en el Plan Maestro:** convertir cada hallazgo accionable en una acción concreta dentro de la tarea oficial correspondiente; registrar evidencia y mapear requisito → hallazgo → cambio → prueba. No dejar tareas ejecutables únicamente en documentos de auditoría ni crear un backlog paralelo.
6. **Implementar inmediatamente:** iniciar los cambios al terminar el plan. No esperar confirmaciones para decisiones técnicas ordinarias dentro del alcance autorizado. Completar todos los requisitos de la tarea y no detenerse después de documentar el diagnóstico.
7. **Verificar y corregir:** ejecutar pruebas locales pertinentes, contratos, sintaxis, concurrencia, seguridad, regresión y revisión de diff. Corregir fallos y repetir las pruebas afectadas.
8. **Cerrar solo con evidencia:** marcar la tarea como completada únicamente cuando todos los criterios técnicos aplicables estén satisfechos y las pruebas locales ejecutables pertinentes hayan pasado. Los escenarios que por naturaleza requieran despliegue real se mantienen como Pendiente beta y no se presentan como PASS.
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
## 3. Preservación de requisitos
La auditoría, el plan, la optimización o la migración documental nunca pueden eliminar, omitir, simplificar ni debilitar requisitos técnicos, funcionales, seguridad, privacidad, integridad, compatibilidad, accesibilidad o aceptación. Si un requisito no está claro, se registra como pendiente; no se reemplaza por una suposición.

## 4. Sesión, seguridad proporcional y economía de llamadas
- Verificar identidad y autorización en el límite de la acción. Reutilizar el actor/contexto autenticado durante la misma operación.
- No revalidar sesión, identidad ni permiso en cada helper, subfunción o dentro del lock de una misma operación, salvo requisito técnico explícito y verificable.
- Mantener las comprobaciones necesarias para acciones distintas y los controles mínimos de autenticación, autorización, aislamiento institucional, privacidad e integridad.
- Reutilizar resultados y objetos de servicio; agrupar lecturas/escrituras compatibles y evitar consultas, aperturas y llamadas interservicio duplicadas.
- No introducir protocolos personalizados, rondas adicionales ni capas avanzadas sin amenaza concreta, obligación normativa o requisito verificable.

## 5. Límite documental obligatorio
Ningún archivo de documentación, tareas, auditoría o checkpoint puede superar **20,000 caracteres Unicode**, incluidos los archivos de `legacy`. El conteo es por puntos de código Unicode, no por bytes. El objetivo de rollover es 16,000 caracteres.

Cuando un documento se aproxime al límite, detener el append y crear la siguiente parte numerada en un límite semántico. Al reemplazar un monolito, mantener su ruta original como índice compacto y trasladar el contenido anterior a `legacy` en partes de máximo 20,000 caracteres. No truncar, resumir ni cambiar estados de tareas por el mero traslado. Los índices deben enlazar todas las partes y conservar orden y trazabilidad.

La política detallada se encuentra en `Auditoría/POLITICA_TAMANO_DOCUMENTAL_Y_CHECKPOINTS.md` y forma parte de esta norma.

## 6. Política de checkpoints
Cada tarea o unidad funcional cerrada debe tener checkpoint antes de pasar a la siguiente. Debe incluir ID/fecha, repositorio/rama, HEAD de entrada y salida, tarea/alcance, auditoría, plan, archivos, pruebas con evidencia y estado PASS/FAIL/BLOCKED/NOT RUN, limitaciones beta/despliegue, commit funcional y siguiente tarea elegible.

Cada archivo de checkpoints debe permanecer en 20,000 caracteres o menos; crear una parte nueva antes del límite y actualizar el índice. El índice operativo mantiene los diez checkpoints más recientes; los anteriores se trasladan a histórico/legacy segmentados, sin borrar el historial Git ni perder contenido.

## 7. Rama y commits
Trabajar exclusivamente en `NG_beta_0.0.0.1_work`. La rama `NG_beta_0.0.0.1` es solo lectura. Cada unidad coherente debe terminar con revisión, pruebas, checkpoint y commit; nunca declarar una prueba ejecutada si no existe evidencia.

## 8. Documentos especializados y precedencia
Este archivo es la única norma de proceso y gobierno. Las especificaciones de producto (por ejemplo accesibilidad, presentación institucional, diseño de reactivos, contratos y arquitectura) conservan sus requisitos técnicos como especificaciones de alcance, pero no pueden crear ciclos de auditoría, aprobación o documentación paralelos. Cuando una regla operativa aparezca en un documento especializado, se aplica esta NDASC; el requisito funcional/técnico específico se conserva.
Los antiguos anexos de Normas_Desarollo bajo Auditoría/legacy quedan exclusivamente como respaldo histórico de procedencia. No se consultan como fuentes normativas activas ni se modifican para crear reglamentos paralelos.

### 8.1 Migración de reglamentos y registros
- Consolidar en este archivo todas las reglas de proceso que sigan vigentes en documentos normativos, metodologías, instrucciones y auditorías.
- Los documentos especializados se clasifican como especificación técnica/funcional, no como reglamento independiente.
- Antes de retirar archivos de auditoría, trasladar al Plan Maestro todas las tareas abiertas, hallazgos accionables, dependencias y criterios que no estén ya allí; reconciliar IDs y duplicados; preservar evidencia útil y verificar que ningún requisito se pierda.
- La eliminación de artefactos se ejecuta después de la migración y verificación, en commits acotados. No borrar historia Git ni evidencia única que no haya sido incorporada o referenciada.
