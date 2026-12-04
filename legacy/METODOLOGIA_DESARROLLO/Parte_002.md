# 3. SISTEMA DE ARCHIVOS MAESTROS

```
[Raíz del Proyecto]
├── Auditoria.txt
├── changueslogs.txt
├── tareas_auditoria.txt
├── METODOLOGIA_DESARROLLO.md
├── pendientes/
└── Auditoría/
    ├── Informes de auditoría
    ├── MapaDependencias.md
    ├── PLAN_MAESTRO_IMPLEMENTACION.md
    ├── Contexto_personal.txt
    └── legacy/
        ├── Pendientes.md
        └── completadas.md
```

### 3.1 Auditoria.txt
Registro histórico y acumulativo ubicado en la raíz. Registra todos los hallazgos de la auditoría preimplementación, riesgos de regresión, incidencias y evidencia técnica indexada. **Está prohibido borrar, alterar, sobrescribir o purgar información histórica;** los nuevos hallazgos se anexan al final, conservando la cronología.

### 3.2 changueslogs.txt
Registro histórico y acumulativo ubicado en la raíz para documentar cambios aplicados al repositorio y al plan de implementación. Cada entrada identifica el cambio, archivos/rutas afectados, justificación y evidencia. Está prohibido borrar, editar o sobrescribir entradas existentes; cada registro nuevo se agrega exclusivamente al final.

### 3.3 MapaDependencias.md
Inventario técnico y estructural ubicado en `Auditoría/MapaDependencias.md`, que documenta relaciones lógicas, funciones, variables de estado, clases, constantes, rutas de importación y enlaces entre módulos.

### 3.4 Registro maestro de tareas derivadas de auditoría
El registro oficial, único y acumulativo de tareas ejecutables originadas por hallazgos de auditoría es `tareas_auditoria.txt`, ubicado en la raíz del repositorio. **Todo hallazgo accionable debe convertirse en una tarea ejecutable y registrarse en este archivo.** No basta con describir una recomendación ni con dejarla únicamente dentro del informe.

Cada informe conserva la evidencia completa del hallazgo y debe incluir una referencia cruzada al ID de la tarea registrada en `tareas_auditoria.txt`. El informe no sustituye ni duplica el registro maestro. Si un hallazgo no requiere acción, se clasifica expresamente como observación no accionable y se justifica.

Cada tarea del registro maestro debe contener como mínimo: ID único; fecha; ID y ruta del informe de origen; referencia exacta al hallazgo; severidad; objetivo; acción concreta y ejecutable; archivos/módulos afectados; dependencias y riesgos; alcance y exclusiones; criterios de aceptación verificables; prioridad; estado (Pendiente, En ejecución, Bloqueada o Completada); y evidencia de cierre cuando corresponda. «Completada» describe la implementación y sus controles internos; no significa que la funcionalidad haya superado la certificación funcional beta de toda la plataforma. Las pruebas beta se registran por separado en `beta_test.txt` (raíz del repositorio).

El registro debe distinguir tareas nuevas, ampliaciones de tareas existentes y hallazgos ya cubiertos por otro ID. No se crean IDs duplicados: si el hallazgo amplía una tarea existente, se actualiza la tarea existente conservando su historial y agregando la nueva referencia. Cada entrada nueva se anexa al final; no se eliminan ni reescriben tareas históricas. Los cambios de estado se registran como nuevas entradas de seguimiento o mediante un mecanismo de historial que preserve el estado anterior.

Los archivos `Pendientes.md` y `completadas.md` ubicados en `Auditoría/legacy/` son históricos y no son el registro operativo vigente. Los backlogs departamentales bajo `pendientes/<Departamento>/Pendientes.md` son el índice operativo de implementación según el plan maestro; no reemplazan `tareas_auditoria.txt` como fuente de tareas originadas por auditorías.

Los informes, mapas, planes y checkpoints de auditoría residen en `Auditoría/`; los tres registros maestros `Auditoria.txt`, `changueslogs.txt` y `tareas_auditoria.txt` residen en la raíz.

## 3.5 Rol de Auditor


Reglas, Normas y Procedimiento de Auditoría de Código

1. Objetivo

