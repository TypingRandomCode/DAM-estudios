# Fuentes Primarias Verificadas — Acceso a Datos RA-3 (ORM, Jakarta Persistence 3.2, Hibernate ORM 7.x, JPQL/HQL) y Complemento (Patrones ORM, DTO, Repositorio y CSR)

> **Propósito:** Documento de referencia técnica verificado contra fuentes primarias oficiales (Especificación y Javadoc de Jakarta Persistence 3.2, Hibernate ORM 7.x User Guide / Migration Guide / Releases / Javadoc, EclipseLink 5.0, Jakarta Data 1.0, MySQL Connector/J Docs, Wikibooks JPQL, artículo de troubleshooting DBeaver y Martin Fowler PoEAA) para fundamentar los apuntes de **RA-3 (Mapeo Objeto-Relacional / JPA & Hibernate)** y el **Complemento (Patrones internos del ORM, DTO, DAO vs Repositorio y Arquitectura CSR)**.
>
> **Resumen rápido de versiones verificadas:**
> - **Especificación ORM:** **Jakarta Persistence 3.2** (`jakarta.persistence:jakarta.persistence-api:3.2.0`, espacio de nombres `jakarta.persistence.*`, parte de **Jakarta EE 11**, esquemas `persistence_3_2.xsd` y `orm_3_2.xsd`).
> - **Hibernate ORM (`org.hibernate.orm:hibernate-core`):** Rama estable actual **7.4** (**`7.4.18.Final`**; rama `7.2` en *Limited Support* `7.2.26.Final`; `7.0`/`7.1`/`7.3` ya EOL). Requiere **Java 17+** (compatible Java 21 LTS), implementa **Jakarta Persistence 3.2** y exige **MariaDB ≥ 10.6** (compatible con `mariadb:10.11` LTS).
> - **EclipseLink (`org.eclipse.persistence:eclipselink`):** Rama **5.0.x** (**`5.0.0`** publicada mar. 2026 / parche **`5.0.1`**), primera serie certificada para **Jakarta Persistence 3.2** (Java 17+).
> - **Jakarta Data 1.0 (`jakarta.data:jakarta.data-api`):** **`1.0.2`** (parte de Jakarta EE 11, Java 17+; estandariza el patrón `@Repository`).
> - **MySQL Connector/J (`com.mysql:mysql-connector-j`):** Coordenadas Maven nuevas desde **`8.0.31+`** (reemplazan a `mysql:mysql-connector-java`); última serie GA verificada **`9.6.0`** (ene. 2026).

---

## PARTE A — Versiones, Estándares, Hibernate ORM 7.x y Jakarta Persistence 3.2

### 1. Versiones Reales, Artefactos Maven y Ecosistema Actual

#### 1.1 Tabla consolidada de artefactos y compatibilidad

| Tecnología / Artefacto | Coordenadas Maven actuales | Versión estable verificada | Requisitos JVM / Notas críticas |
|---|---|---|---|
| **Hibernate ORM** | `org.hibernate.orm:hibernate-core` | **`7.4.18.Final`** (rama estable `7.4`) | **Java 17+**. Cambio de `groupId` desde Hibernate 6.0 (`org.hibernate` → `org.hibernate.orm`). Implementa **Jakarta Persistence 3.2**. MariaDB mínima: **10.6**. |
| **Jakarta Persistence API** | `jakarta.persistence:jakarta.persistence-api` | **`3.2.0`** | **Java 17+**. Espacio de nombres `jakarta.persistence.*` (reemplaza al histórico `javax.persistence.*` de JPA ≤ 2.2). |
| **EclipseLink** | `org.eclipse.persistence:eclipselink` | **`5.0.0` / `5.0.1`** | **Java 17+**. Implementación de referencia/alternativa certificada para **Jakarta Persistence 3.2** (Jakarta EE 11). |
| **Jakarta Data API** | `jakarta.data:jakarta.data-api` | **`1.0.2`** | **Java 17+**. Parte de Jakarta EE 11. Estandariza `@Repository`, `BasicRepository`, `CrudRepository`, paginación y JDQL sobre JPA o NoSQL. |
| **MySQL Connector/J** | `com.mysql:mysql-connector-j` | **`9.6.0`** (GA ene. 2026) | **Cambio de coordenadas desde `8.0.31+`** (anterior legado: `mysql:mysql-connector-java`, congelado en `8.0.33` / deprecado). |

- **Cambio de `groupId` de Hibernate ORM (6.0+):** A partir de Hibernate ORM 6.0 los módulos principales pasaron de `org.hibernate:hibernate-core` a **`org.hibernate.orm:hibernate-core`**. Usar el `groupId` antiguo resuelve versiones legadas 5.x con el paquete `javax.persistence.*`.
- **Detección automática de dialecto (`MariaDBDialect`) y versión mínima de MariaDB:**
  - En Hibernate 6/7 ya **no es necesario ni recomendable** declarar explícitamente `hibernate.dialect=org.hibernate.dialect.MariaDBDialect` (ni dialectos antiguos con número de versión). Hibernate inspecciona los metadatos JDBC en tiempo de arranque y configura el dialecto exacto; fijar un dialecto estándar manualmente emite la advertencia **`HHH90000025`**.
  - En **Hibernate ORM 7.0+**, la versión mínima soportada de MariaDB subió de `10.5` a **MariaDB `10.6`** (totalmente compatible con **`mariadb:10.11` LTS**).
- **Obsolescencia de `*.hbm.xml` frente a `orm.xml` y `mapping.xml`:**
  - El formato XML propietario clásico `<hibernate-mapping>` (**`*.hbm.xml`**) quedó **oficialmente deprecado en Hibernate ORM 7.0** (registra la advertencia **`HHH90000028`** al arrancar) y está planificada su **eliminación definitiva en Hibernate 8.0**.
  - Las alternativas actuales son las **anotaciones Jakarta Persistence**, el descriptor XML estándar **`orm.xml`** validado contra **`orm_3_2.xsd`**, o el nuevo esquema nativo **`mapping.xml`** de Hibernate. Para migraciones heredadas, Hibernate 7 ofrece un transformador experimental en tiempo de ejecución (`hibernate.transform_hbm_xml.enabled=true`) o en tiempo de compilación vía plugin de Gradle.
