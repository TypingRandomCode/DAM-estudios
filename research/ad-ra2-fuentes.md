# Fuentes Primarias Verificadas — Acceso a Datos RA-2 (JDBC, MariaDB, H2, HikariCP) y Complemento (DAO, Docker y Java Base)

> **Propósito:** Documento de referencia técnica verificado contra fuentes primarias oficiales (Oracle Java SE 21 Javadoc & JLS, Especificación JDBC 4.2/4.3 — JSR 221, MariaDB Server & Connector/J Docs, H2 Database Docs, HikariCP GitHub, SLF4J Docs, Docker Official MariaDB Image, Core J2EE Patterns y Martin Fowler PoEAA) para fundamentar los apuntes de **RA-2 (Manejo de conectores / JDBC)** y el **Complemento (Patrón DAO, Docker MariaDB y tipos Java base para JDBC)**.
>
> **Resumen rápido de versiones verificadas:**
> - **JDK LTS / JDBC de referencia:** Java SE 21 (**JDBC 4.3**, JSR 221; soporte `java.time` desde JDBC 4.2 / Java 8).
> - **MariaDB Server:** `mariadb:10.11` (serie **LTS** con mantenimiento hasta el **16 de febrero de 2028**).
> - **MariaDB Connector/J (`org.mariadb.jdbc:mariadb-java-client`):**
>   - Rama **3.5.x** (compatibilidad Java 8+): **`3.5.11`** (`sslMode=disable` por defecto).
>   - Rama **4.0.x** (estándar actual, publicada en oct. 2026, requiere **Java 17+**): **`4.0.0`** — **cambio rompedor (`CONJ-1321`)**: `sslMode` pasa a ser **`verify-full` por defecto** (requiere `sslMode=disable` o `sslMode=allow` contra contenedores locales `mariadb:10.11` sin TLS).
> - **H2 Database (`com.h2database:h2`):** **`2.6.260`** (última estable; serie 2.x usa almacenamiento MVStore `.mv.db`).
> - **HikariCP (`com.zaxxer:HikariCP`):** **`7.1.0`** (publicada jun. 2026, requiere **Java 11+**, mejoras para Virtual Threads; línea previa `6.3.0` también Java 11+).
> - **SLF4J Simple (`org.slf4j:slf4j-simple`):** **`2.0.20`** (publicada sep. 2026, requiere Java 8+, descubrimiento mediante `ServiceLoader`).

---

## PARTE A — JDBC Core, Drivers, Versiones y Deprecaciones

### 1. JDBC API (Java SE 21 / JDBC 4.3 — JSR 221)