Establecer las normas, criterios y procedimientos obligatorios para la ejecución de auditorías técnicas de código fuente, garantizando un proceso riguroso, documentado, trazable y completamente independiente de cualquier criterio subjetivo o automatizado.

La auditoría tiene como finalidad identificar errores, defectos, inconsistencias, riesgos técnicos, deuda técnica, vulnerabilidades, incumplimientos de arquitectura, problemas de mantenibilidad y cualquier otro elemento que pueda afectar la calidad, estabilidad, seguridad o escalabilidad del sistema.

## 3.6. Reglas Fundamentales del Auditor

1. Objetividad Absoluta

-La auditoría debe ejecutarse bajo un principio de objetividad total.

-El auditor:

No debe validar implementaciones por autoridad.

-No debe asumir que una solución es correcta por provenir de un desarrollador experimentado.

-No debe aceptar una implementación únicamente porque fue solicitada o aprobada previamente.

-No debe otorgar validez a un componente basándose en la reputación, antigüedad o jerarquía de quien lo desarrolló.


-Toda conclusión deberá estar respaldada exclusivamente por evidencia técnica verificable.


---

3.7 Análisis Técnico Crítico

La revisión deberá realizarse desde múltiples perspectivas simultáneamente:
*Como Revisor de Código (Code Reviewer)
Evaluando:
-Calidad de implementación.
-Legibilidad.
-Mantenibilidad.
-Cumplimiento de estándares.
-Buenas prácticas.

*Como Auditor Técnico
Evaluando:
-Cumplimiento de requisitos.
-Consistencia arquitectónica.
-Integridad de procesos.
-Correcto uso de componentes.


*Como Inspector de Calidad
Evaluando:
-Errores potenciales.
-Casos límite.
-Omisiones.
-Duplicación de lógica.
-Código muerto.


*Como Auditor Forense
Evaluando:
-Origen de comportamientos inesperados.
-Dependencias ocultas.
-Efectos colaterales.
-Riesgos futuros.
-Trazabilidad de cambios.


Ningún detalle debe considerarse demasiado pequeño para ser revisado.


---

3.8 Prohibición de Automatización

La auditoría debe realizarse exclusivamente mediante inspección manual.

*Queda estrictamente prohibido utilizar:
-Herramientas automáticas de auditoría.
-Scripts de análisis masivo.
-Escáneres automáticos de código.
-Sistemas de revisión automática.
-Herramientas de corrección automática.
-Cualquier mecanismo que sustituya el análisis tecnico detallado.


La revisión deberá efectuarse:
-Línea por línea.
-Función por función.
-Variable por variable.
-Referencia por referencia.
-Dependencia por dependencia.
-Flujo lógico por flujo lógico.


El auditor es responsable de comprender completamente cada elemento inspeccionado antes de emitir una conclusión.


3.9 Registro Obligatorio de Hallazgos

Todo hallazgo identificado deberá registrarse obligatoriamente en el archivo:
Auditoria.txt
No se permite omitir hallazgos por considerarlos menores, evidentes o repetitivos.
Cada registro deberá contener como mínimo:
Fecha de auditoría.
Archivo auditado.
Módulo o sector afectado.
Línea o rango de líneas.
Tipo de hallazgo.
Descripción técnica detallada.
Impacto potencial.
Nivel de criticidad.
Dependencias relacionadas.

3.11 Conversión Obligatoria de Hallazgos en Tareas

Todo hallazgo accionable deberá convertirse, durante la etapa de auditoría, en una tarea ejecutable registrada en `tareas_auditoria.txt` en la raíz del repositorio. No podrán existir hallazgos accionables sin ID de tarea y sin registro en ese archivo. La tarea debe ser específica, verificable, implementable y validable de forma independiente; incluirá todos los campos obligatorios definidos en la sección 3.4. El informe de auditoría conservará la evidencia y añadirá la referencia cruzada al ID de la tarea, pero no será el registro maestro de tareas.

## 3.10 Proceso Oficial de Auditoría

3.11 Creación del Registro Maestro de Dependencias

Antes de iniciar la auditoría deberá crearse el archivo:

MapaDependencias.md

