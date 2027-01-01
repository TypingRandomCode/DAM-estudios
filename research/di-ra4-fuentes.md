# Investigación Técnica de Fuentes Primarias — Desarrollo de Interfaces (2.º DAM · RA-4)

> **Propósito:** Contrastar los apuntes y diapositivas del Tema 4 (*Lenguajes de Interfaces de Usuario: XAML/WPF, Contenedores, Routed Events, Data Binding, `DataGrid`, Binding en Windows Forms y lenguajes XML históricos como XUL, SVG, UIML y MXML*) frente a **fuentes primarias oficiales verificadas** (Microsoft Learn WPF y WinForms, W3C SVG, MDN Web Docs, Mozilla Firefox Source Docs, OASIS UIML, Adobe y Apache Flex/Royale). Incluye corrección explícita de erratas detectadas en diapositivas y una tabla final lista para la chuleta (*Examen vs. Industria*).

---

## 1. XAML y WPF: Fundamentos, Recursos, Plantillas, Contenedores y Routed Events

### 1.1. Sintaxis XAML Oficial y Extensiones de Marcado (*Markup Extensions*)
* **Espacios de nombres (`xmlns`):**
  * Espacio por defecto de WPF: `xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"`.
  * Espacio del lenguaje XAML (`x:`): `xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"`.
* **Directivas clave del prefijo `x:`:**
  * **`x:Class`:** Declarada en el elemento raíz XAML; vincula el marcado con su clase *code-behind* CLR (`partial class`, p. ej. `x:Class="MiApp.MainWindow"`).
  * **`x:Name`:** Asigna un nombre de instancia en tiempo de ejecución y genera un campo accesible desde el *code-behind* (funciona incluso en tipos que no heredan de `FrameworkElement`, aunque en WPF suele usarse junto a `FrameworkElement.Name`).
  * **`x:Key`:** Identificador único obligatorio para almacenar y recuperar entradas dentro de un `ResourceDictionary` (`<Window.Resources>`, `<Application.Resources>`, etc.).
* **Sintaxis de Elemento de Propiedad (*Property Element Syntax*):** Cuando el valor de una propiedad es un objeto complejo que no puede expresarse como atributo simple de texto, se escribe como etiqueta hija `<Tipo.Propiedad>`:
  ```xml
  <Button Content="Aceptar">
      <Button.Background>
          <SolidColorBrush Color="SteelBlue" />
      </Button.Background>
  </Button>
  ```
* **Propiedad de Contenido (*Content Property*):** Una clase puede marcar una única propiedad con el atributo `[ContentProperty]` en CLR (`Content` en `Button`, `Children` en `StackPanel`/`Grid`), permitiendo omitir la etiqueta `<Tipo.Propiedad>` y escribir el contenido directamente dentro del elemento.
* **Extensiones de Marcado (*Markup Extensions*):** Se delimitan con llaves `{...}` para que el procesador XAML evalúe una expresión en lugar de un literal de cadena: `{Binding ...}`, `{StaticResource ...}`, `{DynamicResource ...}` y **`{x:Null}`**.
* **CORRECCIÓN CRÍTICA (Slide 13 — `{Null}` vs. `{x:Null}`):**
  * En XAML oficial de WPF **no existe `{Null}`** sin prefijo de espacio de nombres XAML. La extensión válida es **`{x:Null}`** (respaldada por la clase `System.Windows.Markup.NullExtension`), equivalente a `null` en C# (p. ej. `<Button Style="{x:Null}" />` para anular un estilo implícito).
  * *Nota técnica:* `{x:Null}` es distinto de cadena vacía `""` y, si una `DependencyProperty` tiene un *validation callback* que rechaza `null`, lanzará una excepción de análisis.

### 1.2. `{StaticResource}` vs. `{DynamicResource}`
| Criterio | `{StaticResource}` | `{DynamicResource}` |
| :--- | :--- | :--- |
| **Momento de resolución** | **Una sola vez en tiempo de carga** del XAML (al cargar/analizar el BAML/XAML). | **Diferida en tiempo de ejecución** mediante una expresión dinámica que se reevalúa si cambia el recurso. |
| **Cambios en caliente (temas/skins)** | **No** refleja sustituciones posteriores en el `ResourceDictionary`. | **Sí** actualiza automáticamente la UI al cambiar el diccionario de recursos o parámetros del sistema (alto contraste, cambio de tema Light/Dark). |
| **Referencias hacia delante (*forward references*)** | **No permitidas:** el recurso debe estar definido léxicamente antes de su uso en el mismo ámbito o en un ámbito superior. | **Permitidas:** puede referenciar recursos declarados más abajo o cargados dinámicamente después. |
| **Rendimiento** | **Mayor rendimiento** (sin seguimiento posterior). Opción por defecto recomendada. | **Ligera sobrecarga** por mantener el seguimiento dinámico de expresiones. |

