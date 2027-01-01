# Investigación Técnica de Fuentes Primarias — Desarrollo de Interfaces (2.º DAM · RA-3)

> **Propósito:** Contrastar los apuntes, diapositivas (T3), manual de Figma (UB 2026), PDF de Unidad 03 (Design Thinking) y la Guía de 30 Conceptos frente a **documentación oficial y fuentes primarias verificadas (estado 2025–2026)**. Incluye corrección de erratas de clase y una tabla final lista para la chuleta de examen (*Examen vs. Industria*).

---

## 1. Librerías de Diseño de UI en Java y Multiplataforma (Estado 2025–2026 vs. Diapositivas T3)

### 1.1. AWT & Swing (JFC — Java Foundation Classes)
* **Estado actual (Java SE 21 LTS / Java SE 25 LTS):** Tanto AWT (`java.awt`) como Swing (`javax.swing`) siguen incluidos y mantenidos dentro del módulo estándar **`java.desktop`** del JDK (en modo mantenimiento estable, sin grandes características nuevas).
* **Arquitectura:**
  * **AWT (Abstract Window Toolkit):** componentes **pesados (*heavyweight*)** respaldados por *peers* nativos del sistema operativo; limitados al mínimo común denominador entre plataformas.
  * **Swing:** componentes **ligeros (*lightweight*)** dibujados íntegramente por Java sobre Java 2D, independientes del SO y con *Pluggable Look and Feel* (PLAF).
* **Corrección a la afirmación de clase sobre tablas (`JTable`):**
  * **Afirmación de diapositivas/clase:** *"Swing no tiene filtrado ni ordenación de tablas de forma nativa."*
  * **Realidad oficial (desde Java SE 6 hasta JDK 21/25):** `javax.swing.JTable` **SÍ incluye soporte nativo** de ordenación y filtrado mediante **`javax.swing.RowSorter<M>`**, **`javax.swing.table.TableRowSorter<M>`** y **`javax.swing.RowFilter<M, I>`** (p. ej. `RowFilter.regexFilter(...)`, `numberFilter(...)`, `dateFilter(...)`).
  * **Nota oficial de rendimiento (Oracle Javadoc):** `DefaultTableModel` devuelve `Object.class` en `getColumnClass()`, forzando comparaciones por `toString()`; se recomienda sobrescribir `getColumnClass()` para tipos concretos (`Integer`, `LocalDate`, etc.).
* **Fuentes primarias:**
  * [`javax.swing.JTable` — Java SE 21 API (`java.desktop`)](https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/javax/swing/JTable.html)
  * [`javax.swing.table.TableRowSorter` — Java SE 21 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/javax/swing/table/TableRowSorter.html)
  * [`javax.swing.RowFilter` — Java SE 21 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/javax/swing/RowFilter.html)