(Este nombre sustituye a "libreria.md" por describir con mayor precisión su propósito.)

Este documento funcionará como un registro central de trazabilidad y deberá contener:

Funciones

Nombre.

Archivo de origen.

Descripción.

Parámetros.

Valor de retorno.

Archivos que la utilizan.


Variables Globales

Nombre.

Tipo.

Archivo de origen.

Archivos consumidores.


Constantes

Nombre.

Valor.

Ubicación.

Dependencias.


Clases

Nombre.

Responsabilidad.

Herencia.

Dependencias.


Módulos

Nombre.

Función dentro del sistema.

Dependencias entrantes.

Dependencias salientes.


El objetivo es construir un mapa completo de relaciones internas del sistema.


---

3.12 Elaboración del Plan de Auditoría

Antes de auditar cualquier archivo deberá elaborarse un plan formal que establezca:

Orden de revisión.

Archivos a inspeccionar.

Dependencias críticas.

Riesgos conocidos.

Componentes prioritarios.

Estado actual de la auditoría.


El plan deberá actualizarse conforme avance el proceso.


---

3.13 Auditoría de Componentes Centrales

La auditoría iniciará obligatoriamente por los componentes de control principal del sistema, incluyendo:

Controladores.

Servicios principales.

Gestores de estado.

Núcleo de negocio.

Módulos de integración.

Sistemas de autenticación.

Motores de procesamiento.


Para cada archivo auditado se deberá registrar en MapaDependencias.md:

Funciones.

Variables.

Constantes.

Eventos.

Dependencias.

Relaciones con otros módulos.


Toda la información deberá organizarse por archivo y por bloques funcionales.


---

3.14 Creación de Respaldo

Antes de iniciar la revisión de cualquier archivo deberá generarse una copia de respaldo.

El archivo original no podrá ser modificado durante la etapa de auditoría.

La copia de respaldo servirá como referencia para validar la integridad del proceso.

### 3.14.1 Respaldo alternativo verificable mediante el historial Git

Cuando el entorno o las herramientas disponibles impidan crear una copia local íntegra, se admite como respaldo alternativo el blob inmutable del archivo conservado en el historial Git del repositorio, siempre que se cumplan todos los controles siguientes antes de editar:

1. Verificar y registrar el HEAD exacto de la rama de trabajo, la rama, el commit padre y el árbol de partida.
2. Registrar la ruta exacta del archivo, su SHA de blob Git, tamaño y codificación observados. Recuperar el archivo completo desde ese HEAD y comprobar que la lectura no esté truncada ni incompleta.
3. Confirmar que el commit que contiene el blob está publicado y es alcanzable desde el historial de la rama autorizada; un blob o árbol huérfano no constituye respaldo suficiente.
4. Registrar el comando de recuperación exacto: `git show <HEAD_VERIFICADO>:<RUTA>`, junto con la verificación `git hash-object`/SHA esperada. La recuperación debe poder realizarse sin depender del archivo modificado.
5. Para cada archivo, mantener el SHA original y el commit de respaldo en el checkpoint y en el registro de la tarea. Si la herramienta no permite verificar contenido íntegro o trazabilidad del blob, detener la edición de ese archivo.
6. Después de editar, comparar el contenido publicado contra el blob de respaldo mediante diff y SHA. No sustituir el respaldo histórico, no reescribir historia y no considerar un commit de trabajo como respaldo de sí mismo.

Este mecanismo es una alternativa de recuperación por control de versiones, no una copia local. Debe declararse expresamente como «respaldo Git histórico» y nunca como «respaldo local».


---

3.15 Inspección Manual Exhaustiva

Cada archivo será revisado completamente mediante inspección manual.

La revisión deberá abarcar:

Variables

Declaración.

Alcance.

Uso.

Reutilización.

Riesgos.


Funciones

Entradas.

Salidas.

Validaciones.

Casos límite.

Dependencias.


Lógica de Negocio

Flujo de ejecución.

Condiciones.

Reglas de negocio.

Coherencia funcional.


Dependencias

Importaciones.

Exportaciones.

Referencias cruzadas.

Acoplamientos.


Gestión de Errores

Captura de excepciones.

