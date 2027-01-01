# Investigación Primaria · DI RA-1 (Planificación de Interfaces Gráficas, UX/UI, Usabilidad, Accesibilidad, Guías de Estilo y Prototipado)

Notas técnicas verificadas contra **fuentes primarias oficiales** de **W3C (`w3.org`)**, **ISO (`iso.org`)**, **Nielsen Norman Group (`nngroup.com`)**, **Google Web Vitals (`web.dev`)**, **Baymard Institute (`baymard.com`)**, **Material Design 3 (`m3.material.io`)**, **Microsoft Fluent 2 (`fluent2.microsoft.design`)**, **Apple Human Interface Guidelines (`developer.apple.com`)**, **documentación oficial de Figma, Adobe, Sketch, Balsamiq, Pencil Project, Penpot, Microsoft y Google AI Edge / MediaPipe**, así como los artículos científicos fundacionales de **George A. Miller (1956)**, **Nelson Cowan (2001)**, **John Brooke (1986)** y **Mitsuo Nagamachi (1995/2002)**, para verificar, corregir y actualizar los apuntes de **Desarrollo de Interfaces (DI) · RA-1 (2.º DAM)**.

---

## 1. Accesibilidad W3C WCAG 2.2 y WAI-ARIA

Las **Web Content Accessibility Guidelines (WCAG) 2.2** son Recomendación oficial del W3C (publicada en octubre de 2023 y estándar vigente de referencia en 2025–2026) estructuradas en cuatro principios (**POUR**: *Perceptible, Operable, Comprensible, Robusto*) y tres niveles de conformidad (**A**, **AA** —estándar legal y de industria— y **AAA**).

### 1.1 Criterios de éxito clave verificados en WCAG 2.2

| Criterio WCAG 2.2 | Nivel | Novedad 2.2 | Requisito exacto oficial | Aplicación práctica en DI |
| :--- | :---: | :---: | :--- | :--- |
| **1.4.1 Use of Color** | **A** | No | El color **no** debe utilizarse como único medio visual para transmitir información, indicar una acción, solicitar una respuesta o distinguir un elemento visual. | Campos con error: además de borde rojo, incluir icono + texto descriptivo; enlaces en texto: subrayado o diferenciación no basada solo en tono. |
| **1.4.3 Contrast (Minimum)** | **AA** | No | Texto normal: ratio mínimo **4.5:1**. Texto grande ($\ge 18\text{ pt} \approx 24\text{ px}$ normal o $\ge 14\text{ pt} \approx 18{,}66\text{ px}$ en negrita): mínimo **3:1**. | Requisito base obligatorio en la mayoría de normativas (EN 301 549, RD 1112/2018 en España, EAA 2025). |
| **1.4.6 Contrast (Enhanced)** | **AAA** | No | Texto normal: ratio mínimo **7:1**. Texto grande: mínimo **4.5:1**. | Aplicaciones de lectura prolongada, servicios públicos o perfiles con baja visión severa. |
| **1.4.11 Non-text Contrast** | **AA** | No (desde 2.1) | Componentes de interfaz de usuario (botones, bordes de *inputs*, indicadores de foco/estado) y objetos gráficos significativos: mínimo **3:1** frente a colores adyacentes. | Evitar bordes de caja de texto gris claro casi invisibles sobre fondo blanco; asegurar visibilidad de iconos funcionales y barras de gráficos. |
| **2.4.3 Focus Order** | **A** | No | Si la navegación secuencial afecta al significado u operabilidad, los componentes enfocables deben recibir el foco en un **orden lógico y predecible**. | Respetar orden natural del DOM (`tabindex="0"`), evitar `tabindex > 0`; en escritorio (Swing/JavaFX/WPF/WinForms), configurar correctamente `TabOrder` / `TabIndex`. |
| **2.4.7 Focus Visible** | **AA** | No | Cualquier interfaz operable mediante teclado debe tener un modo donde el **indicador de foco sea claramente visible**. | Nunca eliminar `outline: none` en CSS sin proporcionar un sustituto visible de alto contraste (`:focus-visible`). |
| **2.4.11 Focus Not Obscured (Minimum)** | **AA** | **Sí (2.2)** | Cuando un componente recibe foco de teclado, **no debe quedar completamente oculto** por contenido creado por el autor (cabeceras *sticky*, pies fijos, banners de cookies o modales). *(2.4.12 AAA exige que ninguna parte quede oculta).* | Aplicar `scroll-margin-top` en CSS y gestionar foco en diálogos y barras fijas para que el elemento enfocado sea siempre visible. |
| **2.5.8 Target Size (Minimum)** | **AA** | **Sí (2.2)** | El tamaño del objetivo para entradas de puntero debe ser al menos **24 × 24 CSS px**, o disponer de espaciado suficiente para que círculos de 24 px centrados en objetivos adyacentes no se solapen (con excepciones como enlaces *inline* en párrafos). | Suelo mínimo de conformidad AA para evitar pulsaciones erróneas en iconos pequeños, paginadores y botones compactos. |
| **2.5.5 Target Size (Enhanced)** | **AAA** | No (desde 2.1) | El tamaño del objetivo para entradas de puntero debe ser al menos **44 × 44 CSS px** (salvo excepciones equivalentes). | Referente de máxima ergonomía web táctil, alineado con las guías móviles nativas. |