### 1.2. SWT (Eclipse Standard Widget Toolkit)
* **Estado actual:** Activo y mantenido por la Eclipse Foundation como base de Eclipse IDE y aplicaciones RCP.
* **Arquitectura:** Utiliza **JNI (Java Native Interface)** con un mapeo casi 1:1 hacia los **widgets nativos** del sistema operativo (Win32 en Windows, Cocoa en macOS, GTK en Linux).
* **Ventajas reales:** Aspecto, comportamiento y accesibilidad 100 % nativos del SO anfitrión; excelente integración con el escritorio.
* **Limitaciones reales:** Exige distribuir **binarios nativos específicos por plataforma y arquitectura** (`.dll` en Windows, `.dylib`/`.jnilib` en macOS, `.so` en Linux) y gestionar manualmente la liberación de recursos nativos del SO (`dispose()`), ya que el *Garbage Collector* de Java no libera automáticamente *handles* gráficos del sistema operativo.
* **Fuentes primarias:**
  * [Eclipse SWT — Portal oficial](https://eclipse.dev/eclipse/swt/)
  * [Eclipse Platform SWT — Repositorio oficial en GitHub](https://github.com/eclipse-platform/eclipse.platform.swt)

### 1.3. SwingX (`swinglabs`) y alternativas modernas en Swing
* **Estado real de SwingX:** Proyecto histórico (originalmente bajo *SwingLabs*) **archivado y sin mantenimiento activo moderno**. Presenta problemas de aspecto, pantallas HiDPI y compatibilidad con JVMs recientes.
* **Alternativas modernas recomendadas en 2025–2026:**
  * **FlatLaf (FormDev):** Estándar de facto actual como *Look & Feel* moderno y open-source para Swing (temas planos Light/Dark tipo IntelliJ/Darcula, soporte HiDPI). Incluso ofrece el módulo oficial **`flatlaf-swingx`** para estilizar componentes heredados de SwingX (`JXDatePicker`, `JXTaskPane`, `JXTitledPanel`, etc.) en proyectos legacy.
  * **Migración a JavaFX (OpenJFX):** Opción preferente para aplicaciones de escritorio Java nuevas.
* **Fuente primaria:**
  * [FlatLaf — Sitio oficial (FormDev)](https://www.formdev.com/flatlaf/)

### 1.4. JavaFX (OpenJFX) y Gluon Mobile
* **Correcciones históricas frente a diapositivas antiguas:**
  * **JavaFX Script:** Lenguaje declarativo de scripting original (proyecto *F3* de Sun) **oficialmente discontinuado por Oracle en septiembre de 2010** y **eliminado desde JavaFX 2.0 (octubre de 2011)**. Desde entonces, JavaFX se programa en **Java estándar** junto con **FXML** (XML declarativo para la vista) y **CSS** para estilos.
  * **JavaFX Mobile (de Oracle):** Discontinuado por Oracle hace más de una década. Hoy, el despliegue móvil de aplicaciones JavaFX en **iOS y Android** se realiza mediante **Gluon Mobile** (compilación nativa vía GraalVM / GluonFX).
* **Estado actual (2025–2026):** Desacoplado del JDK desde JDK 11 y desarrollado como proyecto open-source bajo **OpenJFX** (con soporte comercial y mantenimiento clave de Gluon y la comunidad). Mantiene ramas **LTS activas** alineadas con Java LTS (**JavaFX 21 LTS** y **JavaFX 25 LTS**), con renderizado acelerado por hardware (Prism) y Scene Builder.
* **Fuentes primarias:**
  * [OpenJFX — Sitio oficial](https://openjfx.io/)
  * [Gluon Mobile — JavaFX para iOS y Android](https://gluonhq.com/products/mobile/)

### 1.5. Apache Pivot
* **Estado oficial verificado:** **RETIRADO en el Apache Attic.**
  * Fecha oficial de retirada: **enero de 2025** (transición completa al Apache Attic finalizada en **abril de 2025**).
  * Ya no cuenta con desarrollo activo, mantenimiento ni parches de seguridad. No debe elegirse para proyectos nuevos.
* **Fuente primaria:**
  * [Apache Attic — Apache Pivot](https://attic.apache.org/projects/pivot.html)

### 1.6. Qt 6 (C++) y QtJambi (Java/Kotlin)
* **Qt 6 (C++):** Framework multiplataforma líder para escritorio, móvil y sistemas embebidos. Ofrece dos paradigmas de UI diferenciados:
  * **Qt Widgets (`Qt6::Widgets`):** Enfoque clásico orientado a escritorio tradicional en C++; permite estilizado visual mediante **QSS (Qt Style Sheets)**, sintaxis inspirada en CSS.
  * **Qt Quick / QML (`Qt6::Quick`, `Qt6::Qml`):** Enfoque declarativo y acelerado por GPU orientado a interfaces modernas, fluidas y táctiles (escritorio, móvil y embebido).
  * **Licenciamiento dual:** La mayoría de módulos esenciales (`Qt Widgets`, `Qt Quick`, `QML`) están disponibles bajo **LGPLv3** (permite enlace dinámico en software propietario cumpliendo obligaciones LGPL), ciertos complementos bajo **GPLv2/v3**, y toda la suite bajo **Licencia Comercial** (soporte, módulos exclusivos y sin restricciones copyleft).
* **QtJambi (bindings Java/Kotlin para Qt):**
  * **Corrección frente a diapositivas:** Aunque Nokia abandonó el proyecto original hace años, hoy existe un **proyecto comunitario activo** bajo la organización **`OmixVisualization/qtjambi`** con soporte completo para **Qt 6** (`QtWidgets`, `QtQuick`, `QML`, `WebEngine`, `OpenGL`, etc.), compatible con **Java 11+**, Kotlin y GraalVM, y distribuido en Maven Central (`io.qtjambi`).
* **Fuentes primarias:**
  * [Qt 6 — Qt Widgets](https://doc.qt.io/qt-6/qtwidgets-index.html)
  * [Qt 6 — Qt Quick](https://doc.qt.io/qt-6/qtquick-index.html)
  * [Qt 6 — Qt Style Sheets (QSS)](https://doc.qt.io/qt-6/stylesheet.html)
  * [QtJambi — Sitio oficial](https://www.qtjambi.io/)
  * [QtJambi — Repositorio oficial (`OmixVisualization/qtjambi`)](https://github.com/OmixVisualization/qtjambi)

### 1.7. GTK (antes GTK+)
* **Cambio oficial de nombre:** Desde el ciclo de desarrollo de **GTK 4** (anunciado oficialmente en **2019**), el proyecto eliminó el signo `+`, pasando de llamarse **GTK+** a simplemente **GTK** (el `+` era un vestigio histórico de cuando incorporó orientación a objetos al separarse de GIMP).
* **Licencia y ecosistema:** Distribuido bajo **LGPL v2.1 o posterior** (compatible con software libre y propietario). Es el toolkit nativo del entorno de escritorio **GNOME** (Linux) y multiplataforma (Linux, Windows, macOS).
* **Arquitectura moderna en GTK 4:**
  * Introduce **GSK (GTK Scene Graph Kit)**, motor de composición acelerado por GPU con backends modernos para **Vulkan** y **OpenGL/NGL** (seleccionables vía `GSK_RENDERER`).
  * Para dibujo OpenGL personalizado dentro de una ventana GTK proporciona el widget **`GtkGLArea`** (gestiona su propio `GdkGLContext` y *framebuffer*).
  * Estilizado completo basado en **CSS** (selectores, estados `:hover`/`:active`, propiedades `-gtk-*` y variables CSS `--prop` / `var()`).
* **Fuentes primarias:**
  * [GTK — Sitio oficial](https://www.gtk.org/)
  * [GTK 4 — `GtkGLArea`](https://docs.gtk.org/gtk4/class.GLArea.html)
  * [GTK 4 — CSS Overview](https://docs.gtk.org/gtk4/css-overview.html)

---

## 2. APIs Gráficas de Bajo Nivel (OpenGL, Vulkan, DirectX y Metal — 2026)

### 2.1. OpenGL, Vulkan (Khronos Group) y Apple Metal
* **OpenGL (Khronos Group):** Especificación abierta y multiplataforma de gráficos 2D/3D basada en primitivas geométricas (puntos, líneas, triángulos) y *shaders* (GLSL).
  * **Última versión oficial:** **OpenGL 4.6** (publicada el **31 de julio de 2017**), que añadió ingesta de shaders **SPIR-V** (`GL_ARB_gl_spirv`) para acercarse a Vulkan. No ha habido versiones mayores posteriores.
* **Vulkan (Khronos Group):** Sucesor moderno, multiplataforma y de bajo nivel de OpenGL. Reduce drásticamente la sobrecarga de CPU, ofrece control explícito de memoria y colas multihilo de GPU, y unifica gráficos y computación.
* **Estado en macOS / iOS (Apple Metal):**
  * Desde **macOS 10.14 Mojave** e **iOS 12 (2018)**, Apple **deprecó oficialmente OpenGL, OpenGL ES y OpenCL**.
  * El soporte legado de OpenGL en macOS quedó congelado en **OpenGL 4.1** (nunca llegó a 4.2–4.6).
  * La API nativa estándar y optimizada en Apple Silicon es **Apple Metal**. Apple tampoco implementa Vulkan de forma nativa; los proyectos multiplataforma que usan Vulkan en macOS/iOS emplean la capa de traducción **MoltenVK** (Vulkan → Metal).
* **Fuentes primarias:**
  * [Khronos Group — OpenGL](https://www.khronos.org/opengl/)
  * [Khronos Group — Vulkan](https://www.khronos.org/vulkan/)
  * [Apple Developer — Metal](https://developer.apple.com/metal/)
  * [Apple Developer — OpenGL (Deprecated)](https://developer.apple.com/documentation/opengl)

### 2.2. DirectX (Microsoft): Direct2D, Direct3D 12 y DirectCompute
* **Direct2D:** API gráfica 2D de modo inmediato y acelerada por hardware en Windows para geometría 2D, mapas de bits y texto de alta calidad; interopera con Direct3D (incluso sobre D3D12 vía D3D11on12) y GDI.
* **Direct3D (Direct3D 12):** API 3D de bajo nivel y mínima sobrecarga de Microsoft (equivalente en Windows/Xbox a Vulkan y Metal), con control explícito de memoria, listas de comandos multihilo y colas de computación asíncrona.
* **DirectCompute — Corrección crítica a la Diapositiva 11:**
  * **Errata de la Diapositiva 11:** Afirma que DirectCompute sirve *"para el diseño y procesamiento de interfaces"*.
  * **Realidad oficial (Microsoft Learn):** **DirectCompute** es el nombre de la tecnología de **Compute Shaders (HLSL)** dentro de Direct3D (introducida en Direct3D 11 y plenamente integrada/evolucionada en Direct3D 12). Su propósito es la **computación paralela de propósito general en GPU (GPGPU)** —simulaciones físicas, procesamiento masivo de imágenes, IA, posprocesado—, **NO** el diseño de interfaces de usuario.
* **Fuentes primarias:**
  * [Microsoft Learn — Direct3D 11 Compute Shader Overview (DirectCompute)](https://learn.microsoft.com/en-us/windows/win32/direct3d11/direct3d-11-advanced-stages-compute-shader)
  * [Microsoft Learn — Direct2D](https://learn.microsoft.com/en-us/windows/win32/direct2d)
  * [Microsoft Learn — Direct3D 12](https://learn.microsoft.com/en-us/windows/win32/direct3d12)

---

## 3. Ingeniería de UI en Producción (Puntos 23–26 de la Guía 30 Conceptos)

### 3.1. Internacionalización (i18n) y Localización (l10n)
* **En Java:**
  * **`java.util.ResourceBundle`** gestiona recursos dependientes del `Locale`.
  * **`PropertyResourceBundle`** carga ficheros `.properties` (p. ej. `messages_es.properties`, `messages_en.properties`) codificados en **UTF-8 por defecto** (desde JDK 9+). En aplicaciones modulares (JPMS) se apoya en `ResourceBundleProvider`.
* **En .NET (C#):**
  * Archivos XML de recursos **`.resx`** compilados en ensamblados satélite (*satellite assemblies*) por cultura (`es-ES`, `en-US`).
  * Abstracción moderna mediante inyección de dependencias: **`IStringLocalizer`** / **`IStringLocalizer<T>`** (`Microsoft.Extensions.Localization`), habitualmente respaldada por `ResourceManagerStringLocalizer` sobre ficheros `.resx`.
* **Fuentes primarias:**
  * [`java.util.ResourceBundle` — Java SE 21 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ResourceBundle.html)
  * [Microsoft Learn — Localization in .NET (`IStringLocalizer` & `.resx`)](https://learn.microsoft.com/en-us/dotnet/core/extensions/localization)

### 3.2. Empaquetado y Distribución de Aplicaciones de Escritorio
* **En Java:**
  * **`jpackage`** (incubado en JDK 14 / JEP 343; **herramienta estable de producción desde JDK 16 / JEP 392**): genera instaladores y paquetes nativos autocontenidos con su propia imagen de runtime (`jlink`) sin exigir al usuario instalar Java previamente:
    * Windows: `.exe`, `.msi`
    * macOS: `.pkg`, `.dmg`
    * Linux: `.deb`, `.rpm`
  * Se integra habitualmente en pipelines de construcción con **Maven** o **Gradle**.
* **En Windows / .NET:**
  * **MSIX:** Formato moderno oficial de empaquetado de Windows que unifica ventajas de MSI, `.appx`, App-V y ClickOnce: instalación/desinstalación limpia, ejecución ligera contenedorizada (sistema de archivos y registro virtualizados), actualizaciones diferenciales y gestión empresarial (Intune).
  * **ClickOnce:** Tecnología de despliegue de Visual Studio para aplicaciones Windows/.NET con instalación sin privilegios elevados y autoactualización automática (muy común en apps corporativas WPF/WinForms).
* **Fuentes primarias:**
  * [OpenJDK JEP 392 — Packaging Tool (`jpackage`)](https://openjdk.org/jeps/392)
  * [Oracle JDK 21 — Packaging Tool User Guide (`jpackage`)](https://docs.oracle.com/en/java/javase/21/jpackage/packaging-tool-user-guide.html)
  * [Microsoft Learn — MSIX Overview](https://learn.microsoft.com/en-us/windows/msix/overview)
  * [Microsoft Learn — ClickOnce Security and Deployment](https://learn.microsoft.com/en-us/visualstudio/deployment/clickonce-security-and-deployment)

### 3.3. Auditoría de Erratas Java vs. C# (Concepto #50 y Slide 4)

| Aspecto | Lo que dicen los apuntes / errata | Verificación en especificación oficial |
| :--- | :--- | :--- |
| **`switch` con `boolean` en Java** | Se afirma que Java admite `boolean` en `switch`. | **FALSO (Error de compilación).** Según **JLS §14.11 / §14.11.1 (Java SE 21)**, `switch` **nunca** ha admitido `boolean`, `long`, `float` ni `double`. Admite `byte`, `short`, `char`, `int` (y sus wrappers), `enum`, `String` y, desde JDK 21 (**JEP 441**, *Pattern Matching for switch*), patrones de tipo/record, `null` y guardas `when`. |
| **Tipo `Int[]`** | Aparece el typo `Int[]` con mayúscula inicial. | **Errata tipográfica.** Tanto en Java como en C# la palabra clave del entero de 32 bits es **`int[]`** (en minúscula). En C# solo existe `Int32[]` si se referencia la estructura CLR `System.Int32`. |
| **Flujo en `switch` de C# (`goto case`)** | Comportamiento de salto entre casos. | C# **prohíbe el *fall-through* implícito** entre secciones `case` no vacías. Para saltar explícitamente a otro caso se usa **`goto case <constante>;`** o **`goto default;`**. |
| **Longitud de arrays** | `length` vs `Length`. | En **Java** es el campo `final` **`array.length`** (minúscula). En **C#** es la propiedad **`array.Length`** (mayúscula, heredada de `System.Array`; en matrices multidimensionales devuelve el producto total de elementos). |
| **Comparación `==` en `String`** | Comparación de cadenas entre ambos lenguajes. | En **C#**, el operador `==` en `System.String` está **sobrecargado para igualdad por valor** (comparación ordinal, sensible a mayúsculas/minúsculas). En **Java**, `==` compara **referencias en memoria** (para contenido debe usarse `.equals()`). |

* **Fuentes primarias:**
  * [Java Language Specification SE 21 — Chapter 14 (§14.11 `switch`)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html)
  * [OpenJDK JEP 441 — Pattern Matching for `switch`](https://openjdk.org/jeps/441)
  * [Microsoft Learn — C# Selection Statements (`switch`, `goto case`)](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/selection-statements)
  * [Microsoft Learn — C# Built-in Reference Types (`string` equality `==`)](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/reference-types)
  * [Microsoft Learn — `System.Array.Length` Property](https://learn.microsoft.com/en-us/dotnet/api/system.array.length)

---

## 4. Figma (UI3 / 2026) y Alternativa Open-Source (Penpot)

### 4.1. Fundamentos de Diseño y Sistemas en Figma (Help Center Oficial)
* **Frames vs. Groups:**
  * **Frames:** Contenedores estructurales reales (equivalentes a un `div` o *artboard*): poseen dimensiones propias independientes del contenido, admiten *Clip content*, *Constraints*, *Auto Layout* y *Layout Guides*.
  * **Groups:** Meras cajas delimitadoras para agrupar y mover capas conjuntamente; no admiten Auto Layout, Layout Guides ni recorte propio.
  * Fuente: [Figma Help Center — Frames in Figma Design](https://help.figma.com/hc/en-us/articles/360039827874-Frames-in-Figma-Design)
* **Auto Layout:** Propiedad aplicada a frames (equivalente a **CSS Flexbox / Grid**) que organiza elementos en flujo horizontal, vertical, envolvente (*wrap*) o rejilla, ajustando dinámicamente *padding*, *gap* y redimensionamiento.
  * Fuente: [Figma Help Center — Guide to Auto Layout](https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma)
* **Layout Guides (anteriormente *Layout Grids*):** Guías visuales de alineación aplicables a frames en tres modos: **`Grid`** (cuadrícula uniforme), **`Columns`** y **`Rows`**, configurables con **`Margin`** (margen exterior) y **`Gutter`** (canal entre columnas/filas). *Nota UI3/2025–2026: Figma renombró oficialmente "Layout grids" a **"Layout guides"**.*
  * Fuente: [Figma Help Center — Create Layout Guides](https://help.figma.com/hc/en-us/articles/360040447573-Create-layout-guides)
* **Componentes y Variantes:**
  * **`Main component`** define la plantilla maestra; las **`Instances`** heredan sus propiedades permitiendo sobrescrituras (*overrides*) locales.
  * **Variants** agrupan componentes relacionados en un único *Component Set* (estados *Default / Hover / Disabled*, tamaños, iconos, etc.).
  * Fuentes: [Guide to Components](https://help.figma.com/hc/en-us/articles/360038662654-Guide-to-components-in-Figma) · [Create and Use Variants](https://help.figma.com/hc/en-us/articles/360056440594-Create-and-use-variants)
* **Styles y Variables:** Los *Styles* almacenan estilos compuestos reutilizables (texto, efectos, rellenos múltiples), mientras que las **Variables** almacenan *design tokens* tipados (**Color, Number, String, Boolean**) con soporte de **modos** (p. ej. *Light / Dark*, densidad o multimarca) aplicables a nivel de página o frame.
  * Fuente: [Figma Help Center — Guide to Variables](https://help.figma.com/hc/en-us/articles/14358661608855-Guide-to-variables-in-Figma)

### 4.2. Prototipado, Interacciones, Dev Mode y Exportación
* **Triggers (Disparadores oficiales — 10 en total):**
  1. `On click` / `On tap`
  2. `On drag`
  3. `While hovering`
  4. `While pressing`
  5. `Key/Gamepad`
  6. `Mouse enter`
  7. `Mouse leave`
  8. `Touch down` (*Mouse down*)
  9. `Touch up` (*Mouse up*)
  10. `After delay` *(solo disponible en frames completos, expresado en ms)*
  * Fuente: [Figma Help Center — Prototype Triggers](https://help.figma.com/hc/en-us/articles/360040030334-Prototype-triggers)
* **Actions (Acciones oficiales):**
  * Navegación y flujo: `Navigate to`, `Change to` (variantes interactivas), `Back`, `Scroll to`, `Open link` / `Open URL`.
  * Overlays: `Open overlay`, `Swap overlay`, `Close overlay`.
  * Lógica y estado: `Set variable`, `Set variable mode`, `Conditional` (`if/else`).
  * Multimedia (en prototipos con vídeo): `Play/Pause video`, `Mute/Unmute`, etc.
  * Fuente: [Figma Help Center — Prototype Actions](https://help.figma.com/hc/en-us/articles/360040443473-Prototype-actions)
* **Smart Animate:** Detecta capas con idéntico nombre y jerarquía entre dos frames e interpola automáticamente posición, escala, rotación, opacidad y relleno, preservando la posición de scroll por defecto.
  * Fuente: [Figma Help Center — Smart Animate](https://help.figma.com/hc/en-us/articles/360039977893-Smart-animate-layers-between-frames)
* **Overflow Scrolling y Posición Fija:**
  * En el frame contenedor (pestaña *Prototype → Scroll behavior → **Overflow***): `No scrolling`, `Vertical`, `Horizontal` o `Both directions` (requiere contenido que desborde el frame y habitualmente **`Clip content`** activado).
  * En capas hijas dentro de un frame scrollable (*Position*): `Scroll with parent`, **`Fixed (stay in place)`** (fijo respecto al viewport, p. ej. barras de navegación o FAB) y `Sticky (stop at top edge)`.
  * Fuente: [Figma Help Center — Prototype Scroll and Overflow Behavior](https://help.figma.com/hc/en-us/articles/360040443833-Prototype-scroll-and-overflow-behavior)
* **Dev Mode, Export y Figma Mobile App:**
  * **Dev Mode:** Espacio dedicado para desarrolladores (inspección de medidas, tokens/variables, generación de fragmentos CSS, iOS/SwiftUI y Android/Compose). Fuente: [Guide to Dev Mode](https://help.figma.com/hc/en-us/articles/15023020004119-Guide-to-Dev-Mode-in-Figma).
  * **Export:** Formatos estáticos oficiales **PNG, JPG, SVG y PDF** (más exportación de vídeo/animación como MP4, WebM, GIF o Lottie para prototipos animados). Fuente: [Export Static Designs from Figma](https://help.figma.com/hc/en-us/articles/360040039814-Export-static-designs-from-Figma).
  * **Figma Mobile App (antes Figma Mirror):** Permite previsualizar diseños en tiempo real y probar prototipos interactivos (con scroll, Smart Animate y elementos fijos) en dispositivos físicos iOS y Android. Fuente: [Guide to the Figma Mobile App](https://help.figma.com/hc/en-us/articles/360042450413-Guide-to-the-Figma-mobile-app).

### 4.3. Erratas Detectadas en el Manual de Figma (UB 2026)
1. **Conteo de disparadores:** El texto anuncia *"9 disparadores"* pero a continuación enumera **10** (al listar por separado `Mouse enter`, `Mouse leave`, `Touch down` y `Touch up`).
2. **Conteo de acciones:** El texto anuncia *"6 acciones"* pero enumera **11** (al incorporar acciones de variables, condicionales y overlays).
3. **Figura 35 (`iPhone 6` vs. `iPhone 16`):** Etiqueta el preset `393 × 852` como *"iPhone 6 (393×852)"*. Es un error tipográfico: **`393 × 852 px`** (viewport lógico `@3x`, resolución física `1179 × 2556 px`) corresponde al preset oficial de **iPhone 16** (compartido con iPhone 15 / 14 Pro / 15 Pro). El iPhone 6 histórico era `375 × 667 px`.
4. **Figura 41 (*"Posición"* vs. *Overflow*):** Llama *"Posición"* al desplegable **`Overflow`** del comportamiento de scroll del frame. En Figma UI3, **`Overflow`** define la dirección de desplazamiento del contenedor (*Vertical / Horizontal / Both*), mientras que **`Position`** (en los hijos) define si una capa se desplaza o queda **`Fixed`** / **`Sticky`**.

### 4.4. Alternativa Open-Source: Penpot
* **Licencia:** Software libre bajo **Mozilla Public License 2.0 (MPL-2.0)**.
* **Estándares web nativos:** Construido sobre **SVG**, HTML, JSON y maquetación nativa con **CSS Grid** y **CSS Flexbox** (sin traducción propietaria en el panel de inspección).
* **Despliegue:** Web colaborativo y **100 % autoalojable (*self-hostable*)** mediante Docker o Kubernetes/Helm, eliminando el *vendor lock-in* y permitiendo soberanía de datos en empresas y centros educativos.
* **Fuentes primarias:**
  * [Penpot — Sitio oficial](https://penpot.app/)
  * [Penpot — Repositorio oficial en GitHub](https://github.com/penpot/penpot)

---

## 5. Design Thinking Centrado en Personas (Unidad 03 + Auditoría de Cifras)

### 5.1. Marcos y Técnicas en Fuentes Primarias
* **Stanford d.school (Los 5 modos del proceso):**
  1. **Empathize** (Empatizar): observar, entrevistar e inmersión para comprender necesidades y emociones reales.
  2. **Define** (Definir): sintetizar hallazgos en un planteamiento claro del problema (*Point of View / POV*).
  3. **Ideate** (Idear): generar volumen de ideas divergentes sin juicio prematuro.
  4. **Prototype** (Prototipar): materializar versiones rápidas y baratas para explorar soluciones.
  5. **Test** (Evaluar/Probar): validar con usuarios reales e iterar.
  * Fuente: [Stanford d.school](https://dschool.stanford.edu/)
* **IDEO y Tim Brown (Las 3 Lentes de la Innovación):**
  * La innovación sostenible reside en la intersección (*sweet spot*) de:
    * **Desirability (Deseabilidad — Personas):** ¿Responde a una necesidad humana real?
    * **Feasibility (Factibilidad — Tecnología):** ¿Es técnicamente construible?
    * **Viability (Viabilidad — Negocio):** ¿Es sostenible económicamente?
  * Fuente: [IDEO Design Thinking](https://designthinking.ideo.com/)
* **Nielsen Norman Group (NN/g) — Metodología y Técnicas de Evaluación:**
  * **Design Thinking 101:** Agrupa el ciclo en 3 macrobloques (*Understand, Explore, Materialize*) con 6 fases (añade **Implement** tras *Test*). Fuente: [NN/g — Design Thinking 101](https://www.nngroup.com/articles/design-thinking).
  * **Regla de los 5 usuarios (Jakob Nielsen & Tom Landauer, 2000):** Probar con **5 usuarios** descubre aproximadamente el **85 % de los problemas de usabilidad** de una interfaz. Con presupuesto para 15 usuarios, es muy superior hacer **3 rondas iterativas de 5 usuarios** que una sola prueba de 15. Fuente: [NN/g — Why You Only Need to Test with 5 Users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users).
  * **Preguntas *How Might We* (HMW):** Puente entre *Define* e *Ideate* para reformular problemas en retos abiertos, optimistas y colaborativos sin prejuzgar una solución única. Fuente: [NN/g — How Might We Questions](https://www.nngroup.com/articles/how-might-we-questions).
  * **Protocolo *Think-Aloud* (Pensar en voz alta):** Herramienta #1 de usabilidad según NN/g; el usuario verbaliza sus pensamientos y expectativas mientras interactúa, y el facilitador evita intervenir (*"shut up and let the user talk"*). Fuente: [NN/g — Thinking Aloud: The #1 Usability Tool](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool).
  * **Wizard of Oz (Mago de Oz):** Simulación de funcionalidades complejas (p. ej. IA o automatización) operadas manualmente por un humano oculto tras una interfaz aparentemente real para validar valor antes de programar. Fuente: [NN/g — The Wizard of Oz Method in UX](https://www.nngroup.com/articles/wizard-of-oz-method-in-ux/).
  * **Test de los 5 segundos (*5-Second Usability Test*):** Mostrar una pantalla durante 5 segundos y preguntar qué recuerda o entiende el usuario para evaluar primeras impresiones y claridad visual. Fuente: [NN/g — 5-Second Usability Test](https://www.nngroup.com/videos/5-second-usability-test/).

### 5.2. Auditoría Rigurosa de las Estadísticas del PDF Unidad 03

El PDF de la Unidad 03 cita cuatro cifras impactantes sin enlace primario. Al contrastarlas con los estudios reales, se detectan **atribuciones cruzadas, simplificaciones y cifras no verificables literalmente**:

| Cifra citada en el PDF Unidad 03 | Diagnóstico de auditoría | Qué dicen realmente las fuentes primarias oficiales |
| :--- | :--- | :--- |
| **"85 % de los errores surgen de no entender al usuario (NN/g)"** | **Atribución errónea / confusión de métrica.** NN/g no publica esa afirmación literal. | La célebre cifra del **~85 %** de Jakob Nielsen ([NN/g, 2000](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users)) indica que **testar con 5 usuarios descubre ~85 % de los problemas de usabilidad** de una interfaz. Es muy probable que el material docente haya confundido esa estadística clásica de NN/g. |
| **"70 % de proyectos fallan"** | **Cifra divulgativa muy debatida (sin validez universal).** | Procede históricamente del **Standish Group CHAOS Report (1994)** —que sumaba 31,1 % cancelados + 52,7 % *challenged* (cualquier desvío de plazo, coste o alcance)— y de citas secundarias de consultoras (p. ej. McKinsey sobre transformaciones). La metodología de Standish es opaca y duramente criticada en ingeniería del software (Eveleens & Verhoef) por clasificar como "fallo" proyectos exitosos que ajustaron alcance. |
| **"IBM Design Study: 90 % menos coste"** | **Cifra distorsionada / mezcla de dos fuentes.** | El estudio real encargado por IBM a Forrester (*The Total Economic Impact™ of IBM's Design Thinking Practice*, [IBM Design](https://www.ibm.com/design/enterprise-design-thinking)) reporta: **301 % de ROI** a 3 años, **75 % menos tiempo** en diseño y alineamiento, **2× más rápido al mercado**, **1/3 menos tiempo** en desarrollo/pruebas y **>50 % menos defectos**. La reducción extrema de coste (~90–99 %, o **factor 100×** más caro corregir un fallo en producción que en requisitos/diseño) pertenece en realidad a la **curva clásica de coste de defectos de Barry Boehm** (1981; Boehm & Basili, 2001). |
| **"Adobe Report: 60 % más retención"** | **Sin cita primaria exacta; probable simplificación del factor 1,6×.** | Los informes oficiales de **Adobe & Forrester** (*The Business Impact of Investing in Experience* / *Digital Trends*) concluyen que las empresas orientadas a experiencia (*experience-driven*) obtienen un rendimiento superior en crecimiento de ingresos, CLV y retención (frecuentemente reportado como **~1,4× a 1,6×** frente a sus pares, de donde suele derivarse un genérico "+60 %" sin detallar métrica ni cohorte). |

> **Regla para el alumno (examen y entrevistas):** Si un test pregunta literalmente por el PDF de la asignatura, conoce los números de los apuntes; pero en documentación técnica, proyectos o entrevistas profesionales, cita **solo las fuentes primarias reales** (NN/g 5 usuarios ≈ 85 % hallazgos; Forrester TEI / IBM 301 % ROI y −75 % tiempo de alineamiento; curva de Barry Boehm hasta 100× en producción).

---

## 6. Tabla Resumen de Erratas y Actualizaciones 2026 (Examen vs. Industria)

Lista para trasladar directamente a la chuleta de repaso de **RA-3**:

| Tema / Fuente de clase | Qué dicen los apuntes / diapositivas | Realidad oficial verificada (2025–2026) | Clave para examen vs. industria |
| :--- | :--- | :--- | :--- |
| **Swing `JTable`** (Diapositivas T3) | Swing no tiene filtrado ni ordenación de tablas. | **Falso:** existen `RowSorter`, `TableRowSorter` y `RowFilter` de serie en `java.desktop` desde Java 6 (y siguen en JDK 21/25). | En industria usa `TableRowSorter` + sobrescribe `getColumnClass()`. |
| **SwingX** (Diapositivas T3) | Se presenta como extensión vigente de Swing. | **Archivado / sin mantenimiento.** Alternativa moderna en Swing: **FlatLaf** (con `flatlaf-swingx` para legacy) o migrar a **OpenJFX**. | No iniciar proyectos con SwingX; usar FlatLaf o JavaFX. |
| **JavaFX Script / Mobile** (Diapositivas T3) | Menciona *JavaFX Script* y *JavaFX Mobile* de Oracle. | **JavaFX Script** discontinuado en 2010 / eliminado en **JavaFX 2.0 (2011)** (hoy Java + FXML + CSS). **JavaFX Mobile** de Oracle discontinuado; hoy **OpenJFX 21/25 LTS** y móvil con **Gluon Mobile**. | Citar FXML + OpenJFX LTS + Gluon Mobile. |
| **Apache Pivot** (Diapositivas T3) | Aparece como librería Java activa. | **Retirado oficialmente al Apache Attic en enero de 2025** (completado abril 2025). | Tecnología muerta; solo valor histórico. |
| **QtJambi** (Diapositivas T3) | Suele citarse como proyecto abandonado de Nokia. | **Activo por la comunidad** (`OmixVisualization/qtjambi` / `qtjambi.io`) con soporte para **Qt 6** y Java 11+/Kotlin en Maven Central. | Distinguir legado Nokia vs. fork comunitario Qt 6 actual. |
| **GTK+ → GTK** (Diapositivas T3) | Lo llama **GTK+**. | Renombrado oficialmente a **GTK** desde **GTK 4** (2019). Licencia **LGPL v2.1+**, renderizado GPU con **GSK** (Vulkan/OpenGL), `GtkGLArea` y CSS. | Escribir **GTK** (o "GTK, antes GTK+"). |
| **OpenGL en macOS** (Diapositivas T3) | Se presenta OpenGL como universal sin matices. | Última versión **OpenGL 4.6 (2017)**; sucesor moderno: **Vulkan**. En **macOS**, Apple **deprecó OpenGL** en 2018 (congelado en 4.1) en favor de **Metal** (Vulkan vía **MoltenVK**). | Mencionar tríada moderna: **Vulkan / Direct3D 12 / Metal**. |
| **DirectCompute** (Diapositiva 11) | *"Para el diseño y procesamiento de interfaces"*. | **Errata grave:** es la API de **compute shaders / GPGPU** de Direct3D (cálculo paralelo en GPU), **no** de diseño de UI. | Para 2D/UI en Windows: **Direct2D**; para GPGPU: **DirectCompute**. |
| **Java `switch` con `boolean`** (Concepto #50 / Slide 4) | Java admite `boolean` en `switch`. | **Falso (JLS §14.11):** Java **nunca** admite `boolean`, `long`, `float` ni `double`. Sí admite `enum`, `String` y **Pattern Matching (JEP 441, JDK 21)**. | Error clásico de examen: en Java `switch(bool)` **no compila**. |
| **Sintaxis Java vs. C#** (Concepto #50 / Slide 4) | Typo `Int[]`; diferencias de arrays, `switch` y `String`. | Java: `int[]`, `arr.length`, `==` compara referencias (`.equals()` para valor). C#: `int[]`, `arr.Length`, `goto case` obligatorio sin fall-through implícito, `==` en `string` compara **valor**. | Memorizar la tabla de 4 diferencias clave. |
| **Figma: Layout Grids** (Manual UB 2026) | Los llama *Layout Grids*. | Renombrados oficialmente en Figma UI3 a **Layout Guides** (`Grid`, `Columns`, `Rows`, `Margin`, `Gutter`). | Conocer ambos nombres (*Layout Grids / Layout Guides*). |
| **Figma: Triggers y Actions** (Manual UB 2026) | Dice *"9 disparadores"* y *"6 acciones"*. | El propio manual enumera **10 triggers** y **11 actions** (acorde a la doc oficial de Figma: 10 triggers + acciones de navegación, overlays, variables y condicionales). | Si pregunta número en test, verificar contexto; recordar los 10 triggers reales. |
| **Figma: Fig. 35 y Fig. 41** (Manual UB 2026) | Fig. 35: *"iPhone 6 (393×852)"*. Fig. 41: llama *"Posición"* a *Overflow*. | `393×852` es **iPhone 16** (no iPhone 6). El desplegable de dirección de scroll del frame es **`Overflow`**; **`Position`** (en el hijo) fija elementos (`Fixed`/`Sticky`). | No confundir `Overflow` (contenedor) con `Position` (capa fija). |
| **Cifras Design Thinking** (PDF Unidad 03) | *"85 % errores (NN/g)"*, *"70 % fallan"*, *"IBM −90 % coste"*, *"Adobe +60 % retención"*. | **NN/g:** 5 usuarios detectan ~85 % de problemas de usabilidad. **IBM/Forrester TEI:** 301 % ROI, −75 % tiempo de alineamiento, >50 % menos defectos. **Boehm:** hasta 100× más caro corregir en producción. **Standish 70 %:** cifra histórica discutida. | Citar estudios primarios reales con precisión y rigor. |
