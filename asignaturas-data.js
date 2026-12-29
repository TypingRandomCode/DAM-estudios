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
    tagline: 'SQL · JDBC · HIBERNATE ORM · FICHEROS',
    accentVar: '--accent',
    badgeBg: '#111111',
    badgeInk: '#c6ff00',
    description: 'Persistencia de datos en Java: manejo de ficheros, bases de datos relacionales con JDBC seguro, mapeo objeto-relacional con Hibernate / Jakarta Persistence y consultas avanzadas.',
    ras: []
  },
  di: {
    id: 'di',
    order: '02',
    short: 'DI',
    name: 'Desarrollo de Interfaces',
    tagline: 'C# · WPF · XAML · DATA BINDING',
    accentVar: '--accent-3',
    badgeBg: '#ffd60a',
    badgeInk: '#111111',
    description: 'Diseño y programación de interfaces gráficas modernas de escritorio con C#, WPF, XAML declarativo, Data Binding reactivo, usabilidad y empaquetado de aplicaciones.',
    ras: []
  },
  psp: {
    id: 'psp',
    order: '03',
    short: 'PSP',
    name: 'PSP',
    tagline: 'PROCESOS · HILOS · SOCKETS TCP · RED',
    accentVar: '--accent-4',
    badgeBg: '#a78bfa',
    badgeInk: '#111111',
    description: 'Programación de Servicios y Procesos: programación multiproceso, concurrencia segura con hilos y pools, comunicaciones cliente-servidor con Sockets TCP/UDP y servicios en red.',
    ras: []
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
            title: 'MVC vs MVVM, 3 Capas y SavedStateHandle',
            summary: 'Separación MVC vs MVVM, arquitectura oficial en 3 capas (UI/Domain/Data), Flujo Unidireccional, SavedStateHandle y viewModelFactory. Incluye simulador de giro, flashcards 3D y mini-quiz.',
            keywords: ['MVC', 'MVVM', 'SavedStateHandle', 'UDF'],
            href: './temas/kotlin/ra2-guia.html?view=m1'
          },
          {
            id: 'kt-ra2-t2',
            tag: 'TEMA 02 · ANDROID CORE',
            title: 'Actividades, Ciclo de Vida, Intents y API 35–37',
            summary: 'AndroidManifest, permisos, diagrama interactivo onCreate → onDestroy, Activity Result API, Back Stack y evolución verificada Android 15–17 (edge-to-edge, sw ≥ 600dp y recreateOnConfigChanges).',
            keywords: ['Activity', 'Lifecycle', 'Intent', 'API 35-37'],
            href: './temas/kotlin/ra2-guia.html?view=m2'
          },
          {
            id: 'kt-ra2-t3',
            tag: 'TEMA 03 · UI DECLARATIVA',
            title: 'Jetpack Compose, State Hoisting y Side-Effects',
            summary: 'Funciones @Composable, State Hoisting, LazyColumn con key, Side-Effects (LaunchedEffect/DisposableEffect/rememberCoroutineScope), layouts Row/Column/Box y laboratorio de Modifiers.',
            keywords: ['Compose', 'State Hoisting', 'LazyColumn key', 'Side-Effects'],
            href: './temas/kotlin/ra2-guia.html?view=m3'
          },
          {
            id: 'kt-ra2-t4',
            tag: 'TEMA 04 · INTEROP',
            title: 'Puente Java ↔ Kotlin, Interop y Depuración',
            summary: 'Conexión ViewModel Java + Compose con observeAsState(), @JvmStatic/@JvmOverloads, ComposeView, anotaciones de nulabilidad y depuración con Breakpoints (F7/F8/F9) y Logcat.',
            keywords: ['Java + Kotlin', 'observeAsState', 'ComposeView', 'Debug'],
            href: './temas/kotlin/ra2-guia.html?view=m4'
          },
          {
            id: 'kt-ra2-t5',
            tag: 'TEMA 05 · CONCURRENCIA',
            title: 'Hilos en Android: Executor, WorkManager y Corrutinas',
            summary: 'Evita ANR con ExecutorService + postValue(), WorkManager (Constraints, PeriodicWorkRequest ≥ 15 min, BackoffPolicy), Handler + Looper, puente a Corrutinas (viewModelScope) y StrictMode.',
            keywords: ['WorkManager', 'ANR', 'Corrutinas', 'StrictMode'],
            href: './temas/kotlin/ra2-guia.html?view=m5'
          },
          {
            id: 'kt-ra2-t6',
            tag: 'TEMA 06 · PERSISTENCIA',
            title: 'Persistencia, Room 2.8 vs 3.0 y DataStore',
            summary: 'Supervivencia de datos, SharedPreferences vs Preferences/Proto DataStore, Room 2.8 (Java) vs Room 3.0 (KSP/suspend), @ForeignKey/@Relation, @TypeConverter, Migraciones e inMemoryDatabaseBuilder.',
            keywords: ['Room 2.8 vs 3', 'DataStore', 'TypeConverter', 'Migraciones'],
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
            title: 'Chuleta Express + Examen Global (20 Q)',
            summary: 'Las 12 trampas clásicas de examen verificadas contra docs oficiales y simulacro interactivo de 20 preguntas con mezcla aleatoria y corrección inmediata.',
            keywords: ['Chuleta', 'Examen 20 Q', '12 Trampas'],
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
    ras: []
  }
};