- **Fuentes primarias W3C WCAG 2.2:**
  - Especificación completa: [W3C · Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
  - [Understanding 1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color)
  - [Understanding 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum)
  - [Understanding 1.4.6 Contrast (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced)
  - [Understanding 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast)
  - [Understanding 2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order)
  - [Understanding 2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible)
  - [Understanding 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum)
  - [Understanding 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)
  - [Understanding 2.5.5 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced)

### 1.2 Comparativa oficial de tamaños mínimos de objetivos táctiles (*Touch Targets*)

| Estándar / Plataforma | Tamaño mínimo recomendado | Notas técnicas oficiales |
| :--- | :--- | :--- |
| **W3C WCAG 2.2 — 2.5.8 (AA)** | **24 × 24 CSS px** | Umbral mínimo de accesibilidad AA (o espaciado equivalente sin solapamiento). |
| **W3C WCAG 2.2 — 2.5.5 (AAA)** | **44 × 44 CSS px** | Nivel mejorado para usuarios con destreza motora reducida o pantallas táctiles. |
| **Apple HIG (iOS / iPadOS)** | **44 × 44 pt** | Área de impacto táctil mínima (el icono visual puede ser menor si su *hit target* alcanza 44 × 44 pt). En **visionOS** asciende a **60 × 60 pt** por precisión de seguimiento ocular y gestos. |
| **Google Material Design 3** | **48 × 48 dp** | Área táctil mínima en Android/M3 aunque el icono visible mida 24 × 24 dp (añadiendo *padding* interactivo alrededor). |

### 1.3 Rol de W3C y WAI-ARIA en accesibilidad web

- **W3C (*World Wide Web Consortium*) y WAI (*Web Accessibility Initiative*):** W3C es el consorcio internacional que define los estándares abiertos de la Web (HTML, CSS, SVG, WCAG, WAI-ARIA). Dentro del W3C, la iniciativa **WAI** desarrolla especificaciones técnicas y recursos de accesibilidad.
- **WAI-ARIA (*Accessible Rich Internet Applications*):** define una ontología de **roles** (`role="dialog"`, `role="tablist"`, `role="alert"`), **estados** (`aria-expanded`, `aria-checked`, `aria-disabled`, `aria-invalid`) y **propiedades** (`aria-label`, `aria-labelledby`, `aria-describedby`, `aria-live`) que permiten a las tecnologías de asistencia (lectores de pantalla como NVDA, JAWS o VoiceOver) interpretar widgets dinámicos y aplicaciones ricas (SPA) cuando la semántica nativa del lenguaje anfitrión no basta.
- **Primera regla de uso de ARIA (*"No ARIA is better than bad ARIA"*):** si existe un elemento HTML nativo con la semántica y el comportamiento requeridos (`<button>`, `<a href>`, `<select>`, `<dialog>`, `<input>`), **debe usarse el elemento nativo** en lugar de emularlo con `<div>` + atributos ARIA + JavaScript manual.
- **Fuentes primarias:**
  - [W3C WAI · WAI-ARIA Overview](https://www.w3.org/WAI/standards-guidelines/aria/)
  - [W3C · Using ARIA](https://www.w3.org/TR/using-aria/)

---

## 2. Estándares ISO, HCI e Ingeniería de Kansei

### 2.1 Estándares ISO de Ergonomía e Interacción Persona-Ordenador (Comité ISO/TC 159)

| Norma ISO | Título oficial | Enfoque y contenido clave | Fuente oficial |
| :--- | :--- | :--- | :--- |
| **ISO 9241-11:2018** | *Ergonomics of human-system interaction — Part 11: Usability: Definitions and concepts* | Define oficialmente la **usabilidad** como el *"grado en que un sistema, producto o servicio puede ser usado por usuarios específicos para lograr metas específicas con **eficacia**, **eficiencia** y **satisfacción** en un **contexto de uso** especificado"*. La 2.ª edición (2018) amplía el concepto más allá del software tradicional a sistemas y servicios, y recalca que la usabilidad es un **resultado del uso**, no un atributo aislado del producto. | [ISO 9241-11:2018 (Standard 63500)](https://www.iso.org/standard/63500.html) |
| **ISO 9241-210:2019** | *Ergonomics of human-system interaction — Part 210: Human-centred design for interactive systems* | Establece los 6 principios y el ciclo iterativo del **Diseño Centrado en el Humano (HCD)**: comprender y especificar el contexto de uso → especificar requisitos de usuario → producir soluciones de diseño → evaluar los diseños frente a requisitos (iterando hasta satisfacerlos). | [ISO 9241-210:2019 (Standard 77520)](https://www.iso.org/standard/77520.html) |
| **ISO 11064** *(Partes 1–7)* | *Ergonomic design of control centres* | Estándar multiparte centrado en la **macroergonomía y arquitectura física/cognitiva de centros de control críticos** (centrales eléctricas, transporte, seguridad): principios generales (Parte 1), disposición de salas (Partes 2–3), estaciones/consolas (Parte 4), pantallas y controles (Parte 5), requisitos ambientales de iluminación/acústica/climatización (Parte 6) y evaluación (Parte 7). | [ISO 11064-1:2000 (Standard 19042)](https://www.iso.org/standard/19042.html) |

> **Matiz importante para DI:** en los apuntes de clase suele citarse **ISO 11064** al mismo nivel que **ISO 9241**. Conviene precisar que **ISO 9241** (especialmente `-11` y `-210`) es el estándar directo para interfaces software, usabilidad y HCD, mientras que **ISO 11064** es específico de **salas y consolas de centros de control** (ergonomía ambiental, física y de displays en entornos de misión crítica).

### 2.2 Ingeniería de Kansei (*Kansei Engineering*) y su relación con HCI / Diseño Emocional

- **Origen y autor:** creada en la década de 1970 por el profesor **Mitsuo Nagamachi** en la **Universidad de Hiroshima (Japón)**, a partir de la ingeniería industrial y la ergonomía.
- **Definición primaria oficial (Nagamachi, 1995):** *"una tecnología ergonómica orientada al consumidor para el desarrollo de nuevos productos que traduce los sentimientos, emociones e imagen psicológica del cliente (**Kansei**) en elementos y parámetros concretos de diseño"*.
- **Metodología (Tipos I–III en literatura fundacional):**
  - *Tipo I (Clasificación por categorías):* descomposición de un concepto emocional en atributos físicos/visuales de diseño.
  - *Tipo II (Sistemas asistidos por ordenador):* bases de datos y sistemas expertos / redes neuronales que correlacionan palabras Kansei con variables de diseño.
  - *Tipo III (Modelado matemático):* modelos estadísticos (diferencial semántico de Osgood, análisis factorial/regresión) para cuantificar qué combinación de color, forma, tipografía o interacción evoca una respuesta afectiva concreta.
- **Relación con HCI y Diseño Emocional:** mientras la usabilidad clásica (ISO 9241-11) prioriza eficacia y eficiencia funcional, la Ingeniería de Kansei y la **Computación Afectiva / Diseño Emocional** (popularizado en UX por Don Norman en *Emotional Design*) incorporan sistemáticamente la **dimensión emocional y estética** al ciclo de diseño de interfaces interactivas, impactando directamente en la **satisfacción** percibida y la retención del usuario.
- **Fuentes primarias académicas:**
  - Nagamachi, M. (1995). *"Kansei Engineering: A new ergonomic consumer-oriented technology for product development"*. *International Journal of Industrial Ergonomics*, 15(1), 3–11. DOI: [`10.1016/0169-8141(94)00052-5`](https://doi.org/10.1016/0169-8141(94)00052-5)
  - Nagamachi, M. (2002). *"Kansei engineering as a powerful consumer-oriented technology for product development"*. *Applied Ergonomics*, 33(3), 289–294. DOI: [`10.1016/S0003-6870(02)00019-4`](https://doi.org/10.1016/S0003-6870(02)00019-4)

---

## 3. Usabilidad, Heurísticas, Métricas y Leyes Cognitivas

### 3.1 Las 10 Heurísticas de Usabilidad de Jakob Nielsen (nombres exactos oficiales)

Publicadas originalmente por Jakob Nielsen en 1994 (revisadas en 2020 por Nielsen Norman Group como reglas generales para evaluación heurística):

1. **Visibility of system status** *(Visibilidad del estado del sistema)* — informar siempre al usuario de lo que ocurre mediante *feedback* apropiado en un tiempo razonable.
2. **Match between system and the real world** *(Correspondencia entre el sistema y el mundo real)* — hablar el idioma del usuario, con conceptos y convenciones naturales en lugar de jerga interna del sistema.
3. **User control and freedom** *(Control y libertad del usuario)* — ofrecer «salidas de emergencia» claras (*Deshacer / Rehacer / Cancelar*) sin diálogos tediosos.
4. **Consistency and standards** *(Consistencia y estándares)* — seguir convenciones internas y de plataforma para que el usuario no tenga que adivinar si dos palabras o iconos significan lo mismo.
5. **Error prevention** *(Prevención de errores)* — aún mejor que buenos mensajes de error es un diseño cuidadoso que elimine condiciones propensas a error o pida confirmación antes de acciones críticas.
6. **Recognition rather than recall** *(Reconocimiento antes que recuerdo)* — minimizar la carga de memoria haciendo visibles objetos, acciones y opciones.
7. **Flexibility and efficiency of use** *(Flexibilidad y eficiencia de uso)* — acelerar la interacción para usuarios expertos (atajos de teclado, personalización) sin estorbar a novatos.
8. **Aesthetic and minimalist design** *(Diseño estético y minimalista)* — evitar información irrelevante o raramente necesaria; cada unidad extra compite con la información relevante y reduce su visibilidad relativa.
9. **Help users recognize, diagnose, and recover from errors** *(Ayudar a los usuarios a reconocer, diagnosticar y recuperarse de errores)* — mensajes en lenguaje claro (sin códigos crípticos), indicando el problema con precisión y sugiriendo una solución constructiva.
10. **Help and documentation** *(Ayuda y documentación)* — aunque es preferible que el sistema se use sin manual, la ayuda debe ser fácil de buscar, centrada en tareas del usuario y concisa.

- **Fuente primaria:** [Nielsen Norman Group · 10 Usability Heuristics for User Interface Design](https://www.nngroup.com/articles/ten-usability-heuristics/)

### 3.2 Límites de tiempo de respuesta (Nielsen), Core Web Vitals y regla práctica de *feedback*

- **Los 3 límites perceptuales de Jakob Nielsen (*Usability Engineering*, 1993 / NN/g):**
  - **0,1 segundos:** límite para que el sistema se perciba como **instantáneo** (sensación de manipulación directa). No requiere indicador especial de carga.
  - **1,0 segundo:** límite para que el **flujo de pensamiento** permanezca ininterrumpido, aunque el usuario percibe el retraso y pierde la sensación de manipulación directa. Por debajo de 1 s suele bastar el estado visual del control pulsado; por encima de ~1 s conviene indicar que el sistema está trabajando.
  - **10 segundos:** límite máximo para mantener la **atención enfocada** en el diálogo. Si la espera supera 10 s, el usuario tiende a cambiar de tarea o abandonar; es imprescindible mostrar **indicadores de progreso porcentual / tiempo estimado** (o permitir trabajo en segundo plano).
- **Complemento técnico moderno — Core Web Vitals (Google `web.dev`, evaluados en el percentil 75):**
  - **LCP (*Largest Contentful Paint* — carga):** Bueno **$\le 2{,}5\text{ s}$** | Mejorable `2,5–4,0 s` | Pobre `> 4,0 s`.
  - **INP (*Interaction to Next Paint* — capacidad de respuesta, sustituyó a FID en marzo de 2024):** Bueno **$\le 200\text{ ms}$** | Mejorable `200–500 ms` | Pobre `> 500 ms`.
  - **CLS (*Cumulative Layout Shift* — estabilidad visual):** Bueno **$\le 0{,}1$** | Mejorable `0,1–0,25` | Pobre `> 0,25`.
- **Relación con la regla práctica de clase (`< 2 s` spinner vs `> 3 s` / `5–8 s` barra de progreso o *skeletons*):** NN/g recomienda *spinners* indeterminados para esperas breves (aprox. `1–2 s` a pocos segundos cuando la duración no es predecible) y **barras de progreso determinadas / *skeleton screens*** cuando la espera supera unos segundos (`> 3 s` / hasta `10 s`), reduciendo la ansiedad y la percepción subjetiva de lentitud.
- **Fuentes primarias:**
  - [Nielsen Norman Group · Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
  - [Nielsen Norman Group · Progress Indicators Make a Slow System Less Insufferable](https://www.nngroup.com/articles/progress-indicators/)
  - [Google web.dev · Defining the Core Web Vitals metrics thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds)

### 3.3 System Usability Scale (SUS — John Brooke, 1986)

- **Autor y contexto:** creado por **John Brooke** en **1986** en *Digital Equipment Corporation (DEC)* (publicado en 1996 en *Usability Evaluation in Industry*, ed. Jordan et al.) como una escala rápida, fiable y libre de uso con citación.
- **Estructura:** **10 afirmaciones** alternando polaridad positiva (ítems impares) y negativa (ítems pares), respondidas en una **escala Likert de 5 puntos** (1 = *Totalmente en desacuerdo* a 5 = *Totalmente de acuerdo*).
- **Cálculo y puntuación:**
  - Ítems impares (1, 3, 5, 7, 9): $\text{contribución} = \text{puntuación} - 1$.
  - Ítems pares (2, 4, 6, 8, 10): $\text{contribución} = 5 - \text{puntuación}$.
  - Suma total de contribuciones (rango 0–40) multiplicada por **2,5** → puntuación final entre **0 y 100** *(ojo: **no es un porcentaje**, sino una puntuación normalizada)*.
- **Benchmark histórico:** a partir de cientos de estudios compilados (Bangor, Kortum & Miller; Sauro / MeasuringU), la **media histórica de la industria es ~68**. Puntuaciones $> 68$ están por encima de la media (`> 80,3` suele corresponder al decil superior / grado A); valores $< 68$ indican problemas relevantes de usabilidad.
- **Fuentes primarias / referencias autorizadas:**
  - Brooke, J. (1996 [creado 1986]). *"SUS: A 'Quick and Dirty' Usability Scale"*, en P. W. Jordan et al. (eds.), *Usability Evaluation in Industry*, Taylor & Francis.
  - [MeasuringU (Jeff Sauro) · Measuring Usability with the System Usability Scale (SUS)](https://measuringu.com/sus/)

### 3.4 Ley de Miller (1956), matiz moderno de Cowan (2001) y corrección de errata en clase

- **Fuente fundacional — George A. Miller (1956):** en *"The Magical Number Seven, Plus or Minus Two: Some Limits on Our Capacity for Processing Information"* (*Psychological Review*, 63(2), 81–97), Miller observó que la memoria inmediata (memoria a corto plazo / de trabajo) de un adulto retiene alrededor de **$7 \pm 2$ unidades** (entre 5 y 9) simultáneamente, y demostró el mecanismo de **agrupación (*chunking*)** para ampliar la información retenida organizándola en bloques con significado (ej., agrupar un teléfono en bloques `612 345 678` o un IBAN de 4 en 4).
- **Matiz moderno — Nelson Cowan (2001):** en *"The magical number 4 in short-term memory: A reconsideration of mental storage capacity"* (*Behavioral and Brain Sciences*, 24(1), 87–114), Cowan demostró experimentalmente que, cuando se impide el repaso subvocal y la agrupación auxiliar, la capacidad pura real de la memoria de trabajo se sitúa en torno a **$4 \pm 1$ bloques (*chunks*)** (entre 3 y 5). En diseño UI moderno, esto refuerza mantener grupos de navegación, pestañas y bloques visuales compactos (idealmente 4–5 ítems por bloque, y sin abusar del clásico mito de "7 ítems obligatorios en el menú").
- **Errata detectada en la Guía de Estudio de clase:** la pregunta **P19** indica erróneamente `5 ± 2` mientras que la pregunta **P32** cita correctamente `7 ± 2`. El valor original de Miller (1956) es inequívocamente **`7 ± 2`** (5 a 9 elementos), y el refinamiento científico posterior de Cowan (2001) es **`4 ± 1`** (3 a 5 *chunks*).
- **Fuentes primarias:**
  - Miller, G. A. (1956). *Psychological Review*, 63(2), 81–97. DOI: [`10.1037/h0043158`](https://doi.org/10.1037/h0043158)
  - Cowan, N. (2001). *Behavioral and Brain Sciences*, 24(1), 87–114. DOI: [`10.1017/S0140525X01003922`](https://doi.org/10.1017/S0140525X01003922)

### 3.5 La «Regla de los 3 clics»: guía heurística, no dogma empírico

- **Origen:** regla informal popularizada en los inicios del diseño web (Jeffrey Zeldman, 2001) que afirmaba que cualquier contenido debía alcanzarse en un máximo de 3 clics para evitar el abandono.
- **Evidencia empírica en contra:**
  - **Joshua Porter (UIE, 2003 — *"Testing the Three-Click Rule"*):** analizó 44 usuarios, 620 tareas y más de 8.000 clics; demostró que **no existe un aumento de abandono tras el 3.º clic** ni cae la satisfacción por hacer 4–6 clics siempre que el usuario perciba progreso claro.
  - **Nielsen Norman Group (NN/g):** subraya que forzar jerarquías artificialmente planas para cumplir los "3 clics" sobrecarga los menús superiores y empeora la usabilidad. Lo decisivo no es el conteo bruto de clics, sino el **rastro de información (*information scent*)** —etiquetas claras, buena arquitectura de información, migas de pan y confianza en cada paso—.
- **Fuentes primarias:**
  - [Center Centre / UIE (Joshua Porter, 2003) · Testing the Three-Click Rule](https://articles.centercentre.com/three_click_rule/)
  - [Nielsen Norman Group · Information Scent: How Users Decide Where to Go Next](https://www.nngroup.com/articles/information-scent/)
  - [Nielsen Norman Group · The 3-Click Rule for Navigation Is False](https://www.nngroup.com/articles/three-click-rule/)

### 3.6 Dirección de lectura e internacionalización (LTR vs RTL — W3C Internationalization)

- **Estándar W3C i18n:**
  - **LTR (*Left-to-Right*, izquierda → derecha):** dirección base de las escrituras occidentales (español, inglés, francés, alemán, etc., alfabeto latino, griego, cirílico) y valor por defecto de HTML (`dir="ltr"`).
  - **RTL (*Right-to-Left*, derecha → izquierda):** dirección base de idiomas como árabe, hebreo, persa y urdu. Se declara estructuralmente en la raíz del documento HTML (`<html lang="ar" dir="rtl">`), **no** solo con CSS, y se combina con **propiedades lógicas CSS** (`margin-inline-start`, `padding-inline-end`) y `dir="auto"` en entradas dinámicas de usuario para espejar la interfaz y el comportamiento de teclas de flecha automáticamente.
- **Errata crítica detectada en la Diapositiva 16 de clase:** afirma que en países occidentales la lectura es *"de derecha a izquierda"*. Es exactamente al revés: **en Occidente la lectura es de izquierda a derecha (LTR)**; la lectura de derecha a izquierda (**RTL**) corresponde a idiomas como el árabe o el hebreo.
- **Fuentes primarias W3C:**
  - [W3C Internationalization · Structural markup and right-to-left text in HTML](https://www.w3.org/International/questions/qa-html-dir)
  - [W3C Internationalization · Inline markup and bidirectional text in HTML](https://www.w3.org/International/articles/inline-bidi-markup/)

---

## 4. Guías de Estilo, Design Systems Oficiales (2025–2026), Gestalt y Tipografía

### 4.1 Comparativa de los tres grandes Design Systems oficiales

| Dimensión | Google Material Design 3 (M3) | Microsoft Fluent 2 | Apple Human Interface Guidelines (HIG) |
| :--- | :--- | :--- | :--- |
| **Portal oficial** | [m3.material.io](https://m3.material.io/) | [fluent2.microsoft.design](https://fluent2.microsoft.design/) | [developer.apple.com/design/human-interface-guidelines](https://developer.apple.com/design/human-interface-guidelines) |
| **Arquitectura de Design Tokens** | **3 niveles:** Reference (`md.ref.*`) → System (`md.sys.*`) → Component (`md.comp.*`). | **2 niveles:** Global tokens (valores crudos) → Alias tokens (semánticos para temas claro/oscuro/alto contraste). | Variables/estilos semánticos del sistema (Colores dinámicos, Text Styles, Materials) integrados en SwiftUI / UIKit. |
| **Sistema de color y temas** | **Color Roles** tonales (~26+ roles: `primary`/`onPrimary`, `secondary`, `tertiary`, `error`, escala `surfaceContainerLowest`–`Highest`) + **Dynamic Color** con contraste accesible integrado. | Paleta semántica multiplataforma (Web/React, Windows, iOS, Android) con soporte nativo para modo claro, oscuro y alto contraste Windows. | Colores semánticos del sistema que se adaptan automáticamente a Light/Dark Mode, *Increase Contrast* y *Vibrancy/Materials*. |
| **Rejilla y espaciado** | Rejilla base de **8 dp** (sub-rejilla de **4 dp** para microespaciado/iconografía) y clases de tamaño de ventana (*Compact, Medium, Expanded*). | Rejilla de espaciado modular (múltiplos de 4 px) compartida entre Figma y código Fluent UI. | Auto Layout / *Safe Areas* / márgenes adaptativos por familia de dispositivo (iOS, iPadOS, macOS, watchOS, tvOS, visionOS). |
| **Objetivo táctil mínimo** | **48 × 48 dp** | Alineado a plataforma nativa y WCAG (≥ 44/48 px en táctil). | **44 × 44 pt** en iOS/iPadOS (**60 × 60 pt** en visionOS). |
| **Tipografía e iconografía** | Escala de **15 roles** (5 familias: *Display, Headline, Title, Body, Label* × Large/Medium/Small); Roboto por defecto; Material Symbols. | **Segoe UI / Segoe UI Variable** y **Cascadia Code**; estilos tipográficos tokenizados; Fluent System Icons. | **San Francisco (SF Pro / SF Compact)** + **Dynamic Type** (escalado accesible automático) + **SF Symbols** (alineación óptica y adaptación automática a peso, tamaño y RTL). |
| **Elevación / profundidad** | Combinación de **superficies tonales** (*surface container levels*) y sombras suaves (menos dependencia de sombras pesadas que en M2). | Rampas matemáticas de **sombras clave + ambientales** en web/móvil y **bordes (*strokes*)** en Windows para separar capas. | Materiales translúcidos, desenfoque de fondo (*blur*), jerarquía espacial y profundidad (culminando en ventanas espaciales en visionOS). |

- **Fuentes primarias oficiales:**
  - [Material Design 3 · Design Tokens](https://m3.material.io/foundations/design-tokens) · [Color Roles](https://m3.material.io/styles/color/roles) · [Accessibility](https://m3.material.io/foundations/overview/principles)
  - [Microsoft Fluent 2 · Design Tokens](https://fluent2.microsoft.design/design-tokens) · [Typography](https://fluent2.microsoft.design/typography) · [Elevation](https://fluent2.microsoft.design/elevation)
  - [Apple HIG · Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) · [Typography (Dynamic Type)](https://developer.apple.com/design/human-interface-guidelines/typography) · [SF Symbols](https://developer.apple.com/design/human-interface-guidelines/sf-symbols)

### 4.2 Principios de la Gestalt aplicados al diseño de interfaces (UI)

La psicología de la Gestalt explica cómo el cerebro agrupa estímulos visuales de forma automática; en UI reduce la carga cognitiva sin necesidad de añadir líneas ni cajas superfluas:

1. **Proximidad (*Proximity*):** los elementos cercanos se perciben como relacionados (ej., colocar la `<label>` mucho más cerca de su `<input>` que del campo siguiente; agrupar metadatos dentro de una tarjeta).
2. **Semejanza (*Similarity*):** los elementos con igual color, forma o tamaño se perciben con igual función (ej., todos los botones CTA primarios comparten estilo; enlaces diferenciados de texto plano).
3. **Continuidad (*Continuity*):** la vista sigue líneas y secuencias fluidas (ej., *steppers* de procesos multipaso, carruseles con una tarjeta parcialmente visible al borde indicando desplazamiento horizontal).
4. **Figura-Fondo (*Figure-Ground*):** el ojo separa un objeto focal (figura) del plano posterior (fondo) (ej., ventanas modales con *backdrop* semitransparente oscuro que atenúa el resto de la app).
5. **Cierre (*Closure*):** la mente completa formas incompletas a partir de trazos mínimos (ej., iconos vectoriales minimalistas y logotipos limpios sin cajas innecesarias).
6. **Simetría (*Symmetry*):** los diseños equilibrados transmiten orden y facilitan la comparación (ej., tablas de precios por columnas simétricas y rejillas de paneles de control).
*(Nota NN/g: en UI moderna suelen añadirse **Región Común** —tarjetas/contenedores— y **Conectividad Uniforme** —líneas/flechas en flujos—).*

- **Fuentes primarias:**
  - [Nielsen Norman Group · Proximity Principle in Visual Design](https://www.nngroup.com/articles/gestalt-proximity/)
  - [Nielsen Norman Group · Similarity Principle in Visual Design](https://www.nngroup.com/articles/gestalt-similarity/)
  - [Nielsen Norman Group · Common Region: Subtle Visual Grouping](https://www.nngroup.com/articles/gestalt-common-region/)

### 4.3 Tipografía legible en pantalla (parámetros verificados)

| Parámetro tipográfico | Valor recomendado | Referencia primaria verificada |
| :--- | :--- | :--- |
| **Tamaño base de cuerpo** | **16 px (`1rem`)** como base estándar en web (evitar cuerpo < 14 px en lectura continua). | Estándar de navegadores, Material Design 3 (`Body Large` = 16 sp/px) y Apple HIG (`Body` = 17 pt). |
| **Interlineado (*line-height*)** | **`1,4` – `1,6`** en cuerpo de texto (**mínimo `1,5`** para conformidad AAA). | [WCAG 2.2 · Understanding 1.4.8 Visual Presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation) (exige `line-height >= 1.5` y espaciado entre párrafos $\ge 1{,}5\times$ el interlineado). |
| **Longitud de línea (*measure*)** | **50–75 caracteres/línea** óptimo en escritorio (máximo **80 caracteres** en WCAG 1.4.8 AAA; ~30–50 en móvil). | [Baymard Institute · Readability: The Optimal Line Length](https://baymard.com/blog/line-length-readability) y [W3C WCAG 2.2 · 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation). |
| **Alineación** | **Alineado al inicio (`text-align: start` / izquierda en LTR)**; evitar texto justificado completo (*rivers of white*). | WCAG 2.2 · 1.4.8 prohíbe la justificación completa en bloques de texto para facilitar lectura a personas con dislexia o baja visión. |

---

## 5. Herramientas de Prototipado e Interfaces Emergentes (Estado 2025–2026)

### 5.1 Ecosistema de herramientas de diseño y prototipado UI

| Herramienta | Plataforma y licencia | Rol y capacidades vigentes (2025–2026) | Fuente oficial |
| :--- | :--- | :--- | :--- |
| **Figma** | Web (multiplataforma) + app escritorio; freemium / comercial. | Estándar dominante de la industria: edición colaborativa en tiempo real (*multiplayer*), **Variables / Design Tokens** multimodo (claro/oscuro, marca, *breakpoints*), **Auto Layout** (análogo a CSS Flexbox), prototipado interactivo y **Dev Mode** para inspección y traspaso a código (*handoff*). | [figma.com](https://www.figma.com/) · [Figma Dev Mode](https://www.figma.com/dev-mode/) |
| **Adobe XD** | Windows / macOS; **en modo mantenimiento (*maintenance mode*)**. | **⚠️ Estado oficial crítico:** tras anunciar Adobe la compra de Figma (sept. 2022), colocó XD en **modo mantenimiento** y **retiró su venta independiente (*standalone*)**. Aunque Adobe y Figma **cancelaron mutuamente la fusión el 18 de diciembre de 2023** por bloqueo regulatorio (UE/Reino Unido), **Adobe NO reactivó XD**: no recibe nuevas funcionalidades y solo mantiene correcciones críticas de seguridad/bugs para suscriptores previos. No debe elegirse para proyectos nuevos. | [Adobe HelpX · Adobe XD maintenance mode](https://helpx.adobe.com/xd/kb/xd-maintenance-mode.html) · [Adobe Newsroom (18/12/2023)](https://news.adobe.com/news/news-details/2023/Adobe-and-Figma-Mutually-Agree-to-Terminate-Merger-Agreement/default.aspx) |
| **Sketch** | App nativa **macOS** + app web de colaboración e inspección. | Pionera del diseño UI vectorial moderno en macOS; mantiene foco en rendimiento nativo Apple, bibliotecas de símbolos, prototipado y revisión/handoff vía navegador para equipos mixtos. | [sketch.com](https://www.sketch.com/) |
| **Balsamiq** | Web / escritorio; comercial. | Referente en **wireframing de baja fidelidad** con estética deliberada de boceto a mano alzada (*sketchy*) para centrar las reuniones tempranas en estructura, flujos y contenido sin distraerse con colores o tipografías. | [balsamiq.com](https://balsamiq.com/) |
| **Pencil Project** | Escritorio (Windows/Linux/macOS); **Open Source** (GPL). | Herramienta clásica ligera de código abierto orientada a *wireframes* y diagramas rápidos con colecciones de *stencils* de escritorio y móvil (frecuente en temarios educativos). | [pencil.evolus.vn](https://pencil.evolus.vn/) |
| **Penpot** | Web (autoalojable o cloud); **Open Source** (MPL 2.0). | **Alternativa open-source moderna a Figma**, creada en España (Kaleidos) y basada nativamente en estándares abiertos de la Web (**SVG, CSS Flex Layout, CSS Grid y Design Tokens**), muy orientada a eliminar fricción entre diseñadores y desarrolladores. | [penpot.app](https://penpot.app/) |

### 5.2 Interfaces gestuales, naturales (NUI) y computación espacial (2025–2026)

- **Discontinuación oficial de Kinect / Azure Kinect DK:**
  - Microsoft discontinuó hace años el Kinect de consumo (Xbox) y en **agosto de 2023** anunció el fin de producción del **Azure Kinect Developer Kit**, finalizando sus ventas en **octubre de 2023** y transfiriendo su tecnología de profundidad *iToF* a socios de hardware como **Orbbec** (cámaras *Femto Bolt* / *Femto Mega*).
  - **Fuente oficial:** [Microsoft Tech Community · Transitioning Azure Kinect Developer Kit to our partner ecosystem (2023)](https://techcommunity.microsoft.com/blog/mixedrealityblog/microsoft%E2%80%99s-azure-kinect-developer-kit-technology-transfers-to-partner-ecosystem/3899122)
- **Estándares y plataformas actuales que han tomado el relevo en interfaces gestuales y espaciales:**
  - **Apple visionOS (Spatial Computing):** paradigma nativo basado en **seguimiento ocular + microgestos de manos + voz** (*eyes + hands*), con guías específicas de ergonomía espacial (objetivos mínimos de 60 × 60 pt, ventanas ancladas al espacio físico). Fuente: [Apple HIG · Designing for visionOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos)
  - **W3C WebXR Device API & Hand Input Module:** estándar web abierto del W3C para experiencias inmersivas de realidad virtual (VR) y aumentada (AR) directamente en el navegador, incluyendo seguimiento articulado de manos sin ecosistemas propietarios cerrados. Fuente: [W3C · WebXR Device API](https://www.w3.org/TR/webxr/) · [W3C · WebXR Hand Input Module](https://www.w3.org/TR/webxr-hand-input-1/)
  - **Google MediaPipe (Google AI Edge):** librería *open source* multiplataforma (Web/Wasm, Android, iOS, Python) capaz de realizar reconocimiento de gestos, manos (*Hand Landmarker*), rostro y postura corporal en tiempo real con **cámaras RGB estándar (webcam/móvil)** sin requerir sensores dedicados tipo Kinect. Fuente: [Google AI Edge · MediaPipe Gesture Recognizer](https://ai.google.dev/edge/mediapipe/solutions/vision/gesture_recognizer)

---

## 6. Resumen de Erratas y Actualizaciones del Temario de Clase (Examen vs Industria 2026)

Esta tabla sintetiza las **6 correcciones y matices clave** que el alumno debe conocer tanto para evitar trampas en el examen como para dominar el estándar profesional vigente en 2026:

| # | Punto del temario / apuntes de clase | Problema o desactualización detectada | Estándar real verificado (2025–2026) | Recomendación para el alumno |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Diapositiva 16 · Dirección de lectura occidental** | Afirma erróneamente que en países occidentales la lectura es *"de derecha a izquierda"*. | **Occidente lee de izquierda a derecha (LTR, `dir="ltr"`).** Derecha a izquierda (**RTL**, `dir="rtl"`) corresponde a idiomas como árabe, hebreo, persa o urdu ([W3C i18n](https://www.w3.org/International/questions/qa-html-dir)). | **Corregir siempre:** si cae en test o desarrollo, responder **LTR (izquierda → derecha)** para Occidente y **RTL** para árabe/hebreo. |
| **2** | **Guía de Estudio · Ley de Miller (P19 vs P32)** | Inconsistencia interna: la **P19** indica `5 ± 2` mientras que la **P32** indica `7 ± 2`. | George A. Miller (1956) formuló **`7 ± 2`** (5 a 9 unidades en memoria a corto plazo). El refinamiento científico moderno de Nelson Cowan (2001) establece **`4 ± 1`** bloques (*chunks*) sin repaso. | En examen clásico responder **`7 ± 2`** (Miller, 1956) y, en preguntas abiertas, aportar el matiz moderno de Cowan (**`4 ± 1`**). |
| **3** | **Regla de los 3 clics** | Suele presentarse en apuntes introductorios como una regla rígida obligatoria. | Evidencia empírica (Porter / UIE 2003 y [NN/g](https://www.nngroup.com/articles/three-click-rule/)) demuestra que **es un mito como límite estricto**: el abandono depende de la claridad y el ***information scent***, no del número exacto de clics. | Conocer su enunciado tradicional (acceso rápido en pocos pasos), pero aclarar que es una **guía heurística, no un dogma**. |
| **4** | **WCAG 2.0 / 2.1 vs WCAG 2.2** | Muchos temarios citan solo WCAG 2.0/2.1 o confunden ratios de texto, no-texto y tamaños táctiles. | **WCAG 2.2** (vigente) añade criterios AA clave como **2.4.11 Focus Not Obscured** y **2.5.8 Target Size Minimum (`24 × 24 CSS px` AA)** frente a `44 × 44 px` (AAA), `44 pt` (Apple HIG) y `48 dp` (Material 3). Contraste AA: **4.5:1** texto normal / **3:1** texto grande y controles (1.4.11). | Memorizar la tabla de ratios (`4.5:1`, `3:1`, `7:1`) y citar las novedades de **WCAG 2.2** como valor diferencial. |
| **5** | **Adobe XD en la lista de herramientas de prototipado** | Aparece como herramienta principal en activo junto a Figma y Sketch. | **Adobe XD está en modo mantenimiento** desde 2023 y retirado de venta individual (incluso tras cancelarse la compra de Figma en dic. 2023). El estándar actual es **Figma** y la alternativa *open source* moderna es **Penpot** (además de Pencil Project para docencia). | Reconocer Adobe XD si aparece en un test del temario, pero recomendar **Figma** o **Penpot** en proyectos y defensas prácticas. |
| **6** | **Microsoft Kinect en interfaces gestuales + ISO 11064** | Kinect se cita como referente actual de NUI gestual e ISO 11064 junto a ISO 9241 sin diferenciar ámbito. | **Kinect y Azure Kinect DK están discontinuados** (oct. 2023); hoy el paradigma gestual/espacial se articula en **visionOS**, **W3C WebXR** y **MediaPipe** sobre cámaras RGB estándar. Asimismo, **ISO 11064** regula específicamente **centros de control**, mientras **ISO 9241-11/-210** rigen la usabilidad y HCD de software. | Mantener los nombres clásicos si se preguntan en contexto histórico/teórico, pero contextualizar siempre el estado real de la industria en 2026. |