### 1.3. `Style` vs. `ControlTemplate` vs. `DataTemplate`
* **`Style`:** Agrupa valores de propiedades (`<Setter>`) y reacciones condicionales (`<Trigger>`, `<DataTrigger>`, `<EventTrigger>`) aplicables a un tipo de control (`TargetType`) de forma explícita (`x:Key`) o implícita (sin `x:Key`). Modifica **propiedades existentes**, no la estructura visual interna del control (salvo cuando un `Setter` asigna la propiedad `Template`).
* **`ControlTemplate`:** Redefine completamente el **árbol visual interno** de un control (p. ej. convertir un `Button` rectangular en un botón circular con borde y animación) conservando intacta su lógica y eventos (`Click`). Suele usar `TemplateBinding` y `<ContentPresenter />`.
* **`DataTemplate`:** Define la **representación visual de objetos de datos** (un modelo/DTO/entidad) dentro de controles de contenido o colecciones (`ContentControl`, `ListBox`, `ComboBox`, celdas de `DataGridTemplateColumn`), combinando paneles (`StackPanel`, `Grid`) y enlaces `{Binding}`.

### 1.4. Contenedores de Diseño (*Layout Panels*) Oficiales en WPF
Todos heredan de `System.Windows.Controls.Panel`:
* **`StackPanel`:** Apila hijos en una única línea horizontal o vertical (`Orientation="Vertical"` por defecto).
* **`DockPanel`:** Acopla hijos a los bordes mediante la propiedad adjunta `DockPanel.Dock` (`Left`, `Top`, `Right`, `Bottom`).
  * **`LastChildFill` es `True` por defecto:** el último hijo declarado ocupa automáticamente todo el espacio central restante, ignorando su valor `DockPanel.Dock` salvo que se indique `LastChildFill="False"`.
* **`WrapPanel`:** Coloca hijos secuencialmente y salta automáticamente a la siguiente fila/columna al agotar el espacio disponible.
* **`Canvas`:** Posicionamiento absoluto por coordenadas mediante propiedades adjuntas (`Canvas.Left`, `Canvas.Top`, `Canvas.Right`, `Canvas.Bottom`) y solapamiento controlado por `Panel.ZIndex`.
* **`Grid`:** Rejilla flexible con `<Grid.RowDefinitions>` y `<Grid.ColumnDefinitions>` (tamaños fijos en píxeles independientes de dispositivo, `Auto` y proporcionales `*`), ubicando hijos con `Grid.Row`, `Grid.Column`, `Grid.RowSpan` y `Grid.ColumnSpan`.
  * **CORRECCIÓN CRÍTICA (Slide 26 — `GridPanel`):** En WPF **NO existe ninguna clase llamada `GridPanel`**. El panel oficial es **`System.Windows.Controls.Grid`**.
* *(Nota de rendimiento)* **`VirtualizingStackPanel`:** Panel predeterminado en controles de ítems como `ListBox` o `DataGrid` para virtualizar contenedores visuales de listas grandes.

### 1.5. Routed Events (Eventos Enrutados en WPF)
Un *routed event* (`System.Windows.RoutedEvent`) puede invocar manejadores en múltiples nodos del árbol de elementos, no solo en el elemento origen. Existen exactamente **3 estrategias de enrutamiento**:
1. **Direct (Directo):** Solo se invoca en el propio elemento origen; no recorre el árbol (similar a un evento CLR estándar, pero integrado en `EventTrigger` y manejadores de clase). Ejemplo: `FrameworkElement.Loaded`.
2. **Tunneling (Túnel):** Desciende desde la **raíz** del árbol (`Window`) hacia el elemento destino. Por convención oficial lleva siempre el prefijo **`Preview`** (p. ej. `PreviewMouseDown`, `PreviewKeyDown`). Permite a contenedores padre interceptar o filtrar la entrada *antes* de que llegue al control hijo.
3. **Bubbling (Burbuja):** Asciende desde el **elemento origen** hacia sus padres hasta la raíz. Ejemplo: `ButtonBase.Click`, `MouseDown`, `KeyDown`. Permite centralizar el manejo de eventos de múltiples controles hijos en un único panel contenedor.

