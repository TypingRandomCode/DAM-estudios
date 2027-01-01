# Investigación Primaria · DI RA-2 (Creación de Interfaces de Usuario: C#/.NET Moderno, C# vs Java, WinForms, WPF/XAML, JavaFX/FXML, Swing y MVVM Xamarin → .NET MAUI)

Notas técnicas verificadas contra **fuentes primarias oficiales** de **Microsoft (`learn.microsoft.com`, `dotnet.microsoft.com`)**, **Oracle Java & OpenJDK (`docs.oracle.com`, `openjdk.org`)**, **OpenJFX y Gluon (`openjfx.io`, `gluonhq.com`)**, **Apache Maven (`maven.apache.org`)**, **SQLite (`sqlite.org`)** y repositorios oficiales en **GitHub (`CommunityToolkit/dotnet`, `mono/mono`, `icsharpcode/SharpDevelop`, `praeclarum/sqlite-net`, `openjfx/javafx-maven-plugin`)**, para verificar, corregir erratas y actualizar los apuntes de **Desarrollo de Interfaces (DI) · RA-2 (2.º DAM)**.

---

## 1. C# y .NET Moderno (Actualización frente al Manual 2012 de Nacho Cabanes Rev. 0.99)

El manual clásico *Introducción a la programación con C#* (Nacho Cabanes, Rev. 0.99, ~2012) enseña fundamentos algorítmicos válidos, pero refleja un ecosistema anterior a .NET Core (**.NET Framework 4.x**, **Mono**, **SharpDevelop** y APIs hoy obsoletas o eliminadas por seguridad).

### 1.1 Estado del ecosistema .NET y C# (2025–2026)

La política oficial de soporte de .NET establece lanzamientos anuales cada noviembre: las versiones pares son **LTS (*Long Term Support*, 3 años de soporte)** y las impares son **STS (*Standard Term Support*, 24 meses de soporte)**.

