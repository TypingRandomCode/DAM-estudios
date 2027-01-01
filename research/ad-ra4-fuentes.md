# Fuentes Primarias Verificadas — Acceso a Datos UT4 / RA-5 (Bases de Datos Documentales Nativas: MongoDB 8.0 + Driver Java 5.x y BaseX 12.4 / XQuery 3.1)

> **Propósito:** Documento de referencia técnica auditado exclusivamente contra **fuentes primarias oficiales** (MongoDB 8.0 Manual, MongoDB Shell `mongosh` Docs, MongoDB Java Sync Driver 5.x Docs / Maven Central, Especificación BSON `bsonspec.org`, Docker Official Image `mongo`, documentación oficial y changelogs de BaseX 10–13, Especificaciones W3C XQuery 3.1 y XQuery Update Facility 1.0, y documentación oficial de eXist-db), junto con la auditoría crítica de los 5 enlaces de Medium incluidos en el temario de **UT4 / RA-5 (Bases de datos documentales y XML nativas)**.
>
> **Resumen rápido de versiones verificadas:**
> - **MongoDB Server:** **`8.0`** (imagen oficial Docker `mongo:8.0`; motor de almacenamiento WiredTiger; shell legacy `mongo` eliminado desde MongoDB `6.0`, sustituido por **`mongosh`**).
> - **MongoDB Java Sync Driver (`org.mongodb:mongodb-driver-sync`):** Versión de aula **`5.15.0`** (verificada en Maven Central, incluye correcciones CVE `2026-129931..33`); **última versión estable verificada de la rama 5.x: `5.17.0`** (`5.16.0` corrige además normalización de URI con *locale* turco y endurecimiento de *class-loading*). Requiere **Java 8+** (compatible con Java 17/21 LTS) y **MongoDB Server ≥ 4.2** (soporte a 4.0 eliminado en `5.5`).
> - **BaseX (`org.basex:basex`):** Versión de aula **`12.4`** (*XML Prague Warmup Edition*, publicada el 28 de mayo de 2026; requiere **Java 17+**, contraseña `admin` aleatoria desde 12.0). Rama mayor posterior: **BaseX `13.0`** (publicada el 30 de octubre de 2026; eleva el requisito a **Java 21+** y **elimina definitivamente la API XML:DB**).
> - **Estándares XML/XQuery:** **W3C XQuery 3.1** (cláusula `group by` y operador `||` heredados de XQuery 3.0) y **W3C XQuery Update Facility 1.0** (PUL atómica y error estático `err:XUST0001`).

---

## PARTE A — MongoDB 8.0, Binarios, Docker, BSON y Validación `$jsonSchema`

### 1. Arquitectura de Binarios (`mongod`, `mongos`, `mongosh` vs `mongo`) y Docker `mongo:8.0`

#### 1.1 Los binarios oficiales de MongoDB 8.0 y la eliminación de `mongo`

| Binario | Rol oficial en MongoDB 8.0 | Puerto / Notas técnicas verificadas |
|---|---|---|
| **`mongod`** | Demonio/servidor principal de base de datos: gestiona peticiones de datos, almacenamiento (WiredTiger), índices, replicación y operaciones en segundo plano. | Puerto TCP por defecto **`27017`**. Directorio de datos por defecto en contenedor: **`/data/db`**. |
| **`mongos`** | Enrutador de consultas (*query router*) para **clústeres particionados (*sharded clusters*)**: actúa como interfaz entre los clientes/drivers y los *shards* consultando los *config servers*. | No almacena datos propios; enruta lecturas/escrituras hacia los *shards* correspondientes. |
| **`mongosh`** | **MongoDB Shell** moderno, escrito en **TypeScript / Node.js**. Sustituto oficial único del antiguo shell. | Ciclo de versiones independiente del servidor; instalación separada en sistemas anfitriones (incluido de serie en la imagen Docker oficial `mongo:8.0`). Envía errores estrictamente a **`stderr`** (a diferencia del legacy `mongo`). |
| **`mongo`** *(obsoleto)* | Antiguo shell C++ basado en SpiderMonkey. | **Deprecado en MongoDB 5.0 y eliminado definitivamente en MongoDB 6.0.** No existe en paquetes ni imágenes de MongoDB 6.0, 7.0 ni 8.0 (`command not found`). |

- **Deprecación de métodos CRUD clásicos en `mongosh`:** Los métodos heredados del antiguo shell `db.col.insert()`, `db.col.update()` y `db.col.remove()` están **deprecados** en `mongosh`. Deben sustituirse siempre por las operaciones explícitas:
  - `insertOne()` / `insertMany()`
  - `updateOne()` / `updateMany()` / `replaceOne()`
  - `deleteOne()` / `deleteMany()`