* **Emparejamiento entrada:** Los eventos de entrada suelen ir en parejas: primero se ejecuta completo el **Tunneling** (`PreviewMouseDown`, raíz → hijo) y a continuación el **Bubbling** (`MouseDown`, hijo → raíz).
* **Propiedades clave de `RoutedEventArgs`:**
  * `sender` (parámetro del handler): objeto actual cuyo manejador se está ejecutando en ese paso de la ruta.
  * `e.Source`: elemento del árbol lógico que originó el evento (puede reajustarse al cruzar fronteras de controles compuestos).
  * `e.OriginalSource`: elemento exacto más interno del árbol visual donde ocurrió realmente la interacción (p. ej. el `TextBlock` interno dentro de la plantilla de un `Button`).
  * `e.Handled = true`: marca el evento como atendido. **Matiz importante:** el evento *sigue recorriendo* la ruta, pero los manejadores registrados normalmente en XAML/CLR no se invocan si `Handled == true` (salvo registro explícito con `AddHandler(..., handledEventsToo: true)`). **Precaución:** marcar `e.Handled = true` en un evento `Preview*` (tunneling) también suprime el disparo de su evento bubbling emparejado.

### Fuentes primarias (Bloque 1)
* [XAML overview (WPF .NET) — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/xaml/)
* [`NullExtension` Class (`{x:Null}`) — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.markup.nullextension)
* [Overview of XAML resources (WPF .NET) — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/systems/xaml-resources-define)
* [Styles and templates overview (WPF .NET) — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/styles-templates-overview)
* [Panels overview (WPF .NET) — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/panels-overview)
* [Routed events overview (WPF .NET) — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/events/routed-events-overview)

---

## 2. WPF Data Binding a Fondo, `DataGrid` y `XmlDataProvider`

### 2.1. Arquitectura de Data Binding en WPF
Un enlace conecta un **destino (*target*)** —que debe ser una **`DependencyProperty`** de un **`DependencyObject`**— con un **origen (*source*)** (objeto CLR, colección, elemento UI o XML):
* **Formas de especificar el origen:**
  * `DataContext` (heredado implícitamente por el árbol de elementos).
  * `ElementName` (enlaza con otro control por su `Name`/`x:Name`).
  * `Source` (referencia explícita a un recurso u objeto, p. ej. `{StaticResource ...}`).
  * `RelativeSource` (relativo al propio control `Self`, ancestro `FindAncestor`, control plantillado `TemplatedParent` o elemento anterior `PreviousData`).
* **`Path`:** Ruta de propiedad en el origen (admite propiedades anidadas e indexadores).
* **`IValueConverter` (`System.Windows.Data`):** Transforma valores entre origen y destino mediante `Convert(...)` (origen → destino) y `ConvertBack(...)` (destino → origen, necesario en `TwoWay` / `OneWayToSource`).
* **`StringFormat`:** Aplica formato .NET a la representación en texto. Si el formato comienza por `{`, debe anteponerse la secuencia de escape `{}` en XAML: `{Binding Precio, StringFormat={}{0:C2}}`.
* **`FallbackValue` vs. `TargetNullValue`:**
  * **`FallbackValue`:** Valor de respaldo cuando el enlace **falla** (origen ausente, ruta inexistente o error en el conversor).
  * **`TargetNullValue`:** Valor mostrado cuando el enlace **se resuelve correctamente**, pero el valor devuelto por la propiedad origen es explícitamente `null`.

### 2.2. CORRECCIÓN CRÍTICA Slide 5 — `BindingMode.Default` y `BindsTwoWayByDefault`
* **Afirmación errónea en Slide 5:** Suponer que `Mode=Default` equivale siempre a `OneWay`.
* **Realidad oficial (Microsoft Learn):** `BindingMode.Default` utiliza el modo predeterminado configurado en los metadatos de la `DependencyProperty` destino mediante **`FrameworkPropertyMetadata.BindsTwoWayByDefault`**:
  * Controles **editables por el usuario** tienen `BindsTwoWayByDefault = true` → su modo por defecto es **`TwoWay`**: `TextBox.Text`, `CheckBox.IsChecked`, `Slider.Value`, `Selector.SelectedItem`.
  * Controles/propiedades de **solo visualización** tienen `BindsTwoWayByDefault = false` → su modo por defecto es **`OneWay`**: `TextBlock.Text`, `Control.Background`.
* **Valores completos del enum `BindingMode`:** `Default`, `OneWay` (origen → destino), `TwoWay` (bidireccional), `OneWayToSource` (destino → origen) y `OneTime` (origen → destino solo al inicializar o cambiar `DataContext`).