| Plataforma / Versión | Tipo / Estado oficial | Lanzamiento | Fin de soporte oficial | Notas técnicas clave |
| :--- | :--- | :---: | :---: | :--- |
| **.NET 8** (con **C# 12**) | **LTS** | Nov 14, 2023 | Nov 10, 2026 | Constructores primarios en clases/structs, *collection expressions* (`[1, 2, 3]`), alias de cualquier tipo, parámetros por defecto en lambdas. |
| **.NET 9** (con **C# 13**) | **STS** | Nov 12, 2024 | Nov 10, 2026 | `params` en colecciones (`Span<T>`, `List<T>`), nuevo tipo `System.Threading.Lock`, secuencia de escape `\e`, `ref struct` con interfaces. **Elimina `BinaryFormatter` del runtime.** |
| **.NET 10** (con **C# 14**) | **LTS vigente** | Nov 11, 2025 | **Nov 14, 2028** | Estándar recomendado para proyectos nuevos en 2026: **miembros de extensión** (propiedades/operadores/estáticos), palabra clave contextual **`field`** en propiedades, asignación condicional nula (`obj?.Prop = val`), `nameof` en genéricos abiertos (`nameof(List<>)`). |
| **.NET Framework 4.8 / 4.8.1** | **Legado / Congelado** (solo Windows) | Abr 2019 / Ago 2022 | Vinculado al SO Windows | Considerado **componente del sistema operativo Windows**; solo recibe parches de seguridad/fiabilidad y no incorpora nuevas versiones de C# ni APIs modernas. No recomendado para proyectos nuevos. |
| **Mono (`mono/mono`)** | **Legado / Archivado por Microsoft** | 2004 | Transferido a **WineHQ** (2024) | Microsoft archivó los repositorios originales y delegó la custodia del proyecto upstream a WineHQ (uso principal: *Wine-Mono*). El desarrollo multiplataforma moderno usa directamente **.NET 8/10**. |
| **SharpDevelop (`icsharpcode/SharpDevelop`)** | **Discontinuado / Archivado** | 2000 | Sin mantenimiento | IDE open-source clásico para .NET Framework; proyecto oficialmente archivado en GitHub. Reemplazos actuales: **Visual Studio 2022/2026**, **VS Code + C# Dev Kit** o **JetBrains Rider**. |

- **Fuentes primarias:**
  - [Microsoft .NET · Official Support Policy (.NET 8, 9, 10)](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core)
  - [Microsoft Learn · .NET Framework Lifecycle Policy](https://learn.microsoft.com/en-us/lifecycle/products/microsoft-net-framework)
  - [Microsoft Learn · What's new in C# 12](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-12) · [C# 13](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-13) · [C# 14](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-14)
  - [GitHub · `mono/mono` (Archived / WineHQ handover)](https://github.com/mono/mono) · [GitHub · `icsharpcode/SharpDevelop` (Discontinued)](https://github.com/icsharpcode/SharpDevelop)

### 1.2 Seguridad y modernización de APIs obsoletas del manual de Cabanes

| API del manual 2012 (Obsoleta / Insegura) | Diagnóstico oficial y problema técnico | Reemplazo oficial en .NET moderno |
| :--- | :--- | :--- |
| **`BinaryFormatter`** y **`SoapFormatter`** | **`SYSLIB0011`** (aviso en .NET 5, error de compilación desde .NET 7 y **eliminado del runtime en .NET 9**, donde lanza `PlatformNotSupportedException`). Vulnerabilidad crítica e irreparable de deserialización insegura (**CWE-502**, ejecución remota de código **RCE** y DoS). `SoapFormatter` nunca se portó a .NET Core/.NET y sufre el mismo riesgo. | **`System.Text.Json`** (`JsonSerializer.Serialize` / `Deserialize`). Por defecto serializa solo propiedades públicas (admite `IncludeFields = true`, `[JsonInclude]` y `[JsonConstructor]`). Para XML: `XmlSerializer` / `DataContractSerializer`; para binario seguro: **MessagePack** o **protobuf-net**. |
| **`ArrayList`** y **`Hashtable`** (`System.Collections`) | Colecciones **no genéricas** que almacenan `object`: carecen de seguridad de tipos en compilación y provocan ***boxing/unboxing*** costoso en tipos por valor (`int`, `decimal`, `struct`). | **`List<T>`** y **`Dictionary<TKey, TValue>`** (`System.Collections.Generic`) combinados con **LINQ** (`System.Linq`: `Where`, `Select`, `OrderBy`, `FirstOrDefault`). |
| **`WebClient`** (`System.Net`) | **`SYSLIB0014`** (obsoleto desde .NET 6). Basado en `ServicePointManager` legado y API orientada a llamadas síncronas bloqueantes. | **`HttpClient`** (`System.Net.Http`), reutilizando una única instancia (o `IHttpClientFactory`) con métodos asíncronos (`GetStringAsync`, `GetFromJsonAsync`). |
| **Finalizadores (`~Clase()`)** para cerrar archivos/conexiones | El *Garbage Collector* ejecuta los finalizadores de forma **no determinista** (tarde y en segundo plano), retrasando la liberación de memoria y manteniendo abiertos descriptores de fichero/BD. | Implementar **`IDisposable`** y liberar de forma determinista con **`using`** (`using var conn = ...;` en C# 8+ o bloque `using (...) { }`, que compila a `try/finally`). Reservar `~Clase()` únicamente al *Dispose Pattern* completo con `GC.SuppressFinalize(this)` o usar `SafeHandle`. |
| **SQLite por concatenación de cadenas** (`"INSERT ... '" + texto + "'"`) | **Vulnerabilidad crítica de SQL Injection (SQLi)**: cualquier entrada con comillas (`' OR '1'='1`) altera la sintaxis SQL. Además, los ejemplos antiguos usaban drivers legados sin parametrizar. | Paquete oficial **`Microsoft.Data.Sqlite`** (ADO.NET) + **consultas parametrizadas** (`cmd.Parameters.AddWithValue("@nombre", valor)` o prefijo `$nombre` / `:nombre`). A nivel de motor SQLite (`sqlite3_prepare_v2` + `sqlite3_bind_*`), los parámetros se vinculan estrictamente como **datos literales**, nunca como código SQL (no pueden sustituir nombres de tabla o columna). |

- **Fuentes primarias:**
  - [Microsoft Learn · BinaryFormatter security guide](https://learn.microsoft.com/en-us/dotnet/standard/serialization/binaryformatter-security-guide)
  - [Microsoft Learn · BinaryFormatter migration guide (System.Text.Json)](https://learn.microsoft.com/en-us/dotnet/standard/serialization/binaryformatter-migration-guide/json-migration)
  - [Microsoft Learn · SYSLIB0011 (BinaryFormatter obsolete)](https://learn.microsoft.com/en-us/dotnet/core/compatibility/syslib-warnings/syslib0011) · [SYSLIB0014 (WebClient obsolete)](https://learn.microsoft.com/en-us/dotnet/core/compatibility/syslib-warnings/syslib0014)
  - [Microsoft Learn · Implementing a Dispose method & `using` statement](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/implementing-dispose)
  - [Microsoft Learn · `Microsoft.Data.Sqlite` Overview & Parameters](https://learn.microsoft.com/en-us/dotnet/standard/data/sqlite/)
  - [SQLite Official Docs · Binding Values To Prepared Statements (`sqlite3_bind_*`)](https://sqlite.org/c3ref/bind_blob.html)

### 1.3 Tipos numéricos, cadenas y nulabilidad en C#

| Concepto en C# | Especificación técnica oficial | Buena práctica profesional |
| :--- | :--- | :--- |
| **`decimal`** (sufijo `m`/`M`) | **128 bits**, representación exacta en **base 10** (`28–29` dígitos significativos). | **Obligatorio para importes monetarios, precios, IVA y contabilidad** (evita errores de redondeo binario como `0.1 + 0.2 != 0.3`). |
| **`double`** (por defecto) vs **`float`** (`f`/`F`) | Binarios IEEE 754 aproximados: `double` = **64 bits** (`15–17` dígitos); `float` = **32 bits** (`6–9` dígitos). | `double` para cálculo científico/general; `float` para gráficos/juegos o buffers compactos. |
| **`string`** y operador **`==`** | Tipo de referencia **inmutable**. A diferencia de Java, en C# el operador **`==` está sobrecargado para comparar por valor** (contenido carácter a carácter). | Para concatenaciones dentro de bucles, usar **`StringBuilder`** (`System.Text.StringBuilder`) para evitar asignaciones intermedias en el *heap*. |
| **Interpolación (`$"..."`)** | Evalúa expresiones embebidas con especificadores de formato (ej. `$"Total: {precio:F2} €"`). | Sustituye concatenaciones `+` y `string.Format`; el compilador usa *interpolated string handlers* optimizados. |
| **`TryParse`** | `decimal.TryParse(texto, out decimal valor)` devuelve `bool` sin lanzar excepciones (`FormatException`/`OverflowException`). | Usar siempre para validar entradas de usuario (`TextBox`, consola, CSV) en lugar de `Convert.To*` / `Parse` desnudos. |
| **Nullable Reference Types (NRT)** | Activo por defecto en proyectos .NET modernos (`<Nullable>enable</Nullable>`): `string` no admite `null`; **`string?`** sí admite `null` y exige comprobación estática. | Combinar con operador condicional nulo (**`?.`**) y operador de fusión de nulos (**`??`**) para prevenir `NullReferenceException`. |

- **Fuentes primarias:**
  - [Microsoft Learn · Floating-point numeric types (`float`, `double`, `decimal`)](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/floating-point-numeric-types)
  - [Microsoft Learn · Strings and string interpolation (`$`)](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/tokens/interpolated)
  - [Microsoft Learn · Nullable reference types (`T?`, `?.`, `??`)](https://learn.microsoft.com/en-us/dotnet/csharp/nullable-references)

---

## 2. Auditoría de Erratas en los PDFs de Clase «C# vs Java»

Al contrastar los apuntes comparativos «C# vs Java» de clase contra la **Java Language Specification (JLS SE 21)** y la referencia oficial de **C# (Microsoft Learn)**, se detectan **5 erratas graves** y 3 conceptos clave que deben precisarse con exactitud.

### 2.1 Las 5 erratas graves detectadas y su corrección oficial

| # | Afirmación errónea en los PDFs de clase | Veredicto | Realidad verificada en fuentes primarias (Oracle JLS & Microsoft Learn) |
| :---: | :--- | :---: | :--- |
| **1** | *«En Java existe la herencia múltiple mientras que en C# no»* | **FALSO** | **Ni Java ni C# permiten herencia múltiple de clases** (una clase solo puede heredar de una única superclase directa para evitar el *problema del diamante*). **Ambos** permiten implementar **múltiples interfaces** (y una interfaz puede extender múltiples interfaces), y ambos soportan **métodos por defecto en interfaces** (`default` desde Java 8; *default interface methods* desde C# 8). |
| **2** | *«En Java `switch` solo admite enteros, caracteres y booleanos»* | **DOBLE ERROR** | 1) En Java `switch` **nunca ha admitido `boolean`** (JLS §14.11: un `boolean` se evalúa con `if-else`, no es tipo selector válido). 2) Además de `byte`, `short`, `char`, `int` (y sus *wrappers*), Java **sí admite `enum` (desde Java 5)**, **`String` (desde Java 7)** y **Pattern Matching para `switch` (JEP 441, estándar en Java 21)** con tipos de referencia, `record`, `null` y guardas `when`. |
| **3** | *«En C# un método no se declara `virtual`...»* *(o confusión con Java)* | **INEXACTO / CONFUSO** | **Diferencia exacta:** en **Java**, los métodos de instancia (no `private`, no `static`, no `final`) son **virtuales por defecto** (`@Override` es una anotación de verificación recomendada). En **C#**, los métodos son **no virtuales por defecto**: para polimorfismo en tiempo de ejecución la clase base debe marcarlos **`virtual`** (o **`abstract`**, que es implícitamente `virtual`) y la derivada debe usar **`override`**. Si la derivada usa **`new`**, **oculta** el método sin polimorfismo (al llamar desde una referencia de la clase base se ejecuta el método base). |
| **4** | *«`struct` (inmutables)»* en C# | **FALSO** | En C#, un `struct` es un **tipo por valor** (asignado normalmente en pila o *inline*, copiado por valor), pero es **mutable por defecto**. Solo es inmutable si se declara explícitamente como **`readonly struct`** (C# 7.2+) o **`readonly record struct`** (C# 10+), haciendo que el compilador exija que todos sus campos sean `readonly`. |
| **5** | *«En Java un archivo solo contiene una clase»* | **IMPRECISO / FALSO** | Según **JLS §7.6**, un archivo fuente `.java` (*compilation unit*) **puede contener múltiples clases o interfaces** (clases no públicas con visibilidad de paquete y/o clases anidadas). La restricción real es que puede haber **como máximo una clase o interfaz `public` de nivel superior**, cuyo nombre debe coincidir exactamente con el nombre del archivo `.java`. |

### 2.2 Otras diferencias críticas verificadas (C# vs Java)

- **`const` vs `readonly` (C#) frente a `final` (Java):**
  - En C#, **`const`** define una constante evaluada en **tiempo de compilación** e implícitamente `static` (solo tipos primitivos, `enum`, `string` o `null`). **`readonly`** permite asignar el valor en la declaración o en el **constructor** (en tiempo de ejecución; puede ser de instancia o `static readonly`).
  - En Java, **`final`** cumple múltiples papeles: campo constante en compilación (si es `static final` primitivo/`String`), campo inmutable en ejecución (asignado en constructor), variable local inmutable, método no sobrescribible (equivalente a `sealed override` en C#) o clase no heredable (equivalente a `sealed class` en C#).
- **Deprecación y eliminación planificada de `finalize()` en Java:**
  - `Object.finalize()` fue **deprecado en Java 9** y **deprecado para eliminación en Java 18 mediante JEP 421** por problemas graves de rendimiento, fiabilidad y seguridad.
  - Los reemplazos oficiales en Java son **`try-with-resources`** (implementando `AutoCloseable`, análogo a `using` + `IDisposable` en C#) y **`java.lang.ref.Cleaner`**.
- **Eventos y delegados en C# frente al patrón Listener en Java:**
  - En C#, un **`delegate`** es un tipo de referencia seguro que encapsula la firma de un método; un **`event`** envuelve un delegado restringiendo a los consumidores externos a suscribirse (**`+=`**) y desuscribirse (**`-=`**), de modo que solo la clase publicadora puede dispararlo.
  - En Java no existen eventos/delegados nativos en el lenguaje: se implementa el patrón Observer mediante **interfaces Listener** (ej. `ActionListener`, `EventHandler<ActionEvent>`), simplificado desde Java 8 con **expresiones lambda** sobre `@FunctionalInterface`.

- **Fuentes primarias:**
  - [Oracle · JLS SE 21 §7.6 Top Level Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html)
  - [Oracle · JLS SE 21 §14.11 The `switch` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html)
  - [OpenJDK · JEP 441: Pattern Matching for `switch` (Java 21)](https://openjdk.org/jeps/441) · [OpenJDK · JEP 421: Deprecate Finalization for Removal (Java 18)](https://openjdk.org/jeps/421)
  - [Microsoft Learn · Knowing When to Use `override` and `new` Keywords](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/knowing-when-to-use-override-and-new-keywords)
  - [Microsoft Learn · Structure types & `readonly struct`](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/struct)
  - [Microsoft Learn · `const` vs `readonly`](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/readonly) · [Events & Delegates in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/events/)

---

## 3. Windows Forms y WPF en Visual Studio (.NET Moderno)

### 3.1 Windows Forms (`System.Windows.Forms`)

Aunque es el framework clásico de escritorio Windows, sigue soportado oficialmente en **.NET 8/9/10** para aplicaciones empresariales rápidas. Para evitar diseños rígidos con coordenadas absolutas, se emplean paneles de maquetación y propiedades estándar del formulario:

- **Contenedores de diseño adaptativo:**
  - **`TableLayoutPanel`**: organiza controles en una rejilla de filas y columnas. Habitualmente se acopla con `Dock = DockStyle.Fill`, definiendo **`ColumnStyles`** (p. ej. `SizeType.Percent` para distribución proporcional) y **`RowStyles`** (`SizeType.AutoSize` para ajustarse al contenido o `SizeType.Absolute` para alturas fijas).
  - **`FlowLayoutPanel`**: dispone sus hijos en flujo horizontal o vertical con salto automático (*wrap*). Usar `FlowDirection = FlowDirection.RightToLeft` es el patrón idiomático para barras inferiores de botones de diálogo (*Aceptar / Cancelar*) alineados a la derecha.
- **Propiedades esenciales del `Form`:**
  - **`StartPosition`**: controla la posición inicial (`FormStartPosition.CenterScreen` o `CenterParent` en diálogos).
  - **`FormBorderStyle`**: define el borde y redimensionado (`FixedDialog` para cuadros modales, `Sizable` para ventanas principales).
  - **`AcceptButton`** y **`CancelButton`**: enlazan automáticamente las teclas **`Enter`** y **`Esc`** a los botones principales del formulario (accesibilidad y productividad de teclado).
- **Controles de entrada segura y validada:**
  - **`ComboBox.DropDownStyle = ComboBoxStyle.DropDownList`**: obliga a elegir una opción cerrada de la lista e impide escritura libre inválida.
  - **`NumericUpDown`**: restringe la entrada a valores numéricos dentro de un rango (`Minimum`, `Maximum`, `DecimalPlaces`).
  - **`TextBox.UseSystemPasswordChar = true`**: enmascara contraseñas respetando el carácter estándar del sistema operativo Windows.
- **Ventanas modales vs no modales:**
  - **`ShowDialog()`**: muestra el formulario de forma **modal** (bloquea la interacción con la ventana padre hasta cerrarse) y retorna un `DialogResult` (`OK`, `Cancel`). **Importante:** al cerrar un diálogo modal, WinForms **no** llama automáticamente a `Dispose()`; debe envolverse en **`using var dlg = new MiDialogo();`**.
  - **`Show()`**: abre la ventana de forma **no modal** (el usuario puede alternar libremente entre ventanas); su `Dispose()` sí se ejecuta al cerrarse.

- **Fuentes primarias:**
  - [Microsoft Learn · Windows Forms for .NET Overview](https://learn.microsoft.com/en-us/dotnet/desktop/winforms/)
  - [Microsoft Learn · `TableLayoutPanel` & `FlowLayoutPanel` Controls](https://learn.microsoft.com/en-us/dotnet/desktop/winforms/controls/tablelayoutpanel-control-overview)
  - [Microsoft Learn · `Form.ShowDialog` vs `Form.Show`](https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.form.showdialog)

### 3.2 Arquitectura WPF (*Windows Presentation Foundation*) y relación con WinUI 3

WPF separa la definición declarativa de la interfaz (**XAML**, acelerado por hardware vía DirectX y gráficos vectoriales independientes de resolución) de la lógica en C#:

- **Estructura base del proyecto:**
  - **`App.xaml` + `App.xaml.cs`**: punto de entrada de la aplicación (`Application`), define recursos globales (`Application.Resources`), eventos de ciclo de vida y la ventana inicial mediante **`StartupUri="MainWindow.xaml"`**.
  - **`MainWindow.xaml` + `MainWindow.xaml.cs`**: la etiqueta raíz vincula vista y *code-behind* mediante **`x:Class`** sobre una **`partial class`**. Los elementos con directiva **`x:Name`** generan campos de instancia en un archivo parcial generado automáticamente (`*.g.cs`). Al llamar a **`InitializeComponent()`** en el constructor, WPF carga la definición compilada, instancia el árbol visual y conecta los campos y eventos.
- **Compilación de XAML a BAML:** durante la compilación con MSBuild, el compilador de marcado traduce los archivos `.xaml` en **BAML (*Binary Application Markup Language*)**, una representación binaria precompilada e incrustada como recurso dentro del ensamblado (`.dll`/`.exe`) para acelerar drásticamente el análisis y la carga en tiempo de ejecución.
- **Evolución: WPF (.NET Framework) vs WPF moderno (.NET 8/9/10) vs WinUI 3:**

| Dimensión | WPF (.NET Framework 4.8) | WPF en .NET moderno (.NET 8 / 9 / 10) | WinUI 3 (Windows App SDK) |
| :--- | :--- | :--- | :--- |
| **Runtime y soporte** | Congelado (solo mantenimiento de seguridad en Windows). | **Open-source y activo** sobre .NET 8/9/10 (ARM64, GC y JIT modernos, C# 12–14). | Framework UI nativo moderno de Windows 11 sobre .NET moderno / C++. |
| **Estética Windows 11 (Fluent)** | Clásica (Aero/Light por defecto). | **Fluent Theme nativo integrado** desde **.NET 9** (`ThemeMode="System"`, modo claro/oscuro y color de acento) y ampliado a más controles en **.NET 10**. | **Fluent Design nativo completo** (Mica, Acrylic, controles modernos desacoplados del SO). |
| **Cuándo elegirlo en 2026** | Solo mantenimiento de apps legadas con dependencias incompatibles. | Apps empresariales (LOB) Windows con ecosistema maduro, MVVM y migraciones desde .NET Framework. | Nuevas apps Windows 11 *greenfield* que requieran efectos nativos modernos y empaquetado Windows App SDK / MSIX. |

- **Fuentes primarias:**
  - [Microsoft Learn · What is WPF for .NET?](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/overview/)
  - [Microsoft Learn · XAML in WPF (`x:Class`, `x:Name`, `InitializeComponent`, BAML)](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/xaml/)
  - [Microsoft Learn · What's new in WPF for .NET 9 (Fluent Theme) & .NET 10](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/whats-new/net90)
  - [Microsoft Learn · Windows App SDK & WinUI 3 Overview](https://learn.microsoft.com/en-us/windows/apps/winui/winui3/)

---

## 4. JavaFX (FXML + Scene Builder + Maven) y Swing en NetBeans

### 4.1 Arquitectura oficial de JavaFX / OpenJFX

**JavaFX** (proyecto abierto **OpenJFX**, con versiones de soporte prolongado **JavaFX 21 LTS** y **JavaFX 25 LTS** mantenidas por la comunidad y Gluon) es la plataforma moderna de escritorio en Java, separada del JDK estándar desde Java 11 e incorporada como dependencias modulares (`javafx-controls`, `javafx-fxml`).

- **Jerarquía fundamental (metáfora teatral):**
  1. **`Application`** (`javafx.application.Application`): clase base de entrada; `main()` invoca `launch(args)`, que arranca el *JavaFX Application Thread* y llama a **`start(Stage primaryStage)`**.
  2. **`Stage`**: ventana de nivel superior del sistema operativo.
  3. **`Scene`**: contenedor del contenido dentro de un `Stage` (incluye hojas de estilo CSS).
  4. **Scene Graph**: grafo en árbol de nodos visuales (`Parent` como `VBox`/`BorderPane`/`GridPane` y hojas `Node` como `Button`/`Label`/`TableView`).
- **Diseño declarativo con FXML y Gluon Scene Builder:**
  - Los archivos **`.fxml`** describen el Scene Graph en XML (análogo conceptual a XAML en WPF).
  - **`FXMLLoader`** carga el archivo `.fxml`, instancia los nodos y enlaza automáticamente el controlador especificado en el atributo **`fx:controller`**.
  - Los controles identificados con **`fx:id`** en el FXML se inyectan en campos privados del controlador anotados con **`@FXML`**; igualmente, eventos como `onAction="#guardar"` invocan métodos anotados con **`@FXML`**.
  - **Gluon Scene Builder** es la herramienta visual oficial *drag-and-drop* que genera y edita archivos `.fxml` limpios integrándose con NetBeans, IntelliJ IDEA y Eclipse.

- **Fuentes primarias:**
  - [OpenJFX · Getting Started with JavaFX (Maven, Modular & FXML)](https://openjfx.io/openjfx-docs/)
  - [Gluon · Scene Builder Official Product Page](https://gluonhq.com/products/scene-builder/)
  - [GitHub · `openjfx/javafx-maven-plugin`](https://github.com/openjfx/javafx-maven-plugin)

### 4.2 Apache Maven frente a Apache Ant

| Característica | Apache Maven (`pom.xml`) | Apache Ant (`build.xml`) |
| :--- | :--- | :--- |
| **Paradigma** | **Declarativo** (*convención sobre configuración*): describes *qué* es el proyecto y qué dependencias usa. | **Procedimental**: escribes paso a paso *cómo* crear directorios, compilar con `<javac>` y empaquetar. |
| **Ciclo de vida estándar** | Fases secuenciales integradas (`validate` → **`compile`** → `test` → **`package`** → `verify` → `install` → `deploy`, más `clean`). Invocar `package` ejecuta automáticamente todas las anteriores. | Sin ciclo estándar; depende de `<target name="..." depends="...">` definidos manualmente. |
| **Dependencias y JavaFX** | Gestión automática y transitiva desde Maven Central (`org.openjfx:javafx-controls`, `javafx-fxml`) + ejecución directa con **`javafx-maven-plugin`** (`mvn clean javafx:run`). | Sin gestión nativa de dependencias (exigía copiar JARs a mano o añadir Apache Ivy). |

- **Fuente primaria:** [Apache Maven · Introduction to the Build Lifecycle](https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html)

### 4.3 Java Swing (`javax.swing`) y el Diseñador Matisse en NetBeans

- **Componentes base:** `JFrame` (ventana principal), `JPanel` (contenedor intermedio con `LayoutManager`) y controles como `JButton`, `JTextField`, `JTable`.
- **Regla de oro de concurrencia — Event Dispatch Thread (EDT):** Swing **no es *thread-safe***. Toda creación, lectura o modificación de componentes Swing debe ejecutarse exclusivamente en el hilo dedicado **EDT** mediante **`SwingUtilities.invokeLater(...)`** (o `EventQueue.invokeLater(...)`), dejando operaciones pesadas (BD, red) en hilos de fondo como **`SwingWorker`** para no congelar la interfaz.
- **Diseñador visual Matisse (Apache NetBeans):** permite maquetar formularios Swing visualmente generando código Java respaldado por **`GroupLayout`** y encapsulando automáticamente el arranque del `JFrame` dentro de `EventQueue.invokeLater` para respetar la regla del EDT.

- **Fuentes primarias:**
  - [Oracle · The Java Tutorials — Concurrency in Swing & The Event Dispatch Thread (EDT)](https://docs.oracle.com/javase/tutorial/uiswing/concurrency/dispatch.html)
  - [Oracle · Initial Threads (`SwingUtilities.invokeLater`)](https://docs.oracle.com/javase/tutorial/uiswing/concurrency/initial.html)

---

## 5. XAML, MVVM y Transición Oficial Xamarin.Forms → .NET MAUI

### 5.1 Fin de soporte oficial de Xamarin y salto a .NET MAUI

Según la política oficial de soporte de Microsoft (`dotnet.microsoft.com`), **el soporte para todos los SDK de Xamarin (Xamarin.Forms, Xamarin.Android, Xamarin.iOS y Xamarin.Essentials) finalizó el 1 de mayo de 2024**. Xamarin quedó congelado en **Android API 34** y **Xcode 15**, lo que impide cumplir requisitos futuros de Google Play y App Store.

El sucesor oficial directo es **.NET MAUI (*Multi-platform App UI*)** sobre .NET moderno (.NET 8/9/10), unificando Android, iOS, macOS (Mac Catalyst) y Windows (WinUI 3) en un único proyecto SDK-style (`Single Project`) con arquitectura basada en *Handlers*.

- **Fuentes primarias:**
  - [Microsoft .NET · Xamarin Official Support Policy (End of Support: May 1, 2024)](https://dotnet.microsoft.com/en-us/platform/support/policy/xamarin)
  - [Microsoft Learn · Upgrade from Xamarin to .NET MAUI](https://learn.microsoft.com/en-us/dotnet/maui/migration/)

### 5.2 Mapa de equivalencias directas (Apuntes Xamarin.Forms ↔ .NET MAUI / WPF moderno)

Los conceptos fundamentales de XAML y MVVM del PDF de 35 páginas siguen siendo plenamente vigentes; basta actualizar las clases y patrones reemplazados en .NET MAUI:

| Área | Apuntes de clase (Xamarin.Forms) | Estándar moderno (.NET MAUI / WPF .NET 8–10) | Detalle técnico verificado |
| :--- | :--- | :--- | :--- |
| **Rejilla (`Grid`)** | `Grid` con `RowDefinitions` / `ColumnDefinitions` (`Auto`, `*`, `2*`) | **Idéntico** (y sintaxis abreviada en MAUI: `RowDefinitions="Auto,*,2*"`) | `Auto` ajusta al tamaño del hijo; `*` y `2*` reparten proporcionalmente el espacio sobrante. |
| **Apilado lineal** | `StackLayout` (`Orientation="Vertical/Horizontal"`) | **`VerticalStackLayout`** y **`HorizontalStackLayout`** (en WPF: `StackPanel`) | Más rápidos y ligeros que el `StackLayout` genérico al evitar recálculos de orientación. |
| **Listados de datos** | `ListView` | **`CollectionView`** (en WPF: `ListView` / `ItemsControl` / `DataGrid`) | `CollectionView` ofrece virtualización moderna, selección flexible, vistas vacías (`EmptyView`) y diseños horizontales/rejilla. |
| **Contexto de enlace** | `BindingContext` + `{Binding Propiedad}` | **`BindingContext`** (MAUI) / **`DataContext`** (WPF) + `{Binding ...}` | Mismo motor conceptual de *Data Binding* (`OneWay`, `TwoWay`, `OneTime`, `StringFormat`, `Converter`). |
| **Notificación y listas reactivas** | `INotifyPropertyChanged` manual + `ObservableCollection<T>` | **`ObservableObject`** + **`[ObservableProperty]`** (`CommunityToolkit.Mvvm`) + `ObservableCollection<T>` | `ObservableCollection<T>` sigue notificando altas/bajas a la UI automáticamente. |
| **Comandos MVVM** | `ICommand` (`Execute`, `CanExecute`, `CommandParameter`) + `MvvmHelpers` | **`CommunityToolkit.Mvvm`** (`[RelayCommand]` sobre métodos síncronos/asíncronos) | **`jamesmontemagno/mvvm-helpers` está deprecado.** `CommunityToolkit.Mvvm` usa **C# Source Generators** en tiempo de compilación, eliminando código repetitivo sin sobrecoste de reflexión. |
| **Navegación** | `NavigationPage`, `TabbedPage`, `MasterDetailPage` / `FlyoutPage` | **`.NET MAUI Shell`** (`AppShell.xaml` con `FlyoutItem`, `Tab`, y navegación por rutas URI `Shell.Current.GoToAsync(...)`) | `NavigationPage` y `TabbedPage` siguen existiendo, pero **Shell** es la arquitectura recomendada para menús laterales (*Flyout*), pestañas y paso de parámetros. |
| **APIs nativas del dispositivo** | Paquete NuGet separado `Xamarin.Essentials` | **`Microsoft.Maui.Essentials`** (integrado de serie en el SDK de MAUI) | Espacios de nombres `Microsoft.Maui.Devices`, `Microsoft.Maui.Storage` (`FileSystem.AppDataDirectory`), `Microsoft.Maui.Networking`, etc. |
| **Inyección de dependencias** | `DependencyService.Register/Get<T>()` (*Service Locator*) | **DI estándar de .NET en `MauiProgram.cs`** (`builder.Services.AddSingleton/AddTransient`) | `DependencyService` queda obsoleto en favor de inyección por constructor al estilo ASP.NET Core. |
| **Persistencia SQLite móvil** | `sqlite-net-pcl` | **`sqlite-net-pcl`** (+ `SQLitePCLRaw.bundle_green`) | Sigue siendo el ORM ligero oficial recomendado en Microsoft Learn para .NET MAUI usando `SQLiteAsyncConnection`, atributos `[PrimaryKey]`/`[AutoIncrement]` y `FileSystem.AppDataDirectory`. |

- **Fuentes primarias:**
  - [Microsoft Learn · .NET MAUI Shell Overview (Flyout, Tabs, URI Navigation)](https://learn.microsoft.com/en-us/dotnet/maui/fundamentals/shell/)
  - [Microsoft Learn · .NET MAUI Layouts (`Grid`, `VerticalStackLayout`, `CollectionView`)](https://learn.microsoft.com/en-us/dotnet/maui/user-interface/layouts/)
  - [Microsoft Learn · Introduction to the MVVM Toolkit (`CommunityToolkit.Mvvm`)](https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/) · [GitHub · `CommunityToolkit/dotnet`](https://github.com/CommunityToolkit/dotnet)
  - [Microsoft Learn · .NET MAUI Local Databases (`sqlite-net-pcl`)](https://learn.microsoft.com/en-us/dotnet/maui/data-cloud/database-sqlite) · [GitHub · `praeclarum/sqlite-net`](https://github.com/praeclarum/sqlite-net)

---

## 6. Tabla Resumen de Erratas y Modernizaciones Obligatorias (Examen vs Industria 2026)

Esta tabla sintetiza las **8 correcciones y actualizaciones críticas** que el alumno debe dominar para obtener la máxima calificación en los exámenes del módulo y programar conforme al estándar profesional de 2026:

| # | Punto de los apuntes / manual de clase | Problema, errata o estado obsoleto | Estándar real verificado (2026) | Recomendación práctica (Examen vs Industria) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Herencia múltiple en Java vs C#** *(PDF C# vs Java)* | Afirma que Java tiene herencia múltiple y C# no. | **FALSO:** ni Java ni C# permiten herencia múltiple de clases; ambos permiten múltiples interfaces (incluidos métodos por defecto). | **Corregir siempre:** responder que ninguno admite herencia múltiple de clases y ambos usan múltiples interfaces. |
| **2** | **Tipos admitidos en `switch` de Java** *(PDF C# vs Java)* | Afirma que Java solo admite enteros, `char` y `boolean`. | **DOBLE ERROR:** Java **nunca** admitió `boolean` en `switch` (JLS §14.11), y sí admite `enum` (Java 5), `String` (Java 7) y Pattern Matching (Java 21, JEP 441). | Señalar claramente que `boolean` no es válido en `switch` y enumerar `int`/`char`/`enum`/`String`/patrones. |
| **3** | **Polimorfismo (`virtual`/`override`/`new`) y `struct` inmutables** *(PDF C# vs Java)* | Confunde métodos virtuales por defecto y describe los `struct` de C# como inmutables. | En Java los métodos son virtuales por defecto; en C# son **no virtuales** (`virtual` + `override`; `new` solo oculta). Los `struct` en C# son **mutables** salvo `readonly struct`. | Dominar el contraste `override` vs `new` (muy preguntable en código) y precisar `readonly struct`. |
| **4** | **Clases por archivo en Java y `finalize()`** *(PDF C# vs Java)* | Dice que solo cabe una clase por `.java` y cita `finalize()` como destructor vigente. | En un `.java` solo puede haber una clase **`public`** de nivel superior, pero sí más clases no públicas/anidadas (JLS §7.6). `finalize()` está **deprecado para eliminación (JEP 421)**; usar `try-with-resources` (`AutoCloseable`). | Precisar «una sola clase **`public`**» y responder `try-with-resources` (Java) / `using` + `IDisposable` (C#). |
| **5** | **`.NET Framework 4.8`, Mono y SharpDevelop** *(Manual Cabanes 2012)* | Presenta el entorno de 2012 como plataforma actual multiplataforma. | **.NET Framework 4.8** está congelado (solo Windows); **Mono** pasó a WineHQ y **SharpDevelop** está archivado. El estándar 2026 es **.NET 10 LTS** (C# 14) / .NET 8 LTS en Visual Studio o VS Code. | Reconocer nombres históricos si aparecen en teoría, pero crear todo proyecto nuevo en **.NET 8/10**. |
| **6** | **`BinaryFormatter`, `SoapFormatter`, `WebClient` y `ArrayList`** *(Manual Cabanes 2012)* | Enseña APIs hoy prohibidas por RCE (`SYSLIB0011`), obsoletas (`SYSLIB0014`) o sin tipado genérico. | `BinaryFormatter` eliminado en .NET 9 → usar **`System.Text.Json`**; `WebClient` → **`HttpClient`**; `ArrayList`/`Hashtable` → **`List<T>`/`Dictionary<K,V>` + LINQ**. | **Nunca** usar `BinaryFormatter`, `WebClient` ni `ArrayList` en entregas prácticas; citar el motivo de seguridad y rendimiento. |
| **7** | **SQLite por concatenación de texto** *(Manual Cabanes 2012)* | Construye consultas SQL concatenando variables de usuario (`+`), vulnerable a **SQL Injection**. | Usar **`Microsoft.Data.Sqlite`** (escritorio/.NET) o **`sqlite-net-pcl`** (MAUI) siempre con **parámetros (`@param` / `$param`)** y bloques `using`. | En cualquier práctica con BD, parametrizar el 100 % de las consultas y explicar que separa código SQL de datos. |
| **8** | **Xamarin.Forms + `MvvmHelpers` + `DependencyService`** *(PDF XAML/MVVM 35 págs.)* | Enseña Xamarin.Forms, `StackLayout`, `ListView`, `MvvmHelpers` y `DependencyService`. | **Xamarin finalizó soporte el 1 de mayo de 2024.** El sucesor oficial es **.NET MAUI** con `VerticalStackLayout`, `CollectionView`, **Shell**, **`Microsoft.Maui.Essentials`**, **DI en `MauiProgram.cs`** y **`CommunityToolkit.Mvvm`** (`[ObservableProperty]`, `[RelayCommand]`). | Aprovechar toda la base XAML/MVVM del temario (es casi idéntica) actualizando los nombres al ecosistema **.NET MAUI** en proyectos reales. |