- **Fuentes:** [Hibernate ORM Releases](https://hibernate.org/orm/releases/) | [Hibernate ORM 7.0 Migration Guide](https://docs.hibernate.org/orm/7.0/migration-guide/) | [Hibernate ORM 6.0 Migration Guide](https://docs.jboss.org/hibernate/orm/6.0/migrationguide/migration-guide.html) | [EclipseLink Downloads](https://eclipse.org/eclipselink/#downloads) | [Jakarta Data 1.0 Specification](https://jakarta.ee/specifications/data/1.0/jakarta-data-spec-1.0.html) | [MySQL Connector/J — Installing with Maven](https://dev.mysql.com/doc/connector-j/en/connector-j-installing-maven.html) | [MySQL Connector/J Release Notes](https://dev.mysql.com/doc/relnotes/connector-j/en/)

#### 1.2 Novedades clave de Jakarta Persistence 3.2
- **Espacio de nombres y esquemas XSD:**
  - Paquete Java: **`jakarta.persistence.*`** (incompatibilidad binaria con `javax.persistence.*` de JPA 2.2 y Hibernate 5).
  - Descriptor `persistence.xml`: `version="3.2"`, namespace `https://jakarta.ee/xml/ns/persistence`, esquema **`https://jakarta.ee/xml/ns/persistence/persistence_3_2.xsd`**.
  - Descriptor `orm.xml`: esquema **`https://jakarta.ee/xml/ns/persistence/orm_3_2.xsd`**.
- **`PersistenceConfiguration` (configuración programática *type-safe*):** Nueva clase estándar que permite construir un `EntityManagerFactory` directamente en Java SE/EE sin necesidad de `persistence.xml`, añadiendo entidades con `.managedClass(...)`, orígenes de datos y propiedades estándar tipadas (`PersistenceConfiguration.JDBC_URL`, `JDBC_USER`, `JDBC_PASSWORD`, `LOCK_TIMEOUT`, etc.) para finalizar con `.createEntityManagerFactory()`.
- **`EntityManagerFactory.runInTransaction(...)` y `callInTransaction(...)`:** Métodos funcionales añadidos a `EntityManagerFactory` que abren un `EntityManager`, inician la transacción, ejecutan la lambda (`Consumer<EntityManager>` o `Function<EntityManager, R>`), hacen `commit()` (o `rollback()` en caso de error) y cierran el `EntityManager` automáticamente, eliminando el código repetitivo manual.
- **`Query.getSingleResultOrNull()`:** Disponible en `Query`, `TypedQuery` y `StoredProcedureQuery`; devuelve `null` si no existen filas coincidentes en lugar de lanzar `NoResultException` (sigue lanzando `NonUniqueResultException` si hay más de una fila).
- **Propiedades estándar de generación de esquema (`jakarta.persistence.schema-generation.*`):**
  - `jakarta.persistence.schema-generation.database.action`: valores estándar `none`, `create`, `drop-and-create`, `drop`.
  - `jakarta.persistence.schema-generation.create-source` / `drop-source`: `metadata`, `script`, `metadata-then-script`, `script-then-metadata`.
  - `jakarta.persistence.sql-load-script-source`: ruta de un script SQL inicial para poblar datos tras crear el esquema.
  - Equivalente propietario de Hibernate (`hibernate.hbm2ddl.auto`): `none`, `validate`, `update`, `create`, `create-drop` (conviene recordar que `validate` y `update` son valores propios de Hibernate, no estándar JPA).
- **Fuentes:** [Jakarta Persistence 3.2 Specification (HTML)](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html) | [Jakarta Persistence 3.2 Javadoc — `PersistenceConfiguration`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/PersistenceConfiguration.html) | [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) | [`Query`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Query.html)

---

### 2. Cambios Rompedores, Entidades, Relaciones y Ciclo de Vida en Hibernate 6/7

#### 2.1 Eliminación y deprecación de métodos heredados de `org.hibernate.Session`
En **Hibernate ORM 7.0**, los métodos propietarios históricos de `Session` (deprecados desde Hibernate 6) fueron **eliminados definitivamente**, y `get()` fue marcado como **deprecado**:

| Método antiguo en `Session` | Estado en Hibernate 7.x | Sustituto estándar JPA / Hibernate 7 | Notas semánticas |
|---|---|---|---|
| `session.save(obj)` | **Eliminado** | `session.persist(obj)` | `persist()` devuelve `void` (no devuelve el ID); hace persistente una instancia *transient*. |
| `session.update(obj)` | **Eliminado** | `session.merge(obj)` o *dirty checking* | Para entidades ya gestionadas basta modificar atributos (sin llamar a ningún método); para *detached*, `merge()` devuelve la nueva instancia gestionada. |
| `session.saveOrUpdate(obj)` | **Eliminado** | `persist(obj)` (si nueva) o `merge(obj)` (si *detached*) | También se eliminó `org.hibernate.annotations.CascadeType.SAVE_UPDATE` (usar `PERSIST` + `MERGE`). |
| `session.delete(obj)` | **Eliminado** | `session.remove(obj)` | Exige instancia gestionada (*managed*); sobre *detached* lanza `IllegalArgumentException`. |
| `session.load(Clase, id)` | **Eliminado** | `session.getReference(Clase, id)` | Misma semántica de proxy perezoso (no ejecuta `SELECT` inmediato). |
| `session.get(Clase, id)` | **Deprecado** | `session.find(Clase, id)` | Sigue compilando con aviso de deprecación; usar `find()` en código nuevo. |

- **`createSelectionQuery` y `createMutationQuery` (Hibernate 6+):** Frente al método genérico `createQuery(...)` (donde `Query` mezcla lecturas y mutaciones), Hibernate introdujo en `Session`/`QueryProducer`:
  - **`session.createSelectionQuery(hql, Clase.class)`** → devuelve `SelectionQuery<R>` (exclusivo para `SELECT`, valida la consulta al instanciar).
  - **`session.createMutationQuery(hql)`** → devuelve `MutationQuery` (exclusivo para `INSERT`, `UPDATE`, `DELETE` masivos; solo expone `executeUpdate()`).
- **Fuentes:** [Hibernate ORM 7.0 Migration Guide](https://docs.hibernate.org/orm/7.0/migration-guide/) | [Hibernate ORM Javadoc — `Session`](https://docs.hibernate.org/orm/current/javadocs/org/hibernate/Session.html) | [Hibernate ORM User Guide](https://docs.hibernate.org/orm/current/userguide/html_single/)

#### 2.2 Concurrencia: `SessionFactory` / `EntityManagerFactory` vs `Session` / `EntityManager`
- **`SessionFactory` / `EntityManagerFactory`:** Es **inmutable tras construirse, *thread-safe*, costoso de inicializar** (parsea metadatos, construye el pool de conexiones y el plan de consultas) e implementa `AutoCloseable`. Debe crearse **una única instancia (singleton) por base de datos y aplicación** y cerrarse al finalizar el programa.
- **`Session` / `EntityManager`:** Es ligero, mantiene el contexto de persistencia (caché de primer nivel L1) y **NO es *thread-safe***. Debe abrirse **uno por unidad de trabajo / petición / transacción** y cerrarse siempre (`try-with-resources` o `finally`).
- **Errata / antipatrón grave en diapositivas antiguas:** Declarar **`private static Session session;`** (o compartir un `EntityManager` en un campo estático/singleton) provoca corrupción de la caché L1, fugas de memoria por acumulación ilimitada de entidades y condiciones de carrera (*race conditions*) entre hilos.
- **Fuentes:** [Hibernate ORM Javadoc — `SessionFactory`](https://docs.hibernate.org/orm/current/javadocs/org/hibernate/SessionFactory.html) | [Hibernate ORM Javadoc — `Session`](https://docs.hibernate.org/orm/current/javadocs/org/hibernate/Session.html) | [Jakarta Persistence 3.2 Javadoc — `EntityManager`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManager.html)

#### 2.3 Reglas oficiales de una clase `@Entity` (Jakarta Persistence 3.2 §2.1)
1. Anotada con `@Entity` (o declarada en `orm.xml`) y con un identificador obligatorio (`@Id` o `@EmbeddedId`).
2. **Constructor sin argumentos `public` o `protected`** obligatorio para que el proveedor instancie la entidad por reflexión (puede tener constructores adicionales).
3. **La clase entidad NO puede ser `final`**, y **ningún método ni atributo persistente puede ser `final`** (imprescindible para que proveedores como Hibernate generen subclases proxy en tiempo de ejecución para *lazy loading* y seguimiento de cambios).
4. **Enumerados (`@Enumerated`):** El valor por defecto de JPA es **`EnumType.ORDINAL`** (persiste el entero `0, 1, 2...` de la declaración). **Buena práctica obligatoria:** especificar siempre **`@Enumerated(EnumType.STRING)`** para persistir el nombre de la constante y evitar que reordenar o insertar un nuevo valor en medio del `enum` corrompa silenciosamente todos los registros existentes en BD.
- **Fuente:** [Jakarta Persistence 3.2 Specification — Chapter 2: Entities](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html)

#### 2.4 Generación de claves (`GenerationType.IDENTITY`) y claves compuestas
- **Por qué `GenerationType.IDENTITY` dispara el `INSERT` inmediato en `persist()`:**
  - Todo objeto gestionado dentro de la caché de primer nivel (Identity Map) **debe tener su identificador asignado**.
  - Con `GenerationType.IDENTITY` (`AUTO_INCREMENT` en MariaDB/MySQL), la base de datos solo genera la clave **cuando se ejecuta el `INSERT`**. Por tanto, Hibernate no puede diferir la inserción hasta el `flush()`/`commit()` (modelo *transactional write-behind*): dispara el `INSERT` inmediatamente durante `persist()`, lo que además **desactiva el agrupamiento por lotes (*JDBC batching*)** para inserciones de esa entidad.
- **Claves compuestas (`@Embeddable` + `@EmbeddedId` + `@MapsId`):**
  - La clase de clave compuesta anotada con **`@Embeddable`** debe ser **`public`**, tener **constructor sin argumentos**, implementar **`Serializable`** y sobrescribir correctamente **`equals()` y `hashCode()`** basados en los campos de la clave.
  - La entidad declara el campo con **`@EmbeddedId`**.
  - Cuando parte (o toda) la clave primaria compuesta coincide con una clave foránea (`@ManyToOne` / `@OneToOne`), se anota la asociación con **`@MapsId("nombreCampoEnPk")`** (identidad derivada) para que JPA sincronice automáticamente el valor de la FK en el atributo correspondiente del `@EmbeddedId` sin duplicar columnas ni requerir `insertable = false, updatable = false`.
- **Fuentes:** [Jakarta Persistence 3.2 Specification — §2.4 Primary Keys and Entity Identity](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html) | [Hibernate ORM User Guide — Identifiers](https://docs.hibernate.org/orm/current/userguide/html_single/)

#### 2.5 Relaciones, `FetchType`, `N+1`, `cascade` vs `orphanRemoval` y herencia
- **Lado propietario (*owning side*) vs lado inverso (`mappedBy`):**
  - En una asociación bidireccional, el **lado propietario** es la entidad cuya tabla contiene la clave foránea (`@JoinColumn`; en relaciones `1:N` siempre es el lado `@ManyToOne`). Solo los cambios realizados en el lado propietario se persisten en la FK de la BD.
  - El **lado inverso** señala al propietario mediante el **atributo `mappedBy`** dentro de `@OneToMany(mappedBy = "...")`, `@OneToOne(mappedBy = "...")` o `@ManyToMany(mappedBy = "...")`.
  - **Errata crítica frecuente:** **NO existe ninguna anotación `@MappedBy`** en `jakarta.persistence`; `mappedBy` es siempre un **atributo** de la anotación de relación.
- **`FetchType` por defecto en la especificación JPA:**
  - **`@OneToMany`** y **`@ManyToMany`**: **`FetchType.LAZY`** por defecto.
  - **`@ManyToOne`** y **`@OneToOne`**: **`FetchType.EAGER`** por defecto (en diseño real suele cambiarse explícitamente a `FetchType.LAZY` para evitar cascadas de `JOIN`s innecesarios).
- **`LazyInitializationException` y problema `N+1`:**
  - Acceder a un proxy o colección `LAZY` después de cerrar la `Session` / `EntityManager` (entidad en estado *detached*) lanza **`org.hibernate.LazyInitializationException`**.
  - **Problema `N+1`:** Cargar una lista de `N` entidades padre (`1` consulta) y luego recorrer una relación `LAZY` de cada una dispara `N` consultas adicionales (`1 + N`). **Solución principal:** usar **`JOIN FETCH`** en JPQL/HQL (`SELECT p FROM Pelicula p JOIN FETCH p.sesiones`) o **`@EntityGraph`** para traer el grafo necesario en una única consulta SQL.
- **`cascade` vs `orphanRemoval`:**
  - `cascade = {CascadeType.PERSIST, CascadeType.MERGE, ...}` propaga operaciones explícitas de `EntityManager` del padre a las entidades asociadas.
  - `orphanRemoval = true` (disponible solo en `@OneToOne` y `@OneToMany`) elimina automáticamente de la BD cualquier entidad hija que **se desvincule** del padre (p. ej. `padre.getHijos().remove(hijo)` o `padre.setDetalle(null)`), aunque el padre siga existiendo.
  - **Peligro grave:** Nunca usar `CascadeType.REMOVE` (ni `CascadeType.ALL`, que incluye `REMOVE`) en **`@ManyToOne`** (borrar un hijo borraría al padre compartido por otros hijos) ni en **`@ManyToMany`** (borrar una entidad de un extremo borraría las entidades del otro extremo referenciadas por otras filas).
- **Estrategias de herencia JPA:**
  - **`@MappedSuperclass`:** Clase base Java con atributos/anotaciones reutilizables (p. ej. `id`, `creadoEn`), **no es una `@Entity`**, no genera tabla propia y **no admite consultas polimórficas** (`FROM Base`).
  - **`InheritanceType.SINGLE_TABLE` (defecto de JPA):** Toda la jerarquía en una sola tabla con columna discriminadora (`@DiscriminatorColumn`); máximo rendimiento (sin `JOIN`), pero las columnas exclusivas de subclases no pueden llevar `NOT NULL` en BD.
  - **`InheritanceType.JOINED`:** Una tabla para la superclase y una tabla por cada subclase unidas por PK/FK; esquema normalizado con `NOT NULL` en subclases, a costa de `JOIN` en lecturas.
  - **`InheritanceType.TABLE_PER_CLASS`:** Una tabla completa e independiente por cada clase concreta (incluyendo columnas heredadas); las consultas polimórficas exigen `UNION` costosos y desaconsejan `GenerationType.IDENTITY`.
- **Fuentes:** [Jakarta Persistence 3.2 Specification — §2.10–§2.12](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html) | [Hibernate ORM User Guide — Associations & Inheritance](https://docs.hibernate.org/orm/current/userguide/html_single/)

#### 2.6 Estados del ciclo de vida, `FlushMode`, `merge()` y `remove()`
- **Los 4 estados del ciclo de vida de una entidad:**
  1. **New / Transient (Nueva / Transitoria):** Instanciada con `new`, sin identidad en BD ni asociada a ningún contexto de persistencia.
  2. **Managed / Persistent (Gestionada / Persistente):** Asociada a un `EntityManager`/`Session` abierto; sus cambios en memoria se detectan automáticamente (*dirty checking*) y se sincronizan en el *flush*.
  3. **Detached (Separada / Desconectada):** Tuvo representación en BD, pero su `EntityManager` se cerró (`close()`), limpió (`clear()`) o se desvinculó (`detach()`). Sus cambios ya no se guardan solos.
  4. **Removed (Eliminada):** Marcada para borrado con `remove()`; se emitirá el `DELETE` en el siguiente *flush*/*commit*.
- **Modos de sincronización (`FlushMode`):**
  - En JPA estándar (`FlushModeType`): **`AUTO`** (defecto: sincroniza antes de ejecutar consultas que puedan verse afectadas y al hacer `commit`) y **`COMMIT`** (solo sincroniza al confirmar la transacción).
  - En Hibernate nativo (`org.hibernate.FlushMode`): añade **`ALWAYS`** (sincroniza antes de **toda** consulta sin excepción) y **`MANUAL`** (solo sincroniza cuando la aplicación llama explícitamente a `session.flush()`).
- **Trampa de `merge(obj)`:** Al fusionar una instancia *detached*, `EntityManager.merge(obj)` copia su estado en una instancia gestionada (nueva o ya existente en L1) y **devuelve esa instancia gestionada** (`T gestionada = em.merge(obj);`). **El argumento `obj` pasado a `merge()` permanece *detached***; seguir modificando `obj` en vez de la referencia devuelta pierde esos cambios.
- **Trampa de `remove(obj)` sobre objeto *detached*:** Según el contrato de Jakarta Persistence, invocar `em.remove(obj)` sobre una entidad **separada (*detached*)** lanza **`IllegalArgumentException`** (*"Removing a detached instance"*). Debe re-gestionarse primero (`em.remove(em.contains(obj) ? obj : em.merge(obj))`) o cargarse con `find()`/`getReference()` dentro de la misma sesión.
- **Fuentes:** [Jakarta Persistence 3.2 Javadoc — `EntityManager`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManager.html) | [Hibernate ORM Javadoc — `FlushMode`](https://docs.hibernate.org/orm/current/javadocs/org/hibernate/FlushMode.html)

---

### 3. JPQL / HQL, SQL Nativo y Criteria API

#### 3.1 Confirmación crítica: `NativeQuery` no existe en JPA estándar
- **Errata frecuente en apuntes:** En la especificación estándar **Jakarta Persistence (`jakarta.persistence.*`)** (ni en el antiguo `javax.persistence.*`) **NO existen las interfaces `NativeQuery` ni `NativeTypedQuery`**.
- `EntityManager.createNativeQuery(...)` (en cualquiera de sus sobrecargas) devuelve siempre **`jakarta.persistence.Query`**.
- La interfaz **`org.hibernate.query.NativeQuery<T>`** pertenece exclusivamente a la **API propietaria de Hibernate** (obtenida mediante `session.createNativeQuery(sql, Clase.class)`).
- **Fuentes:** [Jakarta Persistence 3.2 Javadoc — `EntityManager#createNativeQuery`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManager.html) | [Hibernate ORM Javadoc — `NativeQuery`](https://docs.hibernate.org/orm/current/javadocs/org/hibernate/query/NativeQuery.html)

#### 3.2 Tipos de retorno de agregados JPQL (JPA 3.2 §4.8.5), proyecciones y operadores
Según la especificación de Jakarta Persistence y la referencia de JPQL en Wikibooks:

| Función agregada JPQL | Tipo Java devuelto | Resultado si hay 0 filas |
|---|---|---|
| **`COUNT(...)`** | **`Long`** | **`0L`** (nunca `null`) |
| **`SUM(campo entero)`** (`byte`/`short`/`int`/`long`) | **`Long`** | **`null`** |
| **`SUM(campo flotante)`** (`float`/`double`) | **`Double`** | **`null`** |
| **`SUM(BigInteger)` / `SUM(BigDecimal)`** | **`BigInteger`** / **`BigDecimal`** | **`null`** |
| **`AVG(...)`** | **`Double`** | **`null`** |
| **`MIN(...)` / `MAX(...)`** | Tipo del atributo evaluado | **`null`** |

- *Nota:* Todas las funciones agregadas descartan valores `NULL` antes de calcular (salvo `COUNT` de filas/identificadores). Al devolver `null` en conjuntos vacíos, asignar el resultado de `SUM`/`AVG` a un tipo primitivo (`long`, `double`) sin comprobar nulidad lanza `NullPointerException`.
- **Proyección directa a DTO / `record` (`SELECT NEW`):**
  - `SELECT NEW com.ejemplo.dto.ResumenPelicula(p.titulo, COUNT(s)) FROM Pelicula p LEFT JOIN p.sesiones s GROUP BY p.titulo`
  - Exige el **nombre totalmente cualificado** de la clase o `record` Java 17+ y un constructor público con firma exactamente coincidente con los tipos proyectados. Los objetos devueltos **no son gestionados** por la caché L1.
- **Operadores de colecciones y paginación:**
  - `WHERE p.sesiones IS EMPTY` / `IS NOT EMPTY` y `SIZE(p.sesiones)` permiten filtrar colecciones mapeadas sin escribir subconsultas `EXISTS`/`COUNT` manuales.
  - Paginación estándar portable: `query.setFirstResult(offset).setMaxResults(limite)` (conviene combinar siempre con `ORDER BY` determinista; evitar `JOIN FETCH` de colecciones junto a paginación porque Hibernate se ve obligado a paginar en memoria).
- **Consultas masivas (`UPDATE` / `DELETE`) y `UPDATE VERSIONED`:**
  - Las sentencias masivas JPQL/HQL (`executeUpdate()`) se envían directamente a la BD **eludiendo el contexto de persistencia (caché L1)** y los *callbacks* del ciclo de vida. Cualquier entidad ya cargada en memoria quedará desactualizada hasta hacer `em.clear()` o `em.refresh(...)`.
  - Un `UPDATE` masivo estándar **NO actualiza automáticamente la columna `@Version`**. En Hibernate HQL existe la cláusula propietaria **`UPDATE VERSIONED Entidad e SET ...`** que incrementa el contador de versión en lote (compatible con campos numéricos/timestamp estándar, no con `UserVersionType`).
- **SQL nativo y `flush()` previo:**
  - Las consultas nativas ejecutan SQL literal contra la BD. Si hay cambios en memoria pendientes de volcado (*dirty checking* / `persist` diferido) y el proveedor no puede deducir automáticamente qué tablas lee el SQL nativo (o `FlushMode` es `COMMIT`/`MANUAL`), la consulta nativa **verá datos obsoletos** a menos que se invoque **`em.flush()`** antes de ejecutarla.
- **Seguridad contra inyección HQL/JPQL y Criteria API:**
  - Concatenar entradas del usuario en una cadena JPQL/HQL (`"... WHERE u.nombre = '" + input + "'"`) es vulnerable a **inyección HQL/JPQL**. Deben usarse siempre **parámetros nombrados (`:nombre`)** o **posicionales (`?1`)** enlazados con `setParameter(...)`.
  - Cuando los filtros de búsqueda son dinámicos y opcionales, **Criteria API** (`CriteriaBuilder`, `CriteriaQuery`, `Root`) permite construir consultas de forma programática y *type-safe* sin concatenación de texto.
- **Fuentes:** [Jakarta Persistence 3.2 Specification — §4.8.5 Aggregate Functions](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html) | [Wikibooks — Java Persistence / JPQL](https://en.wikibooks.org/wiki/Java_Persistence/JPQL) | [Hibernate ORM User Guide — HQL & Bulk Operations (`UPDATE VERSIONED`)](https://docs.hibernate.org/orm/current/userguide/html_single/)

---

### 4. Transacciones, Excepciones, Concurrencia y Erratas de Configuración

#### 4.1 Jerarquía de excepciones y desambiguación crítica
- **`jakarta.persistence.PersistenceException`:** Excepción raíz estándar de JPA. Hereda de **`java.lang.RuntimeException`** (es ***unchecked***, a diferencia de `java.sql.SQLException` en JDBC que es *checked*). Salvo excepciones de consulta específicas (`NoResultException`, `NonUniqueResultException`, `LockTimeoutException`, `QueryTimeoutException`), cualquier `PersistenceException` marca la transacción activa para *rollback*.
- **Subclases y excepciones clave:**
  - **`RollbackException`:** Lanzada por `EntityTransaction.commit()` cuando la transacción falla al confirmar; la causa real (p. ej. violación de `UNIQUE`, `FK` o conflicto de `@Version`) viene envuelta en **`e.getCause()`**.
  - **`OptimisticLockException`:** Conflicto de **bloqueo optimista** mediante **`@Version`**: Hibernate emite `UPDATE tabla SET ..., version = v + 1 WHERE id = ? AND version = v`; si el SGBD devuelve `0` filas actualizadas porque otra transacción modificó la fila antes, se lanza `OptimisticLockException`.
  - **`LockModeType.PESSIMISTIC_WRITE`:** **Bloqueo pesimista** exclusivo a nivel de BD (traducido en MariaDB/MySQL a **`SELECT ... FOR UPDATE`**); bloquea las filas leídas hasta `COMMIT`/`ROLLBACK` y requiere una transacción activa (si no la hay → `TransactionRequiredException`; si vence el tiempo de espera → `LockTimeoutException` o `PessimisticLockException`).
  - **`EntityNotFoundException`:** Lanzada cuando falla la resolución de una referencia perezosa (`getReference()`) porque la fila no existe en BD (o durante `refresh()` de una entidad borrada).
  - **`NoResultException` / `NonUniqueResultException`:** Lanzadas por `Query.getSingleResult()` cuando hay `0` filas o más de `1` fila respectivamente (en JPA 3.2, `getSingleResultOrNull()` evita `NoResultException`).
  - **`TransactionRequiredException`:** Lanzada al invocar operaciones que modifican estado (`persist`, `merge`, `remove`, `flush`, `executeUpdate`, bloqueos) fuera de una transacción activa.
- **Desambiguación obligatoria — Dos `ConstraintViolationException` distintas:**
  1. **`org.hibernate.exception.ConstraintViolationException`:** Hereda de `org.hibernate.JDBCException`. Se produce en la **base de datos** al violar una restricción SQL (`PRIMARY KEY`, `UNIQUE`, `FOREIGN KEY`, `NOT NULL`, `CHECK`) durante el *flush*/*commit*.
  2. **`jakarta.validation.ConstraintViolationException`:** Pertenece a **Jakarta Bean Validation** (`@NotNull`, `@Size`, `@Email`, `@Min`, etc.). Se produce en la **capa Java** antes de enviar el SQL a la BD y expone `getConstraintViolations()` con el detalle de cada propiedad inválida.

#### 4.2 Regla de oro tras excepción y semántica real de `rollback()`
- **Descartar siempre la sesión tras excepción:** La documentación oficial de Hibernate establece textualmente: *"If the Session throws an exception, the transaction must be rolled back and the session discarded. The internal state of the Session might not be consistent with the database after the exception occurs."* Reutilizar una `Session` / `EntityManager` tras un fallo corrompe operaciones posteriores.
- **`rollback()` NO revierte el estado en memoria de los objetos Java:** Al revertir una transacción, se deshacen los cambios en la **base de datos** y las entidades pasan a estado *detached*, pero **los atributos mutados en memoria Java conservan los valores modificados antes del error** (no vuelven mágicamente a sus valores previos). Nunca deben reutilizarse ni re-fusionarse directamente sin recargarlos desde BD con `find()`.

#### 4.3 Erratas de configuración verificadas (diapositivas antiguas)
- **Valor por defecto real de `hibernate.show_sql`:** Es **`false`** (no `true`, corrigiendo erratas en material docente antiguo como la diapositiva 11). En producción se mantiene en `false` y, cuando se requiere trazar SQL en desarrollo, Hibernate recomienda configurar la categoría de logging `org.hibernate.SQL` a nivel `DEBUG` (y `org.hibernate.orm.jdbc.bind` a `TRACE` para parámetros enlazados).
- **Propiedad correcta para el usuario de BD:**
  - En estándar **Jakarta Persistence (`persistence.xml` / `PersistenceConfiguration`)**: **`jakarta.persistence.jdbc.user`** (junto a `jakarta.persistence.jdbc.url`, `jakarta.persistence.jdbc.password` y `jakarta.persistence.jdbc.driver`).
  - En propiedades nativas de **Hibernate (`hibernate.cfg.xml`)**: **`hibernate.connection.username`** (junto a `hibernate.connection.url`, `hibernate.connection.password`, `hibernate.connection.driver_class`).
  - **Errata a evitar:** **`hibernate.connection.user`** no es el nombre oficial estándar (el estándar Hibernate es `hibernate.connection.username` y el estándar JPA es `jakarta.persistence.jdbc.user`).
- **Fuentes:** [Jakarta Persistence 3.2 Javadoc — `PersistenceException`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/PersistenceException.html) | [`RollbackException`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/RollbackException.html) | [`OptimisticLockException`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/OptimisticLockException.html) | [`LockModeType`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/LockModeType.html) | [`TransactionRequiredException`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/TransactionRequiredException.html) | [Jakarta Bean Validation Javadoc — `ConstraintViolationException`](https://jakarta.ee/specifications/bean-validation/3.1/apidocs/jakarta.validation/jakarta/validation/ConstraintViolationException.html) | [Hibernate ORM User Guide — Configuration Properties & Transactions](https://docs.hibernate.org/orm/current/userguide/html_single/)

---

### 5. Troubleshooting MySQL 8/9 y DBeaver (`Public Key Retrieval is not allowed`)

#### 5.1 Causa oficial en MySQL 8/9 y MySQL Connector/J
- Desde **MySQL 8.0** (y mantenido en MySQL 8.4/9.x), el plugin de autenticación por defecto pasó de `mysql_native_password` a **`caching_sha2_password`**.
- Cuando un cliente JDBC (aplicación Java o DBeaver) conecta a MySQL **sin cifrado TLS** (`useSSL=false` o `sslMode=DISABLED`), el driver necesita obtener la **clave pública RSA** del servidor para cifrar la contraseña antes de enviarla por red.
- Por seguridad contra ataques *Man-in-the-Middle* (donde un proxy malicioso podría inyectar su propia clave pública para capturar credenciales), MySQL Connector/J establece por defecto **`allowPublicKeyRetrieval=false`**. Al intentarlo sin TLS, la conexión falla con:
  > `Public Key Retrieval is not allowed` (`SQLNonTransientConnectionException` / `InvalidConnectionAttributeException`).

#### 5.2 Soluciones verificadas (desarrollo local vs producción)
1. **Entorno de desarrollo local (JDBC URL):** Añadir `allowPublicKeyRetrieval=true` (y `useSSL=false` si no hay TLS):
   ```text
   jdbc:mysql://localhost:3306/mi_bd?allowPublicKeyRetrieval=true&useSSL=false
   ```
   *(En ficheros XML como `persistence.xml` o `hibernate.cfg.xml`, escapar `&` como `&amp;`.)*
2. **En DBeaver (pasos verificados en el artículo de referencia):**
   - Clic derecho sobre la conexión MySQL → **Edit Connection** → pestaña **Driver Properties**.
   - Cambiar **`allowPublicKeyRetrieval`** a **`TRUE`** (y, en local sin TLS, **`useSSL`** a **`false`**) → **OK** y reconectar.
3. **Entorno de producción (recomendado por Oracle/MySQL):** No activar `allowPublicKeyRetrieval=true`; en su lugar habilitar **TLS** (`sslMode=REQUIRED` / `VERIFY_CA` / `VERIFY_IDENTITY`) o suministrar localmente la clave pública del servidor mediante `serverRSAPublicKeyFile`.
- **Fuentes:** [MySQL Connector/J — Security Configuration Properties (`allowPublicKeyRetrieval`)](https://dev.mysql.com/doc/connector-j/en/connector-j-connp-props-security.html) | [MySQL Connector/J — Configuration Properties Reference](https://dev.mysql.com/doc/connector-j/en/connector-j-reference-configuration-properties.html) | [Devan Naratama (Medium) — Troubleshooting DBeaver: Public Key Retrieval is not allowed](https://medium.com/@kiena/troubleshooting-dbeaver-public-key-retrieval-is-not-allowed-error-29f203d745c5)

---

## PARTE B — Patrones de Diseño en ORM y Arquitectura de Capas (Complemento RA-3)

### 6. Patrones Internos de Hibernate (Martin Fowler — PoEAA)

Hibernate ORM no es un bloque monolítico arbitrario, sino la implementación integrada de cinco patrones clásicos documentados por **Martin Fowler** en *Patterns of Enterprise Application Architecture (PoEAA)*:

| Patrón (Fowler PoEAA) | Definición oficial | Cómo se materializa en JPA / Hibernate | Fuente primaria |
|---|---|---|---|
| **Data Mapper** | Capa de software que transfiere datos bidireccionalmente entre los objetos en memoria y la BD manteniéndolos independientes entre sí. | **El propio motor Hibernate/JPA ES el Data Mapper** (las entidades del dominio no contienen SQL ni código JDBC). | [Fowler — Data Mapper](https://martinfowler.com/eaaCatalog/dataMapper.html) |
| **Identity Map** | Garantiza que cada registro de BD se cargue una sola vez en memoria guardando los objetos cargados en un mapa por clave primaria. | La **caché de primer nivel (L1)** del `EntityManager`/`Session`: dos `find(Pelicula.class, 1L)` en la misma sesión devuelven la **misma referencia** (`p1 == p2`). | [Fowler — Identity Map](https://martinfowler.com/eaaCatalog/identityMap.html) |
| **Unit of Work** | Mantiene la lista de objetos afectados por una transacción de negocio (nuevos, modificados, borrados) y coordina su escritura y concurrencia en un solo paso. | El **contexto de persistencia** + ***dirty checking*** + ***flush*** al hacer `commit()`. | [Fowler — Unit of Work](https://martinfowler.com/eaaCatalog/unitOfWork.html) |
| **Lazy Load** | Objeto que no contiene inicialmente todos los datos necesarios, pero sabe cómo obtenerlos bajo demanda. | **Proxies dinámicos** (`getReference()`, `@ManyToOne(fetch = LAZY)`) y **colecciones persistentes** (`PersistentBag`/`PersistentSet`) en `*ToMany`. | [Fowler — Lazy Load](https://martinfowler.com/eaaCatalog/lazyLoad.html) |
| **Optimistic Offline Lock** | Previene conflictos entre transacciones concurrentes detectando el conflicto al guardar y abortando la transacción. | Anotación **`@Version`** → `UPDATE ... WHERE id = ? AND version = v` → **`OptimisticLockException`**. | [Fowler — Optimistic Offline Lock](https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html) |

---

### 7. DTO, Mapper de DTO vs Data Mapper, DAO vs Repositorio y Arquitectura CSR

#### 7.1 DTO (*Data Transfer Object*) con `record` de Java 17+ y Mapper de DTO
- **Definición (Fowler PoEAA):** Objeto plano que agrupa datos para transportarlos entre capas o fronteras de proceso (p. ej. servicio → controlador / API / interfaz gráfica) sin lógica de persistencia ni proxies del ORM.
- **Por qué los `record` de Java 17+ son ideales como DTOs:** Son inmutables por diseño, generan automáticamente constructor canónico, accesores, `equals()`, `hashCode()` y `toString()`, y no necesitan constructor sin argumentos ni clases no-`final` (porque **no son entidades JPA**).
- **Problemas graves que evita devolver DTOs en lugar de entidades `@Entity`:**
  1. **`LazyInitializationException`:** La vista o serializador nunca accede a proxies no inicializados fuera de la transacción.
  2. **Bucles infinitos de serialización JSON:** Evita ciclos bidireccionales (`Pelicula → List<Sesion> → Pelicula → ...`).
  3. **Fuga de datos internos / seguridad (*over-posting* y exposición):** Oculta atributos sensibles o de infraestructura (`passwordHash`, `@Version`, marcas de auditoría, claves internas).
  4. **Desacoplamiento:** Permite evolucionar el esquema de BD/entidades sin romper el contrato público de la interfaz o API.
- **Distinción terminológica clave — *Data Mapper* vs *DTO Mapper*:**
  - ***Data Mapper* (Fowler):** Traduce entre **Base de Datos ↔ Entidad de Dominio** (= Hibernate/JPA).
  - ***DTO Mapper* (`toDto` / `toEntity`):** Traduce entre **Entidad de Dominio ↔ DTO** en la capa de aplicación/servicio.
  - **Regla de ejecución de `toDto(...)`:** La conversión a DTO **debe ejecutarse dentro de la transacción activa** (antes de cerrar el `EntityManager`), momento en el que los atributos *lazy* necesarios siguen siendo accesibles — o bien construirse directamente en la consulta con **`SELECT NEW ...`** para no cargar siquiera la entidad completa.
- **Fuente:** [Martin Fowler PoEAA — Data Transfer Object](https://martinfowler.com/eaaCatalog/dataTransferObject.html)

#### 7.2 DAO frente a Repositorio (en un proyecto con ORM)

| Criterio | DAO (*Data Access Object*) | Repositorio (Fowler PoEAA / DDD) |
|---|---|---|
| **Nivel de abstracción** | Cercano a la tabla y a las operaciones CRUD técnicas de almacenamiento. | Cercano al **dominio**: ofrece la ilusión de una **colección en memoria** de agregados del dominio. |
| **Vocabulario típico** | `insertar`, `actualizar`, `eliminar`, `buscarPorId`, `listarTodos`. | `anadir` (`add`), `quitar` (`remove`), `buscarPorId`, `buscarActivasPorGenero(...)` — **sin método `actualizar` explícito** cuando trabaja con una *Unit of Work* (JPA/Hibernate), porque modificar un agregado gestionado se persiste automáticamente al hacer `commit()` por *dirty checking*. |
| **Alcance** | Suele existir un DAO por tabla. | Existe un Repositorio por **raíz de agregado** (no por cada tabla hija o intermedia). |
| **Estandarización actual** | Patrón de diseño (Core J2EE Patterns). | Estandarizado en Jakarta EE 11 mediante **Jakarta Data 1.0** (`@Repository`). |

- **Fuentes:** [Martin Fowler PoEAA — Repository](https://martinfowler.com/eaaCatalog/repository.html) | [Jakarta Data 1.0 Specification](https://jakarta.ee/specifications/data/1.0/jakarta-data-spec-1.0.html)

#### 7.3 Arquitectura en Capas CSR (Controlador → Servicio → Repositorio / DAO)
Estructura canónica para aplicaciones empresariales y proyectos DAM con JPA/Hibernate:
1. **Controlador (*Controller* / capa de presentación o CLI/REST):**
   - Recibe la entrada del usuario o petición externa, valida formato básico, delega en el Servicio y devuelve/muestra **DTOs** (nunca gestiona `EntityManager`, transacciones ni SQL/JPQL).
2. **Servicio (*Service* / capa de lógica de negocio):**
   - Implementa los **casos de uso** y reglas de negocio.
   - **Define y controla las fronteras transaccionales** (`begin` → operaciones sobre uno o varios repositorios → `toDto(...)` → `commit` / `rollback`, o `emf.callInTransaction(...)` en JPA 3.2).
   - Orquesta múltiples repositorios dentro de la **misma `Session` / `EntityManager`** para garantizar atomicidad y traduce entidades gestionadas a DTOs antes de devolver el resultado al Controlador.
3. **Repositorio / DAO (*Repository* / capa de persistencia):**
   - Encapsula exclusivamente el acceso a datos (`EntityManager` / `Session`, JPQL, Criteria API).
   - Recibe el `EntityManager` / `Session` activo de la transacción (o lo inyecta el contenedor) y **no contiene reglas de negocio ni abre/confirma transacciones propias** cuando participa en operaciones compuestas del Servicio.

---

## Índice Rápido de Fuentes Primarias Verificadas

- **Jakarta Persistence 3.2:** [Especificación HTML](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html) | [Especificación PDF](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.pdf) | [Javadoc API](https://jakarta.ee/specifications/persistence/3.2/apidocs/) | [`persistence_3_2.xsd`](https://jakarta.ee/xml/ns/persistence/persistence_3_2.xsd) | [`orm_3_2.xsd`](https://jakarta.ee/xml/ns/persistence/orm_3_2.xsd)
- **Hibernate ORM 7.x:** [Releases oficiales](https://hibernate.org/orm/releases/) | [User Guide (Current)](https://docs.hibernate.org/orm/current/userguide/html_single/) | [Hibernate 7.0 Migration Guide](https://docs.hibernate.org/orm/7.0/migration-guide/) | [Hibernate 6.0 Migration Guide](https://docs.jboss.org/hibernate/orm/6.0/migrationguide/migration-guide.html) | [Javadoc Current (`Session`, `NativeQuery`, `FlushMode`)](https://docs.hibernate.org/orm/current/javadocs/)
- **EclipseLink & Jakarta Data:** [EclipseLink Downloads](https://eclipse.org/eclipselink/#downloads) | [Jakarta Data 1.0 Spec](https://jakarta.ee/specifications/data/1.0/jakarta-data-spec-1.0.html) | [Jakarta Bean Validation `ConstraintViolationException`](https://jakarta.ee/specifications/bean-validation/3.1/apidocs/jakarta.validation/jakarta/validation/ConstraintViolationException.html)
- **MySQL Connector/J & DBeaver:** [Maven Installation](https://dev.mysql.com/doc/connector-j/en/connector-j-installing-maven.html) | [Security Properties (`allowPublicKeyRetrieval`)](https://dev.mysql.com/doc/connector-j/en/connector-j-connp-props-security.html) | [Release Notes](https://dev.mysql.com/doc/relnotes/connector-j/en/) | [DBeaver Troubleshooting (Medium)](https://medium.com/@kiena/troubleshooting-dbeaver-public-key-retrieval-is-not-allowed-error-29f203d745c5)
- **JPQL & Patrones PoEAA:** [Wikibooks — Java Persistence / JPQL](https://en.wikibooks.org/wiki/Java_Persistence/JPQL) | [Martin Fowler PoEAA — Data Mapper](https://martinfowler.com/eaaCatalog/dataMapper.html) | [Identity Map](https://martinfowler.com/eaaCatalog/identityMap.html) | [Unit of Work](https://martinfowler.com/eaaCatalog/unitOfWork.html) | [Lazy Load](https://martinfowler.com/eaaCatalog/lazyLoad.html) | [Optimistic Offline Lock](https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html) | [Data Transfer Object](https://martinfowler.com/eaaCatalog/dataTransferObject.html) | [Repository](https://martinfowler.com/eaaCatalog/repository.html)