### 2.3. CORRECCIÓN CRÍTICA Slide 7 — `UpdateSourceTrigger.Default`
* **Afirmación errónea en Slide 7:** Afirmar que el disparador por defecto general es `LostFocus` (o no distinguir la regla general de la excepción).
* **Realidad oficial (Microsoft Learn):**
  * Para la **gran mayoría** de las propiedades de dependencia (como `Slider.Value` o `CheckBox.IsChecked`), **`UpdateSourceTrigger.Default` equivale a `PropertyChanged`** (el origen se actualiza inmediatamente en cuanto cambia el destino).
  * **`TextBox.Text` es la excepción célebre:** su valor por defecto es **`LostFocus`** (el origen se actualiza cuando el cuadro de texto pierde el foco del teclado), decisión de diseño para evitar sobrecarga de validación/parseo mientras el usuario escribe valores intermedios (p. ej. `"12."`).
  * Si se desea actualización en tiempo real tecla a tecla en un `TextBox`, debe escribirse explícitamente:
    ```xml
    <TextBox Text="{Binding Nombre, UpdateSourceTrigger=PropertyChanged}" />
    ```
* **Valores completos del enum `UpdateSourceTrigger`:** `Default`, `PropertyChanged`, `LostFocus` y `Explicit` (requiere invocar `BindingExpression.UpdateSource()` por código).

### 2.4. WPF `DataGrid`
Control tabular (`System.Windows.Controls.DataGrid`) para mostrar y editar colecciones enlazadas mediante **`ItemsSource`**:
* **Control de columnas:** Establecer `AutoGenerateColumns="False"` para definir explícitamente las columnas deseadas en `<DataGrid.Columns>`.
* **Los 5 tipos oficiales de columna:**
  1. `DataGridTextColumn` (muestra `TextBlock` y edita con `TextBox`).
  2. `DataGridCheckBoxColumn` (booleanos, soporta `IsThreeState`).
  3. `DataGridComboBoxColumn` (listas desplegables y enums).
  4. `DataGridHyperlinkColumn` (enlaces `Uri`).
  5. `DataGridTemplateColumn` (plantilla libre con `CellTemplate` y `CellEditingTemplate`).
* **Propiedades operativas clave:**
  * `SelectedItem`: elemento actualmente seleccionado (enlace habitual `TwoWay` hacia el ViewModel).
  * `IsReadOnly`: bloquea la edición de celdas en todo el grid (`True`/`False`).
  * `CanUserAddRows`: cuando es `True` (por defecto), añade una fila vacía al final para insertar nuevos registros.
  * Ordenación: habilitada por defecto al pulsar encabezados (`CanUserSortColumns="True"`).
  * **Virtualización (`EnableRowVirtualization`):** Activada por defecto (`True`). Instancia y recicla únicamente los contenedores `DataGridRow` visibles en el *viewport*, manteniendo alto rendimiento con miles de filas.

### 2.5. `XmlDataProvider`, `XPath` e `IsSynchronizedWithCurrentItem` (Corrección Slide 10)
* **Sintaxis oficial verificada:**
  * La propiedad de colección de `ItemsControl`/`ListBox`/`DataGrid` es **`ItemsSource`** (en plural, con `s`; evitar el typo `ItemSource`).
  * Para incrustar XML inline dentro de recursos XAML se envuelve en la directiva **`<x:XData>`**.
  * El enlace contra nodos XML usa **`XPath`** (en lugar de `Path`), usando `@NombreAtributo` para atributos XML.
  * **Maestro-Detalle con `ICollectionView` e `IsSynchronizedWithCurrentItem`:** WPF envuelve automáticamente las colecciones enlazadas en una vista `ICollectionView` que gestiona ordenación, filtrado, agrupación y un puntero de elemento actual (`CurrentItem`). Al establecer **`IsSynchronizedWithCurrentItem="True"`** en el `Selector` maestro (`ListBox`/`ComboBox`), seleccionar un ítem mueve el `CurrentItem` de la vista y actualiza automáticamente cualquier control detalle enlazado a la misma fuente/contexto.
  * *Advertencia práctica:* Dentro de un `DataGridTemplateColumn`, un `ComboBox` que comparta una colección estática debe llevar `IsSynchronizedWithCurrentItem="False"` para evitar que cambiar una fila altere la selección de las demás.
  ```xml
  <Window.Resources>
      <XmlDataProvider x:Key="CatalogoXml" XPath="/Catalogo/Producto">
          <x:XData>
              <Catalogo xmlns="">
                  <Producto Id="1" Nombre="Teclado" Precio="49.90" />
                  <Producto Id="2" Nombre="Ratón" Precio="29.90" />
              </Catalogo>
          </x:XData>
      </XmlDataProvider>
  </Window.Resources>

  <StackPanel DataContext="{StaticResource CatalogoXml}">
      <ListBox ItemsSource="{Binding}"
               IsSynchronizedWithCurrentItem="True"
               DisplayMemberPath="@Nombre" />
      <TextBlock Text="{Binding XPath=@Precio}" />
  </StackPanel>
  ```

