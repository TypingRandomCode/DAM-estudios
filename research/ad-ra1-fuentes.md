# Fuentes Primarias Verificadas — Acceso a Datos RA-1 y Complemento (Maven y Java Base)

> **Propósito:** Documento de referencia técnica verificado contra fuentes primarias oficiales (Oracle Java SE 21 Javadoc & JLS, OpenJDK JEPs, W3C Recommendations, Eclipse EE4J / Jakarta EE, NVD/NIST, JDOM2, FasterXML Jackson, OpenCSV y Apache Maven) para fundamentar los apuntes de **RA-1 (Utilización de ficheros)** y el **Complemento (Maven y clases base de Java)**.
>
> **Resumen rápido de versiones verificadas:**
> - **JDK LTS de referencia:** Java SE 21 (y menciones a JEP 400 en JDK 18 y JEP 454 en JDK 22+).
> - **Jakarta XML Binding (JAXB 4.0):** `jakarta.xml.bind:jakarta.xml.bind-api:4.0.6` + `org.glassfish.jaxb:jaxb-runtime:4.0.10` (línea 4.0.x para Jakarta EE 10+, Java 11+).
> - **JDOM2 + Jaxen:** `org.jdom:jdom2:2.0.6.1` (parche obligatorio de **CVE-2021-33813**) + `jaxen:jaxen:2.0.0`.
> - **FasterXML Jackson:** Línea **2.x** LTS activas `2.18.x` (hasta dic. 2026) y `2.21.x` (hasta ene. 2028), rama activa `2.23.x` (`com.fasterxml.jackson.*`, base Java 8). Línea **3.x** (`3.0.0` publicada oct. 2025, sucedida por `3.1` LTS; paquete `tools.jackson.*`, base Java 17+).
> - **OpenCSV:** `com.opencsv:opencsv:5.12.0` (línea 5.x, base Java 8+).
> - **Apache Maven Plugins:** `maven-compiler-plugin:3.16.0` y `maven-surefire-plugin:3.7.0`.

---

## PARTE A — Acceso a Datos RA-1 (Utilización de Ficheros)

### 1. Java I/O (`java.io`), Deprecaciones, Charsets y Serialización

#### 1.1 Clases obsoletas desde JDK 1.1 (`StringBufferInputStream` y `LineNumberInputStream`)
Ambas clases del paquete `java.io` están marcadas como `@Deprecated` desde **JDK 1.1** y siguen en la API solo por compatibilidad binaria histórica:
- **`java.io.StringBufferInputStream`**: *"This class does not properly convert characters into bytes. As of JDK 1.1, the preferred way to create a stream from a string is via the `StringReader` class."* (Descarta los 8 bits altos de cada `char` UTF-16). **Reemplazo oficial:** [`java.io.StringReader`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/StringReader.html) para caracteres o `ByteArrayInputStream` para bytes puros.
  - Fuente: [Oracle JDK 21 Javadoc — `StringBufferInputStream`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/StringBufferInputStream.html)
- **`java.io.LineNumberInputStream`**: *"This class incorrectly assumes that bytes adequately represent characters. As of JDK 1.1, the preferred way to operate on character streams is via the new character-stream classes, which include a class for counting line numbers."* **Reemplazo oficial:** [`java.io.LineNumberReader`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/LineNumberReader.html).
  - Fuente: [Oracle JDK 21 Javadoc — `LineNumberInputStream`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/LineNumberInputStream.html)