- **Fuentes:** [MongoDB Manual — `mongod`](https://www.mongodb.com/docs/manual/reference/program/mongod/) | [MongoDB Manual — `mongos`](https://www.mongodb.com/docs/manual/reference/program/mongos/) | [MongoDB Shell (`mongosh`) — Compatibility Changes with Legacy `mongo` Shell](https://www.mongodb.com/docs/mongodb-shell/reference/compatibility/) | [MongoDB Manual — Collection Methods (`mongosh`)](https://www.mongodb.com/docs/manual/reference/method/js-collection/)

#### 1.2 Imagen oficial Docker `mongo:8.0`, volúmenes, credenciales y Replica Set local
- **Persistencia (`/data/db`):** Los datos de WiredTiger residen en **`/data/db`** dentro del contenedor. Sin montar un volumen nombrado (`-v mongo_data:/data/db`), toda la base de datos se pierde al destruir el contenedor.
- **Variables `MONGO_INITDB_ROOT_USERNAME` y `MONGO_INITDB_ROOT_PASSWORD`:**
  - Crean el usuario administrador en la base de datos **`admin`** (requiriendo `?authSource=admin` al autenticar) y activan la autenticación.
  - **Comportamiento crítico:** El script *entrypoint* solo procesa estas variables **la primera vez que arranca sobre un `/data/db` vacío**. Cambiar las variables posteriormente sobre un volumen existente no modifica las credenciales.
- **Replica Set de un solo nodo (`--replSet rs0`) para habilitar transacciones ACID en local:**
  - Arrancar `mongod` con `--replSet rs0 --bind_ip_all` e inicializarlo una sola vez mediante `rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] })` (o `rs.initiate()`).
  - **Nota con autenticación:** Si se combina `--replSet rs0` con `MONGO_INITDB_ROOT_USERNAME/PASSWORD`, MongoDB exige autenticación interna entre miembros mediante **`--keyFile`** (fichero con permisos estrictos `chmod 400`/`600` y propietario UID `999` dentro del contenedor); en laboratorios docentes locales suele omitirse `--keyFile` solo cuando se levanta sin autenticación o se monta el *keyfile* correctamente.
- **Por qué `directConnection=true` es crítico con Docker + Replica Set de 1 nodo:**
  - Al conectar sin `directConnection=true`, el driver ejecuta el protocolo SDAM (`hello`/`isMaster`) y recibe del Replica Set el *hostname* interno del miembro (por ejemplo, el ID de contenedor `c71a3e9df217:27017` o el nombre de servicio Docker `mongo:27017`), que **no resuelve desde la máquina anfitriona**, provocando fallo de selección de servidor (`MongoTimeoutException` tras 30 s).
  - Soluciones verificadas: (a) declarar `host: "localhost:27017"` en `rs.initiate(...)`, o (b) incluir **`?directConnection=true`** en la URI del cliente (`mongodb://localhost:27017/?directConnection=true`), lo que ordena al driver conectarse directamente al nodo especificado sin redescubrir el *hostname* interno.
- **Fuentes:** [Docker Hub — Official Image `mongo`](https://hub.docker.com/_/mongo) | [MongoDB Manual — Connection String URI Options (`directConnection`)](https://www.mongodb.com/docs/manual/reference/connection-string/#mongodb-urioption-urioption.directConnection) | [MongoDB Manual — Deploy a Replica Set for Testing and Development](https://www.mongodb.com/docs/manual/tutorial/deploy-replica-set-for-testing/)

---

### 2. Especificación BSON, Tipos Críticos y Validación `$jsonSchema`

#### 2.1 Límites y tipos BSON verificados (`bsonspec.org` y MongoDB 8.0)
- **Tamaño máximo de un documento BSON:** **`16 MiB`** (**`16.777.216` bytes**). Este límite protege la memoria RAM y el ancho de banda durante consultas y serialización. Aplica a **cada documento individual** (y a resultados intermedios que ensamblen un documento único en agregación). Para binarios mayores de 16 MiB se emplea **GridFS**; para datos de dominio crecientes (logs, comentarios ilimitados) se evita el antipatrón de *unbounded arrays* separando en otra colección por referencia.
- **Estructura de `ObjectId` (exactamente 12 bytes):**
  1. **4 bytes (big-endian):** *timestamp* de creación en **segundos desde la época Unix** (proporciona orden cronológico aproximado).
  2. **5 bytes:** valor aleatorio generado una única vez por proceso/máquina cliente.
  3. **3 bytes (big-endian):** contador secuencial incremental inicializado a un valor aleatorio.
- **`Decimal128` frente a `double`:**
  - `Decimal128` (16 bytes en BSON) implementa el estándar **IEEE 754-2008 decimal128**, ofreciendo **34 dígitos decimales exactos** y redondeo controlado.
  - Es obligatorio para importes monetarios, precios, impuestos o cálculos financieros; usar `double` (flotante binario IEEE 754 de 64 bits) introduce errores de representación binaria (`0.1 + 0.2 = 0.30000000000000004`). En Java se mapea mediante `org.bson.types.Decimal128` / `java.math.BigDecimal`.
- **`Date` BSON (`UTC datetime`):**
  - Se almacena internamente como un entero de 64 bits (`int64`) que representa los **milisegundos transcurridos desde el 1 de enero de 1970 00:00:00 UTC**.
  - MongoDB almacena fechas **estrictamente en UTC** (no guarda huso horario dentro del tipo `Date`). En Java debe trabajarse con `java.time.Instant` y convertir para visualización con `instant.atZone(ZoneId.of("Europe/Madrid"))` — nunca sumando manualmente `+1` o `+2` horas (falla en los cambios de horario de verano/invierno DST).
- **Fuentes:** [BSON Specification 1.1 (`bsonspec.org`)](https://bsonspec.org/spec.html) | [MongoDB Manual — Limits and Thresholds (16 MB)](https://www.mongodb.com/docs/manual/reference/limits/#mongodb-limit-BSON-Document-Size) | [MongoDB Manual — `ObjectId`](https://www.mongodb.com/docs/manual/reference/method/ObjectId/) | [MongoDB Manual — BSON Types (`Decimal128` & `Date`)](https://www.mongodb.com/docs/manual/reference/bson-types/)

#### 2.2 Validación `$jsonSchema` y códigos de error exactos del servidor
- **`$jsonSchema`:** Implementa un subconjunto de **JSON Schema Draft 4** extendido con la palabra clave propietaria **`bsonType`** (`"object"`, `"string"`, `"int"`, `"long"`, `"decimal"`, `"double"`, `"bool"`, `"date"`, `"array"`, `"objectId"`, etc., en lugar de `"integer"`/`"number"` puros). Soporta entre otras:
  - `required`: array de nombres de campos obligatorios.
  - `minimum` / `maximum` (y `exclusiveMinimum` / `exclusiveMaximum`): rangos numéricos.
  - `minLength` / `maxLength` / `pattern`: restricciones sobre cadenas.
  - `items`, `minItems` / `maxItems`, **`uniqueItems: true`**: restricciones sobre arrays (elementos únicos).
  - `additionalProperties: false`: prohíbe campos no declarados (recordar incluir `_id` en `properties` si se activa).
- **Tabla de códigos de error oficiales de MongoDB 8.0 en UT4:**

| Código | `codeName` | Causa exacta | Notas críticas en MongoDB 8.0 |
|---|---|---|---|
| **`121`** | `DocumentValidationFailure` | Una inserción o actualización incumple el validador `$jsonSchema` de la colección (`validationAction: "error"`). | Añadir `description` en cada propiedad del esquema facilita depurar el motivo exacto devuelto en `errInfo`. |
| **`11000`** | `DuplicateKey` | Violación de un índice único (clave primaria `_id` o índice único personalizado). | En `insertOne` lanza `MongoWriteException`; en `insertMany` lanza **`MongoBulkWriteException`**. |
| **`48`** | `NamespaceExists` | Intento de crear una colección o vista cuyo nombre ya existe con **opciones distintas/incompatibles** (o en versiones anteriores a 7.0 en cualquier caso). | **Matiz verificado en MongoDB 8.0:** Según la documentación oficial del comando `create` (invocado por `createCollection`), si la colección ya existe y se pasan **opciones exactamente idénticas**, MongoDB **no realiza cambios y devuelve éxito (es idempotente)**; si las opciones difieren, falla con código **`48` (`NamespaceExists`)**. Para actualizar un validador existente debe usarse el comando `collMod`. |

- **Fuentes:** [MongoDB Manual — Schema Validation (`$jsonSchema`)](https://www.mongodb.com/docs/manual/core/schema-validation/specify-json-schema/) | [MongoDB Manual — `$jsonSchema` Operator](https://www.mongodb.com/docs/manual/reference/operator/query/jsonSchema/) | [MongoDB Manual — `create` Command (idempotencia con opciones idénticas)](https://www.mongodb.com/docs/manual/reference/command/create/) | [MongoDB Manual — `collMod` Command](https://www.mongodb.com/docs/manual/reference/command/collMod/)

---

## PARTE B — MongoDB Java Sync Driver 5.x (`org.mongodb:mongodb-driver-sync`)

### 3. Artefactos, Evolución desde 3.x y Mapeo de Objetos/Records

#### 3.1 Versiones verificadas y requisitos
| Artefacto Maven | Estado | Versión de aula / Última verificada | Requisitos y compatibilidad |
|---|---|---|---|
| **`org.mongodb:mongodb-driver-sync`** | **Actual (recomendado)** | Aula: **`5.15.0`** · Última 5.x en Maven Central: **`5.17.0`** | **Java 8+** (Java 17/21 LTS). Desde **5.5** exige **MongoDB Server ≥ 4.2** (soporte a 4.0 eliminado). Arrastra transitivamente `org.mongodb:bson` y `org.mongodb:mongodb-driver-core`. |
| `org.mongodb:mongo-java-driver` *(3.x)* | **Obsoleto (legacy)** | Congelado en rama 3.12.x | *Uber-jar* antiguo basado en `com.mongodb.MongoClient` (clase, no interfaz), `DBObject` / `BasicDBObject`, `DBCollection` y `DBCursor`. **No usar en proyectos nuevos.** |

- **Notas de versiones recientes verificadas (`5.15.0` → `5.17.0`):**
  - **`5.15.0`:** Incluye parches de seguridad (`CVE-2026-129931`, `CVE-2026-129932`, `CVE-2026-129933`), soporte de propagación de contexto de trazas, `SrvHostValidator` y manejo correcto de `writeConcernError` cuando el servidor omite `errmsg`.
  - **`5.16.0` / `5.17.0`:** Corrigen la normalización de opciones de URI con *locale* turco (`Locale.ROOT`) y añaden correcciones de seguridad en carga de clases.
- **API moderna (`com.mongodb.client.*`):**
  - Punto de entrada: **`MongoClients.create(uri)`** → devuelve `com.mongodb.client.MongoClient` (implementa `AutoCloseable`, *thread-safe*, debe ser **singleton** por aplicación igual que un *pool* JDBC/JPA).
  - Documento dinámico: **`org.bson.Document`** (implementa `Map<String, Object>` y `Bson`).
  - Mapeo tipado en 5.x:
    - **POJOs mutables:** **`PojoCodecProvider.builder().automatic(true).build()`** combinado con `MongoClientSettings.getDefaultCodecRegistry()` mediante `CodecRegistries.fromRegistries(...)`.
    - **Java `record` (Java 16+/17/21):** Soporte nativo integrado por defecto en el registro estándar mediante el módulo **`bson-record-codec`** (`RecordCodecProvider`), sin necesidad de añadir `PojoCodecProvider`.
- **Fuentes:** [MongoDB Java Sync Driver — What's New](https://www.mongodb.com/docs/drivers/java/sync/current/whats-new/) | [MongoDB Java Sync Driver — Compatibility](https://www.mongodb.com/docs/drivers/java/sync/current/compatibility/) | [MongoDB Java Sync Driver — POJOs](https://www.mongodb.com/docs/drivers/java/sync/current/fundamentals/data-formats/document-data-format-pojo/) | [MongoDB Java Sync Driver — Records (`bson-record-codec`)](https://www.mongodb.com/docs/drivers/java/sync/current/fundamentals/data-formats/document-data-format-record/) | [Maven Central — `mongodb-driver-sync`](https://central.sonatype.com/artifact/org.mongodb/mongodb-driver-sync)

---

### 4. Comportamientos Clave del Driver, Consultas, Índices y Transacciones

#### 4.1 Conexión perezosa, `serverSelectionTimeout` y excepciones de escritura
- **Conexión perezosa (*lazy*) de `MongoClients.create()`:** Instanciar `MongoClient` **no abre inmediatamente una conexión TCP** ni valida que `mongod` esté levantado; solo inicializa la estructura del clúster e hilos de monitorización SDAM. La conexión real se realiza en la primera operación (p. ej. `db.runCommand(new Document("ping", 1))`, `find()`, `insertOne()`).
- **`serverSelectionTimeoutMS` = `30.000` ms (30 s) por defecto:** Si `mongod` está apagado o inaccesible, la primera operación se bloqueará 30 segundos antes de lanzar `MongoTimeoutException`. En desarrollo/tests conviene reducirlo (p. ej. `?serverSelectionTimeoutMS=5000` o `ClusterSettings.Builder.serverSelectionTimeout(5, TimeUnit.SECONDS)`).
- **`MongoWriteException` frente a `MongoBulkWriteException`:**
  - Operaciones sobre un solo documento (`insertOne`, `updateOne`, `replaceOne`, `deleteOne`) lanzan **`MongoWriteException`** (código en `e.getError().getCode()`).
  - Operaciones por lotes (`insertMany`, `bulkWrite`) lanzan **`MongoBulkWriteException`** (no hereda de `MongoWriteException`).
  - Por defecto `insertMany` es **ordenado (`ordered = true`)**: se detiene en el primer error y no intenta los documentos restantes. Con **`new InsertManyOptions().ordered(false)`**, MongoDB procesa **todos** los documentos del lote independientemente de los fallos individuales, y `MongoBulkWriteException` expone tanto el resumen insertado (`e.getWriteResult().getInsertedCount()`) como la lista completa de fallos por índice (`e.getWriteErrors()`).
- **`UpdateResult` — semántica exacta:**
  - `getMatchedCount()`: documentos que cumplieron el filtro.
  - `getModifiedCount()`: documentos que **realmente cambiaron** en disco (si un `$set` asigna el mismo valor que ya tenía el campo, `matchedCount == 1` pero **`modifiedCount == 0`**).
  - `getUpsertedId()`: devuelve `BsonValue` del nuevo `_id` **solo** si `new UpdateOptions().upsert(true)` insertó un documento nuevo (en caso contrario devuelve `null`).
- **Colisión de imports estáticos `Updates.*` vs `Accumulators.*`:**
  - Tanto `com.mongodb.client.model.Updates` (operadores de actualización `$push`, `$addToSet`, `$max`, `$min`) como `com.mongodb.client.model.Accumulators` (acumuladores de `$group` en agregación) declaran métodos estáticos llamados **`push(...)`** y **`addToSet(...)`**.
  - Usar `import static com.mongodb.client.model.Updates.*;` junto a `import static com.mongodb.client.model.Accumulators.*;` provoca un **error de compilación por referencia ambigua**. Solución: cualificar con el nombre de clase (`Updates.push(...)`, `Accumulators.push(...)`) o evitar *wildcard imports* estáticos.
- **Consultas sobre `null`, arrays, `$elemMatch` y operador posicional `$`:**
  - **`Filters.eq("campo", null)`** coincide tanto con documentos donde `campo` vale explícitamente `null` **como con documentos donde `campo` no existe**. Para filtrar solo nulos explícitos usar `Filters.type("campo", BsonType.NULL)` (o `and(exists("campo", true), eq("campo", null))`); para ausentes usar `Filters.exists("campo", false)`.
  - **`Filters.elemMatch` vs `Projections.elemMatch`:**
    - `Filters.elemMatch("lineas", and(eq("sku", "A1"), gte("cantidad", 2)))`: exige que **un mismo elemento del array** cumpla todas las condiciones a la vez (sin `$elemMatch`, cada condición puede cumplirse en elementos distintos del mismo array).
    - `Projections.elemMatch("lineas", eq("sku", "A1"))`: proyecta únicamente el **primer elemento** del array que cumple el predicado en la salida de `find()`.
  - **Operador posicional `$` en actualizaciones (`"lineas.$.precio"`):** Actualiza el **primer elemento** del array que coincidió con el filtro de la consulta (exige obligatoriamente incluir el campo array en el filtro; es mutuamente excluyente con `$[]` y `$[<identificador>]` sobre el mismo array en la misma operación).
- **`deleteMany(new Document())` frente a `drop()`:** `deleteMany({})` borra todos los documentos manteniendo intactos la colección, sus **índices** y su **validador `$jsonSchema`**; `collection.drop()` elimina la colección completa junto con todos sus índices y validadores (mucho más rápido en colecciones masivas, pero exige recrear esquema e índices).

#### 4.2 `explain()`, etapas de ejecución, Regla ESR e índices *multikey*
- **Inspección de planes (`FindIterable.explain(ExplainVerbosity.EXECUTION_STATS)`):**
  - **`COLLSCAN`:** Recorrido completo de la colección (sin índice útil).
  - **`IXSCAN`:** Recorrido de árbol B de un índice.
  - **`FETCH`:** Lectura de los documentos completos en disco a partir de los punteros devueltos por `IXSCAN` (desaparece en una **consulta cubierta / *covered query*** cuando el índice contiene todos los campos proyectados y se excluye `_id`).
  - **`SORT`:** Ordenación en memoria (costosa y sujeta a límite de RAM salvo `allowDiskUse(true)`). Un índice bien diseñado elimina esta etapa.
- **Regla ESR (*Equality, Sort, Range*) para índices compuestos:**
  1. **E (Equality):** Campos filtrados por igualdad exacta (`$eq`) al inicio del índice.
  2. **S (Sort):** Campos usados en `sort()` inmediatamente después (las claves ya salen preordenadas del índice, evitando la etapa `SORT`).
  3. **R (Range):** Campos filtrados por rangos (`$gt`, `$gte`, `$lt`, `$lte`, `$ne`, regex) al final.
- **Índices *multikey* (sobre arrays):**
  - MongoDB crea automáticamente una entrada de índice por cada elemento del array.
  - Restricciones clave: un índice compuesto **no puede indexar dos campos que sean ambos arrays** en el mismo documento (*cannot index parallel arrays*), y en general un campo *multikey* impide resolver la ordenación (`SORT`) directamente mediante el índice.

#### 4.3 Transacciones ACID multidocumento en MongoDB 8.0 + Driver Java 5.x
- **Requisito topológico obligatorio:** Las transacciones multidocumento **NO funcionan en un servidor *standalone***; requieren un **Replica Set** (incluso de 1 solo nodo, `rs0`) o un *sharded cluster* con motor **WiredTiger**, ya que dependen del **oplog** (registro de operaciones replicables) y de las instantáneas MVCC de WiredTiger.
- **Callback API recomendada (`ClientSession.withTransaction`):**
  ```java
  TransactionOptions txOpts = TransactionOptions.builder()
      .readPreference(ReadPreference.primary())
      .readConcern(ReadConcern.SNAPSHOT)
      .writeConcern(WriteConcern.MAJORITY)
      .build();

  try (ClientSession session = client.startSession()) {
      session.withTransaction(() -> {
          colA.updateOne(session, filtroA, updateA); // <-- pasar SIEMPRE session
          colB.insertOne(session, docB);             // <-- pasar SIEMPRE session
          return null;
      }, txOpts);
  }
  ```
- **Garantías y parámetros oficiales:**
  - **`ReadConcern.SNAPSHOT`:** Lecturas consistentes sobre una única instantánea confirmada por la mayoría (evita lecturas sucias, no repetibles y fantasmas).
  - **`WriteConcern.MAJORITY`:** Garantiza confirmación duradera en la mayoría de miembros votantes del Replica Set (necesario para que `SNAPSHOT` mantenga aislamiento frente a *rollbacks*).
  - **`transactionLifetimeLimitSeconds` = `60` s por defecto:** Toda transacción que supere 60 segundos de tiempo de reloj es abortada automáticamente por el servidor (código `50` / `TransactionExceededLifetimeLimitSeconds`). No deben ejecutarse llamadas HTTP, esperas de E/S ni interacción de usuario dentro del bloque transaccional.
  - **Reintentos automáticos (`TransientTransactionError`):** La Callback API (`withTransaction`) reintenta automáticamente el *callback* completo ante errores etiquetados como `TransientTransactionError` (conflictos de escritura transitorios, cambio de primario) y la confirmación ante `UnknownTransactionCommitResult`. Por ello, el código dentro del *callback* debe ser **idempotente** en sus efectos laterales Java.
- **Fuentes:** [MongoDB Manual — Transactions](https://www.mongodb.com/docs/manual/core/transactions/) | [MongoDB Manual — Transactions Production Considerations (`transactionLifetimeLimitSeconds`)](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/) | [MongoDB Manual — The ESR (Equality, Sort, Range) Rule](https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/) | [MongoDB Manual — Explain Results](https://www.mongodb.com/docs/manual/reference/explain-results/) | [MongoDB Manual — Query for Null or Missing Fields](https://www.mongodb.com/docs/manual/tutorial/query-for-null-fields/) | [MongoDB Manual — `$elemMatch` (Query)](https://www.mongodb.com/docs/manual/reference/operator/query/elemMatch/) | [MongoDB Manual — `$elemMatch` (Projection)](https://www.mongodb.com/docs/manual/reference/operator/projection/elemMatch/) | [MongoDB Manual — Positional `$` (Update)](https://www.mongodb.com/docs/manual/reference/operator/update/positional/) | [MongoDB Java Sync Driver — Transactions](https://www.mongodb.com/docs/drivers/java/sync/current/crud/transactions/) | [MongoDB Java Sync Driver — Bulk Write & Insert](https://www.mongodb.com/docs/drivers/java/sync/current/crud/bulk-write/)

---

## PARTE C — BaseX 12.4 vs 13.x, W3C XQuery 3.1 / XQuery Update 1.0 y eXist-db

### 5. Versiones de BaseX, Cambios Rompedores y API Java

#### 5.1 Comparativa BaseX 12.4 (aula) vs BaseX 13.0 y cambios rompedores desde BaseX 10
| Aspecto | BaseX 10 / 11 | **BaseX 12.4 (aula)** | BaseX 13.0 |
|---|---|---|---|
| **Coordenadas Maven** | `org.basex:basex` | **`org.basex:basex:12.4`** (28 may. 2026) | `org.basex:basex:13.0` (30 oct. 2026) |
| **Versión mínima de Java** | Java 11 / 17 | **Java 17+** | **Java 21+** |
| **Contraseña inicial `admin`** | `admin` por defecto | **Contraseña aleatoria generada al primer arranque** (impresa en el log del servidor; **ya NO es `admin/admin`**). | Contraseña aleatoria (misma política). |
| **API XML:DB (`xmldb`)** | Soportada (legado) | Soportada (legado) | **Eliminada definitivamente** (junto con HTTP Digest auth). |
| **Índices actualizados (`UPDINDEX`)** | Opcional | Opcional | Activos y actualizados automáticamente por defecto. |

- **Cambios rompedores acumulados desde BaseX 10/11 (vigentes en BaseX 12.4):**
  1. **`db:open()` eliminada → usar `db:get()`:** Deprecada y renombrada en BaseX 10, **eliminada completamente en BaseX 11+**. Llamar a `db:open("mi_bd")` en BaseX 12.4 falla con error de función desconocida.
  2. **Comando `REPLACE` renombrado → usar `PUT`:** En BaseX 10 el comando `REPLACE` pasó a denominarse **`PUT`** (y `STORE` pasó a **`BINARY PUT`**).
  3. **Función `db:replace()` renombrada → `db:put()` con parámetros intercambiados:**
     - Antiguo (< 10): `db:replace($db, $path, $input)`
     - Moderno (10–13): **`db:put($db, $input, $path)`** — el orden de `$input` y `$path` se **invirtió** para alinearse con `db:add($db, $input, $path)`. Análogamente `db:store` → `db:put-binary` y `db:retrieve` → `db:get-binary`.

#### 5.2 Reglas críticas de la API Java de BaseX (`Context`, `LocalSession`, `ClientSession`, `Query`)
- **Propiedad global `org.basex.DBPATH`:**
  - `DBPATH` es una **opción global** compartida por toda la JVM que determina la carpeta física de almacenamiento de las bases de datos. **No puede cambiarse en caliente mediante `SET`.**
  - Debe fijarse **antes** de instanciar `new Context()` mediante `System.setProperty("org.basex.DBPATH", ruta)` (o parámetro JVM `-Dorg.basex.DBPATH=...`, *case-insensitive* en el nombre de propiedad), o bien en el fichero `.basex` / `web.xml`.
- **`Session.add(path, input)` frente a `Session.put(path, input)`:**
  - **`session.add(path, input)`** (y el comando `ADD` / `db:add`) añade siempre un nuevo documento **permitiendo duplicados en la misma ruta** (llamar dos veces a `add("doc.xml", ...)` crea dos documentos distintos con la ruta `doc.xml`).
  - **`session.put(path, input)`** (antiguo `replace`; comando `PUT` / `db:put`) **añade si no existe o reemplaza si ya existe**, garantizando unicidad por ruta.
- **Comportamiento del comando `OPEN` ante fallo:**
  - En una sesión BaseX solo puede haber **una base de datos abierta** como contexto activo a la vez. Al ejecutar `OPEN nombre`, BaseX cierra primero la base de datos actualmente abierta (`Close.close(context)`) e intenta abrir la nueva; si `OPEN` falla (p. ej. porque la BD no existe), **no queda ninguna base de datos abierta** en el contexto de la sesión.
- **Prevención de inyección XQuery (`Query.bind` + variables externas):**
  - Nunca concatenar entradas de usuario dentro de la cadena XQuery (`"...[titulo = '" + input + "']"`).
  - Declarar variables externas en la consulta y enlazar valores de forma segura:
    ```xquery
    declare variable $titulo external;
    db:get('catalogo')//libro[titulo = $titulo]
    ```
    En Java (`LocalSession` / `ClientSession`): `try (Query q = session.query(xquery)) { q.bind("$titulo", valor); ... }` (o `q.bind("titulo", valor)`).
- **Fuentes:** [BaseX Docs — Changelog (10, 11, 12, 13)](https://docs.basex.org/wiki/Changelog) | [BaseX Docs — Upgrading to BaseX 13](https://docs.basex.org/wiki/Upgrading) | [BaseX Docs — Database Module (`db:get`, `db:add`, `db:put`)](https://docs.basex.org/wiki/Database_Module) | [BaseX Docs — Commands (`OPEN`, `CLOSE`, `ADD`, `PUT`)](https://docs.basex.org/wiki/Commands) | [BaseX Docs — Options (`DBPATH`)](https://docs.basex.org/wiki/Options) | [BaseX Docs — Java Examples (`LocalSession`, `ClientSession`, `Query.bind`)](https://docs.basex.org/wiki/Java_Examples)

---

### 6. W3C XQuery 3.1, XQuery Update Facility 1.0 y Diferencia con eXist-db

- **W3C XQuery 3.1 (FLWOR y cadenas):**
  - La cláusula **`group by`** en expresiones FLWOR y el operador de concatenación de cadenas **`||`** (`$a || $b` equivalente a `fn:concat($a, $b)`) se introdujeron oficialmente en **XQuery 3.0** y forman parte estándar de **XQuery 3.1** (soportado por BaseX 12.4).
- **W3C XQuery Update Facility 1.0 (XQUF 1.0):**
  - Las 5 expresiones actualizadoras estándar son:
    1. `insert node $nuevo into $destino` (también `as first into`, `as last into`, `before`, `after`)
    2. `replace value of node $objetivo with $nuevoValor` (modifica solo el contenido textual/valor, conservando el nodo)
    3. `replace node $objetivo with $nuevoNodo` (sustituye el nodo completo)
    4. `delete node $objetivo` (o `delete nodes`)
    5. `rename node $objetivo as $nuevoQName`
  - **Pending Update List (PUL) y atomicidad:** Las expresiones de actualización **no mutan el árbol XML durante la evaluación**, sino que acumulan primitivas de cambio en una **Pending Update List (PUL)** que el motor valida y aplica de forma **atómica** al finalizar la consulta. Si falla cualquier restricción de la PUL, no se aplica ningún cambio.
  - **Error estático `err:XUST0001`:** La especificación XQUF 1.0 prohíbe mezclar expresiones actualizadoras (*updating expressions*) donde se exige una expresión simple (*simple expression*) — por ejemplo, intentar actualizar nodos y devolver un resultado en la misma expresión (`(replace value of node ..., <ok/>)`), o anidar una expresión actualizadora dentro de los operandos de `insert`/`replace`/`delete`/`rename` o de un inicializador de variable. *(Si se necesita transformar un nodo en memoria y devolver el resultado modificado sin mutar la BD, se usa la expresión `copy $c := ... modify (...) return $c`.)*
- **Diferencia crítica con eXist-db (sintaxis propietaria):**
  - **eXist-db** implementó una extensión propietaria anterior a la recomendación W3C cuya sintaxis antepone siempre la palabra clave **`update`**: `update insert ... into ...`, `update replace ... with ...`, `update value ... with ...`, `update delete ...`, `update rename ... as ...` (además solo opera sobre nodos persistidos en BD, no sobre fragmentos en memoria).
  - Esa sintaxis de eXist-db **no es válida en BaseX** (ni es estándar W3C); muchos apuntes y soluciones antiguas de DAM en España mezclan ejemplos de eXist-db con BaseX.
- **Fuentes:** [W3C — XQuery 3.1: Group By Clause](https://www.w3.org/TR/xquery-31/#id-group-by) | [W3C — XQuery 3.1: String Concatenation (`||`)](https://www.w3.org/TR/xquery-31/#id-string-concat) | [W3C — XQuery Update Facility 1.0 (PUL y `err:XUST0001`)](https://www.w3.org/TR/xquery-update-10/#id-errors) | [eXist-db Docs — XQuery Update Extension (propietaria)](https://exist-db.org/exist/apps/doc/update_ext)

---

## PARTE D — Auditoría de los 5 Enlaces de Medium y Catálogo de Erratas / Prácticas Obsoletas

### 7. Evaluación Crítica de los 5 Enlaces de Medium del Temario

| # | Enlace del temario | Qué cubre realmente | Advertencias / puntos obsoletos o incompletos frente a UT4 (MongoDB 8.0 + Java 5.x) |
|---|---|---|---|
| **1** | [Datapath — Explorando las bases de datos no relacionales: Introducción a MongoDB](https://medium.com/datapath/explorando-las-bases-de-datos-no-relacionales-nosql-databases-una-introducci%C3%B3n-a-mongodb-ed2b82a5b6e2) | Introducción conceptual a NoSQL, Big Data, documentos BSON, colecciones, modelado embebido vs referenciado, *sharding*, Replica Sets y *Aggregation Pipeline*. | Puramente conceptual; describe MongoDB como *schema-less* sin cubrir **`$jsonSchema`** (error `121`), límites BSON (`16 MiB`), `Decimal128` ni transacciones ACID. |
| **2** | [Diego C. (`@dcortesio`) — Introducción a Mongo DB](https://medium.com/@dcortesio/introducci%C3%B3n-a-mongo-db-42ff2b022cde) | Equivalencia relacional → documental, estructura clave-valor BSON, MongoDB Atlas, y enlace a su serie MQL CRUD (`insertOne`, `find`, `updateOne`, `deleteOne`). | Buen material introductorio en español, pero orientado al shell/Node.js; no cubre validación `$jsonSchema`, tipos BSON de precisión (`Decimal128`/UTC) ni el driver Java Sync 5.x. |
| **3** | [Stephen Lwanga (*JS in Plain English*) — A Comprehensive MongoDB Tutorial for Beginners](https://javascript.plainenglish.io/mongodb-tutorial-76748a5549f8) | Tutorial generalista de MongoDB para principiantes en ecosistema JS. | Los tutoriales web/Medium de este tipo mezclan con frecuencia comandos del shell antiguo (`mongo`, `insert()`, `update()`, `remove()`) ya deprecados/eliminados en MongoDB 6.0–8.0 y omiten buenas prácticas del driver Java 5.x (`Filters`, `Updates`, `MongoBulkWriteException`). |
| **4** | [`@life-is-short-so-enjoy-it` — Super Simple Hello MongoDB + Docker container](https://medium.com/@life-is-short-so-enjoy-it/super-simple-hello-mongodb-docker-container-72c40262a327) | Paso a paso rápido para levantar un contenedor Docker de MongoDB (`docker run`, `docker exec`, puerto `27017` y primera inserción). | **Principal foco de trampas en laboratorio UT4:** los tutoriales Docker clásicos ejecutan `mongo` dentro del contenedor (en `mongo:8.0` debe ser **`mongosh`**), suelen omitir volumen persistente (`/data/db`), omiten credenciales (`MONGO_INITDB_ROOT_*`) y arrancan en modo **standalone sin `--replSet rs0`**, lo que impide ejecutar transacciones ACID. |
| **5** | [Luxmikaran (`@luxmikaran75`) — `mongod`, `mongo`, `mongos`, `mongosh`](https://medium.com/@luxmikaran75/mongod-mongo-mongos-mongosh-e072d4c287b6) | Diferencia conceptual clara entre los cuatro binarios del ecosistema MongoDB. | Correcto en los conceptos básicos, pero conviene recalcar que `mongo` no es solo "una alternativa antigua": fue **eliminado definitivamente en MongoDB 6.0** y `mongosh` se distribuye como proyecto independiente en Node.js/TypeScript. |

---

### 8. Catálogo Auditado de 16 Erratas, Prácticas Obsoletas y Trampas Frecuentes en UT4

| # | Práctica obsoleta / errata habitual | Por qué falla o es incorrecta (evidencia primaria) | Práctica correcta verificada (MongoDB 8.0 / Java 5.x / BaseX 12.4) |
|---|---|---|---|
| **1** | Ejecutar `mongo` en consola o `docker exec ... mongo` | El shell legacy `mongo` fue **eliminado en MongoDB 6.0**; en `mongo:8.0` devuelve `command not found`. | Usar siempre **`mongosh`** (instalación independiente en host; incluido en la imagen `mongo:8.0`). |
| **2** | Usar `org.mongodb:mongo-java-driver` (3.x), `com.mongodb.MongoClient` y `DBObject` | Artefacto y API legados de la serie 3.x, incompatibles con la API moderna y sin soporte a MongoDB 8.0. | Usar **`org.mongodb:mongodb-driver-sync`** (`5.15.0` / `5.17.0`), `MongoClients.create()`, `org.bson.Document`, `PojoCodecProvider` y `bson-record-codec`. |
| **3** | Usar `db.col.insert()`, `update()` o `remove()` en `mongosh` | Métodos **deprecados** en `mongosh`; `update()` sin `$set` sobrescribe el documento entero y `remove()` borra todos por defecto. | Usar **`insertOne`/`insertMany`**, **`updateOne`/`updateMany`/`replaceOne`** y **`deleteOne`/`deleteMany`**. |
| **4** | Levantar Docker `mongo:8.0` sin `--replSet rs0` y lanzar transacciones | MongoDB **standalone no soporta transacciones** multidocumento (exige oplog y WiredTiger MVCC en Replica Set). | Arrancar con **`--replSet rs0`**, ejecutar `rs.initiate(...)` y conectar con **`?directConnection=true`** (o `host: "localhost:27017"`). |
| **5** | Guardar precios/importes como `double` | El flotante binario IEEE 754 acumula errores de redondeo (`0.1 + 0.2 != 0.3`). | Usar BSON **`Decimal128`** (IEEE 754-2008, 34 dígitos exactos) vía `org.bson.types.Decimal128` / `BigDecimal`. |
| **6** | Ajustar fechas UTC sumando `+1h` / `+2h` manualmente | BSON `Date` es estrictamente UTC; sumar horas fijas falla en los cambios de horario de verano/invierno (DST). | Persistir `Instant` / `Date` en UTC y convertir solo en presentación con **`instant.atZone(ZoneId.of("Europe/Madrid"))`**. |
| **7** | Usar `Filters.eq("campo", null)` esperando solo nulos explícitos | `{ campo: null }` devuelve tanto documentos con `campo: null` **como documentos donde `campo` no existe**. | Usar **`Filters.type("campo", BsonType.NULL)`** para nulos explícitos y **`Filters.exists("campo", false)`** para ausentes. |
| **8** | Filtrar varias propiedades de un array de subdocumentos sin `$elemMatch` | `and(eq("items.sku","A"), gt("items.qty",5))` coincide si el elemento 0 cumple la primera condición y el elemento 1 la segunda. | Usar **`Filters.elemMatch("items", and(eq("sku","A"), gt("qty",5)))`** para exigir que el **mismo elemento** cumpla todas las reglas. |
| **9** | Capturar `MongoWriteException` alrededor de `insertMany()` | `insertMany()` y `bulkWrite()` lanzan **`MongoBulkWriteException`** (no es subclase de `MongoWriteException`), dejando el error sin capturar. | Capturar **`MongoBulkWriteException`**, inspeccionar `e.getWriteErrors()` y usar `new InsertManyOptions().ordered(false)` si se desea tolerancia a fallos parciales. |
| **10** | Olvidar pasar `session` a una operación dentro de `withTransaction(...)` | Cualquier `insertOne`/`updateOne`/`find` sin `session` como primer argumento se ejecuta **fuera de la transacción** y no hace *rollback*. | Pasar **`session`** como primer parámetro en **todas** las operaciones dentro del *callback* de `withTransaction`. |
| **11** | Asumir que `deleteMany({})` borra índices y validadores (o que `drop()` los conserva) | `deleteMany({})` borra solo documentos (mantiene índices y `$jsonSchema`); `drop()` destruye colección, índices y validadores. | Elegir `deleteMany(new Document())` para vaciar conservando esquema/índices, o `drop()` si se va a recrear todo desde cero. |
| **12** | Usar credenciales `admin`/`admin` por defecto en BaseX 12.4 | Desde **BaseX 12.0** la contraseña inicial de `admin` se genera **aleatoriamente** y se escribe en los logs de arranque. | Leer la contraseña generada en el log del servidor o fijarla explícitamente con `ALTER PASSWORD` / configuración inicial. |
| **13** | Usar `db:open()` o el comando `REPLACE` / `db:replace()` en BaseX 12.4 | `db:open()` fue **eliminada en BaseX 11+**; `REPLACE` y `db:replace()` fueron renombrados en BaseX 10 (y `db:put` intercambió el orden de `$input` y `$path`). | Usar **`db:get()`**, el comando **`PUT`** y **`db:put($db, $input, $path)`** (y `session.put(path, input)` en Java para evitar duplicados de `session.add`). |
| **14** | Mezclar expresiones actualizadoras y de lectura en XQuery Update | Viola la regla de la **Pending Update List (PUL)** y dispara el error estático **`err:XUST0001`**. | Separar lectura y actualización en consultas distintas, o usar **`copy $c := ... modify (...) return $c`** para transformaciones en memoria. |
| **15** | Escribir `update insert ... into` en BaseX (copiando ejemplos de eXist-db) | Es la **sintaxis propietaria pre-W3C de eXist-db**; produce error de sintaxis en BaseX. | Usar la sintaxis estándar **W3C XQuery Update Facility 1.0**: `insert node ... into ...`, `replace value of node ... with ...`, `delete node ...`, `rename node ... as ...`. |
| **16** | Concatenar entradas de usuario en cadenas XQuery (y olvidar `org.basex.DBPATH` antes de `new Context()`) | Concatenar texto abre **inyección XQuery**; modificar `DBPATH` tras `new Context()` o con `SET` no tiene efecto porque es opción global. | Usar **`declare variable $v external;`** + **`Query.bind("$v", valor)`**, y llamar a **`System.setProperty("org.basex.DBPATH", ruta)`** siempre **antes** de `new Context()`. |

---

## Índice Rápido de Fuentes Primarias Verificadas

- **MongoDB 8.0 Server & `mongosh`:** [Manual `mongod`](https://www.mongodb.com/docs/manual/reference/program/mongod/) | [Manual `mongos`](https://www.mongodb.com/docs/manual/reference/program/mongos/) | [`mongosh` Legacy Compatibility](https://www.mongodb.com/docs/mongodb-shell/reference/compatibility/) | [Collection Methods](https://www.mongodb.com/docs/manual/reference/method/js-collection/) | [Docker Official `mongo`](https://hub.docker.com/_/mongo) | [Connection String (`directConnection`)](https://www.mongodb.com/docs/manual/reference/connection-string/)
- **BSON, `$jsonSchema` y Comandos:** [BSON Specification 1.1](https://bsonspec.org/spec.html) | [MongoDB Limits (16 MiB)](https://www.mongodb.com/docs/manual/reference/limits/) | [`ObjectId`](https://www.mongodb.com/docs/manual/reference/method/ObjectId/) | [BSON Types](https://www.mongodb.com/docs/manual/reference/bson-types/) | [Schema Validation (`$jsonSchema`)](https://www.mongodb.com/docs/manual/core/schema-validation/specify-json-schema/) | [`create` Command](https://www.mongodb.com/docs/manual/reference/command/create/)
- **MongoDB Java Sync Driver 5.x:** [What's New (5.x)](https://www.mongodb.com/docs/drivers/java/sync/current/whats-new/) | [Compatibility](https://www.mongodb.com/docs/drivers/java/sync/current/compatibility/) | [POJOs](https://www.mongodb.com/docs/drivers/java/sync/current/fundamentals/data-formats/document-data-format-pojo/) | [Records (`bson-record-codec`)](https://www.mongodb.com/docs/drivers/java/sync/current/fundamentals/data-formats/document-data-format-record/) | [Transactions](https://www.mongodb.com/docs/drivers/java/sync/current/crud/transactions/) | [Bulk Write](https://www.mongodb.com/docs/drivers/java/sync/current/crud/bulk-write/) | [ESR Rule](https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/) | [Explain Results](https://www.mongodb.com/docs/manual/reference/explain-results/) | [Maven Central (`mongodb-driver-sync`)](https://central.sonatype.com/artifact/org.mongodb/mongodb-driver-sync)
- **BaseX 12.4 / 13.0, W3C XQuery & eXist-db:** [BaseX Changelog](https://docs.basex.org/wiki/Changelog) | [Upgrading to BaseX 13](https://docs.basex.org/wiki/Upgrading) | [Database Module (`db:*`)](https://docs.basex.org/wiki/Database_Module) | [Commands (`OPEN`, `ADD`, `PUT`)](https://docs.basex.org/wiki/Commands) | [Options (`DBPATH`)](https://docs.basex.org/wiki/Options) | [Java Examples](https://docs.basex.org/wiki/Java_Examples) | [W3C XQuery 3.1 (`group by`, `||`)](https://www.w3.org/TR/xquery-31/) | [W3C XQuery Update Facility 1.0 (`err:XUST0001`)](https://www.w3.org/TR/xquery-update-10/) | [eXist-db XQuery Update Extension](https://exist-db.org/exist/apps/doc/update_ext)
