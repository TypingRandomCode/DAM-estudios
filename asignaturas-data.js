/* =========================================================================
   CUADERNO DAM2 — ESTRUCTURA DE ASIGNATURAS DIVIDIDAS POR RAs (RA-1, RA-2...)
   -------------------------------------------------------------------------
   Cada asignatura tiene un array `ras`:
   {
     id: 'RA-1',
     title: 'Título del Resultado de Aprendizaje',
     summary: 'Resumen breve de lo que cubre este RA.',
     topics: [
       {
         id: 'ad-ra1-t1',
         tag: 'TEMA 01 · GUÍA VISUAL',
         title: 'Título del tema',
         summary: 'Pequeña explicación clara del contenido del tema.',
         keywords: ['Palabra 1', 'Palabra 2'],
         href: './temas/ad/ra1-tema1.html' // vacío "" si aún está en construcción
       }
     ]
   }
   ========================================================================= */
window.DAM2_ASIGNATURAS = {
  ad: {
    id: 'ad',
    order: '01',
    short: 'AD',
    name: 'Acceso a Datos',
    tagline: 'JAVA I/O · JDBC 4.3 · HIBERNATE 7 · MONGODB 8 · BASEX 12.4 · MAVEN',
    accentVar: '--accent',
    badgeBg: '#111111',
    badgeInk: '#c6ff00',
    description: 'Persistencia de datos en Java: ficheros (I/O, NIO.2, RandomAccessFile, XML/XPath, Jackson y OpenCSV), bases relacionales con JDBC seguro, ORM con Hibernate 7 / Jakarta Persistence 3.2 y bases documentales nativas con MongoDB 8.0 y BaseX 12.4 (XQuery).',
    ras: [
      {
        id: 'RA-1',
        title: 'Utilización de Ficheros: Java I/O, NIO.2, RandomAccessFile, XML, XPath, Jackson y OpenCSV',
        summary: 'Unificación de los 9 materiales de clase (UT01 Ficheros, Arquitectura NIO.2, Ra-Ma Cap. 1, XPath, JDOM2, Jackson, OpenCSV y Conversión de formatos), auditada contra Oracle JDK 21 Javadoc, OpenJDK JEPs, W3C, Jakarta EE 10 y NVD con 14 erratas y obsolescencias corregidas.',
        topics: [
          {
            id: 'ad-ra1-t1',
            tag: 'TEMA 01 · FILE VS NIO.2',
            title: 'De java.io.File a NIO.2 (Path, Files, ByteBuffer y Canales)',
            summary: 'Texto vs binario, los 4 defectos de java.io.File, Path.of() (Java 11+), Files.createDirectories/copy/mismatch/walk, ByteBuffer (position/limit/capacity), MappedByteBuffer (JEP 454) y Viz #1.',
            keywords: ['Path.of()', 'Files.mismatch', 'ByteBuffer', 'Viz #1'],
            href: './temas/ad/ra1-guia.html?view=m1'
          },
          {
            id: 'ad-ra1-t2',
            tag: 'TEMA 02 · FLUJOS Y SERIALIZ.',
            title: 'Streams, Decorador 8 KB, UTF-8 (JEP 400) y Serialización',
            summary: 'Bytes vs caracteres, deprecadas JDK 1.1 (StringBufferInputStream/LineNumberInputStream), FlujosTextoBuffered UTF-8, Serializable (0 métodos), StreamCorruptedException (MiObjectOutputStream) y Viz #2.',
            keywords: ['JEP 400 UTF-8', 'Decorador 8 KB', 'Serializable', 'Viz #2'],
            href: './temas/ad/ra1-guia.html?view=m2'
          },
          {
            id: 'ad-ra1-t3',
            tag: 'TEMA 03 · ACCESO DIRECTO',
            title: 'RandomAccessFile O(1): Modos, Registros 34 B y Borrado Lógico',
            summary: 'Modos r/rw/rws/rwd, puntero seek/getFilePointer/skipBytes, writeChars() vs writeUTF(), fórmula (id-1)*34, retroceso de 8 bytes al modificar salario, borrado lógico (-1) y Mapa de Bytes interactivo (Viz #3).',
            keywords: ['RandomAccessFile', 'r/rw/rws/rwd', '(id-1)*34', 'Viz #3'],
            href: './temas/ad/ra1-guia.html?view=m3'
          },
          {
            id: 'ad-ra1-t4',
            tag: 'TEMA 04 · XML JDK Y JAXB 4',
            title: 'DOM Seguro, SAX, StAX, XPath JAXP y Jakarta JAXB 4.0',
            summary: 'DOM vs SAX vs StAX, paquete real org.w3c.dom, getDocumentElement(), Transformer (adiós XMLSerializer), protección XXE, XPath.compile() (no thread-safe), JEP 320 → Jakarta JAXB 4.0 y Lab XPath (Viz #4).',
            keywords: ['org.w3c.dom', 'Transformer', 'XPath 1.0', 'Jakarta JAXB 4'],
            href: './temas/ad/ra1-guia.html?view=m4'
          },
          {
            id: 'ad-ra1-t5',
            tag: 'TEMA 05 · JDOM2 Y JACKSON',
            title: 'JDOM2 Seguro (2.0.6.1) y JSON con Jackson 2.x (vs 3.x)',
            summary: 'Parche obligatorio CVE-2021-33813, XMLOutputter con OutputStream en try-with-resources, XPath con jaxen, reglas JSON, Jackson 2.x vs 3.x (tools.jackson), TypeReference y JsonNode (path vs get).',
            keywords: ['CVE-2021-33813', 'JDOM2 2.0.6.1', 'TypeReference', 'JsonNode'],
            href: './temas/ad/ra1-guia.html?view=m5'
          },
          {
            id: 'ad-ra1-t6',
            tag: 'TEMA 06 · FORMATOS Y CE F',
            title: 'Conversión XML ↔ JSON ↔ CSV (OpenCSV) y Excepciones',
            summary: 'XmlMapper, anotaciones @Json* vs @JacksonXml*, round-trip con equals(), OpenCSV 5.12 tolerante (withThrowExceptions(false) + getCapturedExceptions()), jerarquía real de excepciones, Viz #5 y 6 flashcards 3D.',
            keywords: ['XmlMapper', 'OpenCSV 5.12', 'CE f Excepciones', 'Viz #5 + 6 FC'],
            href: './temas/ad/ra1-guia.html?view=m6'
          },
          {
            id: 'ad-ra1-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 14 Erratas Auditadas + Examen Global AD RA-1 (20 Q)',
            summary: 'Auditoría completa de las 14 erratas, vulnerabilidades y APIs eliminadas cazadas en los 9 PDFs de clase junto a un simulacro barajable de 20 preguntas con corrección inmediata.',
            keywords: ['14 Erratas', 'Deprecados JDK', 'Examen 20 Q'],
            href: './temas/ad/ra1-guia.html?view=m7'
          },
          {
            id: 'ad-ra1-t8',
            tag: 'TEMA 08 · PRÁCTICA + LABS',
            title: '20 Ejercicios Progresivos: I/O, NIO.2, XML, JSON, CSV y Maven',
            summary: '5 niveles progresivos: caza el bug (StreamCorrupted/XMLSerializer/List.class/catch), completa sintaxis, diagnóstico 2026, 5 prácticas guiadas y 3 mini-labs completos con soluciones comentadas.',
            keywords: ['20 Ejercicios', 'Caza el Bug', 'Labs Java 21'],
            href: './temas/ad/ra1-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-2',
        title: 'Manejo de Conectores: JDBC 4.3, MariaDB 10.11, H2, Transacciones, Rutinas y Patrón DAO',
        summary: 'Unificación de los 8 PDFs del curso (Guía CineVerso 56 págs., Presentación, Práctica de Perfiles, Tests Modelos A y B, manuales Docker MariaDB y apuntes heredados) y guía DAO, auditada contra Oracle JDK 21, MariaDB Connector/J 4.0, H2 y HikariCP con 14 erratas corregidas.',
        topics: [
          {
            id: 'ad-ra2-t1',
            tag: 'TEMA 01 · CONEXIÓN Y URL',
            title: 'Drivers Tipo 4, MariaDB 4.0 (sslMode), H2 Embebido y DataSource',
            summary: 'Desfase objeto-relacional, fin de JDBC-ODBC (JDK 8) y Class.forName (ServiceLoader), MariaDB 10.11 vs H2 (.mv.db y mem: DB_CLOSE_DELAY=-1), cambio sslMode=verify-full (CONJ-1321) y Viz #1.',
            keywords: ['ServiceLoader', 'sslMode=disable', 'H2 Embebido', 'Viz #1'],
            href: './temas/ad/ra2-guia.html?view=m1'
          },
          {
            id: 'ad-ra2-t2',
            tag: 'TEMA 02 · DDL, DML Y SQLI',
            title: 'EsquemaPerfiles, DatabaseMetaData, PreparedStatement y Lotes (1295)',
            summary: 'DDL ordenado (1005/1451), getImportedKeys vs getExportedKeys, defensa contra SQL Injection (E05), Statement.RETURN_GENERATED_KEYS y trampa Error 1295 en batch INSERT...SELECT + Viz #2.',
            keywords: ['getExportedKeys', 'SQL Injection', 'RETURN_GENERATED_KEYS', 'Error 1295'],
            href: './temas/ad/ra2-guia.html?view=m2'
          },
          {
            id: 'ad-ra2-t3',
            tag: 'TEMA 03 · RESULTSET Y FUGAS',
            title: 'Cursores, Trampa NULL/wasNull(), Tipos SQL y Fugas de Conexión',
            summary: 'getInt()→0 vs getObject(..., Integer.class), wasNull() después de leer (fix Diap. 35), INT UNSIGNED→Long, TYPE_SCROLL_INSENSITIVE + fetchSize=2, fuga en contarFilas() (Preg. 21) y Viz #3.',
            keywords: ['wasNull()', 'INT UNSIGNED', 'Scroll / Fetch', 'Viz #3'],
            href: './temas/ad/ra2-guia.html?view=m3'
          },
          {
            id: 'ad-ra2-t4',
            tag: 'TEMA 04 · TRANSACCIONES',
            title: 'ACID, Savepoint por Perfil, DDL Commit Implícito y FOR UPDATE',
            summary: 'Plantilla 4 pasos (autoCommit/commit/rollback/finally), huecos AUTO_INCREMENT, Savepoint en altaPerfiles, commit implícito de DDL, aislamiento InnoDB MVCC y experimento HeidiSQL FOR UPDATE + Viz #4.',
            keywords: ['Savepoint', 'DDL Implícito', 'FOR UPDATE', 'Viz #4'],
            href: './temas/ad/ra2-guia.html?view=m4'
          },
          {
            id: 'ad-ra2-t5',
            tag: 'TEMA 05 · RUTINAS SQL',
            title: 'Procedimientos y Funciones con CallableStatement (1064 y 1318)',
            summary: 'Sintaxis {call ...} y {? = call ...}, IN/OUT/INOUT y registerOutParameter, rutinas de CineVerso (resumen_perfil, perfiles_libres, minutos_por_genero), Error 1064 por DELIMITER // e INFORMATION_SCHEMA.',
            keywords: ['CallableStatement', 'registerOutParameter', 'Error 1064/1318', 'CineVerso'],
            href: './temas/ad/ra2-guia.html?view=m5'
          },
          {
            id: 'ad-ra2-t6',
            tag: 'TEMA 06 · EXC. Y PATRÓN DAO',
            title: '13 Códigos MariaDB, Regla Multi-Catch y Patrón DAO (ListaDao/PerfilDao)',
            summary: 'Jerarquía SQLException (1045/1062/1451/1452/4025), multi-catch ilegal JLS §14.20 (Preg. 23), DAO con Connection inyectada + Optional<T> + ReglaNegocioException, Viz #5 y 6 flashcards 3D.',
            keywords: ['Códigos MariaDB', 'Multi-catch JLS', 'Patrón DAO', 'Viz #5 + 6 FC'],
            href: './temas/ad/ra2-guia.html?view=m6'
          },
          {
            id: 'ad-ra2-t7',
            tag: 'TEMA 07 · AUDITORÍA + EXAMEN',
            title: '14 Erratas Auditadas, 10 Defensa Oral y Examen Global RA-2 (20 Q)',
            summary: 'Auditoría de las 14 erratas y obsoletos de los apuntes antiguos, los 6 errores penalizados, 10 respuestas de defensa oral desplegables y simulacro barajable de 20 preguntas estilo Tests A/B.',
            keywords: ['14 Erratas', '10 Defensa Oral', 'Examen 20 Q'],
            href: './temas/ad/ra2-guia.html?view=m7'
          },
          {
            id: 'ad-ra2-t8',
            tag: 'TEMA 08 · DOJO CINEVERSO',
            title: '20 Ejercicios Progresivos: Práctica Perfiles, Tests A/B, H2 y HikariCP',
            summary: '5 niveles progresivos: caza el bug (wasNull/fuga/multi-catch/RETURNS), sintaxis JDBC 4.3, diagnóstico Tests A y B, 5 prácticas guiadas CineVerso y 3 mini-labs (CopiaOffline H2, HikariCP y Checksum).',
            keywords: ['20 Ejercicios', 'Tests A y B', 'Práctica Perfiles'],
            href: './temas/ad/ra2-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-3',
        title: 'Mapeo Objeto-Relacional (ORM): Hibernate 7.4, Jakarta Persistence 3.2, JPQL, Criteria y @Version',
        summary: 'Unificación de los 8 PDFs del curso (Guía CineVerso UT3 68 págs., Presentación UT3, El Traductor Universal, Patrones Extra UT3, Diapositivas Hibernate 5, Proyecto Eclipse JPA y Persistir Entidades) más Wikibooks JPQL y DBeaver MySQL, auditada contra Hibernate ORM 7.4, Jakarta Persistence 3.2, EclipseLink 5.0 y MariaDB con 16 erratas corregidas.',
        topics: [
          {
            id: 'ad-ra3-t1',
            tag: 'TEMA 01 · ORM Y CONFIG',
            title: 'ORM, Jakarta Persistence 3.2, Hibernate 7.4 y persistence.xml',
            summary: 'Impedance mismatch, Hibernate 7.4 (org.hibernate.orm) vs Jakarta Persistence 3.2 vs EclipseLink 5.0, PersistenceConfiguration sin XML, autodetección de dialecto (HHH90000025), hbm2ddl.auto y Viz #1.',
            keywords: ['Hibernate 7.4', 'Jakarta 3.2', 'persistence.xml', 'Viz #1'],
            href: './temas/ad/ra3-guia.html?view=m1'
          },
          {
            id: 'ad-ra3-t2',
            tag: 'TEMA 02 · ENTIDADES Y N+1',
            title: 'Entidades, Relaciones (1:1, 1:N, N:M), @MapsId, LAZY y Problema N+1',
            summary: 'Reglas JPA de entidad, @GeneratedValue(IDENTITY), lado dueño vs mappedBy (no existe @MappedBy), @EmbeddedId/@MapsId, FetchType LAZY vs EAGER, LazyInitializationException, JOIN FETCH y Viz #2.',
            keywords: ['@MapsId / mappedBy', 'FetchType.LAZY', 'Problema N+1', 'Viz #2'],
            href: './temas/ad/ra3-guia.html?view=m2'
          },
          {
            id: 'ad-ra3-t3',
            tag: 'TEMA 03 · MAPEO XML',
            title: 'Mapeo XML Estándar (orm.xml 3.2) frente a *.hbm.xml Obsoleto',
            summary: 'Por qué *.hbm.xml emite HHH90000028 en Hibernate 7 y desaparece en Hibernate 8, cómo migrar a META-INF/orm.xml (orm_3_2.xsd), prioridad XML sobre anotaciones y estrategia mixta en proyectos legacy.',
            keywords: ['orm_3_2.xsd', 'HHH90000028', 'hbm.xml Deprecado', 'Herencia'],
            href: './temas/ad/ra3-guia.html?view=m3'
          },
          {
            id: 'ad-ra3-t4',
            tag: 'TEMA 04 · ESTADOS Y CRUD',
            title: 'Session, Estados (Transient/Managed/Detached/Removed), Flush y CRUD H7',
            summary: 'EntityManagerFactory vs EntityManager (no thread-safe), caché L1 (Identity Map), dirty checking, flush automático vs manual, adiós a save/update/delete/load en H7 (persist/merge/remove/find/getReference) y Viz #3.',
            keywords: ['Estados JPA', 'Dirty Checking', 'persist/merge', 'Viz #3'],
            href: './temas/ad/ra3-guia.html?view=m4'
          },
          {
            id: 'ad-ra3-t5',
            tag: 'TEMA 05 · CONSULTAS',
            title: 'HQL / JPQL (Wikibooks), SQL Nativo, NamedQuery y Criteria API',
            summary: 'JPQL sobre clases y atributos Java, TypedQuery, JOIN FETCH, proyecciones DTO (SELECT new), getSingleResultOrNull() (JPA 3.2), createNativeQuery (no existe NativeTypedQuery), Criteria API dinámica y Viz #4.',
            keywords: ['JPQL / HQL', 'JOIN FETCH', 'getSingleResultOrNull', 'Viz #4'],
            href: './temas/ad/ra3-guia.html?view=m5'
          },
          {
            id: 'ad-ra3-t6',
            tag: 'TEMA 06 · TX Y @VERSION',
            title: 'Transacciones (runInTransaction), Excepciones y Bloqueo Optimista @Version',
            summary: 'Plantilla tx.begin/commit/rollback segura y runInTransaction (JPA 3.2), ConstraintViolationException vs OptimisticLockException, control concurrente @Version (lost update) vs PESSIMISTIC_WRITE, Viz #5 y 6 flashcards 3D.',
            keywords: ['runInTransaction', '@Version Optimista', 'Rollback Seguro', 'Viz #5 + 6 FC'],
            href: './temas/ad/ra3-guia.html?view=m6'
          },
          {
            id: 'ad-ra3-t7',
            tag: 'TEMA 07 · AUDITORÍA + EXAMEN',
            title: '16 Erratas Auditadas, 12 Defensa Oral (CE a–g) y Examen Global RA-3 (20 Q)',
            summary: 'Auditoría completa de las 16 erratas y APIs eliminadas cazadas en los 8 PDFs (javax.persistence, @MappedBy, @EmbeddId, static Session, remove(update), show_sql), 12 preguntas de defensa oral y examen de 20 preguntas.',
            keywords: ['16 Erratas', '12 Defensa Oral', 'Examen 20 Q'],
            href: './temas/ad/ra3-guia.html?view=m7'
          },
          {
            id: 'ad-ra3-t8',
            tag: 'TEMA 08 · DOJO HIBERNATE 7',
            title: '20 Ejercicios Progresivos: CineVerso UT3, Migración H5→H7, DBeaver y CSR',
            summary: '5 niveles progresivos: caza el bug en diapositivas antiguas, sintaxis Hibernate 7 / JPA 3.2, diagnósticos DBeaver/N+1/@Version, prácticas guiadas CineVerso UT3, mini-lab CSR y checklist de entrega.',
            keywords: ['20 Ejercicios', 'CineVerso UT3', 'Migración H5→H7'],
            href: './temas/ad/ra3-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-4',
        title: 'UT4 (RA5 oficial DAM · 15 %): Bases de Datos Documentales Nativas — MongoDB 8.0 y BaseX 12.4',
        summary: 'Unificación de los 4 materiales oficiales de UT4 (Guía CineVerso 71 págs., Presentación 48 diapositivas, Práctica 1 Clubes en MongoDB y Práctica 2 Festival en BaseX) más auditoría de los 5 enlaces de Medium frente a MongoDB 8.0, Java Sync Driver 5.15/5.17, BSON 1.1, BaseX 12.4/13.0 y W3C XQuery 3.1 / XQUF 1.0.',
        topics: [
          {
            id: 'ad-ra4-t1',
            tag: 'TEMA 01 · NOSQL Y MODELADO',
            title: 'NoSQL (4 Familias), BSON (16 MiB / Decimal128 / UTC) y Embeber vs Referenciar',
            summary: 'Documentales nativas vs CLOB, vocabulario relacional↔documental, ObjectId de 12 bytes, trampa de zona horaria DST (atZone Madrid), CineVerso en 3 colecciones + Clubes y Viz #1.',
            keywords: ['BSON 16 MiB', 'Decimal128', 'Embeber vs Ref', 'Viz #1'],
            href: './temas/ad/ra4-guia.html?view=m1'
          },
          {
            id: 'ad-ra4-t2',
            tag: 'TEMA 02 · CONEXIÓN Y $JSONSCHEMA',
            title: 'Docker mongo:8.0 (--replSet rs0), Migración JDBC→Mongo y Validación $jsonSchema',
            summary: 'directConnection=true, MongoClients.create perezoso, E02Migracion (wasNull/Decimal128/atZone), colecciones implícitas vs explícitas, idempotencia Mongo 8 (código 48), $jsonSchema (121/11000) y Viz #2.',
            keywords: ['--replSet rs0', 'E02Migracion', '$jsonSchema 121', 'Viz #2'],
            href: './temas/ad/ra4-guia.html?view=m2'
          },
          {
            id: 'ad-ra4-t3',
            tag: 'TEMA 03 · FILTERS E ÍNDICES',
            title: 'insertMany (BulkWrite), Trampas $elemMatch/null, Proyecciones, ESR y explain()',
            summary: 'Document/Document.parse, MongoWriteException vs MongoBulkWriteException, cierre de MongoCursor, dondeVota con $elemMatch, eq(null) vs exists(false), regla ESR (ix_miembro_nombre), explain() y Viz #3.',
            keywords: ['$elemMatch', 'Regla ESR', 'explain() IXSCAN', 'Viz #3'],
            href: './temas/ad/ra4-guia.html?view=m3'
          },
          {
            id: 'ad-ra4-t4',
            tag: 'TEMA 04 · UPDATES, AGG Y TX',
            title: 'Updates Atómicos ($), Pipeline Aggregate, POJO/Record Codecs y Transacciones',
            summary: 'Operador posicional $, filtro atómico miembros.4, UpdateResult (matched vs modified), pipeline ranking ($unwind/$group/$lookup), colisión Updates/Accumulators, PojoCodecProvider, ClientSession.withTransaction y Viz #4.',
            keywords: ['Posicional $', 'Aggregate', 'PojoCodec', 'withTransaction'],
            href: './temas/ad/ra4-guia.html?view=m4'
          },
          {
            id: 'ad-ra4-t5',
            tag: 'TEMA 05 · XML NATIVO Y BASEX',
            title: 'Bases Nativas XML, BaseX 12.4 (Java 17) vs 13.0 (Java 21), Session y PUT vs ADD',
            summary: 'CLOB/shredding/XML-enabled vs nativa XML, BaseX vs eXist-db vs MarkLogic, LocalSession/ClientSession, org.basex.DBPATH antes de Context, fin de admin/admin, PUT vs ADD, db:get (adiós db:open) y seguridad en comandos.',
            keywords: ['BaseX 12.4', 'DBPATH', 'PUT vs ADD', 'db:get'],
            href: './temas/ad/ra4-guia.html?view=m5'
          },
          {
            id: 'ad-ra4-t6',
            tag: 'TEMA 06 · XQUERY Y COMPARATIVA',
            title: 'XQuery 3.1 (FLWOR/group by), bind Anti-Inyección, XQuery Update PUL y Comparativa',
            summary: 'FLWOR completo, ||, xs:date, construcción <palmares>, declare variable external + bind, XQUF 1.0 (PUL atómica, XUST0001, eXist-db), comparativa MariaDB vs MongoDB vs BaseX, Viz #5 y 6 flashcards 3D.',
            keywords: ['FLWOR / group by', 'Query.bind', 'XUST0001 PUL', 'Viz #5 + 6 FC'],
            href: './temas/ad/ra4-guia.html?view=m6'
          },
          {
            id: 'ad-ra4-t7',
            tag: 'TEMA 07 · AUDITORÍA + EXAMEN',
            title: '16 Erratas (PDFs + Medium), 12 Defensa Oral (Clubes/Festival) y Examen 20 Q',
            summary: 'Catálogo auditado de 16 prácticas obsoletas y trampas reales, 12 preguntas literales de defensa oral desplegables y simulacro barajable de 20 preguntas sobre CE a–e.',
            keywords: ['16 Erratas', '12 Defensa Oral', 'Examen 20 Q'],
            href: './temas/ad/ra4-guia.html?view=m7'
          },
          {
            id: 'ad-ra4-t8',
            tag: 'TEMA 08 · DOJO CLUBES + FESTIVAL',
            title: '20 Ejercicios Progresivos: MongoDB (Clubes), BaseX (Festival) y Migración',
            summary: '5 niveles progresivos: caza el bug, sintaxis moderna 5.15/12.4, diagnósticos 121/ESR/OPEN/Docker, prácticas guiadas CineVerso Clubes y Festival, guion CE a) y checklist de entrega.',
            keywords: ['20 Ejercicios', 'Clubes MongoDB', 'Festival BaseX'],
            href: './temas/ad/ra4-ejercicios.html'
          }
        ]
      },
      {
        id: 'COMPLEMENTO',
        title: 'Complemento Técnico: Maven, Docker (MariaDB/Mongo), mongosh, Patrones CSR, HikariCP, DBeaver y Java Base',
        summary: 'Pestaña de refuerzo sin gaps de información para RA-1, RA-2, RA-3 y RA-4, verificada contra Apache Maven, Oracle JDK 21, Docker Hub, MongoDB 8.0 / mongosh, BaseX 12.4, Fowler PoEAA, HikariCP y MySQL Connector/J.',
        topics: [
          {
            id: 'ad-comp-t1',
            tag: 'COMP 01 · MAVEN BASE',
            title: 'Maven desde Cero: POM 4.0.0, GAV, Carpetas y Ciclo de Vida',
            summary: 'Coordenadas groupId/artifactId/version, packaging (jar/pom/war), repositorio ~/.m2, Standard Directory Layout (src/main/resources, target/) y simulador de fases clean/compile/test/package/install.',
            keywords: ['POM 4.0.0', 'GAV / ~/.m2', 'src/main/resources', 'Viz #C1'],
            href: './temas/ad/ra1-complemento.html?view=c1'
          },
          {
            id: 'ad-comp-t2',
            tag: 'COMP 02 · MULTIMÓDULO',
            title: 'Multimódulo Eclipse (m2e), pluginManagement y POM Maestro',
            summary: 'Parent POM vs módulo hijo, Reactor, pluginManagement vs plugins, actualización clave maven.compiler.release (JDK 9+), Alt+F5 en Eclipse y pom.xml maestro listo para copiar con todas las dependencias RA-1.',
            keywords: ['Parent POM', 'pluginManagement', 'compiler.release', 'POM Maestro'],
            href: './temas/ad/ra1-complemento.html?view=c2'
          },
          {
            id: 'ad-comp-t3',
            tag: 'COMP 03 · RECURSOS Y SO',
            title: 'try-with-resources, AutoCloseable, Charsets y System Props',
            summary: 'Cierre en orden inverso y excepciones suprimidas (JLS §14.20.3), StandardCharsets.UTF_8 + JEP 400, user.dir en rutas relativas de Eclipse, System.lineSeparator() y simulador interactivo (Viz #C2).',
            keywords: ['AutoCloseable', 'getSuppressed()', 'user.dir', 'Viz #C2'],
            href: './temas/ad/ra1-complemento.html?view=c3'
          },
          {
            id: 'ad-comp-t4',
            tag: 'COMP 04 · DOMINIO JAVA',
            title: 'POJOs/JavaBeans, record, equals/hashCode y Paso por Valor',
            summary: 'Por qué Jackson/OpenCSV/JAXB exigen constructor vacío y getters, soporte de Java record en Jackson 2.12+, Objects.equals/hash para round-trip y explicación JLS §8.4.1 de los bugs de paso por valor en Ra-Ma.',
            keywords: ['POJO vs record', 'equals/hashCode', 'Paso por Valor', 'JLS §8.4.1'],
            href: './temas/ad/ra1-complemento.html?view=c4'
          },
          {
            id: 'ad-comp-t5',
            tag: 'COMP 05 · JVM INTERNA',
            title: 'Iterator vs CME, Type Erasure (TypeReference), StringBuilder y Exc.',
            summary: 'Iteradores fail-fast (modCount) y removeIf(), cómo TypeReference vence al Type Erasure (JLS §4.6), StringBuilder frente a StringBuffer, mapa de excepciones checked/unchecked e inspector interactivo (Viz #C3).',
            keywords: ['Iterator / CME', 'Type Erasure', 'StringBuilder', 'Viz #C3'],
            href: './temas/ad/ra1-complemento.html?view=c5'
          },
          {
            id: 'ad-comp-t6',
            tag: 'COMP 06 · GLOSARIO + TEST',
            title: 'Glosario de Paquetes/Clases de RA-1 + Test Complemento (10 Q)',
            summary: 'Mapa de bolsillo con cada paquete y clase Java utilizada en los archivos del curso (java.nio.file, java.io, org.w3c.dom, org.jdom2, Jackson, OpenCSV) y test rápido de 10 preguntas.',
            keywords: ['Glosario Clases', 'Paquetes Java', 'Test 10 Q'],
            href: './temas/ad/ra1-complemento.html?view=c6'
          },
          {
            id: 'ad-comp-t7',
            tag: 'COMP 07 · DOCKER MARIADB',
            title: 'Docker + MariaDB 10.11, Red Bridge, PowerShell y Backups',
            summary: 'Despliegue mariadb-dam con volumen /var/lib/mysql y utf8mb4_spanish_ci, por qué usar \'alumno\'@\'%\', docker cp + SOURCE en PowerShell, mariadb-dump --databases, HeidiSQL, F1–F9 y Viz #C1.',
            keywords: ['mariadb:10.11', '\'alumno\'@\'%\'', 'mariadb-dump', 'Viz #C1'],
            href: './temas/ad/ra2-complemento.html?view=c1'
          },
          {
            id: 'ad-comp-t8',
            tag: 'COMP 08 · PATRÓN DAO',
            title: 'Patrón DAO a Fondo: Capas, Transacciones Multi-DAO y Repository',
            summary: 'Modelo/record, interfaz DAO, implementación JDBC, inyección de Connection para transacciones atómicas entre varios DAOs, testabilidad con H2 y comparativa DAO vs Repository vs Active Record.',
            keywords: ['Patrón DAO', 'Multi-DAO Tx', 'Repository', 'Active Record'],
            href: './temas/ad/ra2-complemento.html?view=c2'
          },
          {
            id: 'ad-comp-t9',
            tag: 'COMP 09 · HIKARICP + POM',
            title: 'HikariCP 7.1.0 (DataSource), Detección de Fugas y POM Maestro RA-2',
            summary: 'Un único HikariDataSource por app, close() devuelve al pool (32 ms vs 216 ms), leakDetectionThreshold (>= 2000 ms), POM completo (Connector/J 4.0, H2 2.6, HikariCP 7.1, SLF4J 2.0) y Viz #C2.',
            keywords: ['HikariCP 7.1', 'DataSource', 'POM RA-2', 'Viz #C2'],
            href: './temas/ad/ra2-complemento.html?view=c3'
          },
          {
            id: 'ad-comp-t10',
            tag: 'COMP 10 · TIPOS JDBC',
            title: 'Properties (espacios), BigDecimal, Optional<T> y java.time',
            summary: 'Trampa del trailing whitespace en Properties.load(), BigDecimal("9.50") vs double para DECIMAL, Optional<T> en búsquedas DAO y LocalDate/LocalDateTime (JDBC 4.2) frente a java.sql.Date.',
            keywords: ['Properties', 'BigDecimal', 'Optional<T>', 'java.time'],
            href: './temas/ad/ra2-complemento.html?view=c4'
          },
          {
            id: 'ad-comp-t11',
            tag: 'COMP 11 · GLOSARIO + TEST',
            title: 'Glosario de Paquetes/Clases RA-2 + Test Complemento (10 Q)',
            summary: 'Mapa rápido de java.sql, javax.sql, com.zaxxer.hikari, java.util, java.math y java.time en CineVerso junto a un test rápido de 10 preguntas sobre Docker, DAO, HikariCP y tipos Java.',
            keywords: ['Glosario JDBC', 'Paquetes RA-2', 'Test 10 Q'],
            href: './temas/ad/ra2-complemento.html?view=c5'
          },
          {
            id: 'ad-comp-t12',
            tag: 'COMP 12 · ARQUITECTURA CSR',
            title: 'Patrones de Acceso a Datos: Fowler Data Mapper, DAO vs Repository y CSR',
            summary: 'Diferencia entre Data Mapper (Hibernate) y DTO Mapper, Identity Map (L1), Unit of Work (dirty checking), DAO vs Repository (anadir/quitar sin actualizar), Jakarta Data 1.0, arquitectura estricta CSR y Viz #C1.',
            keywords: ['Data Mapper', 'DAO vs Repository', 'CSR + DTO', 'Viz #C1'],
            href: './temas/ad/ra3-complemento.html?view=c1'
          },
          {
            id: 'ad-comp-t13',
            tag: 'COMP 13 · ECLIPSE + DBEAVER',
            title: 'Proyecto Maven-JPA en Eclipse, MySQL 9.x y Error Public Key Retrieval',
            summary: 'De mysql:mysql-connector-java a com.mysql:mysql-connector-j (9.6.0), diagnóstico completo de Public Key Retrieval is not allowed (caching_sha2_password + TLS vs allowPublicKeyRetrieval=true) y Viz #C2.',
            keywords: ['mysql-connector-j', 'Public Key Retrieval', 'DBeaver', 'Viz #C2'],
            href: './temas/ad/ra3-complemento.html?view=c2'
          },
          {
            id: 'ad-comp-t14',
            tag: 'COMP 14 · POM MAESTRO RA-3',
            title: 'POM Maestro Hibernate 7.4 + MariaDB + HikariCP + ByteBuddy y Logging',
            summary: 'pom.xml listo para copiar con org.hibernate.orm:hibernate-core:7.4.18.Final, hibernate-hikaricp, MariaDB Connector/J, H2 de tests, SLF4J/Logback y tabla de migración directa de coordenadas Hibernate 5 → 7.',
            keywords: ['hibernate-core 7.4', 'hibernate-hikaricp', 'POM RA-3', 'SLF4J'],
            href: './temas/ad/ra3-complemento.html?view=c3'
          },
          {
            id: 'ad-comp-t15',
            tag: 'COMP 15 · PROXIES E IGUALDAD',
            title: 'Proxies ByteBuddy, equals/hashCode en Entidades, Records DTO y Enums',
            summary: 'Cómo genera proxies ByteBuddy (clases no final, constructor sin args), por qué equals/hashCode con @Id autogenerado rompe HashSet, uso correcto de Java record para DTOs (nunca para @Entity) y @Enumerated(STRING).',
            keywords: ['ByteBuddy Proxy', 'equals/hashCode', 'Record DTO', '@Enumerated'],
            href: './temas/ad/ra3-complemento.html?view=c4'
          },
          {
            id: 'ad-comp-t16',
            tag: 'COMP 16 · GLOSARIO + TEST',
            title: 'Glosario de Anotaciones/Paquetes RA-3 + Test Complemento (10 Q)',
            summary: 'Chuleta de bolsillo con las anotaciones y paquetes clave de jakarta.persistence, org.hibernate, HikariCP y MySQL/MariaDB junto a un test rápido de 10 preguntas sobre CSR, DTO, DBeaver y proxies.',
            keywords: ['Glosario JPA 3.2', 'Anotaciones', 'Test 10 Q'],
            href: './temas/ad/ra3-complemento.html?view=c5'
          },
          {
            id: 'ad-comp-t17',
            tag: 'COMP 17 · DOCKER + BINARIOS',
            title: 'Binarios MongoDB (mongod/mongos/mongosh vs mongo), 5 Medium y Docker 8.0',
            summary: 'Rol exacto de cada binario, eliminación de mongo en 6.0, auditoría de los 5 enlaces de Medium, volúmenes /data/db, --replSet rs0, credenciales de arranque y generador interactivo Docker/mongosh (Viz #C1).',
            keywords: ['mongod/mongosh', '5 Medium', 'mongo:8.0 rs0', 'Viz #C1'],
            href: './temas/ad/ra4-complemento.html?view=c1'
          },
          {
            id: 'ad-comp-t18',
            tag: 'COMP 18 · MONGOSH ↔ JAVA',
            title: 'Equivalencias mongosh ↔ Driver Java 5.15, Deprecados del Shell y JSON Extendido',
            summary: 'Traductor interactivo mongosh ↔ Java 5.15 ↔ SQL (Viz #C2), métodos deprecados del shell antiguo (insert/update/remove/count) y formato JsonMode.RELAXED vs CANONICAL.',
            keywords: ['mongosh ↔ Java', 'Deprecados Shell', 'JsonMode.RELAXED', 'Viz #C2'],
            href: './temas/ad/ra4-complemento.html?view=c2'
          },
          {
            id: 'ad-comp-t19',
            tag: 'COMP 19 · POM UT4 + CSR',
            title: 'POM Maestro UT4 (Mongo 5.15/5.17 + BaseX 12.4) y Capas CSR (Clubes/Festival)',
            summary: 'pom.xml listo para copiar, aviso benigno SLF4J, aislamiento de capas verificado por Arquitectura (preparación RA6), FuenteSesiones y tabla exacta de códigos HTTP 200/201/204/400/404/409/422/500.',
            keywords: ['POM UT4', 'Arquitectura CSR', 'HTTP Status', 'SLF4J'],
            href: './temas/ad/ra4-complemento.html?view=c3'
          },
          {
            id: 'ad-comp-t20',
            tag: 'COMP 20 · CODECS Y EXCEPCIONES',
            title: 'Internals Java UT4: PojoCodec vs bson-record-codec, java.time UTC y Excepciones',
            summary: 'Orden alfabético BSON, LocalDate medianoche UTC vs LocalDateTime.atZone(Europe/Madrid) y mapa completo de MongoException (unchecked) frente a IOException/BaseXException/LoginException (checked).',
            keywords: ['bson-record-codec', 'ZoneId Madrid', 'MongoException', 'BaseXException'],
            href: './temas/ad/ra4-complemento.html?view=c4'
          },
          {
            id: 'ad-comp-t21',
            tag: 'COMP 21 · GLOSARIO + TEST',
            title: 'Glosario de Paquetes/Clases UT4 + Test Complemento RA-4 (10 Q)',
            summary: 'Mapa de bolsillo de com.mongodb.client.*, com.mongodb.client.model.*, org.bson.* y org.basex.* junto a un test rápido de 10 preguntas sobre binarios, Docker, CSR, codecs y BaseX.',
            keywords: ['Glosario UT4', 'Paquetes Java', 'Test 10 Q'],
            href: './temas/ad/ra4-complemento.html?view=c5'
          }
        ]
      }
    ]
  },
  di: {
    id: 'di',
    order: '02',
    short: 'DI',
    name: 'Desarrollo de Interfaces',
    tagline: 'UX/UI · WCAG 2.2 · C#/.NET · WPF · JAVAFX · MAUI',
    accentVar: '--accent-3',
    badgeBg: '#ffd60a',
    badgeInk: '#111111',
    description: 'Planificación y creación de interfaces gráficas: UX vs UI, usabilidad, WCAG 2.2, prototipado (Figma/Penpot), C# moderno (.NET 8/10), Windows Forms, WPF/BAML, JavaFX (FXML+Maven), Swing y XAML/MVVM (.NET MAUI).',
    ras: [
      {
        id: 'RA-1',
        title: 'Planificación de Interfaces Gráficas: UX/UI, Usabilidad, HCI, WCAG 2.2 y Prototipado',
        summary: 'Unificación de los 7 documentos de clase (Unidad 01, Cheat Sheet, Diapositivas, Características, Ampliación UX/UI, Cuestionario 30 Q y Guía 60 Q), verificada contra W3C WCAG 2.2, ISO 9241/11064, NN/g, Material 3, Fluent 2, Apple HIG y Figma/Penpot.',
        topics: [
          {
            id: 'di-ra1-t1',
            tag: 'TEMA 01 · FUNDAMENTOS',
            title: 'UX vs UI, Roles (UXD/UID) y 6 Tipos de Interfaz',
            summary: 'Analogía de la casa, UX actúa primero y Branding es UI, modelos mentales, diseño emocional/tareas, 6 tipos de GUI (escritorio, móvil, híbridas, AR/VR, gestuales visionOS/WebXR/MediaPipe, VUI) y simulador animado.',
            keywords: ['UX vs UI', 'Branding', '6 Tipos GUI', 'visionOS / WebXR'],
            href: './temas/di/ra1-guia.html?view=m1'
          },
          {
            id: 'di-ra1-t2',
            tag: 'TEMA 02 · USABILIDAD',
            title: 'Métricas (SUS), 10 Heurísticas de Nielsen y Reglas de Oro',
            summary: 'Eficacia/eficiencia/satisfacción, SUS (John Brooke, media 68), 10 Heurísticas de Nielsen, tiempos 0,1/1/10 s + CWV, Miller 7±2 vs Cowan 4±1, 3 clics no dogma, Error 404 y lab animado de feedback.',
            keywords: ['10 Heurísticas', 'SUS (68)', 'Miller 7±2', '0.1 / 1 / 10 s'],
            href: './temas/di/ra1-guia.html?view=m2'
          },
          {
            id: 'di-ra1-t3',
            tag: 'TEMA 03 · HCI Y WCAG 2.2',
            title: 'HCI, Kansei, ISO 9241/11064 y Accesibilidad WCAG 2.2',
            summary: '6 criterios HCI en onboarding, 9 reglas, Ingeniería de Kansei, ISO 9241-11/-210 vs 11064, W3C/WAI-ARIA, ratios 4.5:1/3:1/7:1, targets 24/44/48 y comprobador matemático de contraste + TabOrder.',
            keywords: ['WCAG 2.2', '4.5:1 / 3:1', 'ISO 9241', 'Kansei / TabOrder'],
            href: './temas/di/ra1-guia.html?view=m3'
          },
          {
            id: 'di-ra1-t4',
            tag: 'TEMA 04 · DISEÑO VISUAL',
            title: '6 Leyes de Gestalt, Colorimetría, Tipografía y LTR/RTL',
            summary: 'Playground animado de Gestalt (Proximidad, Semejanza, Figura-Fondo, Continuidad, Simetría), RGB/HSL/HEX, máx. 4–5 colores, 5 familias (16 px / 1.4–1.6 / 50–75 ch) y corrección Slide 16 (Occidente LTR).',
            keywords: ['Gestalt', 'RGB / HSL', '16 px / 1.5', 'LTR vs RTL'],
            href: './temas/di/ra1-guia.html?view=m4'
          },
          {
            id: 'di-ra1-t5',
            tag: 'TEMA 05 · SISTEMAS Y UI',
            title: 'Design Systems (M3, Fluent 2, HIG), Modales, SDI/MDI y Forms',
            summary: 'Design Tokens CSS, Material 3 vs Fluent 2 vs Apple HIG, Ventanas Modales vs No Modales, SDI vs MDI, Grid 8 px, Radio (≤5) vs Select (>8–10), diálogo de borrado simple y decisor de controles.',
            keywords: ['Material 3 / HIG', 'Tokens', 'Modal / SDI-MDI', 'Grid 8 px'],
            href: './temas/di/ra1-guia.html?view=m5'
          },
          {
            id: 'di-ra1-t6',
            tag: 'TEMA 06 · PROTOTIPADO + 30 Q',
            title: 'Personas, Wireframe→Prototipo, Figma/Penpot y 30 Preguntas',
            summary: 'Flujo de 7 fases, simulador Wireframe→Mockup→Prototipo, Figma/Penpot/Balsamiq/Sketch (nota Adobe XD mantenimiento), entrenador interactivo de las 30 preguntas DAM2 y 6 flashcards 3D.',
            keywords: ['Figma / Penpot', 'Wireframe→Proto', '30 Preguntas', 'Adobe XD ⚠️'],
            href: './temas/di/ra1-guia.html?view=m6'
          },
          {
            id: 'di-ra1-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 12 Trampas (incl. Erratas) + Examen Global DI RA-1 (20 Q)',
            summary: 'Chuleta definitiva con las 12 trampas y correcciones más preguntadas en DI RA-1 y simulacro interactivo barajable de 20 preguntas con explicación inmediata.',
            keywords: ['Top 12 Trampas', 'Erratas Clase', 'Examen 20 Q'],
            href: './temas/di/ra1-guia.html?view=m7'
          },
          {
            id: 'di-ra1-t8',
            tag: 'TEMA 08 · PRÁCTICA + LABS',
            title: '20 Ejercicios Progresivos: UX/UI, WCAG 2.2 y Labs Prototipo',
            summary: '5 niveles progresivos: caza fallos WCAG/UI, completa cifras estándar, diagnóstico de casos reales (60 Q), 5 auditorías del Cuestionario DAM2 y 3 labs prácticos de Tokens CSS, HTML semántico y Figma/Penpot.',
            keywords: ['20 Ejercicios', 'Auditorías DAM2', 'Labs WCAG/Tokens'],
            href: './temas/di/ra1-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-2',
        title: 'Creación de Interfaces de Usuario: C#/.NET Moderno, WinForms, WPF, JavaFX, Swing y XAML/MVVM',
        summary: 'Destilación moderna de los 9 materiales de clase (incluyendo el manual de 327 págs. de C# sin ruido ni APIs inseguras), con las 5 erratas de «C# vs Java» corregidas y verificadas contra Microsoft Learn, Oracle JLS 21, OpenJFX, Maven y .NET MAUI.',
        topics: [
          {
            id: 'di-ra2-t1',
            tag: 'TEMA 01 · C# PARTE 1',
            title: 'C# Moderno desde Java (.NET 8/10) + 5 Erratas Corregidas',
            summary: 'Ecosistema .NET 10 LTS vs manual 2012, decimal/NRT/TryParse/ref-out-params, tabla con las 5 erratas graves del PDF «C# vs Java» y traductor interactivo Java ↔ C#.',
            keywords: ['C# 12–14 / .NET 10', 'decimal / NRT', '5 Erratas Java', 'Viz #1'],
            href: './temas/di/ra2-guia.html?view=m1'
          },
          {
            id: 'di-ra2-t2',
            tag: 'TEMA 02 · C# PARTE 2',
            title: 'POO, Propiedades, LINQ, System.Text.Json y SQLite Seguro',
            summary: 'Propiedades nativas, virtual/override vs new, Eventos (+=), List<T> + LINQ, purga de BinaryFormatter/WebClient/SQLi, Microsoft.Data.Sqlite parametrizado, debug VS (F5–F11) y Viz #2.',
            keywords: ['override vs new', 'LINQ', 'System.Text.Json', 'SQLite @param'],
            href: './temas/di/ra2-guia.html?view=m2'
          },
          {
            id: 'di-ra2-t3',
            tag: 'TEMA 03 · WINFORMS',
            title: 'Windows Forms Profesional y Práctica RegistroJugador',
            summary: 'Form (CenterScreen, FixedDialog, Accept/CancelButton), TableLayoutPanel (35%/65%), FlowLayoutPanel RightToLeft, prefijos, DropDownList, NumericUpDown, ShowDialog() con using y Viz #3.',
            keywords: ['TableLayoutPanel', 'FlowLayoutPanel', 'DropDownList', 'ShowDialog()'],
            href: './temas/di/ra2-guia.html?view=m3'
          },
          {
            id: 'di-ra2-t4',
            tag: 'TEMA 04 · ESCRITORIO',
            title: 'WPF (XAML/BAML), JavaFX (FXML + Maven) y Swing (EDT)',
            summary: 'App.xaml, MainWindow.xaml/.cs, BAML, WPF .NET 9/10 Fluent Theme vs WinUI 3, OpenJFX (Stage→Scene, fx:id, @FXML, Scene Builder), Maven vs Ant, Swing Matisse + regla EDT.',
            keywords: ['WPF / BAML', 'JavaFX / FXML', 'Maven vs Ant', 'Swing EDT'],
            href: './temas/di/ra2-guia.html?view=m4'
          },
          {
            id: 'di-ra2-t5',
            tag: 'TEMA 05 · XAML & MAUI',
            title: 'XAML a Fondo y Transición Xamarin.Forms → .NET MAUI',
            summary: 'Fin de soporte Xamarin (1 mayo 2024) → .NET MAUI, playground interactivo de Grid (Auto/*/2*), VerticalStackLayout, CollectionView, Entry/Editor y Styles (TargetType/x:Key).',
            keywords: ['Xamarin → MAUI', 'Grid Auto/*/2*', 'CollectionView', 'Viz #4'],
            href: './temas/di/ra2-guia.html?view=m5'
          },
          {
            id: 'di-ra2-t6',
            tag: 'TEMA 06 · MVVM + 30 Q',
            title: 'Data Binding, MVVM (CommunityToolkit), Shell y 30 Preguntas',
            summary: 'BindingContext/DataContext, ObservableCollection, ICommand, CommunityToolkit.Mvvm, Shell Flyout, sqlite-net-pcl, DI en MauiProgram.cs, entrenador de 30 Q Configurar IU y 6 flashcards 3D.',
            keywords: ['CommunityToolkit', 'Shell / SQLite', '30 Preguntas IU', '6 Flashcards'],
            href: './temas/di/ra2-guia.html?view=m6'
          },
          {
            id: 'di-ra2-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 12 Trampas (Examen vs Industria 2026) + Examen 20 Q',
            summary: 'Tabla resumen con las 12 trampas, erratas corregidas y modernizaciones obligatorias de DI RA-2 junto a un simulacro interactivo barajable de 20 preguntas.',
            keywords: ['Top 12 Trampas', 'Erratas Corregidas', 'Examen 20 Q'],
            href: './temas/di/ra2-guia.html?view=m7'
          },
          {
            id: 'di-ra2-t8',
            tag: 'TEMA 08 · PRÁCTICA + LABS',
            title: '20 Ejercicios Progresivos: C#, WinForms, WPF, JavaFX y MAUI',
            summary: '5 niveles progresivos: caza bugs (override/SQLi/BinaryFormatter/DropDownList), completa sintaxis, corrige erratas y resuelve 8 prácticas y mini-labs con código listo para copiar.',
            keywords: ['20 Ejercicios', 'Refactor Seguro', 'Labs C#/XAML/FXML'],
            href: './temas/di/ra2-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-3',
        title: 'Librerías de Diseño de UI, APIs Gráficas GPU, Figma 2026 y Design Thinking',
        summary: 'Unificación de los 8 materiales de clase (T3 Librerías, 30 Conceptos, 60 Fichas + Java vs C#, Manual Figma UB 2026 y Design Thinking completo) auditada contra Oracle JDK 21/25, OpenJFX, Apache Attic, Qt 6, GTK 4, Khronos, Figma Help Center y Stanford/IDEO/NN/g.',
        topics: [
          {
            id: 'di-ra3-t1',
            tag: 'TEMA 01 · LIBRERÍAS UI',
            title: 'AWT, Swing (TableRowSorter), SWT, JavaFX, Qt 6 y GTK 4',
            summary: 'Estado real 2026 de todos los toolkits: JTable sí filtra de serie, SwingX → FlatLaf, Apache Pivot retirado al Attic (2025), OpenJFX 21/25 LTS, QtJambi 6 activo, GTK 4 GPU y Viz #1.',
            keywords: ['Swing / FlatLaf', 'SWT / JNI', 'OpenJFX / Pivot', 'Qt 6 / GTK 4'],
            href: './temas/di/ra3-guia.html?view=m1'
          },
          {
            id: 'di-ra3-t2',
            tag: 'TEMA 02 · GPU & PRODUCCIÓN',
            title: 'OpenGL/Vulkan/DirectX/Metal, i18n, jpackage y Java vs C#',
            summary: 'Tríada GPU 2026 (Vulkan/D3D12/Metal), errata DirectCompute corregida, ResourceBundle vs .resx, jpackage vs MSIX/ClickOnce, auditoría Java vs C# (switch sin boolean) y Viz #2.',
            keywords: ['Vulkan / Metal', 'Direct2D vs Compute', 'jpackage / MSIX', 'Errata #50'],
            href: './temas/di/ra3-guia.html?view=m2'
          },
          {
            id: 'di-ra3-t3',
            tag: 'TEMA 03 · FIGMA PARTE 1',
            title: 'Figma UI3 (2026), Penpot, Frames, Layout Guides y Componentes',
            summary: 'Figma UI3 vs Penpot (MPL-2.0 autoalojable), Frames vs Groups, Layout Guides (Columns/Margin/Gutter + Alt), Auto Layout, Estilos, Variables Light/Dark, Main Component → Instances y Viz #3.',
            keywords: ['Figma UI3', 'Penpot MPL-2.0', 'Layout Guides', 'Components / Vars'],
            href: './temas/di/ra3-guia.html?view=m3'
          },
          {
            id: 'di-ra3-t4',
            tag: 'TEMA 04 · FIGMA PARTE 2',
            title: 'Prototipado: 10 Triggers, 11 Actions, Scroll, Plugins y Dev Mode',
            summary: 'Triggers/Actions reales (Set variable, Conditional, Overlays, Smart Animate), Overflow vs Position: Fixed, corrección de 4 erratas del manual UB, plugins, Export y recetas interactivas.',
            keywords: ['10 Triggers / 11 Actions', 'Smart Animate', 'Overflow / Fixed', 'Dev Mode'],
            href: './temas/di/ra3-guia.html?view=m4'
          },
          {
            id: 'di-ra3-t5',
            tag: 'TEMA 05 · DESIGN THINKING',
            title: 'Design Thinking: 5 Fases (Stanford/IDEO), Técnicas y Auditoría',
            summary: '5 características, 3 lentes IDEO, Empatizar→Testear (POV, HMW, Crazy 8s, SCAMPER, Wizard of Oz, Think-Aloud, 5 s), auditoría rigurosa de cifras NN/g/IBM/Boehm y Viz #4 no lineal.',
            keywords: ['5 Fases DT', 'POV / HMW', 'Wizard of Oz', 'Auditoría Cifras'],
            href: './temas/di/ra3-guia.html?view=m5'
          },
          {
            id: 'di-ra3-t6',
            tag: 'TEMA 06 · CASOS + 30 CONCEPTOS',
            title: 'FocusFlow, Checklist DT Interactivo, 30 Conceptos y Flashcards',
            summary: 'Casos aplicados FocusFlow y Biblioteca, evaluador interactivo del Checklist DT (≥ 3/5), entrenador de los 30 conceptos clave actualizados a 2026 y 6 flashcards 3D.',
            keywords: ['FocusFlow', 'Checklist DT', '30 Conceptos', '6 Flashcards'],
            href: './temas/di/ra3-guia.html?view=m6'
          },
          {
            id: 'di-ra3-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 12 Trampas (Examen vs Industria 2026) + Examen 20 Q',
            summary: 'Tabla definitiva con las 12 trampas y actualizaciones verificadas de DI RA-3 junto a un simulacro interactivo barajable de 20 preguntas con corrección inmediata.',
            keywords: ['Top 12 Trampas', 'Erratas 2026', 'Examen 20 Q'],
            href: './temas/di/ra3-guia.html?view=m7'
          },
          {
            id: 'di-ra3-t8',
            tag: 'TEMA 08 · PRÁCTICA + LABS',
            title: '20 Ejercicios Progresivos: Toolkits, GPU, Figma y Design Thinking',
            summary: '5 niveles progresivos: caza fallos de switch/DirectCompute/SWT/Figma, completa sintaxis/conceptos, diagnostica stacks 2026 y resuelve 8 prácticas y mini-labs (FlatLaf, Figma Vars, Sprint DT).',
            keywords: ['20 Ejercicios', 'Lab FlatLaf', 'Figma Variables', 'Sprint DT'],
            href: './temas/di/ra3-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-4',
        title: 'Lenguajes de Interfaces de Usuario: XAML/WPF, Data Binding, DataGrid, WinForms y XML (XUL/SVG/UIML/MXML)',
        summary: 'Unificación de los 80 conceptos, 70 diapositivas (T4 + Enlace a Controles) y referencias de DataGrid/Binding, auditada contra Microsoft Learn, W3C SVG, Firefox Source Docs, OASIS UIML y Apache Royale.',
        topics: [
          {
            id: 'di-ra4-t1',
            tag: 'TEMA 01 · XAML & RECURSOS',
            title: 'XAML/BAML, {x:Null}, Static vs DynamicResource y Plantillas',
            summary: 'Namespaces xmlns, x:Class/x:Name/x:Key, Property Elements, corrección {x:Null}, {StaticResource} vs {DynamicResource} y diferencias entre Style, ControlTemplate y DataTemplate.',
            keywords: ['{x:Null}', 'DynamicResource', 'ControlTemplate', 'DataTemplate'],
            href: './temas/di/ra4-guia.html?view=m1'
          },
          {
            id: 'di-ra4-t2',
            tag: 'TEMA 02 · LAYOUT & EVENTOS',
            title: '5 Paneles WPF (Grid, DockPanel…) y Routed Events',
            summary: 'StackPanel, DockPanel (LastChildFill), WrapPanel, Canvas, Grid (no GridPanel), las 3 estrategias de Routed Events (Direct, Tunneling Preview* y Bubbling) y visualizadores #1 y #2.',
            keywords: ['DockPanel / Grid', 'Routed Events', 'Preview* Tunnel', 'Viz #1 y #2'],
            href: './temas/di/ra4-guia.html?view=m2'
          },
          {
            id: 'di-ra4-t3',
            tag: 'TEMA 03 · DATA BINDING WPF',
            title: 'Data Binding WPF a Fondo (y Correcciones de Slides 5 y 7)',
            summary: 'DependencyProperty, ElementName/RelativeSource, IValueConverter, StringFormat, FallbackValue vs TargetNullValue, verdad oficial de Mode=Default y UpdateSourceTrigger + simulador en vivo (Viz #3).',
            keywords: ['TwoWay Default', 'LostFocus vs Prop', 'IValueConverter', 'Viz #3 Live'],
            href: './temas/di/ra4-guia.html?view=m3'
          },
          {
            id: 'di-ra4-t4',
            tag: 'TEMA 04 · DATAGRID & XML',
            title: 'WPF DataGrid (5 Columnas) y XmlDataProvider Maestro-Detalle',
            summary: 'ItemsSource (no ItemSource), AutoGenerateColumns, 5 tipos de columna, EnableRowVirtualization, <x:XData>, XPath e IsSynchronizedWithCurrentItem sobre ICollectionView.',
            keywords: ['WPF DataGrid', 'TemplateColumn', 'XmlDataProvider', 'XPath'],
            href: './temas/di/ra4-guia.html?view=m4'
          },
          {
            id: 'di-ra4-t5',
            tag: 'TEMA 05 · WINFORMS & DIÁLOGOS',
            title: 'Binding en WinForms (BindingSource/BindingList) y Diálogos',
            summary: 'BindingSource, BindingList<T> (ListChanged) vs List<T>, DataBindings.Add, DisplayMember/ValueMember, Format/Parse, ErrorProvider y ShowDialog() modal con using + clon.',
            keywords: ['BindingSource', 'BindingList<T>', 'ErrorProvider', 'ShowDialog using'],
            href: './temas/di/ra4-guia.html?view=m5'
          },
          {
            id: 'di-ra4-t6',
            tag: 'TEMA 06 · OTROS XML + 80 Q',
            title: 'XUL, SVG, UIML, MXML (Estado 2026) + Buscador 80 Conceptos',
            summary: 'XUL (migrado a HTML/Lit), SVG (Scalable Vector Graphics, Viz #4 interactivo), UIML 4.0 OASIS (2009), Flash EOL → Apache Royale, entrenador de 80 conceptos y 6 flashcards 3D.',
            keywords: ['SVG Playground', 'XUL → HTML/Lit', 'Apache Royale', '80 Conceptos'],
            href: './temas/di/ra4-guia.html?view=m6'
          },
          {
            id: 'di-ra4-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 12 Trampas (Examen vs Industria 2026) + Examen 20 Q',
            summary: 'Tabla resumen con las 12 erratas cazadas en las 70 diapositivas de RA-4 junto a un simulacro interactivo barajable de 20 preguntas equilibradas.',
            keywords: ['Top 12 Trampas', 'Erratas Slides', 'Examen 20 Q'],
            href: './temas/di/ra4-guia.html?view=m7'
          },
          {
            id: 'di-ra4-t8',
            tag: 'TEMA 08 · PRÁCTICA + LABS',
            title: '20 Ejercicios Progresivos: XAML, Binding, DataGrid y SVG',
            summary: '5 niveles progresivos: caza bugs ({x:Null}/ItemSource/Preview*/List<T>), completa sintaxis, diagnostica erratas 2026 y resuelve 8 prácticas y mini-labs.',
            keywords: ['20 Ejercicios', 'Lab Routed Events', 'DataGrid / SVG'],
            href: './temas/di/ra4-ejercicios.html'
          }
        ]
      }
    ]
  },
  psp: {
    id: 'psp',
    order: '03',
    short: 'PSP',
    name: 'PSP',
    tagline: 'PROCESOS · FORK/PIPE · PROCESSBUILDER · CONCURRENCIA',
    accentVar: '--accent-4',
    badgeBg: '#a78bfa',
    badgeInk: '#111111',
    description: 'Programación de Servicios y Procesos: programación multiproceso en Linux/C y Java 21 (ProcessBuilder, fork, pipes, señales), concurrencia (Bernstein), paralelismo (Amdahl), hilos y comunicaciones en red.',
    ras: [
      {
        id: 'RA-1',
        title: 'Programación Multiproceso: SO, Linux/C, Java ProcessBuilder, Concurrencia y Paralelismo',
        summary: 'Unificación completa de los 5 PDFs y 16 códigos de clase (Ejemplo1–9, fork1–4, pipe_dos_tuberias) verificada contra Java 21 Javadoc y Linux man-pages: BCP, estados, fork/exec/wait, pipes/FIFOs/señales, ProcessBuilder, Bernstein, Amdahl y sistemas distribuidos.',
        topics: [
          {
            id: 'psp-ra1-t1',
            tag: 'TEMA 01 · FUNDAMENTOS SO',
            title: 'Procesos, BCP, /proc, Estados y Round Robin',
            summary: 'Multiprogramación vs multiproceso, programa vs proceso vs hilo vs servicio, BCP (task_struct), ps/pstree//proc, simulador interactivo de 3 estados y planificador Round Robin con diagrama de Gantt.',
            keywords: ['BCP', 'Estados', 'Round Robin', 'ps / /proc'],
            href: './temas/psp/ra1-guia.html?view=m1'
          },
          {
            id: 'psp-ra1-t2',
            tag: 'TEMA 02 · LINUX Y C',
            title: 'E/S POSIX, system(), fork(), exec y wait()',
            summary: 'open/read/write/close, riesgos de system(), fork() con Copy-on-Write y fflush(stdout), execl() + _exit(127), huérfanos vs zombis (<defunct>) y simulador visual del árbol fork().',
            keywords: ['fork()', 'execl', 'waitpid', 'Zombis'],
            href: './temas/psp/ra1-guia.html?view=m2'
          },
          {
            id: 'psp-ra1-t3',
            tag: 'TEMA 03 · IPC LINUX',
            title: 'Pipes, FIFOs y Señales (kill / sigaction)',
            summary: 'Tuberías anónimas fd[0]/fd[1], cierre obligatorio de extremos para EOF, 2 pipes bidireccionales (Abuelo-Hijo-Nieto), mkfifo, señales SIGKILL/SIGTERM (128+n) y simulador de EOF/SIGPIPE.',
            keywords: ['pipe()', 'FIFO', 'sigaction', '143 / 137'],
            href: './temas/psp/ra1-guia.html?view=m3'
          },
          {
            id: 'psp-ra1-t4',
            tag: 'TEMA 04 · JAVA 21',
            title: 'ProcessBuilder, Process, Flujos y Deadlock 64 KiB',
            summary: 'Los 9 ejemplos de clase, regla de flujos desde el padre, Redirect/inheritIO, startPipeline(), inputReader() (trampa CP850 en Windows), ProcessHandle y laboratorio de bloqueo por buffer lleno.',
            keywords: ['ProcessBuilder', 'inputReader', 'startPipeline', 'Deadlock'],
            href: './temas/psp/ra1-guia.html?view=m4'
          },
          {
            id: 'psp-ra1-t5',
            tag: 'TEMA 05 · CONCURRENCIA',
            title: 'Concurrencia, Condiciones de Bernstein e Hilos',
            summary: 'Concurrencia vs paralelismo, indeterminismo, comprobador interactivo de las 3 condiciones de Bernstein (RAW/WAR/WAW), exclusión mutua, región crítica, Thread vs Process y ContadorSinProteger.',
            keywords: ['Bernstein', 'Región crítica', 'Thread', 'Indeterminismo'],
            href: './temas/psp/ra1-guia.html?view=m5'
          },
          {
            id: 'psp-ra1-t6',
            tag: 'TEMA 06 · PARALELA Y RED',
            title: 'Ley de Amdahl, Maestro-Esclavo, Distribuidos y PVM/MPI',
            summary: 'Memoria compartida vs paso de mensajes, calculadora visual Ley de Amdahl (y contraste Gustafson), MaestroSuma, BarraCalor (doble búfer + halo), sistemas distribuidos y PVM vs MPI 4.1/5.0.',
            keywords: ['Ley de Amdahl', 'Maestro-Esclavo', 'Doble búfer', 'PVM / MPI'],
            href: './temas/psp/ra1-guia.html?view=m6'
          },
          {
            id: 'psp-ra1-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Chuleta Maestra Linux/Java + Examen RA-1 (20 Q)',
            summary: 'Equivalencias Linux ↔ Windows/WSL, Top 10 trampas clásicas de examen y simulacro interactivo de 20 preguntas mezclables con corrección inmediata.',
            keywords: ['Linux ↔ Win', 'Top 10 Trampas', 'Examen 20 Q'],
            href: './temas/psp/ra1-guia.html?view=m7'
          },
          {
            id: 'psp-ra1-t8',
            tag: 'TEMA 08 · PRÁCTICA + LABS',
            title: '20 Ejercicios Progresivos: Java 21 + Linux/WSL',
            summary: '5 niveles progresivos con todos los ejercicios clave del libro: caza el bug, rellena huecos, trampas de fork/buffer/Bernstein/Amdahl, 5 retos en Java 21 y 3 laboratorios reales en Linux/WSL.',
            keywords: ['20 Ejercicios', 'Java 21', 'Linux / WSL'],
            href: './temas/psp/ra1-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-2',
        title: 'Programación Multihilo en Java: Thread, JMM, Sincronización, Executors y jstack',
        summary: 'Unificación de los 20 programas de UT2, diapositivas y prácticas reales Turno de Almacén + EntradasYa (MotorVentas y MotorColega), verificada contra Java 21 Javadoc y JLS §17.',
        topics: [
          {
            id: 'psp-ra2-t1',
            tag: 'TEMA 01 · HILOS Y ESTADOS',
            title: 'Thread, Runnable, start() vs run(), join() y 6 Estados',
            summary: '4 ratones (18 s → 6 s), Runnable vs Thread, interrupción cooperativa (Thread.stop() falla en JDK 20+), prioridades en Linux y simulador de los 6 estados de Thread.State (BLOCKED vs WAITING).',
            keywords: ['Thread.State', 'start vs run', 'join()', 'interrupt()'],
            href: './temas/psp/ra2-guia.html?view=m1'
          },
          {
            id: 'psp-ra2-t2',
            tag: 'TEMA 02 · PROBLEMAS Y JMM',
            title: '5 Fallos Concurrentes, volatile, AtomicInteger y Check-then-Act',
            summary: 'Condición de carrera (T2 paquetes++), condición deslizada (T3 reservas), inconsistencia de memoria, visibilidad (volatile) vs atomicidad (CAS/synchronized) y simulador de intercalado en vivo.',
            keywords: ['volatile', 'AtomicInteger', 'Check-then-Act', 'JMM'],
            href: './temas/psp/ra2-guia.html?view=m2'
          },
          {
            id: 'psp-ra2-t3',
            tag: 'TEMA 03 · MONITORES',
            title: 'synchronized, wait()/notifyAll() y Deadlock AB/BA',
            summary: 'Cerrojos privados vs this, evitar el cerrojo grande en cobros, bucle while obligatorio en wait() (Reto A) y simulador de Deadlock AB/BA de MotorColega (Caso C) vs orden global de cerrojos.',
            keywords: ['synchronized', 'wait/notifyAll', 'Deadlock', 'Orden global'],
            href: './temas/psp/ra2-guia.html?view=m3'
          },
          {
            id: 'psp-ra2-t4',
            tag: 'TEMA 04 · CONCURRENT',
            title: 'Semaphore, Exchanger y Colecciones Thread-Safe',
            summary: 'Aforo N con release() en finally (T4 y EntradasYa), Exchanger, CountDownLatch, CyclicBarrier, ConcurrentLinkedQueue/ConcurrentHashMap/BlockingQueue y simulador de fuga de permisos.',
            keywords: ['Semaphore', 'finally', 'Exchanger', 'ConcurrentQueue'],
            href: './temas/psp/ra2-guia.html?view=m4'
          },
          {
            id: 'psp-ra2-t5',
            tag: 'TEMA 05 · EXECUTORS',
            title: 'ExecutorService, Callable, Future, Timer y Virtual Threads',
            summary: 'Callable + Future.get(timeout) + cancel(true) + ExecutionException, AutoCloseable (Java 19+), Timer vs ScheduledExecutorService (simulador Hito 3.4) y Java 21 Virtual Threads (JEP 444).',
            keywords: ['ExecutorService', 'Future', 'Scheduled', 'Virtual Threads'],
            href: './temas/psp/ra2-guia.html?view=m5'
          },
          {
            id: 'psp-ra2-t6',
            tag: 'TEMA 06 · AUDITORÍA',
            title: 'Diagnóstico con jstack, ps -o nlwp y Autopsia MotorColega',
            summary: 'Comandos ps -o nlwp, top -H (TID ↔ nid=0x) y jstack; autopsia completa de TurnoAlmacen T1–T4 y MotorColega (Caso A, Caso C y 4 defectos ocultos) + inspector interactivo de volcados.',
            keywords: ['jstack', 'NLWP', 'TurnoAlmacen', 'MotorColega'],
            href: './temas/psp/ra2-guia.html?view=m6'
          },
          {
            id: 'psp-ra2-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Guía de Decisión + Top 12 Trampas + Examen RA-2 (20 Q)',
            summary: 'Tabla rápida "¿qué herramienta uso?", los 12 errores clásicos de multihilo y simulacro interactivo de 20 preguntas mezclables con explicación inmediata.',
            keywords: ['Decisión', 'Top 12 Trampas', 'Examen 20 Q'],
            href: './temas/psp/ra2-guia.html?view=m7'
          },
          {
            id: 'psp-ra2-t8',
            tag: 'TEMA 08 · PRÁCTICA + LABS',
            title: '20 Ejercicios Progresivos: TurnoAlmacen + EntradasYa',
            summary: '5 niveles progresivos: caza el bug en T1/T3/T4/MotorColega, rellena huecos, diagnóstico de volcados jstack, soluciones comentadas de los Hitos 1–3 + Reto B y labs en Linux/JDK 21.',
            keywords: ['20 Ejercicios', 'TurnoAlmacen', 'EntradasYa'],
            href: './temas/psp/ra2-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-3',
        title: 'Programación de Comunicaciones en Red: TCP, Multihilo, UDP y LAN/WSL 2',
        summary: 'Unificación de las 4 sesiones (77 diapositivas), ServidorEcoTCP/ClienteEcoTCP y guías de encapsulación y 2 PCs en LAN/WSL 2, verificada contra Java SE 21 Javadoc, RFC 9293/768/6335/9000 y Microsoft Learn.',
        topics: [
          {
            id: 'psp-ra3-t1',
            tag: 'TEMA 01 · FUNDAMENTOS RED',
            title: 'TCP/IP vs OSI, Puertos IANA, Encapsulación y QUIC/HTTP/3',
            summary: 'Cliente/Servidor vs P2P, IPv4/IPv6, rangos IANA (RFC 6335), TCP 20 B (RFC 9293) vs UDP 8 B (RFC 768), HTTP/3 sobre QUIC y 2 simuladores: El Viaje de los Datos y Decisor TCP/UDP.',
            keywords: ['TCP/IP', 'Puertos IANA', 'Encapsulación', 'QUIC / HTTP/3'],
            href: './temas/psp/ra3-guia.html?view=m1'
          },
          {
            id: 'psp-ra3-t2',
            tag: 'TEMA 02 · SOCKETS TCP',
            title: 'ServerSocket, Socket, Flujos UTF-8 y 6 Excepciones',
            summary: 'ServidorEcoTCP y ClienteEcoTCP, backlog=50, SO_REUSEADDR antes de bind(), trampa de PrintWriter.print() sin autoFlush, shutdownOutput() y simulador de handshake y 4 atascos.',
            keywords: ['ServerSocket', 'PrintWriter', 'SO_REUSEADDR', 'Excepciones'],
            href: './temas/psp/ra3-guia.html?view=m2'
          },
          {
            id: 'psp-ra3-t3',
            tag: 'TEMA 03 · TCP MULTIHILO',
            title: 'Trabajador Runnable, Virtual Threads y Mini-Chat Broadcast',
            summary: 'Patrón accept → hilo, AtomicInteger, newFixedThreadPool vs Java 21 Virtual Threads (JEP 444), trampa de Collections.synchronizedList (CME) y simulador de sala broadcast con newKeySet().',
            keywords: ['Multihilo', 'Virtual Threads', 'Mini-Chat', 'newKeySet()'],
            href: './temas/psp/ra3-guia.html?view=m3'
          },
          {
            id: 'psp-ra3-t4',
            tag: 'TEMA 04 · SOCKETS UDP',
            title: 'DatagramSocket, DatagramPacket, MTU 1472 B y Timeouts',
            summary: 'Buzón y sobres, los 5 tropiezos clásicos (truncado silencioso, getLength(), reusar sin setLength(), MTU 1472 B vs 65.507 B), setSoTimeout(2000), connect()/PortUnreachable y multicast.',
            keywords: ['DatagramSocket', 'DatagramPacket', 'MTU 1472 B', 'setSoTimeout'],
            href: './temas/psp/ra3-guia.html?view=m4'
          },
          {
            id: 'psp-ra3-t5',
            tag: 'TEMA 05 · LAN, WSL 2 Y NAT',
            title: '2 Ordenadores en LAN, WSL 2 Mirrored, Firewall y Wireshark',
            summary: 'IP por args[0], 0.0.0.0 vs 127.0.0.1, ss -tulnp, WSL 2 networkingMode=mirrored (y por qué portproxy NO soporta UDP), Windows Firewall, Wireshark, CGNAT y Tailscale/ngrok.',
            keywords: ['LAN 2 PCs', 'WSL 2 mirrored', 'ss -tulnp', 'Wireshark / NAT'],
            href: './temas/psp/ra3-guia.html?view=m5'
          },
          {
            id: 'psp-ra3-t6',
            tag: 'TEMA 06 · PROTOCOLOS',
            title: 'Mini-Protocolos de Texto y TCP vs UDP Línea a Línea',
            summary: 'Diseño de comandos (MAYUS, INVERTIR, CONTAR, HORA, CONTADOR, FIN), framing por \\n vs fronteras de datagrama, comparativa Eco TCP vs Eco UDP y 6 flashcards de recuerdo activo.',
            keywords: ['Protocolos', 'MAYUS / HORA', 'TCP vs UDP', 'Flashcards'],
            href: './temas/psp/ra3-guia.html?view=m6'
          },
          {
            id: 'psp-ra3-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 12 Trampas de Red + Examen Global RA-3 (20 Q)',
            summary: 'Las 12 trampas clásicas de examen en sockets TCP/Multihilo/UDP/WSL y simulacro interactivo de 20 preguntas mezclables con explicación inmediata.',
            keywords: ['Top 12 Trampas', 'Java 21', 'Examen 20 Q'],
            href: './temas/psp/ra3-guia.html?view=m7'
          },
          {
            id: 'psp-ra3-t8',
            tag: 'TEMA 08 · PRÁCTICA + LABS',
            title: '20 Ejercicios Progresivos: TCP, Mini-Chat, UDP y LAN',
            summary: '5 niveles progresivos: caza el bug (autoFlush, SO_REUSEADDR, CME, bucle UDP), rellena huecos, diagnóstico MTU/Firewall/WSL, 5 retos Java 21 con solución y 3 labs con ss/Wireshark.',
            keywords: ['20 Ejercicios', 'Mini-Chat', 'UDP / Wireshark'],
            href: './temas/psp/ra3-ejercicios.html'
          }
        ]
      }
    ]
  },
  kotlin: {
    id: 'kotlin',
    order: '04',
    short: 'KOTLIN',
    name: 'Kotlin',
    tagline: 'ANDROID · JETPACK COMPOSE · STATEFLOW · ROOM',
    accentVar: '--accent',
    badgeBg: '#c6ff00',
    badgeInk: '#111111',
    description: 'Desarrollo de aplicaciones móviles Android con Kotlin e interoperabilidad con Java: interfaces declarativas con Jetpack Compose, arquitectura MVVM con StateFlow, hilos y persistencia local con Room.',
    ras: [
      {
        id: 'RA-1',
        title: 'Fundamentos Móviles, Kotlin Moderno, POO e Interfaz Inicial con Compose',
        summary: 'Unificación completa de los 5 bloques del RA-1 ampliados con docs oficiales (Kotlin 2.0 K2 y Android API 33–37): ecosistema móvil, salto desde Java a Kotlin, colecciones y Null Safety, POO idiomática, estructura de proyecto Gradle/Manifest y primeras UI en Jetpack Compose.',
        topics: [
          {
            id: 'kt-ra1-t1',
            tag: 'TEMA 01 · ECOSISTEMA',
            title: 'Ecosistema Móvil y Arquitectura Android',
            summary: 'Restricciones reales del móvil, plataformas (Android, iOS, HarmonyOS), arquitectura de 6 capas (Linux → ART → Framework), evolución Android 13–17 y Nativo vs Híbrido vs KMP/Flutter.',
            keywords: ['Android ART', '6 Capas', 'API 33-37', 'Nativo vs KMP'],
            href: './temas/kotlin/ra1-guia.html?view=m1'
          },
          {
            id: 'kt-ra1-t2',
            tag: 'TEMA 02 · KOTLIN BÁSICO',
            title: 'Kotlin desde Java: Variables, Funciones y Flujo',
            summary: 'val vs var, tipos primitivos sin primitivas visibles, interpolación de Strings, when/if como expresiones, funciones con valores por defecto y simulador interactivo de rangos (.., ..<, downTo, step).',
            keywords: ['val vs var', 'when', 'Rangos ..<', 'Funciones'],
            href: './temas/kotlin/ra1-guia.html?view=m2'
          },
          {
            id: 'kt-ra1-t3',
            tag: 'TEMA 03 · FUNCIONAL + NULOS',
            title: 'Colecciones, Lambdas, Excepciones y Null Safety',
            summary: 'List/MutableList, pipelines funcionales (.filter/.map/.sorted) en vivo, excepciones unchecked, operadores ?., ?:, !!, let, as? y el laboratorio interactivo contra NullPointerException.',
            keywords: ['Null Safety', '?. / ?:', 'Lambdas', 'Colecciones'],
            href: './temas/kotlin/ra1-guia.html?view=m3'
          },
          {
            id: 'kt-ra1-t4',
            tag: 'TEMA 04 · POO MODERNA',
            title: 'POO Idiomática en Kotlin e Interop Java',
            summary: 'Constructores primarios/secundarios, clases final por defecto, data class, object, companion object, sealed interface + data object, propiedades con getter/setter y anotaciones @JvmStatic/@JvmOverloads.',
            keywords: ['data class', 'sealed', 'object', 'Interop Java'],
            href: './temas/kotlin/ra1-guia.html?view=m4'
          },
          {
            id: 'kt-ra1-t5',
            tag: 'TEMA 05 · PROYECTO + GRADLE',
            title: 'Android Studio, Gradle KTS, Manifest y Recursos',
            summary: 'Estructura real del proyecto Android, AndroidManifest.xml, carpetas res/ (drawable, mipmap, values, densidades dp/sp), minSdk/targetSdk/compileSdk y simulador de compilación Gradle → DEX → APK.',
            keywords: ['Gradle KTS', 'Manifest', 'res/ & dp/sp', 'minSdk'],
            href: './temas/kotlin/ra1-guia.html?view=m5'
          },
          {
            id: 'kt-ra1-t6',
            tag: 'TEMA 06 · INTERFACES',
            title: 'Jetpack Compose, Modifiers, Material 3 y App Receta',
            summary: 'Paradigma declarativo, @Composable + @Preview, Column/Row/Box, laboratorio de orden de Modifiers (padding vs background), Arrangement/Alignment, Scaffold con innerPadding y proyecto App Receta.',
            keywords: ['Compose', 'Modifiers', 'Material 3', 'Scaffold'],
            href: './temas/kotlin/ra1-guia.html?view=m6'
          },
          {
            id: 'kt-ra1-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Chuleta Maestra Java → Kotlin + Examen RA-1 (20 Q)',
            summary: 'Tabla definitiva de equivalencias Java → Kotlin, Top 8 errores de examen que hay que evitar y simulacro interactivo de 20 preguntas con explicación inmediata.',
            keywords: ['Java → Kotlin', 'Top Errores', 'Examen 20 Q'],
            href: './temas/kotlin/ra1-guia.html?view=m7'
          },
          {
            id: 'kt-ra1-t8',
            tag: 'TEMA 08 · PRÁCTICA + IDE',
            title: '20 Ejercicios Progresivos: Playground + Android Studio',
            summary: '5 niveles con los Retos oficiales 1–8 y la App Receta con sus 4 ampliaciones: caza el bug en la línea culpable, completa huecos, trampas de examen y retos reales en Playground y Android Studio.',
            keywords: ['20 Ejercicios', 'Retos 1–8', 'App Receta'],
            href: './temas/kotlin/ra1-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-2',
        title: 'Arquitectura Android, Jetpack Compose, Hilos, StateFlow y Room',
        summary: 'Todo el bloque práctico de desarrollo Android en Kotlin + Java: separación MVVM, ciclo de vida de Actividades, UI declarativa con Compose, concurrencia sin ANR, estado reactivo con StateFlow y persistencia local con Room 2.8.',
        topics: [
          {
            id: 'kt-ra2-t1',
            tag: 'TEMA 01 · ARQUITECTURA',
            title: 'MVC vs MVVM, 3 Capas, AppContainer y Testing',
            summary: 'Separación MVC vs MVVM, 3 capas (UI/Domain/Data), Flujo Unidireccional, SavedStateHandle, viewModelFactory, inyección manual con AppContainer y unit testing de ViewModel (runTest).',
            keywords: ['MVC / MVVM', 'SavedStateHandle', 'AppContainer', 'Unit Test'],
            href: './temas/kotlin/ra2-guia.html?view=m1'
          },
          {
            id: 'kt-ra2-t2',
            tag: 'TEMA 02 · ANDROID CORE',
            title: 'Actividades, Permisos, Navigation 2.8 y API 35–37',
            summary: 'Manifest, permisos modernos (Photo Picker sin storage, POST_NOTIFICATIONS), diagrama onCreate→onDestroy, Activity Result API, Navigation Compose @Serializable, Back Stack y Android 15–17.',
            keywords: ['Lifecycle', 'Photo Picker', 'NavHost 2.8', 'API 35-37'],
            href: './temas/kotlin/ra2-guia.html?view=m2'
          },
          {
            id: 'kt-ra2-t3',
            tag: 'TEMA 03 · UI DECLARATIVA',
            title: 'Jetpack Compose, TextFieldState, derivedStateOf y Testing',
            summary: 'State Hoisting, LazyColumn con key, Side-Effects, TextFieldState, estabilidad (@Immutable + derivedStateOf), layouts Row/Column/Box, laboratorio de Modifiers y testing con createComposeRule.',
            keywords: ['State Hoisting', 'TextFieldState', 'derivedStateOf', 'Compose Test'],
            href: './temas/kotlin/ra2-guia.html?view=m3'
          },
          {
            id: 'kt-ra2-t4',
            tag: 'TEMA 04 · INTEROP',
            title: 'Puente Java ↔ Kotlin, AndroidView y App Inspection',
            summary: 'ViewModel Java + Compose con observeAsState(), @JvmStatic/@JvmOverloads, ComposeView y AndroidView, Breakpoints (F7/F8/F9), Logcat y App Inspection (Layout/Database/Background).',
            keywords: ['Java + Kotlin', 'AndroidView', 'App Inspection', 'Debug'],
            href: './temas/kotlin/ra2-guia.html?view=m4'
          },
          {
            id: 'kt-ra2-t5',
            tag: 'TEMA 05 · CONCURRENCIA',
            title: 'Hilos, WorkManager, Corrutinas y Operadores Flow',
            summary: 'ExecutorService + postValue(), WorkManager (Constraints, ≥ 15 min, BackoffPolicy), Handler + Looper, Corrutinas (withContext, supervisorScope, CancellationException), operadores Flow y StrictMode.',
            keywords: ['WorkManager', 'Corrutinas', 'CancellationException', 'Flow'],
            href: './temas/kotlin/ra2-guia.html?view=m5'
          },
          {
            id: 'kt-ra2-t6',
            tag: 'TEMA 06 · PERSISTENCIA',
            title: 'Persistencia, Room 2.8/3.0 (@Upsert) y DataStore',
            summary: 'SharedPreferences vs Preferences/Proto DataStore, Room 2.8 vs 3.0, @Upsert, @ForeignKey/@Relation + @Transaction, @TypeConverter, AutoMigrationSpec, inMemoryDatabaseBuilder y regla de elección.',
            keywords: ['Room @Upsert', 'DataStore', '@Transaction', 'Migraciones'],
            href: './temas/kotlin/ra2-guia.html?view=m6'
          },
          {
            id: 'kt-ra2-t7',
            tag: 'TEMA 07 · GUÍA VISUAL',
            title: 'StateFlow, stateIn y Eventos UI en Imágenes',
            summary: 'Diferencias visuales StateFlow/Flow/SharedFlow, simulador del filtro == y ciclo de vida, patrón oficial stateIn(WhileSubscribed(5_000)) y eventos puntuales seguros en UiState.',
            keywords: ['StateFlow', 'stateIn 5s', 'UiState Events', 'LiveData'],
            href: './temas/kotlin/ra2-stateflow.html'
          },
          {
            id: 'kt-ra2-t8',
            tag: 'TEMA 08 · REPASO GLOBAL',
            title: 'Chuleta Express (16 Trampas) + Examen Global (20 Q)',
            summary: 'Las 16 trampas clásicas de examen verificadas contra docs oficiales y simulacro interactivo de 20 preguntas con mezcla aleatoria y corrección inmediata.',
            keywords: ['Chuleta', 'Examen 20 Q', '16 Trampas'],
            href: './temas/kotlin/ra2-guia.html?view=m7'
          },
          {
            id: 'kt-ra2-t9',
            tag: 'TEMA 09 · PRÁCTICA + IDE',
            title: '26 Ejercicios Progresivos y Labs Android Studio',
            summary: '5 niveles incrementales: caza el bug en la línea culpable, huecos de stateIn/Compose, diagnósticos de WorkManager/Room 3/API 37 y 6 prácticas reales en Android Studio.',
            keywords: ['26 Ejercicios', 'Caza el Bug', 'Android Studio'],
            href: './temas/kotlin/ra2-ejercicios.html'
          }
        ]
      }
    ]
  },
  sge: {
    id: 'sge',
    order: '05',
    short: 'SGE',
    name: 'Sistemas de Gestión',
    tagline: 'ERP · ODOO · MÓDULOS · CRM & INVENTARIO',
    accentVar: '--accent-5',
    badgeBg: '#2dd4bf',
    badgeInk: '#111111',
    description: 'Implantación, configuración y desarrollo de módulos en sistemas ERP/CRM empresariales (Odoo): flujos de almacén, ventas, facturación, informes y defensa práctica.',
    ras: [
      {
        id: 'RA-1',
        title: 'Identificación de Sistemas ERP y CRM + Presentación e Instalación de Odoo 18/19',
        summary: 'Unificación de las 43 diapositivas (UD1 + Odoo UT1) y la Actividad de Investigación ERP/CRM, actualizada contra fuentes oficiales (Odoo 18/19, SAP S/4HANA vs ECC, Dynamics 365, Sage 200, Salesforce/HubSpot/Zoho y Veri*Factu).',
        topics: [
          {
            id: 'sge-ra1-t1',
            tag: 'TEMA 01 · EMPRESA Y SISTEMAS',
            title: 'Gestión Empresarial, Finanzas y los 7 Sistemas (TPS → BSC)',
            summary: '6 áreas funcionales, Misión/Visión/Valores, 6 herramientas contables (Fondo de Maniobra, PyG vs Tesorería, Balance), clasificación TPS/BPM/MIS/ERP/DSS/EIS/BSC y calculadora interactiva de liquidez.',
            keywords: ['TPS → BSC', 'Fondo Maniobra', 'PyG vs Tesorería', 'OLAP / KPI'],
            href: './temas/sge/ra1-guia.html?view=m1'
          },
          {
            id: 'sge-ra1-t2',
            tag: 'TEMA 02 · ERPs Y NORMATIVA',
            title: 'Los 5 ERPs del Mercado, Precios y Reglamento Veri*Factu',
            summary: 'SAP S/4HANA (solo SAP HANA!), Dynamics 365 (Business Central vs F&SCM), Odoo, Sage 200 e Infor CloudSuite; Ley Antifraude/Veri*Factu/Crea y Crece y recomendador interactivo de ERP.',
            keywords: ['SAP S/4HANA', 'Dynamics 365', 'Sage 200', 'Veri*Factu'],
            href: './temas/sge/ra1-guia.html?view=m2'
          },
          {
            id: 'sge-ra1-t3',
            tag: 'TEMA 03 · CRM vs ERP',
            title: 'Los 5 CRMs con IA y Diagrama Venn ERP ∩ CRM',
            summary: 'Salesforce (Einstein/Agentforce), HubSpot (Breeze), Zoho (Zia), Dynamics 365 Sales (Copilot), Odoo CRM integrado e inspector interactivo del diagrama Venn ERP vs CRM.',
            keywords: ['Salesforce', 'HubSpot', 'Zoho CRM', 'Venn ERP ∩ CRM'],
            href: './temas/sge/ra1-guia.html?view=m3'
          },
          {
            id: 'sge-ra1-t4',
            tag: 'TEMA 04 · SGBD Y AUDITORÍA',
            title: 'SGBD Compatibles, Verificación, Backups 3-2-1 y RGPD',
            summary: 'Mapa de motores (PostgreSQL, SAP HANA, SQL Server, Dataverse), requisitos HW/SO/integraciones, checklist de puesta en marcha, RBAC, backups 3-2-1 INCIBE, AEPD 72 h y auditor interactivo.',
            keywords: ['PostgreSQL', 'Backups 3-2-1', 'RBAC', 'RGPD 72 h'],
            href: './temas/sge/ra1-guia.html?view=m4'
          },
          {
            id: 'sge-ra1-t5',
            tag: 'TEMA 05 · ODOO 18/19',
            title: 'Odoo: Stack Python/Owl/PostgreSQL, Ediciones y Precios',
            summary: 'Regla de las 3 versiones, Community (LGPL v3) vs Enterprise, 3 hostings (Online, Odoo.sh, On-Premise), One App Free/Standard/Custom, programa edu- 24 meses y calculadora de licencias.',
            keywords: ['Odoo 18/19', 'Community vs Ent', 'Odoo.sh', 'edu- 24 meses'],
            href: './temas/sge/ra1-guia.html?view=m5'
          },
          {
            id: 'sge-ra1-t6',
            tag: 'TEMA 06 · ODOO PRÁCTICO',
            title: 'Alta (2 h), My Databases, res.users vs res.partner e Import CSV',
            summary: 'Activación por correo, gestión multi-BD, herencia _inherits (Usuarios Internos vs Portal y Contactos), External IDs para actualizar sin duplicar, simulador Botón TEST y flashcards.',
            keywords: ['My Databases', 'res.users/partner', 'External ID', 'Botón TEST'],
            href: './temas/sge/ra1-guia.html?view=m6'
          },
          {
            id: 'sge-ra1-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 12 Trampas de SGE RA-1 + Examen Global (20 Q)',
            summary: 'Las 12 correcciones y trampas clásicas de examen en ERP/CRM/Odoo y simulacro interactivo de 20 preguntas mezclables con explicación inmediata.',
            keywords: ['Top 12 Trampas', 'Odoo 18/19', 'Examen 20 Q'],
            href: './temas/sge/ra1-guia.html?view=m7'
          },
          {
            id: 'sge-ra1-t8',
            tag: 'TEMA 08 · PRÁCTICA + INFORME',
            title: '20 Ejercicios Progresivos + Plantilla Actividad ERP/CRM',
            summary: '5 niveles: caza el error, completa fórmulas/modelos, decisiones de hosting y mercado, plantilla guiada para la Actividad de Investigación PDF y 3 labs reales en Odoo Online.',
            keywords: ['20 Ejercicios', 'Actividad PDF', 'Labs Odoo'],
            href: './temas/sge/ra1-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-2',
        title: 'Odoo en Linux (systemd), Suite RRHH, Ausencias, Nóminas PGC, Calendario y Ciclo ERP',
        summary: 'Unificación de todos los manuales y prácticas de RA-2 (Linux systemd, RRHH, Empleados, Ausencias + Automatizaciones, Nóminas, Calendario y Manual Básico UJI) actualizada a Odoo 18/19 y PGC España.',
        topics: [
          {
            id: 'sge-ra2-t1',
            tag: 'TEMA 01 · LINUX SYSTEMD',
            title: 'Odoo como Servicio Linux, Instancia Test y odoo.conf',
            summary: '/etc/systemd/system, prefijo + (adiós PermissionsStartOnly), http_port (8069), gevent_port (8072 WebSockets), Nginx /websocket, dbfilter, list_db=False y auditor interactivo.',
            keywords: ['systemd', 'gevent_port', 'dbfilter', 'Nginx /websocket'],
            href: './temas/sge/ra2-guia.html?view=m1'
          },
          {
            id: 'sge-ra2-t2',
            tag: 'TEMA 02 · SUITE RRHH',
            title: 'Contratación, Empleados, Contratos (v18→v19) y Flota',
            summary: 'Disponibilidad Community vs Enterprise (hr_appraisal y hr_payroll), hr.employee/department/job, evolución hr.contract → hr.version en Odoo 19, organigrama e inspector RRHH.',
            keywords: ['hr.employee', 'hr.version', 'Contratación', 'Flota'],
            href: './temas/sge/ra2-guia.html?view=m2'
          },
          {
            id: 'sge-ra2-t3',
            tag: 'TEMA 03 · AUSENCIAS + AUTO',
            title: 'hr_holidays, Validaciones y Reglas base.automation (QWeb)',
            summary: '4 modos de validación, asignaciones regulares vs devengadas (Accrual), Pivot a Excel y corrección crítica en mail.template: Jinja2 ${...} → {{ ... }} + QWeb t-out.',
            keywords: ['hr_holidays', 'Accrual', 'base.automation', 'QWeb'],
            href: './temas/sge/ra2-guia.html?view=m3'
          },
          {
            id: 'sge-ra2-t4',
            tag: 'TEMA 04 · NÓMINAS Y API',
            title: 'hr_payroll, Asientos PGC España y API JSON-2 / XML-RPC',
            summary: 'Flujo Contrato → Recibo → Asiento, corrección Ecuador → PGC España (640/642/4751/476/465/460), OCA/payroll, API Externa DAM y calculadora de nómina con asiento en vivo.',
            keywords: ['PGC 640/465', 'OCA payroll', 'JSON-2 API', 'XML-RPC'],
            href: './temas/sge/ra2-guia.html?view=m4'
          },
          {
            id: 'sge-ra2-t5',
            tag: 'TEMA 05 · CALENDARIO',
            title: 'calendar.event, Vista Lista y Sync Google / Outlook',
            summary: 'Vistas Día/Semana/Mes/Lista, acciones masivas (Archivar, Suprimir, Exportar), asistentes partner_ids, recordatorios calendar.alarm y sincronización OAuth 2.0 bidireccional.',
            keywords: ['calendar.event', 'Vista Lista', 'calendar.alarm', 'Google/Outlook'],
            href: './temas/sge/ra2-guia.html?view=m5'
          },
          {
            id: 'sge-ra2-t6',
            tag: 'TEMA 06 · MANUAL BÁSICO ERP',
            title: 'Productos Odoo 18, BoM (Kit), MTS vs MTO y Embudo CRM',
            summary: 'Goods + Rastrear inventario (is_storable), mrp.bom Fabricar vs Kit, ruta MTO archivada por defecto, facturas PGC (430/477), etapas CRM y simulador interactivo MTS vs MTO.',
            keywords: ['Goods/Combo', 'BoM Kit', 'MTS vs MTO', 'CRM Pipeline'],
            href: './temas/sge/ra2-guia.html?view=m6'
          },
          {
            id: 'sge-ra2-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 12 Trampas SGE RA-2 + Examen Global (20 Q)',
            summary: 'Las 12 correcciones clave de Odoo 18/19 (Linux, RRHH, QWeb, PGC y MTO) y simulacro interactivo de 20 preguntas mezclables con corrección inmediata.',
            keywords: ['Top 12 Trampas', 'Odoo 18/19', 'Examen 20 Q'],
            href: './temas/sge/ra2-guia.html?view=m7'
          },
          {
            id: 'sge-ra2-t8',
            tag: 'TEMA 08 · PRÁCTICA + LABS',
            title: '20 Ejercicios Progresivos: systemd, RRHH, PGC y API',
            summary: '5 niveles progresivos: caza errores de odoo.conf/QWeb/PGC, rellena modelos y cuentas, guías resueltas de las 5 prácticas y 3 labs con journalctl, Pivot y Python XML-RPC.',
            keywords: ['20 Ejercicios', 'Prácticas DAM', 'Labs Linux/API'],
            href: './temas/sge/ra2-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-3',
        title: 'Organización y Consulta de Datos, BI/ETL, TPV, Abastecimiento y Proyectos Gantt',
        summary: 'Unificación de UD3, las 3 actividades evaluables (RA3.1, RA3.2, RA3.3), Reglas de Abastecimiento, Capítulo 4, Primeros pasos y Scale-Up! Odoo 19, verificada contra Odoo 17–19, PostgreSQL, Prometheus/Grafana y Power BI.',
        topics: [
          {
            id: 'sge-ra3-t1',
            tag: 'TEMA 01 · DATOS Y RBAC',
            title: 'Campos, SQL/ORM, Formularios, ir.rule y ?debug=assets',
            summary: '6 tipos de campo, SQL GROUP BY + EXPLAIN (ANALYZE, BUFFERS), _read_group(), customer_rank, seguridad RBAC (ir.model.access vs ir.rule), Modo Debug con activos e inspector interactivo.',
            keywords: ['SQL / ORM', 'ir.rule', '?debug=assets', 'customer_rank'],
            href: './temas/sge/ra3-guia.html?view=m1'
          },
          {
            id: 'sge-ra3-t2',
            tag: 'TEMA 02 · INFORMES Y BI',
            title: 'QWeb, Spreadsheets, Gráficos, ETL vs ELT e ir.cron v18+',
            summary: 'Informes operativos/analíticos, OCA/spreadsheet, 4 gráficos clave, ETL vs ELT (Power BI/Fabric, Looker/Data Studio), Make (ex-Integromat), cambios ir.cron y constructor BI.',
            keywords: ['ETL vs ELT', 'Power BI', 'Make', 'ir.cron v18+'],
            href: './temas/sge/ra3-guia.html?view=m2'
          },
          {
            id: 'sge-ra3-t3',
            tag: 'TEMA 03 · MONITORIZACIÓN',
            title: 'Odoo Profiler, Prometheus/Grafana, Cloud ALM e Incidencias',
            summary: 'Rendimiento del sistema vs empresarial, Odoo Profiler (ir.profile), --log-sql, Prometheus + Grafana, transición SAP SolMan 7.2 → Cloud ALM, 3 tipos de incidencia y 4 fases ITIL.',
            keywords: ['Odoo Profiler', 'Grafana', 'SAP Cloud ALM', 'Incidencias ITIL'],
            href: './temas/sge/ra3-guia.html?view=m3'
          },
          {
            id: 'sge-ra3-t4',
            tag: 'TEMA 04 · TPV / POS',
            title: 'Punto de Venta (point_of_sale): Offline IndexedDB y Arqueo',
            summary: 'Ciclo pos.config → pos.session → cierre con arqueo y account.move/stock, qué funciona offline (IndexedDB en v18/19) y qué exige red, permisos multi-empleado y simulador de caja TPV.',
            keywords: ['TPV / PoS', 'IndexedDB Offline', 'Arqueo Caja', 'group_pos_manager'],
            href: './temas/sge/ra3-guia.html?view=m4'
          },
          {
            id: 'sge-ra3-t5',
            tag: 'TEMA 05 · ABASTECIMIENTO',
            title: 'Regla 0/0/1 vs MTO, UdM Odoo 19, 3-Way Match y Scale-Up!',
            summary: 'Déficit exacto (0/0/1) vs MTO completo, cascada MO+RFQ, unificación uom.uom en Odoo 19, Control 3 Vías, Nota de Crédito de Scale-Up! y calculadora interactiva 0/0/1 vs MTO.',
            keywords: ['Regla 0/0/1', 'UdM Odoo 19', '3-Way Match', 'Scale-Up! 19'],
            href: './temas/sge/ra3-guia.html?view=m5'
          },
          {
            id: 'sge-ra3-t6',
            tag: 'TEMA 06 · SERVICIOS Y GANTT',
            title: 'Servicios, Kanban, Proyectos, Partes de Horas y web_gantt',
            summary: '4 rasgos de servicios, project.task + account.analytic.line, jornada L–V 8:00–16:00, vista Gantt Enterprise (web_gantt), planificador interactivo de RA3.3 y 6 flashcards.',
            keywords: ['Servicios', 'Kanban', 'Partes de horas', 'Gantt Enterprise'],
            href: './temas/sge/ra3-guia.html?view=m6'
          },
          {
            id: 'sge-ra3-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 12 Trampas SGE RA-3 + Examen Global (20 Q)',
            summary: 'Las 12 actualizaciones y trampas clave de SGE RA-3 (RBAC, TPV, 0/0/1, Gantt, Make, Cloud ALM) y simulacro mezclable de 20 preguntas con explicación inmediata.',
            keywords: ['Top 12 Trampas', 'Odoo 19', 'Examen 20 Q'],
            href: './temas/sge/ra3-guia.html?view=m7'
          },
          {
            id: 'sge-ra3-t8',
            tag: 'TEMA 08 · PRÁCTICA + RUBRICAS',
            title: '20 Ejercicios Progresivos + Guías RA3.1, RA3.2 y RA3.3',
            summary: '5 niveles: caza el error (ir.cron, TPV, proveedor, demo prod), completa SQL/RBAC, checklists paso a paso de las 3 actividades evaluables + Scale-Up! y 3 labs prácticos.',
            keywords: ['20 Ejercicios', 'RA3.1 / 3.2 / 3.3', 'Labs TPV/Profiler'],
            href: './temas/sge/ra3-ejercicios.html'
          }
        ]
      },
      {
        id: 'RA-4',
        title: 'Adaptación e Implantación de un SGE: Metodología Odoo, ORM/XML 18-19 y Defensa Oral',
        summary: 'Unificación de UD4, el libro oficial de Metodología de Implantación de Odoo (83 p.), el Supuesto Empresarial grupal (5 pts) y las 18 preguntas reales de la Defensa Oral individual (5 pts), verificada contra Odoo 18/19.',
        topics: [
          {
            id: 'sge-ra4-t1',
            tag: 'TEMA 01 · UD4 FUNDAMENTOS',
            title: 'Tipos de Empresa, Módulos, Usabilidad y 13 Fracasos ERP',
            summary: '5 sectores, 3 tamaños, ciclo de implantación en 6 fases, 6 reglas de usabilidad, los 13 errores que tumban un ERP y selector interactivo de módulos para el supuesto empresarial.',
            keywords: ['Sectores ERP', 'Usabilidad', '13 Fracasos', '6 Fases'],
            href: './temas/sge/ra4-guia.html?view=m1'
          },
          {
            id: 'sge-ra4-t2',
            tag: 'TEMA 02 · METODOLOGÍA ODOO',
            title: 'Roles (SPoC), Fases QuickStart (10/5/80/5 %) y Matriz Digital',
            summary: 'Jefe de Proyecto «múltiples sombreros», SPoC (autoridad + tiempo), App Experts, fases ROI/Kick-Off/Aplicación/Go-Live y Matriz interactiva de Oportunidades Digitales (Quick Wins).',
            keywords: ['SPoC', 'Fases 10/5/80/5', 'Quick Wins', 'ROI / GAP'],
            href: './temas/sge/ra4-guia.html?view=m2'
          },
          {
            id: 'sge-ra4-t3',
            tag: 'TEMA 03 · RETOS Y 5 CASOS',
            title: 'Deuda Técnica (25 %/año), 4 Tácticas, Cambio y 5 Casos',
            summary: 'Por qué ceñirse al estándar (caso Mecatis), no importar 7 años de historial (Ibbeo), el cliente escribe su manual, 4 perfiles de personalidad y simulador de los 5 casos prácticos.',
            keywords: ['Deuda 25 %', '4 Tácticas', 'Gestión Cambio', '5 Casos'],
            href: './temas/sge/ra4-guia.html?view=m3'
          },
          {
            id: 'sge-ra4-t4',
            tag: 'TEMA 04 · ORM, XML Y QWEB',
            title: '<list> (adiós <tree>), Prefijo x_, QWeb t-out y SQL Seguro',
            summary: 'Correcciones obligatorias de Odoo 18/19 sobre UD4: <list>, herencia inherit_id + xpath, campos manuales x_, t-out vs t-esc, riesgos de SQL directo (RBAC/SQLi) y validador de código.',
            keywords: ['<list> v18/19', 'QWeb t-out', 'Prefijo x_', 'SQL Seguro'],
            href: './temas/sge/ra4-guia.html?view=m4'
          },
          {
            id: 'sge-ra4-t5',
            tag: 'TEMA 05 · SUPUESTO E INTEGRACIÓN',
            title: 'Variantes, Redsys 19, Fichaje, SEPA, EDI y Pedido sin Stock',
            summary: 'Epígrafe 5 completo (variantes, pasarelas Demo/Redsys 19, Kiosk, gastos OCR), SEPA pain.001, l10n_es_edi_verifactu, Webhooks, Shopify 19/Amazon y simulador de pedido sin stock.',
            keywords: ['Redsys / Bizum 19', 'SEPA / EDI', 'Sin Stock', 'Webhooks'],
            href: './temas/sge/ra4-guia.html?view=m5'
          },
          {
            id: 'sge-ra4-t6',
            tag: 'TEMA 06 · DEFENSA ORAL (5 PTS)',
            title: 'Entrenador Interactivo: Las 18 Preguntas Reales del Oral',
            summary: 'Rúbrica del PDF grupal (5 pts) + banco interactivo con las 18 preguntas literales de la defensa oral individual del IES Palomeras-Vallecas, respuestas modelo de 10 y 6 flashcards.',
            keywords: ['18 Preguntas Oral', '5 Puntos', 'Rúbrica PDF', 'Flashcards'],
            href: './temas/sge/ra4-guia.html?view=m6'
          },
          {
            id: 'sge-ra4-t7',
            tag: 'TEMA 07 · REPASO GLOBAL',
            title: 'Top 12 Claves SGE RA-4 + Examen Global (20 Q)',
            summary: 'Las 12 reglas clave de Metodología Odoo, XML/QWeb 18-19 y Defensa Oral + simulacro interactivo de 20 preguntas mezclables con explicación inmediata.',
            keywords: ['Top 12 Claves', 'Odoo 18/19', 'Examen 20 Q'],
            href: './temas/sge/ra4-guia.html?view=m7'
          },
          {
            id: 'sge-ra4-t8',
            tag: 'TEMA 08 · PRÁCTICA + PLANTILLA',
            title: '20 Ejercicios Progresivos + Plantilla Supuesto y Ensayo Oral',
            summary: '5 niveles: caza el bug 18/19 (<list>/t-out/x_/SQLi), completa herencia y fases, decisiones de consultor, plantillas de los 7 epígrafes del PDF + guiones orales y 3 labs Odoo.',
            keywords: ['20 Ejercicios', 'Supuesto PDF', 'Ensayo Oral'],
            href: './temas/sge/ra4-ejercicios.html'
          }
        ]
      }
    ]
  }
};