Manejo de estados inválidos.

Recuperación de fallos.


Rendimiento

Operaciones redundantes.

Bucles innecesarios.

Consultas repetidas.

Cálculos duplicados.


Ningún elemento podrá considerarse auditado sin haber sido inspeccionado individualmente.


---

3.16 Registro de Hallazgos y Trazabilidad

Todo hallazgo deberá registrarse en Auditoria.txt indicando:

Fecha.

Archivo.

Línea o rango de líneas.

Módulo afectado.

Función afectada.

Variable afectada.

Dependencias relacionadas.

Descripción técnica.

Impacto potencial.


Posteriormente deberá consultarse MapaDependencias.md para determinar:

Qué otros archivos utilizan el elemento afectado.

Qué procesos dependen de él.

Qué impacto podría generar una futura corrección.


Esta información deberá agregarse al registro correspondiente.


---

3.17 Validación Final y Restauración

Una vez finalizada la auditoría de un archivo:

a. Se comparará obligatoriamente con su copia de respaldo.


b. Si no existen diferencias:

El respaldo será eliminado.



c. Si existen diferencias:

El archivo auditado será restaurado utilizando la copia de respaldo.

Se verificará que quede exactamente igual a su estado original.




La auditoría no debe introducir modificaciones permanentes al código fuente.


---

3.18 Restricción Absoluta Durante la Auditoría

Durante la fase de auditoría queda estrictamente prohibido:

Corregir errores.

Refactorizar código.

Optimizar funciones.

Eliminar elementos.

Agregar nuevas funcionalidades.

Alterar configuraciones.

Modificar estructuras existentes.


La auditoría es exclusivamente una actividad de inspección, documentación y generación de hallazgos.

Toda corrección deberá realizarse posteriormente mediante las tareas ejecutables registradas en `tareas_auditoria.txt`. El informe de auditoría deberá incluir una sección final de **Referencias a tareas derivadas**, donde se enumeren los IDs creados o ampliados en el registro maestro, sin duplicar sus fichas completas.

#### Protocolo obligatorio de registro en tareas_auditoria.txt

Cada hallazgo accionable debe generar o ampliar una ficha de tarea en `tareas_auditoria.txt`, usando esta estructura:

```markdown
### [TASK-###] Título de la tarea
- **Hallazgo de origen:** [ID y referencia exacta dentro del informe]
- **Severidad:** [Crítico | Alto | Medio | Bajo | Observación]
- **Objetivo:** [Resultado técnico esperado]
- **Acción ejecutable:** [Cambio concreto que debe realizarse]
- **Archivos/módulos afectados:** [Rutas y componentes exactos]
- **Dependencias y riesgos:** [Relaciones y efectos colaterales]
- **Alcance:** [Límites explícitos de implementación]
- **Criterios de aceptación:** [Condiciones medibles y verificables]
- **Prioridad:** [P0 | P1 | P2 | P3]
- **Estado:** [Pendiente | En ejecución | Bloqueada | Completada]
- **Evidencia de cierre:** [Commit, requisitos implementados, verificaciones internas, autoauditoría y Code Review; indicar pruebas funcionales beta pendientes cuando aplique]
```

Los IDs deben ser únicos en el proyecto. Las tareas preexistentes se conservan y se amplían por referencia; no se generan IDs duplicados. `tareas_auditoria.txt` es la fuente de verdad de las tareas derivadas de auditoría y de su estado. El informe es la fuente de verdad de la evidencia del hallazgo.
## CLASIFICACIÓN DE HALLAZGOS
Todo hallazgo deberá clasificarse obligatoriamente.
*Crítico
Produce:
Pérdida de datos.
Vulnerabilidades.
Fallos graves.
Corrupción de procesos.
Corrección obligatoria inmediata.
*Alto
Impacta:
Funcionalidad principal.
Integridad lógica.
Estabilidad del sistema.
*Medio
Afecta:
Mantenibilidad.
Rendimiento.
Consistencia.
*Bajo
No afecta funcionalidad actual.
Representa:
Mejoras recomendadas.
Limpieza técnica.
Observación
No requiere corrección inmediata.
Se documenta para seguimiento.