### Fuentes primarias (Bloque 2)
* [Data binding overview (WPF .NET) — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/data/data-binding-overview)
* [`BindingMode` Enum — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.bindingmode)
* [`FrameworkPropertyMetadata.BindsTwoWayByDefault` Property — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.frameworkpropertymetadata.bindstwowaybydefault)
* [`UpdateSourceTrigger` Enum — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.updatesourcetrigger)
* [`IValueConverter` Interface — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.ivalueconverter)
* [DataGrid control overview (WPF .NET) — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/datagrid)
* [`DataGrid` Class (`System.Windows.Controls`) — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.datagrid)
* [`XmlDataProvider` Class — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.xmldataprovider)
* [`Selector.IsSynchronizedWithCurrentItem` Property — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.primitives.selector.issynchronizedwithcurrentitem)
* [`ICollectionView` Interface — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.icollectionview)

---

## 3. Data Binding en Windows Forms y Diálogos entre Ventanas

### 3.1. Arquitectura de Enlace de Datos en WinForms
* **`BindingSource` (`System.Windows.Forms`):** Componente mediador entre el origen de datos y los controles visuales. Centraliza:
  * Gestión de posición/elemento actual (*currency management*: `Current`, `Position`, `MoveNext()`, `ResetCurrentItem()`).
  * Propagación de notificaciones de cambio hacia todos los controles enlazados.
  * Operaciones de navegación, ordenación y filtrado sin acoplar controles directamente al modelo.
* **`BindingList<T>` (`System.ComponentModel`) vs. `List<T>`:**
  * `List<T>` **no notifica** inserciones ni eliminaciones a WinForms (el `DataGridView` o `ComboBox` no se refresca automáticamente al añadir o borrar elementos).
  * **`BindingList<T>`** implementa `IBindingList` e `ICancelAddNew`, disparando el evento **`ListChanged`** ante cada alta, baja o modificación estructural para refrescar automáticamente el `BindingSource` y los controles.
  * Si además el tipo `T` implementa **`INotifyPropertyChanged`** (`PropertyChanged`), `BindingList<T>` reenvía también los cambios de propiedades individuales de los elementos existentes.
* **Enlace simple (`Control.DataBindings.Add`):**
  ```csharp
  txtNombre.DataBindings.Add(
      "Text",
      bindingSource1,
      "Nombre",
      formattingEnabled: true,
      updateMode: DataSourceUpdateMode.OnValidation); // o OnPropertyChanged
  ```
* **Enlace complejo (`ComboBox`, `ListBox`, `DataGridView`):**
  * `DataSource`: normalmente el `BindingSource` (o directamente la colección).
  * **`DisplayMember`:** nombre de la propiedad que se muestra como texto al usuario (p. ej. `"Nombre"`).
  * **`ValueMember`:** nombre de la propiedad cuyo valor interno se devuelve en `SelectedValue` (p. ej. `"Id"`).
* **Formateo y Parseo personalizados (`Binding.Format` y `Binding.Parse`):**
  * **`Format`:** se dispara al llevar el dato **del origen al control** (p. ej. formatear un `decimal` a moneda).
  * **`Parse`:** se dispara al devolver el dato **del control al origen** (p. ej. convertir la cadena editada de nuevo a `decimal`).
* **Validación (`Validating` y `ErrorProvider`):**
  * El evento `Validating` (con `CancelEventArgs`) permite comprobar la entrada al perder foco; si es inválida, se puede fijar `e.Cancel = true` y mostrar un aviso visual no intrusivo mediante **`ErrorProvider.SetError(control, "Mensaje")`** (y `string.Empty` para limpiarlo).
  * `ErrorProvider` también se integra automáticamente con `BindingSource` cuando el modelo implementa `IDataErrorInfo` o `INotifyDataErrorInfo`.

### 3.2. Diálogos Modales (`ShowDialog`) vs. No Modales (`Show`)
| Aspecto | Modal — `ShowDialog()` | No modal — `Show()` |
| :--- | :--- | :--- |
| **Bloqueo del formulario padre** | **Sí:** detiene la interacción con la ventana propietaria y pausa el método llamador hasta que el diálogo se cierra. | **No:** el usuario puede alternar libremente entre ambas ventanas. |
| **Valor de retorno** | Devuelve **`DialogResult`** (`OK`, `Cancel`, `Yes`, `No`, etc.). Asignar `DialogResult` a un botón (o `AcceptButton`/`CancelButton`) cierra el diálogo automáticamente. | `void` (sin valor de retorno). |
| **Liberación de recursos (`Dispose`)** | **NO llama automáticamente a `Dispose()`** al cerrarse (solo oculta el formulario para que el llamador pueda leer propiedades/resultados). **Es obligatorio usar `using`** o llamar manualmente a `Dispose()` para evitar fugas de memoria y handles GDI/suscripciones. | **Sí llama automáticamente a `Dispose()`** al cerrarse el formulario. |