#### 1.1 Eliminación del puente JDBC-ODBC (Driver Tipo 1) en JDK 8
- El puente **JDBC-ODBC** (`sun.jdbc.odbc.JdbcOdbcDriver`, driver de Tipo 1) era una solución transitoria no soportada para producción y fue **eliminado definitivamente en Java SE 8** (no existe en Java 8 ni en Java 21).
- En la actualidad las aplicaciones Java emplean **drivers Tipo 4** (100 % Java puro, protocolo nativo del SGBD sobre TCP/IP, como MariaDB Connector/J o H2).
- **Fuentes:** [Oracle Java SE — JDBC Overview & Removal of JDBC-ODBC Bridge](https://docs.oracle.com/javase/8/docs/technotes/guides/jdbc/bridge.html) | [JCP JSR 221 (JDBC 4.3 Specification)](https://jcp.org/en/jsr/detail?id=221)

#### 1.2 Carga automática de drivers vía `ServiceLoader` (desde JDBC 4.0)
- Desde **JDBC 4.0** (Java 6) ya **no es necesario** invocar `Class.forName("org.mariadb.jdbc.Driver")` para registrar un driver.
- Al inicializarse `java.sql.DriverManager` (p. ej., en la primera llamada a `DriverManager.getConnection(...)`), utiliza `java.util.ServiceLoader` para localizar todos los JAR del *classpath* que incluyan el fichero SPI:
  - **`META-INF/services/java.sql.Driver`** (contiene el nombre cualificado de la clase que implementa `java.sql.Driver`).
- **Fuente:** [Oracle Java SE 21 Javadoc — `java.sql.DriverManager`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/DriverManager.html)

#### 1.3 `DriverManager` frente a `javax.sql.DataSource` (Connection Pooling)
- **`java.sql.DriverManager`:** Clase estática clásica; cada llamada a `getConnection(...)` abre una conexión TCP/autenticación nueva con el SGBD y `close()` la destruye físicamente. Útil para scripts, pruebas puntuales y aprendizaje inicial.
- **`javax.sql.DataSource`:** Interfaz preferida por la especificación JDBC para aplicaciones reales. Desacopla la obtención de conexiones de la configuración concreta y permite **pools de conexiones** (como HikariCP) y transacciones distribuidas sin cambiar el código cliente.
- **Fuente:** [Oracle Java SE 21 Javadoc — `javax.sql.DataSource`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/javax/sql/DataSource.html)

#### 1.4 `Statement`, `PreparedStatement` y `CallableStatement`
- **`Statement`:** Ejecuta SQL estático sin parámetros. Concatenar entradas del usuario en un `Statement` abre vulnerabilidades críticas de **inyección SQL**.
  - Fuente: [Oracle Java SE 21 Javadoc — `java.sql.Statement`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Statement.html)
- **`PreparedStatement`:** Precompila la plantilla SQL separando estructura y datos, evitando la inyección SQL.
  - Los marcadores de posición `?` están **indexados desde 1** (`1, 2, 3...`, nunca desde `0`).
  - **Regla fundamental de los `?`:** Solo sustituyen **valores literales** (expresiones en `WHERE`, `VALUES`, `SET`, `LIMIT`, etc.). **Nunca** pueden sustituir identificadores SQL (nombres de tablas, columnas, esquemas) ni palabras clave (`ASC`/`DESC`); si se necesitan dinámicamente, deben validarse contra una **lista blanca (*allowlist*)** en Java.
  - Fuente: [Oracle Java SE 21 Javadoc — `java.sql.PreparedStatement`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/PreparedStatement.html)
- **`CallableStatement`:** Subinterfaz de `PreparedStatement` para invocar procedimientos almacenados y funciones mediante la sintaxis de escape JDBC estándar:
  - Procedimiento: `"{call nombre_proc(?, ?)}"`
  - Función (con valor de retorno): `"{? = call nombre_func(?)}"`
  - Parámetros **`IN`**: se asignan con `setXxx(index, val)`.
  - Parámetros **`OUT`** (y el valor de retorno `? =`): **deben registrarse antes de `execute()`** con `registerOutParameter(index, Types.XXX)` (o `SQLType`) y leerse después con `getXxx(index)` / `getObject(index, Tipo.class)`.
  - Parámetros **`INOUT`**: se asignan con `setXxx(...)` **y** se registran con `registerOutParameter(...)` antes de `execute()`.
  - Fuente: [Oracle Java SE 21 Javadoc — `java.sql.CallableStatement`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/CallableStatement.html)

#### 1.5 `ResultSet`: tipos, concurrencia, contrato exacto de `wasNull()` y `getObject` tipado
- **Tipos de desplazamiento (*scrollability*):**
  - `ResultSet.TYPE_FORWARD_ONLY` (por defecto): el cursor solo avanza (`next()`).
  - `ResultSet.TYPE_SCROLL_INSENSITIVE`: desplazable (`previous()`, `first()`, `last()`, `absolute(n)`, `relative(n)`), no refleja cambios posteriores de otras transacciones.
  - `ResultSet.TYPE_SCROLL_SENSITIVE`: desplazable y sensible a cambios en los datos subyacentes (soporte dependiente del SGBD/driver).
- **Modos de concurrencia:**
  - `ResultSet.CONCUR_READ_ONLY` (por defecto): solo lectura.
  - `ResultSet.CONCUR_UPDATABLE`: permite modificar/insertar/borrar filas a través del propio cursor (`updateXxx` + `updateRow`, `moveToInsertRow` + `insertRow`, `deleteRow`).
- **Contrato exacto de `ResultSet.wasNull()`:**
  - Informa si **la última columna leída** contenía SQL `NULL`.
  - **Errata/trampa clásica:** Llamar a `wasNull()` **antes** de invocar un `getXxx()` es **inválido** (consulta el estado de la lectura previa o no inicializada). Debe leerse primero la columna (p. ej. `int v = rs.getInt("col");`, que devuelve `0` para `NULL`) y **a continuación** comprobar `if (rs.wasNull())`.
- **`getObject(col, Class<T>)` (JDBC 4.2+):**
  - Permite obtener tipos envoltorio anulables y tipos modernos `java.time` directamente, devolviendo `null` de forma natural sin necesidad de `wasNull()`:
    - `rs.getObject("col", Integer.class)` → devuelve `Integer` o `null`.
    - `rs.getObject("fecha", LocalDate.class)` → mapea SQL `DATE`.
    - `rs.getObject("creado_en", LocalDateTime.class)` → mapea SQL `TIMESTAMP`.
- **Fuente:** [Oracle Java SE 21 Javadoc — `java.sql.ResultSet`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/ResultSet.html) | [`ResultSet.wasNull()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/ResultSet.html#wasNull())

#### 1.6 Claves autogeneradas: `Statement.RETURN_GENERATED_KEYS`
- **Nombre exacto de la constante:** **`Statement.RETURN_GENERATED_KEYS`** (en singular **`RETURN`**, **NO** `RETURNS_GENERATED_KEYS` — errata frecuente en exámenes y apuntes).
- Se pasa a `conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)` o `stmt.executeUpdate(sql, Statement.RETURN_GENERATED_KEYS)` y tras el `INSERT` se recupera un `ResultSet` mediante `stmt.getGeneratedKeys()` (que debe cerrarse con `try-with-resources`).
- **Fuente:** [Oracle Java SE 21 Javadoc — `Statement.RETURN_GENERATED_KEYS`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Statement.html#RETURN_GENERATED_KEYS)

#### 1.7 `DatabaseMetaData`: inspección del catálogo y claves foráneas
Obtenido con `conn.getMetaData()`, sus métodos de consulta devuelven un `ResultSet`:
- `getTables(catalog, schemaPattern, tableNamePattern, types)`: lista tablas/vistas (p. ej. `new String[]{"TABLE"}`).
- `getColumns(catalog, schemaPattern, tableNamePattern, columnNamePattern)`: columnas, tipos, tamaños, nulabilidad.
- `getPrimaryKeys(catalog, schema, table)`: columnas que forman la clave primaria de `table`.
- **Distinción crítica entre `getImportedKeys` y `getExportedKeys`:**
  - **`getImportedKeys(catalog, schema, table)`:** Claves primarias de **otras tablas** referenciadas por las claves foráneas que **esta tabla (`table`) importa/declara** (las FKs salientes de `table`, i.e., sus tablas padre).
  - **`getExportedKeys(catalog, schema, table)`:** Claves foráneas en **otras tablas (hijas)** que referencian a la clave primaria de **esta tabla (`table`)** (las relaciones entrantes hacia `table`).
- **Fuente:** [Oracle Java SE 21 Javadoc — `java.sql.DatabaseMetaData`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/DatabaseMetaData.html)

#### 1.8 Jerarquía de `SQLException` y regla de multi-catch (JLS §14.20)
- `java.sql.SQLException` (excepción comprobada/*checked*, implementa `Iterable<Throwable>`) expone `getMessage()`, `getSQLState()` (código estándar XOPEN / SQL:2003 de 5 caracteres), `getErrorCode()` (código entero propietario del SGBD) y `getNextException()`.
- **Subclases estándar principales (JDBC 4.0+):**
  - `SQLNonTransientException` (reintentar la misma operación seguirá fallando sin corregir la causa):
    - `SQLIntegrityConstraintViolationException` (SQLState clase `23`: PK/UNIQUE duplicada, FK, NOT NULL, CHECK).
    - `SQLSyntaxErrorException` (SQLState clase `42`: error de sintaxis, tabla/columna desconocida, argumentos incorrectos).
    - `SQLInvalidAuthorizationSpecException` (SQLState clase `28`: credenciales/autorización inválidas).
    - `SQLNonTransientConnectionException` (SQLState clase `08`: error de conexión no recuperable).
    - `SQLDataException` (SQLState clase `22`: desbordamiento, formato de dato inválido, división por cero).
  - `SQLTransientException` (reintentar podría tener éxito: *deadlocks*, *timeouts*, caídas temporales).
  - `BatchUpdateException` (subclase directa de `SQLException`; añade `getUpdateCounts()` / `getLargeUpdateCounts()` para conocer qué sentencias del lote se ejecutaron).
- **Regla de compilación Java multi-catch (JLS §14.20):** En un bloque `catch (A | B e)`, **ninguna alternativa puede ser subclase o superclase de otra**. Por ejemplo, `catch (SQLIntegrityConstraintViolationException | SQLException e)` **no compila** porque la primera hereda de `SQLException`. Deben capturarse en bloques `catch` separados (de la más específica a la más general) o unir únicamente excepciones hermanas sin relación de herencia.
- **Fuentes:** [Oracle Java SE 21 Javadoc — `SQLException`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/SQLException.html) | [`SQLNonTransientException`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/SQLNonTransientException.html) | [`BatchUpdateException`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/BatchUpdateException.html) | [Java Language Specification SE 21 §14.20](https://docs.oracle.com/en/java/javase/21/docs/specs/jls/jls-14.html#jls-14.20)

#### 1.9 Ciclo de vida de recursos (`AutoCloseable`) y fuga oculta en `try-with-resources`
- `Connection`, `Statement` (`PreparedStatement`, `CallableStatement`) y `ResultSet` implementan `AutoCloseable` y se cierran en **orden inverso a su declaración** en un bloque `try-with-resources` (JLS §14.20.3).
- Según el contrato JDBC de `Statement.close()`, cerrar un `Statement` cierra automáticamente su `ResultSet` actual si hubiera alguno abierto (aun así, es buena práctica declarar explícitamente `ResultSet` en su propio `try-with-resources`).
- **Trampa crítica de fuga de conexiones:**
  ```java
  // INCORRECTO: ¡FUGA DE CONEXIÓN!
  try (Statement st = conexion.abrir().createStatement()) { ... }
  ```
  El compilador solo genera llamadas a `.close()` para los recursos **declarados como variables** en la cabecera del `try(...)`. La `Connection` devuelta por `conexion.abrir()` es una expresión intermedia **anónima**: jamás se cierra y se filtra (*connection leak*).
  ```java
  // CORRECTO: declarar ambos recursos por separado
  try (Connection con = conexion.abrir();
       Statement st = con.createStatement()) { ... }
  ```
- **Fuente:** [Java Language Specification SE 21 §14.20.3 — `try-with-resources`](https://docs.oracle.com/en/java/javase/21/docs/specs/jls/jls-14.html#jls-14.20)

---

### 2. MariaDB 10.11 y MariaDB Connector/J (3.5.x vs 4.x)

#### 2.1 Versiones reales publicadas y discrepancias / cambios críticos en Connector/J

| Artefacto Maven | Última versión estable verificada | Requisitos JVM / Notas críticas |
|---|---|---|
| `org.mariadb.jdbc:mariadb-java-client` (rama 3.5) | **`3.5.11`** | Java 8+. `sslMode` por defecto: **`disable`**. Ideal si el curso/guía asume conexión local sin TLS por defecto. |
| `org.mariadb.jdbc:mariadb-java-client` (rama 4.0) | **`4.0.0`** (oct. 2026) | Requiere **Java 17+**. Cambio rompedor **`CONJ-1321`**: `sslMode` pasa a **`verify-full` por defecto**. |
| `com.h2database:h2` | **`2.6.260`** | Serie 2.x (2.3.232 → 2.4.240 → 2.5.252 → 2.6.260). Motor MVStore (`.mv.db`). |
| `com.zaxxer:HikariCP` | **`7.1.0`** (jun. 2026) | Requiere **Java 11+** (`6.3.0` también Java 11+). `7.1.0` optimiza `ConcurrentBag` para Virtual Threads. |
| `org.slf4j:slf4j-simple` | **`2.0.20`** (sep. 2026) | Java 8+. Descubrimiento vía `ServiceLoader`. |
| Imagen Docker `mariadb:10.11` | **`10.11` LTS** | Mantenimiento LTS hasta **16 feb. 2028**. Soporta `utf8mb4_spanish_ci` (ID 231). |

- **Aviso sobre `sslMode` en Connector/J 4.0 vs 3.5.x:**
  - Si un material docente de 2024–2025 usa Connector/J **3.5.x**, conectar a `jdbc:mariadb://localhost:3306/cineverso` contra un contenedor local `mariadb:10.11` sin certificados funciona sin parámetros extra porque `sslMode=disable` es el valor por defecto.
  - Si se actualiza a **Connector/J 4.0.0**, el valor por defecto pasa a **`sslMode=verify-full`** (`CONJ-1321`). El TLS sin configuración (*zero-config TLS*, `deferCertificateValidation=true`) solo funciona con **MariaDB Server 11.4+**, por lo que contra **`mariadb:10.11`** en local sin TLS fallará salvo que se añada explícitamente **`?sslMode=disable`** (o el nuevo modo de transición **`?sslMode=allow`** de `CONJ-1386`).
- **`permitMysqlScheme`:** Desde Connector/J 3.0+, el driver solo acepta URLs `jdbc:mariadb://` por defecto (para poder coexistir en el *classpath* con MySQL Connector/J). Si una app legada usa `jdbc:mysql://...` con el driver de MariaDB, exige añadir `?permitMysqlScheme`. La práctica recomendada es usar siempre el prefijo **`jdbc:mariadb://`**.
- **`useBulkStmtsForInserts` y Error `1295` en lotes `INSERT ... SELECT`:**
  - Introducida en Connector/J **3.2.0** con valor por defecto **`true`**, optimiza lotes (`addBatch()`/`executeBatch()`) de sentencias `INSERT` usando el protocolo binario masivo `COM_STMT_BULK` de MariaDB.
  - **Problema conocido:** Si se ejecuta en *batch* un `INSERT INTO ... SELECT ...` parametrizado, el servidor MariaDB puede rechazar el paquete binario con **Error `1295` (`HY000`): `This command is not supported in the prepared statement protocol yet`** (`ER_UNSUPPORTED_PS`).
  - **Solución:** Añadir **`useBulkStmtsForInserts=false`** a la URL JDBC o ejecutar la sentencia fuera de *batch*.
- **Fuentes:** [MariaDB Connector/J GitHub](https://github.com/mariadb-corporation/mariadb-connector-j) | [MariaDB Connector/J 4.0.0 Release Notes](https://mariadb.com/kb/en/connector-j-4-0-0-release-notes/) | [MariaDB Connector/J 4.0.0 Changelog](https://mariadb.com/kb/en/connector-j-4-0-0-changelog/) | [H2 Releases GitHub](https://github.com/h2database/h2database/releases) | [HikariCP CHANGES GitHub](https://github.com/brettwooldridge/HikariCP/blob/dev/CHANGES) | [SLF4J News & Releases](https://www.slf4j.org/news.html)

#### 2.2 Tabla de códigos de error y `SQLState` de MariaDB 10.11 (referencia CineVerso)

| Código MariaDB | Constante simbólica | `SQLState` | Subclase JDBC habitual | Significado y causa principal |
|---:|---|---|---|---|
| **`1005`** | `ER_CANT_CREATE_TABLE` | `HY000` | `SQLException` | No se puede crear la tabla (habitualmente **`errno: 150`**: FK mal formada por tipos/signos distintos o columna padre no indexada). |
| **`1044`** | `ER_DBACCESS_DENIED_ERROR` | `42000` | `SQLSyntaxErrorException` | Acceso denegado al usuario para esa base de datos (faltan `GRANT` sobre el esquema). |
| **`1045`** | `ER_ACCESS_DENIED_ERROR` | `28000` | `SQLInvalidAuthorizationSpecException` | Autenticación fallida (contraseña incorrecta, usuario inexistente o host `'localhost'` vs `'%'` no permitido). |
| **`1048`** | `ER_BAD_NULL_ERROR` | `23000` | `SQLIntegrityConstraintViolationException` | `Column '...' cannot be null` (violación de restricción `NOT NULL`). |
| **`1049`** | `ER_BAD_DB_ERROR` | `42000` | `SQLSyntaxErrorException` | `Unknown database '...'` (BD no creada, errata o mayúsculas/minúsculas en Linux). |
| **`1062`** | `ER_DUP_ENTRY` | `23000` | `SQLIntegrityConstraintViolationException` | `Duplicate entry '...' for key '...'` (violación de `PRIMARY KEY` o `UNIQUE`). |
| **`1064`** | `ER_PARSE_ERROR` | `42000` | `SQLSyntaxErrorException` | Error de sintaxis SQL (incluye enviar `DELIMITER //` desde JDBC). |
| **`1146`** | `ER_NO_SUCH_TABLE` | `42S02` | `SQLSyntaxErrorException` | `Table '...' doesn't exist` (tabla inexistente o sensibilidad a mayúsculas). |
| **`1295`** | `ER_UNSUPPORTED_PS` | `HY000` | `SQLException` | Comando no soportado en el protocolo de sentencias preparadas/bulk (p. ej. `INSERT ... SELECT` en batch con `useBulkStmtsForInserts=true`). |
| **`1318`** | `ER_SP_WRONG_NO_OF_ARGS` | `42000` | `SQLSyntaxErrorException` | Número incorrecto de argumentos al llamar a una `FUNCTION` o `PROCEDURE`. |
| **`1451`** | `ER_ROW_IS_REFERENCED_2` | `23000` | `SQLIntegrityConstraintViolationException` | No se puede borrar/actualizar fila **padre** porque existen filas hijas referenciándola (FK sin `CASCADE`). |
| **`1452`** | `ER_NO_REFERENCED_ROW_2` | `23000` | `SQLIntegrityConstraintViolationException` | No se puede insertar/actualizar fila **hija** porque el valor de la FK no existe en la tabla padre. |
| **`4025`** | `ER_CONSTRAINT_FAILED` | `23000` | `SQLIntegrityConstraintViolationException` | Fallo de restricción **`CHECK`** (aplicada realmente en MariaDB desde la versión **10.2**, incluido `json_valid()` en columnas `JSON`). |

- **Fuente:** [MariaDB Knowledge Base — MariaDB Error Codes](https://mariadb.com/kb/en/mariadb-error-codes/)

#### 2.3 Comportamiento de MariaDB InnoDB: transacciones, bloqueos, rutinas y sensibilidad a mayúsculas
- **Commit implícito por sentencias DDL:**
  - En MariaDB/InnoDB, ejecutar sentencias DDL (`CREATE TABLE`, `DROP TABLE`, `ALTER TABLE`, `TRUNCATE TABLE`, `RENAME TABLE`, `CREATE/DROP INDEX`), gestión de usuarios (`GRANT`, `CREATE USER`) o control de bloqueos (`LOCK TABLES`) dentro de una transacción provoca un **commit implícito** previo de todo lo pendiente, **incluso si la propia sentencia DDL falla después**. Por tanto, un `ROLLBACK` posterior **no deshace** los `INSERT`/`UPDATE`/`DELETE` previos al DDL.
  - Fuente: [MariaDB KB — SQL Statements Causing an Implicit Commit](https://mariadb.com/kb/en/sql-statements-causing-an-implicit-commit/)
- **Huecos (*gaps*) en `AUTO_INCREMENT` tras `ROLLBACK` o inserciones fallidas:**
  - El contador `AUTO_INCREMENT` de InnoDB **no se revierte al hacer `ROLLBACK`** (ni tras un `INSERT` que falle por `UNIQUE`/`CHECK`/`FK`) para evitar bloqueos largos entre transacciones concurrentes. Los huecos en los IDs son comportamiento normal y esperado.
  - Controlado por `innodb_autoinc_lock_mode`: `0` (tradicional, bloqueo de tabla), `1` (consecutivo, **por defecto** en MariaDB: mutex ligero para *simple inserts* y bloqueo de tabla para *bulk inserts*), `2` (intercalado, sin bloqueo de tabla, recomendado en replicación basada en filas / Galera).
  - Fuente: [MariaDB KB — AUTO_INCREMENT Handling in InnoDB](https://mariadb.com/kb/en/auto_increment-handling-in-innodb/)
- **Niveles de aislamiento, anomalías SQL estándar y MVCC vs `SELECT ... FOR UPDATE`:**
  - Nivel de aislamiento por defecto de InnoDB: **`REPEATABLE READ`**.

  | Nivel de aislamiento (SQL estándar) | Lectura sucia (*Dirty Read*) | Lectura no repetible (*Non-Repeatable Read*) | Lectura fantasma (*Phantom Read*) |
  |---|---|---|---|
  | `READ UNCOMMITTED` | Posible | Posible | Posible |
  | `READ COMMITTED` | Evitada | Posible | Posible |
  | **`REPEATABLE READ` (defecto InnoDB)** | Evitada | Evitada | Posible según estándar SQL; **mitigada en InnoDB** mediante MVCC + *next-key locks* |
  | `SERIALIZABLE` | Evitada | Evitada | Evitada |

  - **Lectura consistente (*consistent non-locking read* — MVCC):** Un `SELECT` normal en `REPEATABLE READ` lee una instantánea (*snapshot*) creada en la primera lectura de la transacción, sin bloquear escrituras concurrentes.
  - **Lectura con bloqueo (*locking read* — `SELECT ... FOR UPDATE`):** Lee la **última versión confirmada** (*current read*) y coloca **bloqueos exclusivos (*next-key locks*)** sobre las filas leídas hasta `COMMIT` o `ROLLBACK`, impidiendo condiciones de carrera (*lost updates*, p. ej., venta concurrente de las últimas entradas de una sesión en CineVerso).
- **Procedimientos almacenados: `DELIMITER` y `mysql.proc` vs `INFORMATION_SCHEMA.ROUTINES`:**
  - **`DELIMITER //` es un comando exclusivo del cliente CLI (`mariadb` / `mysql`)**, **NO es SQL válido**. El servidor MariaDB desconoce `DELIMITER`; enviarlo mediante `Statement.execute(...)` desde JDBC provoca siempre **Error `1064`** (sintaxis). Desde JDBC se envía directamente la sentencia `CREATE PROCEDURE ... BEGIN ... END` sin `DELIMITER`.
  - **`mysql.proc` vs `INFORMATION_SCHEMA.ROUTINES`:** En **MariaDB 10.11**, la tabla de sistema `mysql.proc` **sigue existiendo** (a diferencia de MySQL 8.0, que la eliminó al migrar a su diccionario de datos transaccional). Sin embargo, para consultar metadatos de procedimientos y funciones de forma estándar y portable se debe utilizar **`INFORMATION_SCHEMA.ROUTINES`**.
- **`lower_case_table_names` en contenedores Docker Linux:**
  - En Linux, el sistema de ficheros es sensible a mayúsculas y el valor por defecto de `lower_case_table_names` es **`0`**. Por ello, los nombres de bases de datos y tablas se comparan distinguiendo mayúsculas y minúsculas: **`cineverso` ≠ `CINEVERSO`** (conectarse a `CINEVERSO` cuando se creó `cineverso` produce **Error `1049`: `Unknown database`**).

---

### 3. Base de Datos Embebida H2 y Pool de Conexiones HikariCP

#### 3.1 Modos de conexión de H2 Database
- **Modo embebido persistente en fichero:**
  - URL relativa o explícita: `jdbc:h2:./datos/cineverso` o `jdbc:h2:file:./datos/cineverso` (o `jdbc:h2:~/test`).
  - Almacena los datos en disco en formato **MVStore** añadiendo la extensión **`.mv.db`** (p. ej. `./datos/cineverso.mv.db`).
  - Un único proceso JVM mantiene el bloqueo del fichero; intentar abrirlo simultáneamente desde otro proceso produce error de fichero bloqueado.
- **Modo en memoria (*in-memory*):**
  - **Con nombre (compartida dentro de la misma JVM):** `jdbc:h2:mem:testdb`.
  - **Sin nombre (privada de una sola conexión):** `jdbc:h2:mem:` (cada nueva conexión crea una BD vacía distinta).
  - **Trampa clásica y `DB_CLOSE_DELAY=-1`:** Por defecto (`DB_CLOSE_DELAY=0`), H2 **cierra y destruye por completo la BD en memoria en cuanto se cierra la última conexión activa**. En tests o apps que abren/cierran conexiones sucesivas, se debe añadir **`;DB_CLOSE_DELAY=-1`** (`jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1`) para mantenerla viva mientras viva la JVM (aunque sigue siendo volátil al terminar la JVM; puede cerrarse explícitamente con la sentencia SQL `SHUTDOWN`).
- **Fuente:** [H2 Database Official Documentation — Features & Database URL Overview](http://www.h2database.com/html/features.html)

#### 3.2 HikariCP (`HikariConfig` y `HikariDataSource`)
- **Un único pool por aplicación (y por base de datos):** `HikariDataSource` (que implementa `javax.sql.DataSource` y `Closeable`) debe instanciarse **una sola vez** al arrancar la aplicación (o como recurso compartido de ciclo de vida largo) y cerrarse al finalizar el programa (`ds.close()`). Crear un `HikariDataSource` por petición destruye el propósito del pooling y agota conexiones/hilos.
- **Semántica de `Connection.close()` en un pool:** Cuando se obtiene una conexión con `ds.getConnection()` dentro de un `try-with-resources`, invocar `close()` **no cierra el socket TCP con MariaDB**, sino que **devuelve la conexión física al pool** (mediante el proxy de HikariCP) para reutilizarla en milisegundos.
- **`leakDetectionThreshold`:**
  - Tiempo máximo (en **milisegundos**) que una conexión puede permanecer prestada fuera del pool antes de que HikariCP registre un aviso (`Apparent connection leak detected`) con el *stack trace* exacto del punto donde se solicitó `getConnection()`.
  - **Por defecto:** `0` (desactivado). **Valor mínimo aceptado para activarlo:** **`2000`** ms (2 segundos). Debe configurarse por encima de la duración legítima de la consulta más lenta para evitar falsos positivos.
- **Fuentes:** [HikariCP Official Repository & Documentation (GitHub)](https://github.com/brettwooldridge/HikariCP) | [HikariCP CHANGES](https://github.com/brettwooldridge/HikariCP/blob/dev/CHANGES)

---

## PARTE B — Complemento (Patrón DAO, Docker MariaDB y Java Base para JDBC)

### 4. Patrón DAO (*Data Access Object*)

#### 4.1 Definición y componentes (Core J2EE Patterns y guía de referencia)
Documentado originalmente como patrón de la capa de integración en *Core J2EE Patterns* (Oracle/Sun) y desarrollado en guías modernas (incluyendo el artículo de referencia del temario [*DAO Design Pattern: The Complete Guide*](https://devcookies.medium.com/dao-design-pattern-the-complete-guide-f8246f227091) de Dev Cookies en Medium), el patrón DAO abstrae y encapsula todo el acceso a la fuente de datos separando la lógica de negocio de la lógica de persistencia.
- **Componentes principales:**
  1. **Modelo / Entidad / `record` / DTO:** Clase ligera de datos (POJO o Java `record`) que representa una entidad del dominio sin lógica SQL.
  2. **Interfaz DAO (`PeliculaDAO`):** Define el contrato CRUD y las consultas necesarias (`insertar`, `buscarPorId`, `listarTodas`, `actualizar`, `eliminar`) sin exponer JDBC ni SQL en su firma pública.
  3. **Implementación concreta DAO (`PeliculaDAOJdbc`):** Implementa la interfaz traduciendo operaciones Java a consultas `PreparedStatement` y mapeando `ResultSet` a objetos del modelo.
  4. **Inyección de `Connection` o `DataSource`:** Mecanismo por el cual el DAO recibe el recurso de conexión sin instanciarlo internamente de forma acoplada.
- **Beneficios principales:** Desacoplamiento entre dominio y persistencia, principio de responsabilidad única (SRP), facilidad para cambiar de motor/tecnología (p. ej. MariaDB ↔ H2 ↔ memoria) y **alta testabilidad** (sustituir el DAO por un *mock* o implementación en memoria en tests unitarios).

#### 4.2 Por qué inyectar `Connection` en el constructor habilita transacciones multi-DAO
- En JDBC, los límites transaccionales (`setAutoCommit(false)`, `commit()`, `rollback()`) pertenecen al objeto **`Connection`**.
- Si cada método de un DAO abriese y cerrase su propia `Connection` interna, sería **imposible** ejecutar de forma atómica una operación que involucre dos DAOs distintos (por ejemplo, `EntradaDAO.insertar(...)` + `SesionDAO.descontarPlazas(...)`): cada DAO correría en una transacción independiente y un fallo en el segundo no revertiría el primero.
- Al **inyectar la misma `Connection`** en el constructor de ambos DAOs (gestionada por la capa de servicio o el bloque transaccional), ambos ejecutan sus sentencias dentro de la **misma transacción JDBC**, permitiendo un único `commit()` o `rollback()` atómico.

#### 4.3 Comparativa: DAO frente a Repository y Active Record

| Dimensión | DAO (*Data Access Object*) | Repository (DDD / Fowler PoEAA) | Active Record (Fowler PoEAA) |
|---|---|---|---|
| **Origen de referencia** | Core J2EE Patterns (Oracle/Sun) | Martin Fowler PoEAA / Domain-Driven Design | Martin Fowler PoEAA |
| **Nivel de abstracción** | Cercano a la tabla / almacenamiento (CRUD orientado a tablas) | Cercano al dominio: simula una **colección en memoria** de agregados del dominio | La propia clase entidad envuelve una fila y sabe persistirse (`pelicula.save()`) |
| **Acoplamiento con BD** | Aísla SQL del negocio, pero suele mapear 1:1 con tablas | Máxima independencia de persistencia (*Persistence Ignorance*) | Alto: mezcla datos, lógica de negocio y persistencia en la misma clase |
| **Relación entre patrones** | Puede actuar como capa inferior usada por un Repository | Puede delegar internamente en uno o varios DAOs / ORM | Alternativa más simple para CRUD rápido (Rails ActiveRecord, Django ORM) |

- **Fuentes:** [Core J2EE Patterns — Data Access Object](https://www.corej2eepatterns.com/DataAccessObject.htm) | [Martin Fowler PoEAA — Repository](https://martinfowler.com/eaaCatalog/repository.html) | [Martin Fowler PoEAA — Active Record](https://martinfowler.com/eaaCatalog/activeRecord.html) | [Dev Cookies (Medium) — DAO Design Pattern: The Complete Guide](https://devcookies.medium.com/dao-design-pattern-the-complete-guide-f8246f227091)

---

### 5. Docker + Imagen Oficial de MariaDB (`mariadb:10.11`)

#### 5.1 Variables, volúmenes y parámetros del servidor
- **`MARIADB_ROOT_PASSWORD`:** Variable de entorno obligatoria (salvo configuración sin contraseña) para fijar la clave de `root` durante la inicialización inicial del contenedor (preferida frente al alias heredado `MYSQL_ROOT_PASSWORD`).
- **Volumen persistente `/var/lib/mysql`:** Ruta interna donde MariaDB guarda todas las bases de datos y *tablespaces*. Montar un volumen nombrado (`-v datos_mariadb:/var/lib/mysql`) garantiza que los datos sobrevivan al recrear o eliminar el contenedor.
- **Codificación y colación de servidor:** Pasar como argumentos al comando del contenedor `--character-set-server=utf8mb4 --collation-server=utf8mb4_spanish_ci` garantiza soporte Unicode completo (emojis, acentos, ñ) y ordenación española estándar en MariaDB 10.11.
- **`--restart unless-stopped`:** Política de reinicio de Docker que relanza automáticamente el contenedor tras reinicios del equipo o fallos, salvo que el usuario lo detenga explícitamente con `docker stop`.
- **Inicialización automática:** Scripts `.sql` o `.sh` montados en `/docker-entrypoint-initdb.d/` se ejecutan automáticamente solo cuando `/var/lib/mysql` está vacío (primera creación del volumen).

#### 5.2 Red *bridge* de Docker: `'usuario'@'%'` frente a `'usuario'@'localhost'`
- En el sistema de privilegios de MariaDB, `'user'@'localhost'` aplica a conexiones locales vía **Unix domain socket** dentro del propio contenedor.
- Cuando un cliente Java en el **equipo anfitrión (*host*)** se conecta al puerto publicado (`-p 3306:3306`) o desde **otro contenedor** en la red *bridge*, el tráfico llega por **TCP/IP** desde la IP de la pasarela *bridge* (p. ej. `172.17.0.1`), no desde el socket local.
- Por tanto, los usuarios destinados a conectarse desde fuera del contenedor deben crearse con comodín de host **`'usuario'@'%'`** (o la subred concreta). Si solo existe `'usuario'@'localhost'`, MariaDB rechaza la conexión con **Error `1045` (`28000`)**. Además, desde la CLI del anfitrión conviene usar `-h 127.0.0.1` en lugar de `-h localhost` para forzar TCP/IP en vez de buscar un socket Unix local inexistente.

#### 5.3 Copias de seguridad con `mariadb-dump`: `--databases` frente a `--all-databases`
- **`mariadb-dump --databases cineverso` (recomendado para backups de aplicación):** Exporta únicamente las bases de datos indicadas (incluyendo `CREATE DATABASE` y `USE`), sin tocar tablas internas del servidor. Se puede restaurar de forma limpia en cualquier contenedor nuevo o existente.
- **Por qué evitar `--all-databases` en restauraciones de contenedores de aplicación:** `--all-databases` incluye el esquema de sistema **`mysql`** (usuarios, privilegios globales, plugins, tablas internas). Restaurarlo sobre un contenedor MariaDB ya inicializado (o de versión distinta) suele provocar colisiones de cuentas `root`, sobreescritura de permisos del contenedor o advertencias/errores sobre tablas del sistema. (`--all-databases` y `--databases` son además opciones mutuamente excluyentes).
- **Fuentes:** [Docker Hub — Official MariaDB Image](https://hub.docker.com/_/mariadb) | [MariaDB KB — `mariadb-dump`](https://mariadb.com/kb/en/mariadb-dump/)

---

### 6. Tipos de Java empleados en JDBC (RA-2)

#### 6.1 `java.util.Properties` (`load()` y la trampa de los espacios finales)
- `Properties.load(InputStream)` / `load(Reader)` elimina espacios en blanco iniciales antes de la clave y alrededor del separador (`=` o `:`), **pero NO recorta los espacios en blanco al final de la línea del valor (*trailing whitespace*)**.
- **Consecuencia práctica en JDBC:** Un espacio accidental al final de `db.url=jdbc:mariadb://localhost:3306/cineverso ` o `db.user=cineverso ` se conserva literalmente dentro del `String` devuelto por `getProperty(...)`, provocando errores de conexión (`1049` o `1045`) difíciles de detectar visualmente.
- **Buena práctica:** Evitar espacios finales en `.properties` (o aplicar `.trim()` al leer propiedades de configuración cuando no se requieran espacios literales; si un espacio final es intencionado, la especificación recomienda `\u0020`).
- **Fuente:** [Oracle Java SE 21 Javadoc — `java.util.Properties`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Properties.html)

#### 6.2 `java.math.BigDecimal` frente a `double`/`float` para dinero (`DECIMAL`)
- `float` y `double` utilizan aritmética binaria de coma flotante IEEE 754, incapaz de representar exactamente fracciones decimales comunes como `0.1` o `0.2` (`0.1 + 0.2 = 0.30000000000000004`).
- Para columnas SQL `DECIMAL(p, s)` / `NUMERIC` (precios de entradas, totales, saldos) debe usarse **`java.math.BigDecimal`** (aritmética decimal exacta e inmutable), leyéndolo con `rs.getBigDecimal(...)` y asignándolo con `ps.setBigDecimal(...)`.
- **Advertencia de constructor:** Instanciar siempre desde `String` (`new BigDecimal("9.50")`) o `BigDecimal.valueOf(9.50)`, **nunca** `new BigDecimal(0.1)` (que hereda la imprecisión binaria exacta del literal `double`).
- **Fuente:** [Oracle Java SE 21 Javadoc — `java.math.BigDecimal`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)

#### 6.3 `java.util.Optional<T>` en métodos de búsqueda DAO
- En métodos como `Optional<Pelicula> buscarPorId(long id)`, devolver `Optional<T>` hace **explícita en la firma** la posibilidad de ausencia del registro (0 filas en el `ResultSet`), obligando al llamador a manejar ambos casos en lugar de arriesgarse a un `NullPointerException` silencioso.
- Operaciones idiomáticas: `Optional.of(entidad)`, `Optional.empty()`, `orElse(...)`, `orElseThrow(() -> new NoSuchElementException(...))` (o `orElseThrow()` sin argumentos desde Java 10), `ifPresent(...)`, `map(...)`.
- **Fuente:** [Oracle Java SE 21 Javadoc — `java.util.Optional`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html)

#### 6.4 `java.time.LocalDate` / `LocalDateTime` frente a `java.sql.Date` / `java.sql.Timestamp`
- Las clases legadas `java.sql.Date` y `java.sql.Timestamp` heredan de `java.util.Date`: son **mutables**, no seguras entre hilos, mezclan fecha/hora con zona horaria del sistema y tienen meses basados en `0` en sus APIs históricas.
- Desde **JDBC 4.2** (Java 8+, JSR 221 + JSR 310), los tipos inmutables de `java.time` se interoperan directamente con los drivers modernos mediante `PreparedStatement.setObject(...)` y `ResultSet.getObject(col, Class<T>)`:
  - SQL `DATE` ↔ `java.time.LocalDate`
  - SQL `TIME` ↔ `java.time.LocalTime`
  - SQL `TIMESTAMP` / `DATETIME` ↔ `java.time.LocalDateTime`
- **Fuentes:** [Oracle Java SE 21 Javadoc — `java.time.LocalDate`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html) | [`java.time.LocalDateTime`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDateTime.html) | [`java.sql.Date`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Date.html)
