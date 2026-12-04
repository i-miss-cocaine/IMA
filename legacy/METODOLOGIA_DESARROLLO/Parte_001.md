## Metodología Oficial de Auditoría, Desarrollo, Verificación, Estandarización de Contenidos y Control de Calidad

# IMPORTANTE

----------------------------------------PROHIBIDO AGREGAR CONTENIDO ANTES DE ESTA LINEA-------------------------------------

# REFERENCIA AL ARCHIVO MAESTRO DE NORMAS

Antes de realizar cualquier cambio en este documento o en cualquier otro archivo de IMA, leer `Normas_Desarollo.md`. Es la única fuente de normas operativas y de gobierno del desarrollo. Este documento conserva especificaciones y criterios técnicos/funcionales del producto, seguridad, calidad y pruebas beta; no constituye una normativa operativa paralela. Cualquier regla de proceso aquí conservada como antecedente o referencia se interpreta subordinada al archivo maestro.

---

## PROHIBIDO BORRAR, MODIFICAR O ALTERAR LAS SIGUIENTES INSTRUCCIONES

Este documento conserva los estándares técnicos, funcionales y de calidad del ecosistema. Para IMA, el proceso operativo se rige por NDASC v1.0; las fases y controles de este documento son guías complementarias y no puertas administrativas universales. Para otros proyectos, se aplicará el procedimiento específico que corresponda.

---

# 1. PRINCIPIOS FUNDAMENTALES DE CONTROL

## 1.1 Objetividad Técnica
Toda decisión, aprobación o rechazo técnico deberá sustentarse exclusivamente en evidencia empírica y verificable. Se prohíbe taxativamente validar o rechazar implementaciones basándose en criterios de autoridad, jerarquía, antigüedad, preferencias personales o suposiciones.

## 1.2 Trazabilidad Total
Toda modificación o adición de código/contenido debe ser capaz de responder con exactitud milimétrica a las siguientes interrogantes:
- ¿Qué elemento o bloque se modificó?
- ¿Por qué se modificó?
- ¿Qué tarea registrada originó el cambio?
- ¿Qué hallazgo previo documentado dio pie a la tarea?
- ¿Qué archivos y módulos fueron afectados directamente?
- ¿Qué dependencias se ven impactadas o expuestas a riesgo colateral?

Cualquier cambio que carezca de traza documental será considerado inválido y revertido de inmediato.

## 1.3 Separación Obligatoria de Fases
Las actividades del ciclo de vida de desarrollo son compartimentos lógicos independientes: Auditoría, Desarrollo, Verificación interna, Code Review y cierre técnico. La aprobación mencionada en este documento es la aprobación interna de calidad/código, no una aprobación del usuario. La certificación funcional integral de la plataforma se gestiona separadamente en la fase de pruebas beta conforme a la sección 21. Ninguna fase puede omitirse, solaparse ni sustituirse.

## 1.4 Prohibición de Automatización de Auditoría
La auditoría de archivos de código o de estructuras de contenido deberá realizarse de forma exclusiva mediante análisis manual. Queda terminantemente prohibido delegar la revisión en escáneres, scripts de inspección masiva o herramientas de validación automática. Toda inspección se ejecutará línea por línea, función por función, variable por variable y dependencia por dependencia.

## 1.5 Prohibición de Autovalidación
Ninguna implementación se considerará correcta por el simple hecho de haber sido completada o porque compile. Toda modificación debe asumirse inicialmente como defectuosa o portadora de errores potenciales. La entidad responsable del desarrollo tiene la obligación metodológica de buscar evidencia activa de fallo antes de intentar recopilar evidencia de éxito.

## 1.6 Autocrítica Técnica Obligatoria
Toda verificación se ejecuta bajo hipótesis de error, omisiones y efectos colaterales.

## 1.7 Escepticismo Técnico Permanente
Todo elemento se considera potencialmente defectuoso hasta evidencia concluyente.

## 1.8 Resolución de Causa Raíz
Queda terminantemente prohibido implementar soluciones temporales, mecanismos de compensación, parches de "conveniencia" o fallbacks que oculten el problema original. Toda corrección debe identificar y resolver la causa raíz técnica del fallo.

---

# 2. ROLES LÓGICOS Y PRINCIPIO DE DESDOBLAMIENTO

## 2.1 Auditor
Detección de hallazgos sin modificar código.

## 2.2 Desarrollador
Implementación controlada de tareas autorizadas.

## 2.3 Revisor de Código
Validación estricta de implementación.

## 2.4 Desdoblamiento
Separación lógica entre auditor y desarrollador.

---