* **Intercambio de datos entre ventanas:** Se realiza pasando datos por **constructor** o exponiendo **propiedades públicas** en el formulario hijo. Si el diálogo edita un objeto enlazado y tiene botón *Cancelar*, la buena práctica oficial es pasar una **copia/clon** y volcar los cambios al objeto original solo cuando `dialog.ShowDialog(this) == DialogResult.OK`.

```csharp
using (var dlg = new ClienteDialog(clienteClonado))
{
    if (dlg.ShowDialog(this) == DialogResult.OK)
    {
        AplicarCambios(clienteOriginal, dlg.ClienteEditado);
        bindingSource1.ResetCurrentItem();
    }
} // Dispose() garantizado al salir del bloque using
```

### Fuentes primarias (Bloque 3)
* [Data binding in Windows Forms — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/desktop/winforms/data-binding)
* [`BindingSource` Class — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.bindingsource)
* [`BindingList<T>` Class — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.bindinglist-1)
* [`Binding.Format` Event — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.binding.format)
* [`ErrorProvider` Class — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.errorprovider)
* [`Form.ShowDialog` Method — Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.form.showdialog)

---

## 4. Otros Lenguajes de Interfaz XML (Estado Real 2025–2026 vs. Diapositivas T4)

### 4.1. XUL (XML User Interface Language — Mozilla)
* **Estado real en 2025–2026:** **Obsoleto para desarrolladores externos y sustituido progresivamente en Firefox por estándares web.**
  * **Noviembre de 2017 (Firefox 57 *Quantum*):** Mozilla eliminó definitivamente el soporte para extensiones heredadas basadas en **XUL/XPCOM**, reemplazándolas por la API estándar y aislada **WebExtensions**.
  * **Noviembre de 2019:** Mozilla culminó la **eliminación completa de XBL** (*XML Binding Language*, `dom/xbl`) del código fuente de Firefox.
  * **Arquitectura actual de Firefox:** La interfaz interna del navegador migró de `.xul` a documentos **HTML/XHTML**, maquetación CSS estándar (Flexbox) y **Web Components / Custom Elements** (incluyendo una biblioteca moderna de widgets reutilizables basados en **Lit**, p. ej. `moz-toggle`, `moz-button-group`). Solo se mantienen vestigios mínimos de XUL para primitivas ligadas a ventanas y popups nativos del SO (`<window>`, `<panel>`, `<tooltip>`, `<menupopup>`).
* **Vocabulario histórico del temario (examen):**
  * **`hbox` / `vbox`:** cajas horizontales y verticales (precursoras conceptuales de CSS Flexbox).
  * **`spacer` + atributo `flex`:** espaciador flexible para empujar o distribuir elementos según factor `flex`.
  * **`stack`:** apila hijos superpuestos en eje Z (último encima).
  * **`deck`:** muestra únicamente un hijo (*tarjeta*) cada vez según índice activo.
  * **`grid`:** maquetación tabular con `<columns>` y `<rows>`.
  * **`tabbox`:** contenedor de pestañas compuesto por `<tabs>` y `<tabpanels>`.
  * **`dialog`:** ventana raíz de diálogo con botones estándar (`OK`, `Cancel`, etc.).
  * **`nsIFilePicker`:** interfaz **XPCOM** (`@mozilla.org/filepicker;1`) empleada históricamente en código *chrome* para invocar los diálogos nativos de abrir/guardar archivo del SO.