#### 1.2 Comportamiento de `FileReader` / `FileWriter` y JEP 400 (UTF-8 by Default)
- **Antes de Java 18:** Los constructores sin `Charset` de `FileReader` y `FileWriter` (y `Charset.defaultCharset()`) usaban la codificación por defecto del sistema operativo/locale (por ejemplo, `windows-1252` en Windows en español/inglés frente a `UTF-8` en Linux/macOS), provocando corrupción de tildes/eñes (*mojibake*) al mover ficheros entre plataformas. Desde Java 11 existen constructores sobrecargados con `Charset` (p. ej., `new FileReader(file, StandardCharsets.UTF_8)`).
- **Desde Java 18 (**JEP 400**):** `UTF-8` es el charset por defecto de todas las APIs estándar de Java (`Charset.defaultCharset()` devuelve `StandardCharsets.UTF_8`), de modo que `FileReader`, `FileWriter`, `InputStreamReader`, `OutputStreamWriter`, `Scanner`, etc., operan de forma idéntica en Windows, Linux y macOS.
- **Compatibilidad heredada:** Si una aplicación necesita restaurar temporalmente la selección dependiente del SO previa a Java 18, puede lanzarse con `-Dfile.encoding=COMPAT` (o una codificación concreta como `-Dfile.encoding=ISO-8859-1`). Aun así, especificar explícitamente `StandardCharsets.UTF_8` sigue siendo buena práctica por claridad y portabilidad con JDK 11/17.
  - Fuente: [OpenJDK JEP 400: UTF-8 by Default](https://openjdk.org/jeps/400)

#### 1.3 Serialización binaria (`Serializable`, `serialVersionUID`, `transient`, `writeStreamHeader` y seguridad)
- **`java.io.Serializable`:** Es una **interfaz marcadora (*marker interface*) con CERO métodos y cero campos**. Sirve únicamente para indicar a `ObjectOutputStream` / `ObjectInputStream` que las instancias de la clase (y todas sus subclases) pueden serializarse; omitirla lanza `NotSerializableException`.
  - Fuente: [Oracle JDK 21 Javadoc — `Serializable`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Serializable.html)
- **`serialVersionUID`:** Identificador de versión `private static final long serialVersionUID` comprobado en la deserialización. Si no se declara explícitamente, la JVM calcula un hash SHA-1 sensible a cambios menores del compilador o miembros de la clase, lo que provoca `InvalidClassException` al evolucionar la clase. Desde Java 14 se recomienda anotarlo (junto con `writeObject`/`readObject`) con **`@java.io.Serial`** para validación en tiempo de compilación.
- **`transient`:** Modificador de campo que excluye el atributo del mecanismo de serialización por defecto (útil para contraseñas, conexiones, hilos o cachés derivadas). Al deserializar, los campos `transient` toman el valor por defecto de su tipo (`null`, `0`, `false`).
- **`ObjectOutputStream.writeStreamHeader()`:** Método `protected void writeStreamHeader() throws IOException` invocado automáticamente en el constructor de `ObjectOutputStream`. Escribe la cabecera del protocolo de serialización: el número mágico **`STREAM_MAGIC` (`0xaced`)** y la versión **`STREAM_VERSION` (`0x0005`)**.
  - **Consecuencia práctica en modo *append*:** Si se abre un fichero existente con `new FileOutputStream(file, true)` y se envuelve en un `ObjectOutputStream` estándar, se escribe una **segunda cabecera** en mitad del fichero; al leer secuencialmente con `ObjectInputStream`, fallará con `StreamCorruptedException`. La técnica clásica de subclase consiste en sobrescribir `writeStreamHeader()` haciendo `reset()` (sin escribir la cabecera mágica) cuando el fichero ya contiene datos.
  - Fuente: [Oracle JDK 21 Javadoc — `ObjectOutputStream`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/ObjectOutputStream.html)
- **Riesgos de seguridad y *Serialization Filtering* (JEP 290 y JEP 415):** Deserializar datos no confiables con `ObjectInputStream` es una vulnerabilidad crítica (ejecución remota de código mediante *gadget chains* y DoS por grafos profundos/arrays gigantes).
  - **JEP 290 (JDK 9):** Introduce `java.io.ObjectInputFilter` y la propiedad global `jdk.serialFilter` para aplicar listas blancas/negras de clases y límites estructurales (`maxdepth`, `maxrefs`, `maxbytes`, `maxarray`).
  - **JEP 415 (JDK 17):** Introduce una factoría global de filtros por contexto (`ObjectInputFilter.Config.setSerialFilterFactory`) que permite componer y seleccionar filtros dinámicamente en cada operación de deserialización.
  - Fuentes: [OpenJDK JEP 290](https://openjdk.org/jeps/290) | [OpenJDK JEP 415](https://openjdk.org/jeps/415)

#### 1.4 Acceso aleatorio (`RandomAccessFile`)
`java.io.RandomAccessFile` mantiene un puntero de fichero (*file pointer*) en bytes y **implementa simultáneamente `DataInput` y `DataOutput`** (además de `Closeable` / `AutoCloseable`).
- **Modos válidos exactos del constructor (`String mode`):**
  - `"r"`: Solo lectura. Cualquier escritura lanza `IOException`; si el fichero no existe, lanza `FileNotFoundException`.
  - `"rw"`: Lectura y escritura. Si el fichero no existe, intenta crearlo.
  - `"rws"`: Lectura y escritura; exige que cada actualización del **contenido y metadatos** del fichero se sincronice síncronamente con el dispositivo de almacenamiento (equivalente a `FileChannel.force(true)`).
  - `"rwd"`: Lectura y escritura; exige sincronización síncrona de cada actualización del **contenido** (no fuerza metadatos como *timestamps* salvo que afecten a lecturas futuras, ofreciendo mejor rendimiento que `"rws"`).
- **Métodos de posicionamiento y tamaño:** `seek(long pos)` (posiciona el puntero en bytes desde el inicio), `getFilePointer()` (devuelve posición actual en bytes), `length()` (tamaño actual en bytes), `skipBytes(int n)` (intenta avanzar `n` bytes y devuelve los realmente saltados).
- **`writeChars(String s)` vs `writeUTF(String str)`:**
  - `writeChars(s)`: Escribe cada `char` como **exactamente 2 bytes** en orden *big-endian* (UTF-16BE, igual que `writeChar`), **sin prefijo de longitud**. Ideal para registros de longitud fija (p. ej., 10 caracteres = 20 bytes fijos).
  - `writeUTF(str)`: Escribe un **prefijo de 2 bytes sin signo** con la longitud en bytes seguida de la cadena en **UTF-8 modificado** (`\u0001`–`\u007F` ocupan 1 byte; otros caracteres 2 o 3 bytes; máximo 65 535 bytes codificados, si se excede lanza `UTFDataFormatException`). Ideal para cadenas de longitud variable leídas con `readUTF()`, **no** para registros de tamaño fijo calculado en caracteres.
  - Fuentes: [Oracle JDK 21 Javadoc — `RandomAccessFile`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/RandomAccessFile.html) | [`DataInput`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/DataInput.html) | [`DataOutput`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/DataOutput.html)

---

### 2. Java NIO y NIO.2 (`java.nio`, `java.nio.file`)

- **`Path.of(String first, String... more)` y `Path.of(URI)` (Java 11):** Métodos factoría estáticos directamente en la interfaz `java.nio.file.Path`. El Javadoc oficial de `java.nio.file.Paths` (Java 7) recomienda expresamente preferir `Path.of(...)` sobre `Paths.get(...)`.
  - Fuentes: [Oracle JDK 21 Javadoc — `Path`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Path.html) | [`Paths`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Paths.html)
- **`Files.readString(Path)` / `Files.writeString(Path, CharSequence, ...)` (Java 11):** Métodos de alto nivel para leer/escribir todo el contenido de un fichero de texto en memoria; emplean **UTF-8 por defecto** (con sobrecargas que aceptan un `Charset` explícito).
- **`Files.mismatch(Path, Path)` (Java 12):** Compara byte a byte dos ficheros y devuelve la posición (`long`) del primer byte distinto, o **`-1L`** si son idénticos.
- **`Files.walk(Path start, ...)` (Java 8):** Devuelve un `Stream<Path>` **perezoso (*lazy*)** que recorre en profundidad el árbol de directorios. Mantiene descriptores de directorio abiertos en el SO, por lo que el Javadoc exige cerrarlo con **`try-with-resources`**.
- **`Files.createDirectories(Path)`:** Crea el directorio y todos los directorios padre inexistentes; **no lanza excepción** si el directorio ya existe (a diferencia de `Files.createDirectory`).
- **`Files.copy(...)` y `Files.move(...)` con `StandardCopyOption`:**
  - `StandardCopyOption.REPLACE_EXISTING`: Sobrescribe el destino si ya existe.
  - `StandardCopyOption.ATOMIC_MOVE`: Ejecuta `Files.move` como operación atómica del sistema de ficheros (el proceso observador ve el fichero completo o ninguno; puede lanzar `AtomicMoveNotSupportedException` si origen y destino están en volúmenes distintos).
  - Fuentes: [Oracle JDK 21 Javadoc — `Files`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html) | [`StandardCopyOption`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/StandardCopyOption.html)
- **`FileChannel.map(...)` → `MappedByteBuffer` y nota Java 22+ (`MemorySegment`):**
  - El método clásico `FileChannel.map(MapMode, long position, long size)` proyecta una región de fichero en memoria como `MappedByteBuffer` (limitado a `Integer.MAX_VALUE` ≈ 2 GiB y sin método estándar de desmapeo determinista).
  - En **Java 22+ (JEP 454 — Foreign Function & Memory API, finalizada)**, la sobrecarga `FileChannel.map(MapMode, long offset, long size, Arena)` devuelve un `java.lang.foreign.MemorySegment` gestionado por un `Arena` (p. ej. `Arena.ofConfined()` dentro de `try-with-resources`), permitiendo direccionamiento de 64 bits (> 2 GiB) y liberación determinista al cerrar el `Arena`.
  - Fuentes: [Oracle JDK 21 Javadoc — `FileChannel`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/FileChannel.html) | [OpenJDK JEP 454: Foreign Function & Memory API](https://openjdk.org/jeps/454)

---

### 3. Procesamiento XML en el JDK (JAXP: DOM, SAX, StAX, XPath) y Auditoría de Erratas

#### 3.1 DOM (`org.w3c.dom`) y erratas clásicas confirmadas
- **Errata de paquete (`org.w3c.xml` NO existe):** El paquete estándar del DOM en el módulo `java.xml` es **`org.w3c.dom`** (especificación W3C DOM Level 3 Core).
  - Fuentes: [W3C DOM Level 3 Core Recommendation](https://www.w3.org/TR/DOM-Level-3-Core/) | [Oracle JDK 21 Javadoc — `org.w3c.dom.Document`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/org/w3c/dom/Document.html)
- **`Document.getDocumentElement()` vs `Document.getFirstChild()`:**
  - `getDocumentElement()` (definido en `Document`) devuelve siempre el **`Element` raíz** del documento, saltando comentarios, instrucciones de procesamiento (`<?...?>`) o `<!DOCTYPE>`.
  - `getFirstChild()` (heredado de `Node`) devuelve literalmente el primer hijo físico del nodo documento: si el XML comienza con un comentario o `<!DOCTYPE>`, devuelve un `COMMENT_NODE` o `DOCUMENT_TYPE_NODE`, provocando `ClassCastException` o resultados erróneos si se asume que es el elemento raíz.
- **`DocumentBuilderFactory.setIgnoringElementContentWhitespace(true)`:** Solo elimina el espacio en blanco "ignorable" si el parser está en **modo validante** (`setValidating(true)` con un DTD o XSD que defina el modelo de contenido). Sin validación, el parser no puede saber qué espacios en blanco son ignorables y el ajuste no surte efecto.
  - Fuente: [Oracle JDK 21 Javadoc — `DocumentBuilderFactory`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/parsers/DocumentBuilderFactory.html)

#### 3.2 Serialización DOM: eliminación de `XMLSerializer` / `OutputFormat` y alternativa oficial JAXP
- **Errata/obsolescencia crítica:** Las clases `com.sun.org.apache.xml.internal.serialize.XMLSerializer` y `OutputFormat` (así como sus homólogas de Xerces antiguo) son **APIs internas/propietarias obsoletas**. Desde **JDK 9 (JEP 260)** quedaron fuertemente encapsuladas y en **JDK 11+** son inaccesibles/eliminadas (lanzan `ClassNotFoundException` o `IllegalAccessError`).
- **Forma oficial JAXP (portátil y sin dependencias):** Usar `javax.xml.transform.TransformerFactory` + `Transformer` con `DOMSource`, `StreamResult` y propiedades de `OutputKeys`:
  - `OutputKeys.ENCODING` = `"UTF-8"`
  - `OutputKeys.INDENT` = `"yes"`
  - `"{http://xml.apache.org/xslt}indent-amount"` = `"2"` (o `"4"`, soportada por la implementación Xalan integrada en el JDK).
  - Alternativa estándar DOM Level 3: `org.w3c.dom.ls.LSSerializer`.
  - Fuentes: [OpenJDK JEP 260](https://openjdk.org/jeps/260) | [Oracle JDK 21 Javadoc — `TransformerFactory`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/transform/TransformerFactory.html) | [`OutputKeys`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/transform/OutputKeys.html)

#### 3.3 Prevención de XXE (*XML External Entity*) en JAXP
Para proteger `DocumentBuilderFactory`, `SAXParserFactory`, `TransformerFactory` o `XMLInputFactory` frente a ataques XXE y bombas XML (*Billion Laughs*):
1. Activar procesamiento seguro: `factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);` (establece límites de expansión de entidades y restringe acceso externo).
2. Bloquear acceso a DTDs y esquemas externos explícitamente:
   - `factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_DTD, "");`
   - `factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_SCHEMA, "");`
3. Si el caso de uso no requiere DTDs, deshabilitarlos por completo (defensa más fuerte):
   - `factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);`
  - Fuente: [Oracle JDK 21 Javadoc — `XMLConstants`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/XMLConstants.html)

#### 3.4 SAX y StAX en el JDK
- **SAX (modelo *push* basado en eventos):** `javax.xml.parsers.SAXParserFactory` → `SAXParser` + subclase de `org.xml.sax.helpers.DefaultHandler` (clase base conveniente que implementa `EntityResolver`, `DTDHandler`, `ContentHandler` y `ErrorHandler`). Bajo consumo de memoria ($O(1)$ respecto al tamaño del fichero), solo lectura secuencial.
  - Fuentes: [Oracle JDK 21 Javadoc — `SAXParser`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/parsers/SAXParser.html) | [`DefaultHandler`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/org/xml/sax/helpers/DefaultHandler.html)
- **StAX (modelo *pull* basado en cursor/eventos):** `javax.xml.stream.XMLInputFactory` → `XMLStreamReader` (`hasNext()`, `next()`, `getEventType()`). El programa controla cuándo avanzar al siguiente evento, resultando más legible y componible que SAX manteniendo consumo de memoria constante.
  - Fuentes: [Oracle JDK 21 Javadoc — `XMLInputFactory`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/stream/XMLInputFactory.html) | [`XMLStreamReader`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/stream/XMLStreamReader.html)

#### 3.5 XPath en el JDK (`javax.xml.xpath`) y auditoría de erratas
- **Flujo correcto (errata confirmada):** Se obtiene la factoría con `XPathFactory.newInstance()`, luego se crea el evaluador con **`.newXPath()`** y se compila la expresión llamando a **`XPath.compile(String expression)`** (**NO existe `XPathFactory.compile(...)`**).
- **Evaluación y constantes de retorno (`XPathConstants`):** `XPathExpression.evaluate(item, QName returnType)` usa las constantes de `javax.xml.xpath.XPathConstants`: `NODESET`, `NODE`, `STRING`, `NUMBER` y `BOOLEAN`.
- **Versión del lenguaje soportada:** El motor XPath estándar integrado en el JDK implementa **W3C XPath 1.0** (no XPath 2.0/3.1).
- **No *thread-safe* ni reentrante:** El Javadoc de JDK 21 advierte explícitamente que tanto `XPath` como `XPathExpression` **no son *thread-safe* ni reentrantes**: *"An XPath expression is not thread-safe and not reentrant... one `XPathExpression` object is not used from more than one thread at any given time"*.
  - Fuentes: [Oracle JDK 21 Javadoc — `XPathFactory`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/xpath/XPathFactory.html) | [`XPath`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/xpath/XPath.html) | [`XPathExpression`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/xpath/XPathExpression.html) | [`XPathConstants`](https://docs.oracle.com/en/java/javase/21/docs/api/java.xml/javax/xml/xpath/XPathConstants.html) | [W3C XPath 1.0 Recommendation](https://www.w3.org/TR/xpath/)

---

### 4. Modernización de JAXB (JEP 320 → Jakarta XML Binding 4.0)

- **Eliminación del JDK (JEP 320 — Java 11):** JEP 320 (*Remove the Java EE and CORBA Modules*) eliminó definitivamente del JDK el módulo `java.xml.bind` (paquete `javax.xml.bind`) y el módulo de herramientas `jdk.xml.bind` (comandos **`xjc`** y **`schemagen`**). En Java 11, 17 o 21 el código que importa `javax.xml.bind.*` sin dependencias externas no compila.
  - Fuente: [OpenJDK JEP 320: Remove the Java EE and CORBA Modules](https://openjdk.org/jeps/320)
- **Estándar actual — Jakarta XML Binding 4.0 (Jakarta EE 10+, base Java 11+):**
  - El espacio de nombres pasó de `javax.xml.bind.*` a **`jakarta.xml.bind.*`**.
  - En JAXB 4.0 se eliminó la compatibilidad heredada con JAXB 1.0 y las clases obsoletas (`Validator`, `jaxb.properties` legado).
  - **Coordenadas Maven verificadas (últimos parches 4.0.x en GitHub / Maven Central):**
    ```xml
    <dependency>
        <groupId>jakarta.xml.bind</groupId>
        <artifactId>jakarta.xml.bind-api</artifactId>
        <version>4.0.6</version> <!-- línea 4.0.x; 4.0.2+ también extendida -->
    </dependency>
    <dependency>
        <groupId>org.glassfish.jaxb</groupId>
        <artifactId>jaxb-runtime</artifactId>
        <version>4.0.10</version> <!-- implementación de referencia Eclipse EE4J -->
    </dependency>
    ```
  - Fuentes: [Jakarta XML Binding 4.0 Specification](https://jakarta.ee/specifications/xml-binding/4.0/) | [GitHub `jakartaee/jaxb-api` Releases](https://github.com/jakartaee/jaxb-api/releases) | [GitHub `eclipse-ee4j/jaxb-ri` Releases](https://github.com/eclipse-ee4j/jaxb-ri/releases)

---

### 5. JDOM2 + Jaxen

- **Vulnerabilidad crítica CVE-2021-33813 (CVSS v3.1: 7.5 High):**
  - **Afecta a:** `org.jdom:jdom2` en versiones **`<= 2.0.6`** (específicamente `org.jdom2.input.SAXBuilder`).
  - **Impacto:** Inyección XXE / expansión de entidades XML que permite Denegación de Servicio (DoS) mediante documentos XML maliciosos.
  - **Remediación oficial:** Actualizar obligatoriamente a **`org.jdom:jdom2:2.0.6.1`**.
  - Fuente: [NVD / NIST — CVE-2021-33813](https://nvd.nist.gov/vuln/detail/CVE-2021-33813)
- **Configuración segura de `SAXBuilder`:**
  ```java
  SAXBuilder builder = new SAXBuilder(XMLReaders.NONVALIDATING);
  builder.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
  builder.setProperty(XMLConstants.ACCESS_EXTERNAL_DTD, "");
  builder.setExpandEntities(false);
  ```
  - Fuentes: [JDOM2 Javadoc — `SAXBuilder`](https://www.jdom.org/docs/apidocs/org/jdom2/input/SAXBuilder.html) | [`XMLReaders`](https://www.jdom.org/docs/apidocs/org/jdom2/input/sax/XMLReaders.html)
- **API principal (`org.jdom2`) y errata de atributos:**
  - Clases clave: `Document`, `Element`, `Attribute`.
  - **Lectura y escritura de atributos (errata confirmada):** Para leer un atributo en `Element` se usa **`getAttributeValue(String name)`** (o `getAttributeValue(String name, String def)`). Para modificar/añadir un atributo se usa **`setAttribute(String name, String value)`** (o `setAttribute(Attribute)`). **NO existe `setAttributeValue(...)`** en `org.jdom2.Element`.
  - Fuente: [JDOM2 Javadoc — `Element`](https://www.jdom.org/docs/apidocs/org/jdom2/Element.html)
- **`XMLOutputter` (flushing, cierre y codificación):**
  - `new XMLOutputter(Format.getPrettyFormat())` llama automáticamente a `flush()` sobre el destino, pero **NUNCA llama a `close()`** (*"All of the output*(...) methods will flush the destination Writer or OutputStream before returning, and none of them will close() the destination"*). Debe envolverse el stream en `try-with-resources`.
  - **Preferir `OutputStream` frente a `Writer`:** Con `OutputStream`, `XMLOutputter` aplica directamente la codificación declarada en el objeto `Format` (UTF-8 por defecto). Si se pasa un `Writer`, JDOM2 no puede consultar la codificación del `Writer`, pudiendo generar discrepancias entre `<?xml ... encoding="UTF-8"?>` y los bytes reales escritos.
  - Fuente: [JDOM2 Javadoc — `XMLOutputter`](https://www.jdom.org/docs/apidocs/org/jdom2/output/XMLOutputter.html)
- **XPath en JDOM2 con Jaxen:**
  - Requiere la dependencia **`jaxen:jaxen:2.0.0`** en el classpath.
  - Uso tipado con filtros:
    ```java
    XPathExpression<Element> expr = org.jdom2.xpath.XPathFactory.instance()
            .compile("//libro", Filters.element());
    List<Element> libros = expr.evaluate(doc);
    ```
  - Fuente: [GitHub `hunterhacker/jdom`](https://github.com/hunterhacker/jdom)

---

### 6. JSON y Conversión de Formatos con Jackson (`jackson-databind` y `jackson-dataformat-xml`)

#### 6.1 Versiones activas: Jackson 2.x vs Jackson 3.x (¡no mezclar paquetes!)
- **Jackson 2.x (`com.fasterxml.jackson.*`, base Java 8):**
  - Ramas LTS vigentes: **`2.18.x`** (soporte previsto hasta diciembre de 2026) y **`2.21.x`** (LTS publicada en enero de 2026, soporte hasta enero de 2028). También existe la línea activa `2.23.x`. (`2.19` y `2.20` están cerradas / EOL).
  - Coordenadas Maven 2.x: `com.fasterxml.jackson.core:jackson-databind` y `com.fasterxml.jackson.dataformat:jackson-dataformat-xml`.
- **Jackson 3.x (`tools.jackson.*`, base Java 17+):**
  - `3.0.0` salió en octubre de 2025 (rama cerrada en febrero de 2026 en favor de **`3.1` LTS**).
  - **Cambios clave:**
    1. Nuevo `groupId` y paquete Java **`tools.jackson.*`** (`tools.jackson.core`, `tools.jackson.databind`, `tools.jackson.dataformat`) para coexistir en el mismo classpath con 2.x sin colisiones.
    2. **Excepción importante:** `jackson-annotations` permanece en la serie 2.x bajo `com.fasterxml.jackson.annotation.*` para no romper las anotaciones de los modelos de dominio.
    3. `ObjectMapper` pasa a ser **inmutable** (construido con *builders*), las fechas/horas serializan como ISO-8601 por defecto y las excepciones pasan a ser **unchecked** (`JacksonException extends RuntimeException`).
  - **Advertencia didáctica:** En proyectos DAM con Jackson 2.x, los alumnos nunca deben importar `tools.jackson.*`, ni mezclar coordenadas `com.fasterxml.jackson.*` con `tools.jackson.*` para `databind`/`dataformat-xml`.
  - Fuente: [FasterXML GitHub Wiki — Jackson Releases](https://github.com/FasterXML/jackson/wiki/Jackson-Releases)

#### 6.2 `ObjectMapper`, `TypeReference` y modelo de árbol (`JsonNode`)
- **Seguridad en hilos (*Thread-safety*):** En Jackson 2.x, `ObjectMapper` (y `XmlMapper`) es ***thread-safe* una vez configurado**, siempre que no se llame a métodos mutadores (`.configure()`, `.registerModule()`, etc.) desde hilos concurrentes tras iniciar el procesamiento. Para máxima seguridad y configuraciones por petición se recomiendan `ObjectReader` y `ObjectWriter` (inmutables).
- **Operaciones principales:** `readValue(...)`, `writeValue(...)`, `writerWithDefaultPrettyPrinter().writeValue(...)`.
- **`TypeReference<List<T>>(){}` vs `List.class`:** Por el borrado de tipos (*type erasure*, JLS §4.6), pasar `List.class` a `readValue` impide conocer `T` en tiempo de ejecución y Jackson deserializa cada objeto JSON como `java.util.LinkedHashMap`. Instanciar una subclase anónima `new TypeReference<List<MiClase>>() {}` preserva el tipo parametrizado en el bytecode (patrón *Super Type Token* de Neal Gafter).
- **Modelo de árbol (`readTree`):** Devuelve `JsonNode` (subtipos mutables `ObjectNode` y `ArrayNode`).
  - **`get("campo")`**: Devuelve `null` si no existe → encadenar `node.get("a").get("b")` lanza `NullPointerException`.
  - **`path("campo")`**: Devuelve `MissingNode` si no existe → encadenar `node.path("a").path("b").asText("")` es seguro frente a `null` y comprobable con `.isMissingNode()`.
  - Fuentes: [GitHub `FasterXML/jackson-databind`](https://github.com/FasterXML/jackson-databind) | [GitHub `FasterXML/jackson-core`](https://github.com/FasterXML/jackson-core)

#### 6.3 `XmlMapper` y anotaciones JSON/XML
- `com.fasterxml.jackson.dataformat.xml.XmlMapper` **hereda directamente de `ObjectMapper`**, ofreciendo paridad de API (`readValue`, `writeValue`, `readTree`) y facilitando la conversión entre JSON y XML.
- **Nombre de raíz dinámico:** `xmlMapper.writer().withRootName("catalogo").writeValueAsString(obj)`.
- **Anotaciones comunes (`com.fasterxml.jackson.annotation`):** `@JsonProperty`, `@JsonIgnore`, `@JsonInclude` (p. ej. `Include.NON_NULL`), `@JsonPropertyOrder`.
- **Anotaciones específicas XML (`com.fasterxml.jackson.dataformat.xml.annotation`):**
  - `@JacksonXmlRootElement(localName = "...", namespace = "...")` (a nivel de clase).
  - `@JacksonXmlProperty(localName = "...", isAttribute = true)` (para atributos XML o renombrado de etiquetas).
  - `@JacksonXmlElementWrapper(localName = "...", useWrapping = false)` (controla la etiqueta envolvente de listas/colecciones).
  - Fuente: [GitHub `FasterXML/jackson-dataformat-xml`](https://github.com/FasterXML/jackson-dataformat-xml)

#### 6.4 Jerarquía exacta de excepciones en Jackson 2.x (y evolución en 3.x)
```text
java.io.IOException (checked en Jackson 2.x)
 └── com.fasterxml.jackson.core.JacksonException (introducida en 2.12)
      └── com.fasterxml.jackson.core.JsonProcessingException
           ├── com.fasterxml.jackson.core.exc.StreamReadException (2.10/2.13)
           │    ├── com.fasterxml.jackson.core.JsonParseException
           │    ├── com.fasterxml.jackson.core.io.JsonEOFException
           │    └── com.fasterxml.jackson.core.exc.InputCoercionException
           ├── com.fasterxml.jackson.core.exc.StreamWriteException (2.13)
           │    └── com.fasterxml.jackson.core.JsonGenerationException
           └── com.fasterxml.jackson.databind.DatabindException (2.13)
                └── com.fasterxml.jackson.databind.JsonMappingException
                     ├── com.fasterxml.jackson.databind.exc.MismatchedInputException
                     │    └── com.fasterxml.jackson.databind.exc.UnrecognizedPropertyException
                     └── com.fasterxml.jackson.databind.exc.InvalidDefinitionException
```
*(Nota: En **Jackson 3.x**, `tools.jackson.core.JacksonException` pasa a heredar de `java.lang.RuntimeException` en lugar de `IOException`).*
- Fuente: [GitHub `FasterXML/jackson-core`](https://github.com/FasterXML/jackson-core)

---

### 7. Ficheros CSV con OpenCSV

- **Coordenadas Maven oficiales (última versión 5.x verificada):**
  ```xml
  <dependency>
      <groupId>com.opencsv</groupId>
      <artifactId>opencsv</artifactId>
      <version>5.12.0</version> <!-- línea 5.x, base Java 8+ desde 5.0 -->
  </dependency>
  ```
- **API basada en Beans:**
  - **Escritura (`Beans → CSV`):** `new StatefulBeanToCsvBuilder<T>(writer).withSeparator(';').build().write(lista)`.
  - **Lectura (`CSV → Beans`):** `new CsvToBeanBuilder<T>(reader).withType(T.class).withSeparator(';').withIgnoreLeadingWhiteSpace(true).build().parse()`.
  - **Anotación `@CsvBindByName(column = "nombre_col", required = true)`:** Vincula campos del POJO a cabeceras CSV por nombre (el POJO necesita constructor sin argumentos).
  - **Modo tolerante a fallos:** `.withThrowExceptions(false)` acumula errores fila a fila sin abortar el lote completo; los errores capturados se consultan después con `csvToBean.getCapturedExceptions()` (devuelve `List<CsvException>` con número de línea `getLineNumber()`).
- **Jerarquía de excepciones (¡NO heredan de `IOException`!):**
  ```text
  java.lang.Exception
   └── com.opencsv.exceptions.CsvException (checked; NO extiende IOException)
        ├── com.opencsv.exceptions.CsvDataTypeMismatchException
        ├── com.opencsv.exceptions.CsvRequiredFieldEmptyException
        ├── com.opencsv.exceptions.CsvValidationException
        │    └── com.opencsv.exceptions.CsvMalformedLineException
        ├── com.opencsv.exceptions.CsvBeanIntrospectionException
        ├── com.opencsv.exceptions.CsvFieldAssignmentException
        └── com.opencsv.exceptions.CsvConstraintViolationException

  java.lang.RuntimeException
   └── com.opencsv.exceptions.CsvRuntimeException (unchecked)
  ```
  - **Consecuencia práctica:** Un `catch (IOException e)` **no** captura `CsvDataTypeMismatchException` ni `CsvRequiredFieldEmptyException` (tampoco `CsvException`). Hay que capturarlas explícitamente (o usar multi-catch `catch (IOException | CsvException e)`).
  - Fuente: [OpenCSV Official Documentation (SourceForge)](https://opencsv.sourceforge.net/)

---

## PARTE B — Complemento (Apache Maven y Clases Base de Java en RA-1)

### 8. Apache Maven (Multimódulo y Buenas Prácticas de `pom.xml`)

#### 8.1 Estructura POM 4.0.0, herencia, agregación y Reactor
- **`modelVersion`:** Obligatoriamente `4.0.0` en Maven 2/3 y POM estándar de Maven 4.
- **Coordenadas GAV:** `groupId`, `artifactId`, `version`.
- **`<packaging>`:** Tipo de artefacto producido; por defecto es **`jar`** si se omite. Otros valores estándar: **`pom`** (para POM padre o agregador sin código compilable propio) y **`war`**.
- **Herencia (`<parent>` y `<relativePath>`):** Un módulo hijo hereda propiedades, dependencias y configuración de plugins de un POM padre. `<relativePath>` indica dónde buscar el POM padre en disco antes de consultar repositorios:
  - Por defecto vale **`../pom.xml`**.
  - Un tag vacío `<relativePath/>` desactiva la búsqueda local en disco y resuelve el padre directamente desde el repositorio local/remoto.
- **Agregación (`<modules>`) y orden del Reactor:** Un POM con `<packaging>pom</packaging>` lista submódulos en `<modules>`. Al compilar desde la raíz, el **Reactor** de Maven analiza el grafo de dependencias inter-módulo y calcula automáticamente el orden topológico de compilación (independientemente del orden en que se escriban en `<modules>`).
  - Fuente: [Apache Maven — POM Reference](https://maven.apache.org/pom.html)

#### 8.2 `<dependencyManagement>` vs `<dependencies>` y `<pluginManagement>` vs `<plugins>`
- **`<dependencyManagement>`:** Centraliza versiones, alcances (*scopes*) y exclusiones en un POM padre o BOM **sin añadir** automáticamente la dependencia al classpath de los hijos. Un hijo que declare esa dependencia en su `<dependencies>` omite `<version>` y hereda la versión centralizada.
- **`<dependencies>`:** Añade efectivamente la dependencia al proyecto (y, si está en un padre, se hereda a todos sus hijos).
- **`<pluginManagement>` vs `<plugins>`:** Mismo principio para los plugins de compilación/pruebas: `<pluginManagement>` fija versiones y configuración común sin forzar su ejecución en módulos que no invoquen ese plugin; `<plugins>` lo activa en el ciclo de vida del proyecto.
  - Fuente: [Apache Maven — POM Reference](https://maven.apache.org/pom.html)

#### 8.3 `<maven.compiler.release>` vs `source`/`target` y versiones de plugins
- **Por qué usar `<maven.compiler.release>` (JDK 9+):**
  - Configurar solo `<maven.compiler.source>` y `<maven.compiler.target>` (p. ej. `17`) al compilar con un JDK más nuevo (p. ej. JDK 21) **no impide** invocar accidentalmente APIs añadidas en JDK 18–21; el proyecto compilará, pero fallará en tiempo de ejecución con `NoSuchMethodError` en una JVM 17.
  - `<maven.compiler.release>17</maven.compiler.release>` (o `21`) activa la bandera `javac --release`, que fija simultáneamente sintaxis fuente, versión de *bytecode* y el *bootclasspath* de APIs públicas de esa versión exacta de Java.
- **Últimas versiones estables verificadas en `maven.apache.org`:**
  - `org.apache.maven.plugins:maven-compiler-plugin`: **`3.16.0`** (requiere Maven 3.6.3+ y JDK 8+).
  - `org.apache.maven.plugins:maven-surefire-plugin`: **`3.7.0`** (requiere Maven 3.9.0+ y JDK 8+).
  - Fuentes: [Apache Maven Compiler Plugin](https://maven.apache.org/plugins/maven-compiler-plugin/) | [Apache Maven Surefire Plugin](https://maven.apache.org/surefire/maven-surefire-plugin/)

#### 8.4 Ciclo de vida estándar, diseño de directorios y Eclipse `m2e`
- **Ciclo de vida `default` (en orden acumulativo):** `validate` → `compile` → `test` → `package` → `verify` → `install` (copia a `~/.m2/repository`) → `deploy` (sube a repositorio remoto). Además existe el ciclo independiente **`clean`** (elimina `target/`).
  - Fuente: [Apache Maven — Introduction to the Build Lifecycle](https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html)
- **Standard Directory Layout:** `src/main/java`, `src/main/resources`, `src/test/java`, `src/test/resources`, y salida generada en `target/` (`target/classes`, `target/test-classes`, artefacto empaquetado).
  - Fuente: [Apache Maven — Introduction to the Standard Directory Layout](https://maven.apache.org/guides/introduction/introduction-to-the-standard-directory-layout.html)
- **Eclipse `m2e` (`Maven > Update Project...` / `Alt+F5`):** Relee el `pom.xml` y sincroniza el *Java Build Path*, carpetas de fuentes/recursos, contenedor `MAVEN2_CLASSPATH_CONTAINER`, facetas del proyecto y nivel de cumplimiento del compilador (sobrescribiendo cambios manuales hechos en `.classpath` que no provengan del `pom.xml`).
  - Fuente: [GitHub `eclipse-m2e/m2e-core`](https://github.com/eclipse-m2e/m2e-core)

---

### 9. Mecánicas Base de Java Detrás de los Ejemplos de RA-1

1. **`try-with-resources` y `AutoCloseable` (JLS §14.20.3):**
   - Todo recurso declarado en la cabecera debe implementar `java.lang.AutoCloseable` (de la que hereda `java.io.Closeable`).
   - Los recursos se cierran automáticamente en **orden inverso al de su inicialización**.
   - **Excepciones suprimidas:** Si el bloque `try` lanza una excepción $E_1$ y el cierre automático `close()` lanza $E_2$, **prevalece $E_1$** (no queda oculta como ocurría en `finally` clásico) y $E_2$ se adjunta mediante `addSuppressed(E2)`, recuperable con `Throwable.getSuppressed()`.
   - Fuente: [Oracle JLS SE 21 — §14.20.3 `try-with-resources`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3)

2. **`StandardCharsets` y JEP 400:**
   - `java.nio.charset.StandardCharsets` define constantes garantizadas en toda implementación de la JVM (`UTF_8`, `ISO_8859_1`, `US_ASCII`, `UTF_16`, `UTF_16BE`, `UTF_16LE`), evitando el *checked exception* `UnsupportedEncodingException` de los nombres en `String`.
   - Fuentes: [Oracle JDK 21 Javadoc — `StandardCharsets`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/StandardCharsets.html) | [OpenJDK JEP 400](https://openjdk.org/jeps/400)

3. **Contrato POJO / JavaBean vs Java `record`:**
   - Las librerías basadas en reflexión clásica (JAXB, OpenCSV, Jackson por defecto) esperan un **constructor público sin argumentos** y métodos *getter/setter* conformes a la convención JavaBeans.
   - Los **`record`** de Java (finalizados en Java 16) son inmutables y carecen de constructor sin argumentos y de *setters*; **Jackson los soporta de forma nativa desde la versión 2.12** (y de serie en Jackson 3.x), inspeccionando sus componentes e invocando su constructor canónico automáticamente.
   - Fuente: [FasterXML Jackson — Java Records Support (`jackson-databind`)](https://github.com/FasterXML/jackson-databind)

4. **Contrato `equals()` y `hashCode()` (`Objects.equals`, `Objects.hash`):**
   - Imprescindible en pruebas *round-trip* (`objeto → fichero → objetoDeserializado`, `assertEquals(original, leido)`).
   - `java.util.Objects.equals(a, b)` compara de forma segura frente a `null` sin lanzar `NullPointerException`; `Objects.hash(Object... values)` calcula el código hash delegando en `Arrays.hashCode` de forma igualmente segura frente a `null`.
   - Fuente: [Oracle JDK 21 Javadoc — `Objects`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html)

5. **Borrado seguro durante iteración (`Iterator.remove()`, `ConcurrentModificationException`, `Collection.removeIf()`):**
   - Los iteradores estándar de `java.util` (y el bucle *enhanced `for-each`* que los usa internamente) son ***fail-fast***: modificar estructuralmente la colección directamente (p. ej. `lista.remove(x)`) mientras se recorre lanza `ConcurrentModificationException`.
   - Alternativas seguras: usar un `Iterator` explícito llamando a **`it.remove()`**, o el método moderno **`Collection.removeIf(Predicate)`** (introducido en Java 8).
   - Fuentes: [Oracle JDK 21 Javadoc — `ConcurrentModificationException`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html) | [`Iterator`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Iterator.html) | [`Collection`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)

6. **Borrado de tipos (*Type Erasure*, JLS §4.6) y *Super Type Tokens* (`TypeReference<T>`):**
   - JLS §4.6 establece que los tipos parametrizados $G\langle T_1, \dots, T_n\rangle$ se borran a $|G|$ (y las variables de tipo a su cota izquierda) al compilar; los parámetros genéricos no existen como tipos separados en tiempo de ejecución.
   - El patrón **Super Type Token** (popularizado por Neal Gafter en 2006 e implementado por Jackson en `TypeReference<T>`) aprovecha que el atributo `Signature` del `.class` **sí conserva** la superclase genérica de una subclase anónima (`new TypeReference<List<Libro>>() {}`), permitiendo recuperarla por reflexión (`getClass().getGenericSuperclass()`).
   - Fuente: [Oracle JLS SE 21 — §4.6 Type Erasure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.6)

7. **`StringBuffer` vs `StringBuilder`:**
   - **`StringBuffer`:** Mutable y **sincronizado** (*thread-safe*, heredado de JDK 1.0), con sobrecoste de sincronización innecesario en código de un solo hilo.
   - **`StringBuilder`:** API idéntica (incluyendo `setLength(10)` usado en ejemplos clásicos de `RandomAccessFile`), **sin sincronización**, diseñado explícitamente en el Javadoc como reemplazo más rápido para uso monohilo.
   - Fuentes: [Oracle JDK 21 Javadoc — `StringBuffer`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuffer.html) | [`StringBuilder`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)

8. **Paso por valor de referencias a objetos en Java (JLS §8.4.1):**
   - Java es **estrictamente paso por valor** para todo tipo de parámetro (primitivo o referencia). Cuando se pasa un objeto, se copia el **valor de la referencia** (puntero) al parámetro formal del método.
   - **Implicación práctica (explicación de los bugs de Ra-Ma en `abrir_XML_SAX` / `abrir_XML_JAXB`):** Mutar el estado interno del objeto al que apunta el parámetro (p. ej. `lista.add(...)`) sí es visible para el llamador, pero **reasignar el parámetro formal** dentro del método (p. ej. `miObjeto = unmarshaller.unmarshal(file);` o `parser = factory.newSAXParser();`) solo modifica la copia local de la referencia y **deja intacta (normalmente `null`) la variable del llamador**. El método debe retornar el objeto creado o asignarlo a un atributo de instancia (`this.campo`).
   - Fuente: [Oracle JLS SE 21 — §8.4.1 Formal Parameters](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.1)

9. **Propiedades del sistema (`System.getProperty`) y `System.lineSeparator()`:**
   - Claves estándar documentadas en `java.lang.System.getProperties()`:
     - `file.separator`: Separador de directorios (`\` en Windows, `/` en UNIX/Linux/macOS; preferible `Path.of(...)` o `File.separator`).
     - `line.separator`: Salto de línea del SO (`\r\n` en Windows, `\n` en UNIX); desde Java 7 es preferible **`System.lineSeparator()`** porque devuelve el valor cacheado directamente sin búsqueda en `Properties`.
     - `user.home`: Carpeta personal del usuario.
     - `user.dir`: Directorio de trabajo actual de la JVM (base de todas las rutas relativas).
   - Fuente: [Oracle JDK 21 Javadoc — `System`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html)
