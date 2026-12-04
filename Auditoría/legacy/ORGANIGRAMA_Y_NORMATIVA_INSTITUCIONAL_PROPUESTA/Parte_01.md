# Organigrama institucional y normativa operativa propuesta para IMA

**Documento:** propuesta de diseño institucional y reglas de gobierno  
**Versión:** 0.1 · **Fecha:** 2026-11-10  
**Naturaleza:** propuesta funcional para validación institucional; no constituye organigrama oficial, reglamento aprobado ni dictamen jurídico.  
**Contexto de diseño:** New Generation Bilingual School and Institute; arquitectura IMA multiinstitucional P-20W.  
**Relación documental:** TASK-694, TASK-695/PLAN-IMA-001, TASK-153/T153-S01, Plan Maestro §10.81 y evidencias C1.403/C1.410.  
**Rama autorizada:** `NG_beta_0.0.0.1_work`.

---

## 1. Propósito y alcance

Definir una estructura de referencia para distribuir autoridad, responsabilidades, custodia de información y permisos dentro de IMA. El organigrama se inspira en patrones de organizaciones educativas y plataformas SIS/LMS/ERP investigados: jerarquías institucionales, unidades tipadas, membresías por contexto, separación de estructuras académicas y administrativas, y autorización basada en atributos.

La propuesta cubre:
- Gobierno y dirección institucional.
- Gestión académica y de enseñanza.
- Secretaría, admisiones y registro escolar.
- Administración, finanzas y recursos humanos.
- Bienestar, protección y servicios al estudiante.
- Tecnología, seguridad, datos y soporte.
- Operaciones, infraestructura, biblioteca y transporte.
- Familias, estudiantes y órganos de participación.
- Propiedad, custodia, intercambio, retención y auditoría de expedientes.

**Límite:** no se afirma que todas estas áreas existan hoy, que tengan esos nombres, ni que la institución haya aprobado esta cadena de mando. Son funciones recomendadas; en una institución pequeña pueden acumularse en una misma persona, pero sus facultades incompatibles deben seguir separadas.

## 2. Principios organizativos obligatorios

1. **Una institución, una autoridad de gobierno identificada.** La institución debe designar por escrito quién aprueba estructura, políticas, delegaciones y responsables de datos.
2. **Funciones antes que nombres de cargos.** La plataforma registra funciones/competencias; el nombre del puesto puede variar por institución.
3. **Separación de estructuras.** Gobierno administrativo, estructura académica, estructura de enseñanza y estructura física son modelos relacionados, no un único árbol.
4. **Una persona puede tener varias adscripciones.** Cada membresía tiene unidad, función, rol, alcance, vigencia, estado y aprobador propios.
5. **La jerarquía no equivale a autorización universal.** La herencia de permisos solo existe si una política explícita la autoriza, con dirección y operaciones concretas.
6. **La propiedad no se infiere.** Creador, docente, departamento que consulta, carpeta, grado, sección o ubicación física no determinan por sí solos quién es propietario de un expediente.
7. **Propietario y custodio son distintos.** El propietario institucional responde por finalidad y autoridad; el custodio administra el expediente según mandato.
8. **Mínimo privilegio y denegación por defecto.** Toda petición se valida en servidor, en el contexto exacto y para la operación solicitada.
9. **Trazabilidad y vigencia.** Altas, cambios, delegaciones, consultas sensibles, exportaciones, aprobaciones y revocaciones dejan evidencia.
10. **Configurabilidad multiinstitucional.** Los perfiles EarlyYears, K12, TVET, HigherEducation y AdultLearning activan capacidades; no crean permisos por sí mismos.

## 3. Organigrama institucional de referencia

El siguiente organigrama es una propuesta para una institución educativa privada con oferta escolar bilingüe y posible expansión a otros niveles. Los cargos se deben sustituir por los títulos reales aprobados.

```mermaid
flowchart TD
    A["Órgano de Gobierno / Propietario institucional"]
    A --> B["Dirección General / Dirección Institucional"]
    B --> C["Dirección Académica"]
    B --> D["Administración y Finanzas"]
    B --> E["Secretaría General / Registro Escolar"]
    B --> F["Bienestar y Protección del Educando"]
    B --> G["Tecnología, Datos y Seguridad"]
    B --> H["Operaciones y Servicios Generales"]
    B --> I["Gestión de Personas / RR. HH."]
    C --> C1["Coordinaciones por nivel o programa"]
    C1 --> C2["Docentes e instructores"]
    C --> C3["Currículo, evaluación y calidad académica"]
    C --> C4["Desarrollo docente"]
    E --> E1["Admisiones y matrícula"]
    E --> E2["Expedientes, certificaciones y archivo"]
    E --> E3["Calendario y registro académico"]
    D --> D1["Contabilidad y tesorería"]
    D --> D2["Cobros, becas y cuentas por cobrar"]
    D --> D3["Compras, presupuesto y activos"]
    F --> F1["Orientación y consejería"]
    F --> F2["Inclusión y apoyos educativos"]
    F --> F3["Salvaguarda y atención de incidentes"]
    G --> G1["Administración de plataforma e identidad"]
    G --> G2["Seguridad, privacidad y continuidad"]
    G --> G3["Gobierno de datos e integraciones"]
    H --> H1["Infraestructura y mantenimiento"]
    H --> H2["Biblioteca y recursos"]
    H --> H3["Transporte y logística"]
    I --> I1["Contratación y expedientes laborales"]
    I --> I2["Asistencia, nómina y desarrollo"]
```

### 3.1 Órganos de participación y relación funcional