* **Fuentes primarias:**
  * [Firefox Source Docs — Browser Front-end](https://firefox-source-docs.mozilla.org/browser/index.html)
  * [Firefox Source Docs — Reusable UI Widgets (Custom Elements / Lit)](https://firefox-source-docs.mozilla.org/browser/reusable-ui-widgets.html)

### 4.2. SVG (Scalable Vector Graphics — W3C)
* **CORRECCIÓN CRÍTICA (Slide 46 — Nombre oficial):** El acrónimo oficial del W3C es **Scalable Vector Graphics**, **NO** *"Scalable Vectorial Graphics"*.
* **Estado oficial W3C (2025–2026):**
  * **SVG 1.1 (Second Edition):** **W3C Recommendation** oficial publicada el **16 de agosto de 2011**; estándar base con soporte universal en todos los navegadores modernos.
  * **SVG 2:** En estado **W3C Candidate Recommendation** (CR del 4 de octubre de 2018; actualizado como *Candidate Recommendation Snapshot* en octubre de 2026), profundizando la integración con HTML5, CSS y el DOM moderno.
* **Elementos, transformaciones y DOM:**
  * **`<svg>`:** contenedor raíz con sistema de coordenadas (`viewBox`, `width`, `height`).
  * **`<g>`:** elemento de agrupación (`SVGGElement`); sus hijos heredan atributos de presentación (`fill`, `stroke`) y comparten las transformaciones aplicadas al grupo.
  * **`<defs>`:** bloque de definiciones reutilizables (degradados, símbolos, formas, filtros) que **no se renderizan directamente**, sino al ser referenciadas mediante `<use>` o `url(#id)`.
  * **Transformaciones (`transform`):** `translate(x, y)`, `rotate(ángulo [cx cy])`, `scale(sx [sy])`, `skewX()`, `skewY()` y `matrix()`. En SVG 2 / CSS también se soporta la propiedad CSS `transform`.
  * **SVG DOM y eventos:** Los nodos SVG forman parte del árbol DOM del navegador (`SVGElement`, `SVGGraphicsElement`), por lo que admiten manipulación estándar (`document.querySelector`, `setAttribute`) y escucha de eventos DOM (`addEventListener('click', ...)`, `mouseover`, etc.).
* **Fuentes primarias:**
  * [W3C — Scalable Vector Graphics (SVG) 1.1 (Second Edition)](https://www.w3.org/TR/SVG11/)
  * [W3C — Scalable Vector Graphics (SVG) 2](https://www.w3.org/TR/SVG2/)
  * [MDN Web Docs — SVG: Scalable Vector Graphics](https://developer.mozilla.org/en-US/docs/Web/SVG)

### 4.3. UIML (User Interface Markup Language — OASIS)
* **CORRECCIÓN CRÍTICA (Slide 54 — Estado de estandarización):** Las diapositivas afirman que UIML *"tiene previsto someterlo a estandarización"*. En realidad, fue estandarizado formalmente por **OASIS** hace más de una década: **UIML 4.0 Committee Specification**, aprobado el **1 de mayo de 2009**.
* **Arquitectura y estado actual:** Meta-lenguaje XML declarativo e independiente de dispositivo/toolkit que factoriza la UI en seis aspectos ortogonales (estructura/partes, presentación/estilo, contenido, comportamiento, lógica y mapeo mediante vocabularios hacia HTML, Java Swing, .NET, etc.). Hoy tiene un **valor estrictamente histórico y académico** dentro de la ingeniería de interfaces basada en modelos (*Model-Based UI*), sin adopción industrial activa.
* **Fuentes primarias:**
  * [OASIS — UIML v4.0 Specification Directory](https://docs.oasis-open.org/uiml/v4.0/)
  * [OASIS — UIML 4.0 Committee Specification (HTML)](https://docs.oasis-open.org/uiml/v4.0/uiml-4.0.html)

### 4.4. MXML, Adobe Flex y `.swf` → Apache Flex / Apache Royale
* **Fin de vida de Adobe Flash Player:** **31 de diciembre de 2020** (Adobe dejó de dar soporte y los principales navegadores bloquearon el plugin Flash). Las aplicaciones Flex compiladas a binarios **`.swf`** dejaron de ejecutarse en navegadores web modernos.
* **Cronología oficial de continuidad:**
  * **Adobe Flex → Apache Flex:** En **noviembre de 2011**, Adobe donó el SDK de Flex a la Apache Software Foundation, pasando a mantenerse como **Apache Flex** (`flex.apache.org`).
  * **Apache Flex → Apache Royale:** Nacido originalmente como *FlexJS*, **Apache Royale** (`royale.apache.org`) es el sucesor moderno pensado para migrar y construir aplicaciones sin Flash. Permite seguir escribiendo vistas en **MXML** y lógica en **ActionScript 3 (AS3)**, pero su compilador **transpila directamente a HTML5, CSS y JavaScript nativos** con arquitectura ligera *PAYG* (*Pay As You Go* / *Strands & Beads*).
  * *(Alternativa fuera del navegador)* Las aplicaciones de escritorio/móvil heredadas pueden compilarse como apps nativas mediante **Adobe AIR** (mantenido por HARMAN).
* **Fuentes primarias:**
  * [Adobe — Flash Player End of Life General Information](https://www.adobe.com/products/flashplayer/end-of-life.html)
  * [Apache Flex — Portal oficial](https://flex.apache.org)
  * [Apache Royale — Portal oficial](https://royale.apache.org)

---

## 5. Tabla Resumen de Erratas y Actualizaciones 2026 (Examen vs. Industria)

Lista para incorporar directamente a la chuleta de repaso de **RA-4**:

| Tema / Diapositiva T4 | Qué dicen los apuntes / diapositivas | Realidad oficial verificada (2025–2026) | Clave para examen vs. industria |
| :--- | :--- | :--- | :--- |
| **`{Null}` en XAML** (Slide 13) | Escribe `{Null}` sin prefijo. | **Errata de sintaxis:** en XAML WPF la extensión oficial es **`{x:Null}`** (`System.Windows.Markup.NullExtension`). | Escribir siempre `{x:Null}` en XAML real. |
| **`GridPanel` en WPF** (Slide 26) | Nombra el contenedor como `GridPanel`. | **No existe en WPF:** la clase oficial es **`Grid`** (`System.Windows.Controls.Grid`). | Usar siempre `<Grid>` (junto a `StackPanel`, `DockPanel`, `WrapPanel`, `Canvas`). |
| **`BindingMode.Default`** (Slide 5) | Asume que `Default` equivale siempre a `OneWay`. | **Falso:** depende de `FrameworkPropertyMetadata.BindsTwoWayByDefault`. Es **`TwoWay`** en controles editables (`TextBox.Text`, `CheckBox.IsChecked`, `Slider.Value`) y **`OneWay`** en solo lectura (`TextBlock.Text`). | Trampa clásica de test: `TextBox.Text` ya es `TwoWay` por defecto. |
| **`UpdateSourceTrigger.Default`** (Slide 7) | Generaliza el comportamiento por defecto sin matizar la excepción. | Para la **mayoría** de propiedades el valor por defecto es **`PropertyChanged`**; **`TextBox.Text`** es la excepción famosa cuyo valor por defecto es **`LostFocus`**. | En `TextBox`, añadir `UpdateSourceTrigger=PropertyChanged` si quieres reacción tecla a tecla. |
| **`XmlDataProvider` e `ItemsSource`** (Slide 10) | Riesgo de typo `ItemSource` y explicación superficial de maestro-detalle. | La propiedad oficial es **`ItemsSource`** (con `s`), XML inline va en **`<x:XData>`**, consultas con **`XPath`**, y maestro-detalle se sincroniza vía **`ICollectionView`** + **`IsSynchronizedWithCurrentItem="True"`**. | En `ComboBox` dentro de `DataGridTemplateColumn`, poner `IsSynchronizedWithCurrentItem="False"`. |
| **WinForms `List<T>` y `ShowDialog()`** | A veces se enlaza `List<T>` o se llama a `ShowDialog()` sin `using`. | Usar **`BindingList<T>`** (+ `INotifyPropertyChanged`) con **`BindingSource`** para notificaciones automáticas. `ShowDialog()` **no** llama a `Dispose()` al cerrarse: **envolver siempre en `using`**. | Recordar regla: `Show()` dispone solo; `ShowDialog()` exige `using`. |
| **XUL (Mozilla)** (Bloque XML) | Presentado como tecnología vigente de Firefox y extensiones. | **Firefox 57 (2017)** eliminó extensiones XUL/XPCOM por **WebExtensions**; **XBL eliminado en 2019**; UI de Firefox migrada a **HTML + Custom Elements / Lit** (solo quedan primitivas de ventana/popup). | Conocer `hbox`/`vbox`/`deck`/`stack`/`nsIFilePicker` para teoría, pero aclarar que XUL está obsoleto en 2026. |
| **SVG — Nombre y estado** (Slide 46) | Lo llama *"Scalable Vectorial Graphics"*. | El nombre oficial W3C es **Scalable Vector Graphics**. Estándar **SVG 1.1 SE** (Rec. 2011) y **SVG 2** (Candidate Recommendation Snapshot). | Escribir siempre *Vector* (nunca *Vectorial*). |
| **UIML — Estandarización** (Slide 54) | *"Tiene previsto someterlo a estandarización"*. | **Desactualizado desde 2009:** estandarizado por **OASIS (UIML 4.0 Committee Specification, 1 mayo 2009)**. Hoy es solo histórico/académico. | Citar OASIS UIML 4.0 (2009) y aclarar su carácter académico. |
| **MXML / Adobe Flex / `.swf`** (Bloque XML) | Presentado ligado a Adobe Flex y Flash Player (`.swf`). | **Flash Player murió el 31/12/2020.** Flex fue donado a **Apache Flex (2011)** y evolucionó a **Apache Royale**, que transpila MXML/AS3 a **HTML5 + JS** sin Flash. | Mencionar Flash EOL (2020) y Apache Royale (HTML5/JS) para dar respuesta actualizada. |