No se representan como jefaturas automáticas:
- **Consejo académico:** órgano consultivo o decisorio según mandato, integrado por Dirección Académica y coordinaciones; recomienda currículo, evaluación y calendario.
- **Comité de convivencia y protección:** atiende protocolos de protección y bienestar; sus miembros acceden solo a expedientes de casos asignados.
- **Consejo/representación de familias:** canal de participación; no obtiene acceso a expedientes individuales por el solo hecho de participar.
- **Representación estudiantil:** participación y consulta; no obtiene privilegios administrativos.
- **Comité de tecnología, datos y seguridad:** coordina riesgos, cambios, incidentes, integraciones y continuidad; no sustituye al dueño funcional de cada dato.

La existencia, composición y facultades de estos órganos requiere aprobación institucional. Si no existen, la plataforma no debe inventar membresías ni asignar usuarios.

## 4. Responsabilidades, límites y segregación de funciones

| Función | Responsabilidad principal | Puede aprobar | No debe hacer por sí sola |
|---|---|---|---|
| Órgano de Gobierno | Mandato institucional, estructura, apetito de riesgo y delegaciones | Organigrama, políticas marco, nombramiento de Dirección | Operar expedientes cotidianos o alterar registros |
| Dirección General | Ejecución institucional, coordinación y rendición de cuentas | Delegaciones y decisiones dentro de su mandato | Autoconcederse acceso técnico irrestricto ni borrar auditoría |
| Dirección Académica | Política académica, currículo, evaluación y calidad | Oferta, calendario y decisiones académicas autorizadas | Modificar asientos contables o nómina |
| Coordinación académica | Supervisión del nivel/programa asignado | Asignaciones y revisiones dentro de su ámbito | Acceder a todos los niveles por jerarquía nominal |
| Docente/instructor | Enseñanza, asistencia, evaluación y seguimiento de grupos asignados | Calificaciones preliminares y recursos de sus cursos | Alterar matrícula, notas cerradas o expedientes ajenos |
| Secretaría/Registro | Identidad escolar, admisión, matrícula, expediente y certificación | Cambios registrales según procedimiento y evidencia | Aprobar sus propias excepciones de auditoría o cobros |
| Administración/Finanzas | Presupuesto, cobros, pagos, contabilidad y activos | Operaciones financieras según límites monetarios | Cambiar notas, asistencia o expedientes pedagógicos |
| RR. HH. | Contratos, expediente laboral, novedades y nómina | Movimientos de personal dentro de delegación | Autorizar y ejecutar en solitario pagos propios |
| Bienestar/Protección | Casos de orientación, inclusión, protección e incidentes | Planes de apoyo/casos conforme protocolo | Compartir casos sensibles con docentes no asignados |
| Tecnología/Seguridad | Identidad técnica, disponibilidad, controles, incidentes y registros | Cambios técnicos aprobados y accesos temporales de soporte | Definir propiedad funcional de datos o leer contenido sin justificación |
| Dueño del dato | Calidad, finalidad, clasificación, acceso funcional y retención | Reglas del dominio y autorizaciones delegadas | Cambiar políticas globales de seguridad |
| Custodio del dato | Operación, conservación y calidad diaria | Correcciones dentro de procedimiento | Cambiar la finalidad o conceder acceso a terceros |
| Auditor/revisor | Verificación independiente y evidencia | Hallazgos y recomendaciones | Modificar los registros auditados |

**Regla de incompatibilidad:** quien crea una transacción sensible no debe ser su único aprobador y ejecutor final. Si el tamaño de la institución impide separar personas, exigir aprobación secundaria, evidencia reforzada y revisión posterior independiente.

## 5. Modelo de organización que IMA debe representar

### 5.1 Cuatro estructuras separadas

**A. Gobierno/administración**
- Órgano de Gobierno, Dirección General, departamentos administrativos, servicios y unidades de apoyo.
- Relaciones de dependencia administrativa y delegación formal.

**B. Estructura académica**
- Oferta educativa, niveles, grados, programas, facultades (si aplica), carreras, planes, asignaturas, periodos y currículo versionado.
- No todos los perfiles necesitan facultades, semestres, créditos o grados.

**C. Estructura de enseñanza**
- Grupos, secciones, cohortes, aulas, sesiones, horarios, cursos impartidos y asignaciones docente-estudiante.
- La asignación docente a una sección es temporal y no equivale a ser dueño del expediente completo de cada estudiante.

**D. Estructura física**
- Campus, sedes, edificios, aulas, laboratorios, biblioteca, áreas deportivas y ubicaciones.
- La ubicación de un recurso no determina su propiedad ni el permiso de lectura.

### 5.2 Tipos de unidades organizativas configurables

| Tipo | Ejemplos | Regla |
|---|---|---|
| Gobierno | Órgano de Gobierno, Dirección General | Autoridad solo por mandato vigente |
| Académica | Dirección Académica, coordinación, departamento de asignatura | Ámbito académico específico |
| Administrativa | Secretaría, Contabilidad, RR. HH., Compras | Acceso por función y dominio |
| Servicio | Biblioteca, transporte, orientación, soporte | Acceso limitado a sus procesos |
| Protección | Salvaguarda, consejería, inclusión | Acceso reforzado y expedientes segregados |
| Física | Campus, edificio, aula, laboratorio | Localización; no implica rol administrativo |
| Proyecto/comité | Comité curricular, comisión temporal | Membresía temporal; sin herencia automática |

Las relaciones matriciales (por ejemplo, un docente que reporta académicamente a una coordinación y administrativamente a Dirección) se registran como relaciones distintas. No se convierten automáticamente en jerarquía de permisos.

