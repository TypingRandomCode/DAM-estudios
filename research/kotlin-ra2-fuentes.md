# Investigación Primaria · Kotlin RA-2 (UT2 + UT3)

Notas técnicas verificadas exclusivamente contra documentación oficial primaria de **Google (`developer.android.com`)** y **JetBrains (`kotlinlang.org`)** para auditar, corregir y ampliar la guía interactiva, la micro-lección de StateFlow y los ejercicios de **Kotlin · RA-2 (2.º DAM)**.

---

## 1. Arquitectura Android (MVVM, UDF, Capas y `SavedStateHandle`)

- **Arquitectura oficial en 3 capas:**
  1. **UI Layer (Capa de interfaz):** pinta los datos en pantalla y reacciona a la interacción del usuario. Se compone de elementos de UI (Composables / Views) y *state holders* como `ViewModel` que exponen un `UiState` inmutable.
  2. **Domain Layer (Capa de dominio — opcional):** situada entre UI y Data; encapsula lógica de negocio compleja o reutilizada por varios `ViewModel` mediante *Use Cases* (clases con una sola responsabilidad).
  3. **Data Layer (Capa de datos):** contiene la lógica de negocio de la app y expone los datos mediante el patrón **Repository**, que coordina una o varias fuentes de datos (*Data Sources*: Room, DataStore, red) actuando como **única fuente de verdad** (*Single Source of Truth*).
  - Fuentes:
    - https://developer.android.com/topic/architecture
    - https://developer.android.com/topic/architecture/ui-layer
    - https://developer.android.com/topic/architecture/domain-layer
    - https://developer.android.com/topic/architecture/data-layer

- **Flujo de Datos Unidireccional (UDF — *Unidirectional Data Flow*):**
  - El **estado fluye hacia abajo** (de Data → ViewModel → UI) y los **eventos fluyen hacia arriba** (de la UI → ViewModel → Data).
  - Garantiza consistencia de datos, menor acoplamiento y facilidad para depurar y testear.
  - Fuente: https://developer.android.com/topic/architecture/ui-layer#udf

- **`ViewModel` vs `SavedStateHandle` (qué sobrevive a qué):**
  - **`ViewModel` (en memoria RAM):** sobrevive a **cambios de configuración** (giro de pantalla, cambio de idioma, ventana múltiple), pero **se pierde** ante la muerte del proceso iniciada por el sistema (*system-initiated process death*) cuando la app está en segundo plano y falta memoria.
  - **`SavedStateHandle`:** mapa clave-valor persistido en un `Bundle` por el sistema que se inyecta en el `ViewModel`. Sobrevive tanto a **cambios de configuración** como a **muerte del proceso iniciada por el sistema** (no sobrevive al cierre explícito por el usuario ni a `finish()`). Debe guardar solo datos pequeños y serializables (IDs, filtros, consulta de búsqueda), nunca listas grandes.
  - Fuente: https://developer.android.com/topic/libraries/architecture/viewmodel/viewmodel-savedstate

- **Creación de `ViewModel` con dependencias (`viewModelFactory` y `CreationExtras`):**
  - `CreationExtras` reemplaza a las factorías con estado heredadas, pasando de forma *stateless* el contexto necesario al instanciar el `ViewModel` (instancia `Application`, argumentos por defecto `DEFAULT_ARGS_KEY` y `SavedStateHandle` vía `createSavedStateHandle()`).
  - El DSL `viewModelFactory { initializer { ... } }` permite declarar la factoría sin *boilerplate* (en proyectos con Hilt, `@HiltViewModel` automatiza la factoría y la inyección de `SavedStateHandle`).
  - Fuente: https://developer.android.com/topic/libraries/architecture/viewmodel/viewmodel-factories

---

## 2. Actividades, Ciclo de Vida, Edge-to-Edge y Novedades Android 15–17 (API 35–37)

- **Retroceso en la actividad raíz desde Android 12 (API 31+):**
  - En Android 11 y anteriores, pulsar Atrás en la actividad raíz (*launcher*: `ACTION_MAIN` + `CATEGORY_LAUNCHER`) finalizaba la `Activity` (`onDestroy()`).
  - Desde **Android 12 (API 31+)**, pulsar Atrás en la actividad raíz **mueve la tarea a segundo plano** (`onPause()` → `onStop()`, equivalente a pulsar Inicio) en lugar de destruirla, acelerando el relanzamiento en caliente.
  - Fuente: https://developer.android.com/about/versions/12/behavior-changes-all#back-press

- **Retroceso Predictivo (*Predictive Back*) y `OnBackPressedDispatcher`:**
  - `Activity.onBackPressed()` está obsoleto porque decide *a posteriori* si consume el evento, impidiendo al sistema mostrar la animación predictiva durante el gesto de deslizamiento.
  - La API recomendada es registrar un `OnBackPressedCallback` en `onBackPressedDispatcher.addCallback(lifecycleOwner, callback)` (modelo *ahead-of-time*), que informa al sistema de antemano si la app interceptará el gesto o cederá el control al sistema.
  - Fuente: https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture

- **Edge-to-Edge (Android 15 API 35 y Android 16 API 36):**
  - **Android 15 (API 35):** las apps con `targetSdk >= 35` pasan a renderizarse **edge-to-edge por defecto** (dibujando detrás de la barra de estado y de navegación). En API 35 existía un *opt-out* temporal en el tema (`windowOptOutEdgeToEdgeEnforcement`).
  - **Android 16 (API 36):** se **elimina por completo** el *opt-out* (`windowOptOutEdgeToEdgeEnforcement` deja de tener efecto al apuntar a API 36).
  - Para retrocompatibilidad en versiones anteriores se invoca `enableEdgeToEdge()` (en Kotlin) o `EdgeToEdge.enable(this)` (en Java, `androidx.activity.EdgeToEdge`, desde `androidx.activity:activity:1.8.0+`) en `onCreate()` antes de `setContent` / `setContentView`, y se gestionan los márgenes con `Scaffold` (`innerPadding`), `Modifier.safeDrawingPadding()` o `ViewCompat.setOnApplyWindowInsetsListener`.
  - Fuentes:
    - https://developer.android.com/develop/ui/views/layout/edge-to-edge
    - https://developer.android.com/reference/androidx/activity/EdgeToEdge
    - https://developer.android.com/about/versions/15/behavior-changes-15
    - https://developer.android.com/about/versions/16/behavior-changes-16

- **Apps adaptativas en pantallas grandes (`sw >= 600dp`) — Android 16 (API 36) y Android 17 (API 37):**
  - **Android 16 (API 36):** en pantallas con ancho mínimo `>= 600dp` (tablets, plegables desplegados, ventanas de escritorio), el sistema **ignora las restricciones** de orientación, redimensionado y relación de aspecto (`android:screenOrientation`, `android:resizeableActivity`, `minAspectRatio`, `maxAspectRatio` y `setRequestedOrientation()`). Quedan exentas las pantallas `< 600dp` y los juegos (`android:appCategory="game"`). En API 36 existía un *opt-out* temporal (`android.window.PROPERTY_COMPAT_ALLOW_RESTRICTED_RESIZABILITY`).
  - **Android 17 (API 37):** **se elimina el *opt-out*** en pantallas grandes (`sw >= 600dp`); todas las apps (salvo juegos) deben adaptarse a cualquier orientación y tamaño de ventana.
  - Fuentes:
    - https://developer.android.com/about/versions/16/behavior-changes-16
    - https://developer.android.com/about/versions/17/behavior-changes-17

- **Cambios de configuración sin recreación en Android 17 (API 37) y `android:recreateOnConfigChanges`:**
  - En apps que apuntan a **Android 17 (API 37)**, el sistema **deja de recrear la `Activity` por defecto** ante cambios de configuración que normalmente no requieren reconstruir toda la UI, enviando en su lugar `onConfigurationChanged(Configuration)`:
    - `CONFIG_KEYBOARD`
    - `CONFIG_KEYBOARD_HIDDEN`
    - `CONFIG_NAVIGATION`
    - `CONFIG_TOUCHSCREEN`
    - `CONFIG_COLOR_MODE` (espacio de color amplio / HDR — **NO es el modo oscuro**)
    - `CONFIG_UI_MODE` **únicamente** al entrar o salir de `UI_MODE_TYPE_DESK` (modo escritorio — **NO aplica al cambio de modo claro/oscuro `UI_MODE_NIGHT`**).
  - Si una app depende del ciclo completo de destrucción y recreación (`onDestroy` → `onCreate`) para alguno de esos cambios, debe solicitarlo explícitamente en el manifiesto mediante **`android:recreateOnConfigChanges`** (por ejemplo `android:recreateOnConfigChanges="keyboard|keyboardHidden|navigation|colorMode|uiMode|touchscreen"`).
  - Fuente: https://developer.android.com/about/versions/17/behavior-changes-17

- **Activity Result API (`registerForActivityResult` + `ActivityResultContracts`):**
  - Sustituye a los obsoletos `startActivityForResult()` y `onActivityResult()` ofreciendo contratos tipados y seguros con el ciclo de vida: `StartActivityForResult`, `RequestPermission`, `RequestMultiplePermissions`, `GetContent`, `TakePicture`, etc.
  - Debe registrarse **incondicionalmente** antes de `STARTED` (como atributo de clase o en `onCreate`), nunca dentro de un `onClick`.
  - Fuente: https://developer.android.com/training/basics/intents/result

---

## 3. Jetpack Compose (Estado, State Hoisting, Side-Effects y `LazyColumn` keys)

- **State Hoisting (elevación de estado):**
  - Patrón que convierte un composable *stateful* (con estado interno) en *stateless* (sin estado interno) moviendo el estado a su llamador y sustituyendo la variable local por dos parámetros:
    - `value: T` (estado actual a mostrar).
    - `onValueChange: (T) -> Unit` (lambda de evento que solicita modificar el estado).
  - Beneficios oficiales: única fuente de verdad, encapsulación, compartición entre composables, interceptabilidad de eventos y composables fáciles de previsualizar y testear.
  - Fuente: https://developer.android.com/develop/ui/compose/state-hoisting

- **`remember` vs `rememberSaveable` vs `ViewModel`:**
  - **`remember`:** conserva estado en la composición entre recomposiciones; se pierde al girar la pantalla o al salir del árbol de composición.
  - **`rememberSaveable`:** guarda el estado en un `Bundle` (tipos primitivos, `Parcelable` o con `Saver` personalizado); sobrevive a recomposiciones, cambios de configuración y muerte de proceso por el sistema. Nota: `rememberTextFieldState()` utiliza internamente `rememberSaveable` con `TextFieldState.Saver`, por lo que conserva texto, cursor y selección al girar.
  - **`ViewModel`:** conserva estado de pantalla y lógica de negocio entre cambios de configuración sin las restricciones de tamaño del `Bundle` (y combinado con `SavedStateHandle` sobrevive también a muerte de proceso).
  - Fuentes:
    - https://developer.android.com/develop/ui/compose/state
    - https://developer.android.com/develop/ui/compose/text/user-input

- **`LazyColumn` y el parámetro `key = { ... }`:**
  - Por defecto, los elementos de `LazyColumn` se identifican por su **posición (índice)** en la lista.
  - Si se insertan, eliminan o reordenan elementos, usar la posición provoca recomposiciones innecesarias y que el estado local (`rememberSaveable`, checkboxes, scroll interno) o animaciones queden asociados al elemento equivocado.
  - Pasar una clave estable, única y serializable en `Bundle` mediante `items(lista, key = { it.id })` permite a Compose rastrear cada ítem por su identidad real.
  - Fuente: https://developer.android.com/develop/ui/compose/lists#item-keys

- **Efectos secundarios (*Side-Effects*) en Compose:**
  - **`LaunchedEffect(key1, ...)`:** ejecuta funciones `suspend` ligadas al ciclo de vida del composable. Se lanza al entrar en composición; si cambia alguna clave se cancela y relanza; si el composable abandona la composición se cancela automáticamente.
  - **`DisposableEffect(key1, ...)`:** para efectos que exigen **limpieza explícita** al salir de composición o cambiar las claves (registrar/desregistrar `LifecycleObserver`, *listeners*, *callbacks*). Exige terminar siempre con el bloque `onDispose { ... }`.
  - **`rememberCoroutineScope()`:** obtiene un `CoroutineScope` atado a la posición del composable para lanzar corrutinas desde *callbacks* que **no son `@Composable`** (por ejemplo `onClick` para mostrar un `Snackbar` o hacer scroll programático en un `LazyListState`). Se cancela al abandonar la composición.
  - Fuente: https://developer.android.com/develop/ui/compose/side-effects

---

## 4. Puente Java ↔ Kotlin en Android + LiveData / Compose

- **Observación de `LiveData` en Compose (`runtime-livedata`):**
  - `observeAsState()` no está incluido en `compose-runtime` base; requiere la dependencia `androidx.compose.runtime:runtime-livedata` (gestionada por el Compose BOM).
  - Convierte un `LiveData<T>` (por ejemplo, expuesto desde un `ViewModel` en Java) en un `State<T>` de Compose que dispara recomposiciones automáticas al cambiar el valor.
  - Fuente: https://developer.android.com/develop/ui/compose/state#use-other-types-of-state-in-jetpack-compose

- **Montar Compose desde `ComponentActivity` (Java) o en vistas XML (`ComposeView`):**
  - Las funciones `@Composable` requieren el compilador de Kotlin, por lo que Java no puede declararlas ni invocarlas directamente.
  - Desde una `ComponentActivity` en Java se invoca una función puente top-level en Kotlin (con `@file:JvmName("Pantallas")`) que llama a `actividad.setContent { ... }`.
  - Para incrustar Compose dentro de un layout XML o un `Fragment` existente se utiliza la vista `androidx.compose.ui.platform.ComposeView` llamando a `composeView.setContent { ... }`.
  - Fuente: https://developer.android.com/develop/ui/compose/migrate/interoperability-apis/compose-in-views

- **Anotaciones esenciales de interoperabilidad Kotlin ↔ Java:**
  - **`@file:JvmName("Nombre")`**: cambia el nombre de la clase Java generada para funciones top-level de un archivo Kotlin (evita el sufijo automático `ArchivoKt`).
  - **`@JvmStatic`**: genera un método `static` real en bytecode dentro de un `object` o `companion object`, evitando llamar `Clase.Companion.metodo()` desde Java.
  - **`@JvmOverloads`**: genera sobrecargas de funciones o constructores con parámetros por defecto para que Java pueda omitir argumentos opcionales.
  - **Anotaciones de nulabilidad (`@NonNull` / `@Nullable`, incluidas las de AndroidX y JSpecify `org.jspecify.annotations.*`)**: sin ellas, los tipos procedentes de Java llegan a Kotlin como *platform types* (`String!`, nulabilidad desconocida); con ellas, Kotlin los mapea con seguridad en compilación a `String` o `String?`.
  - Fuentes:
    - https://kotlinlang.org/docs/java-to-kotlin-interop.html
    - https://kotlinlang.org/docs/java-interop.html

---

## 5. Concurrencia Android (`ExecutorService`, `Handler`, `WorkManager` y Corrutinas)

- **Matriz oficial de decisión para trabajo en segundo plano:**
  - **Trabajo inmediato y no persistente (ligado a la UI):** debe empezar ya y cancelarse si el usuario sale de la pantalla → **Kotlin Coroutines** (`viewModelScope`) o, en código Java puro, **`ExecutorService`** (pool compartido) + `ViewModel` (`onCleared()`).
  - **Trabajo persistente (garantizado entre cierres de app y reinicios del dispositivo):** → **`WorkManager`**, que cubre tres subtipos:
    - *Inmediato/urgente* (`setExpedited()`),
    - *De larga duración* (> 10 min, con `setForeground()` / `setForegroundAsync()`),
    - *Diferible / periódico* (`OneTimeWorkRequest` y `PeriodicWorkRequest`).
  - **Alarma a hora exacta de reloj (despertador, recordatorio exacto):** → **`AlarmManager`** (no `WorkManager`).
  - Fuente: https://developer.android.com/develop/background-work/background-tasks

- **`WorkManager` en profundidad:**
  - **`OneTimeWorkRequest` vs `PeriodicWorkRequest`:** el intervalo mínimo obligatorio de `PeriodicWorkRequest` es de **15 minutos** (restricción alineada con `JobScheduler`; valores menores se ajustan a 15 min). WorkManager prioriza el ahorro de batería (Doze) frente a la exactitud al segundo.
  - **`Constraints`:** condiciones declarativas (`NetworkType.CONNECTED`, `NetworkType.UNMETERED`, `setRequiresCharging(true)`, `setRequiresBatteryNotLow(true)`, `setRequiresDeviceIdle(true)`). El trabajo se pospone hasta que todas se cumplan.
  - **`ExistingWorkPolicy` (trabajo único con `enqueueUniqueWork` / `enqueueUniquePeriodicWork`):** `KEEP` (conserva el existente e ignora el nuevo), `REPLACE` (cancela y sustituye), `UPDATE` (actualiza la especificación del existente sin perder historial), `APPEND` / `APPEND_OR_REPLACE` (para cadenas).
  - **`BackoffPolicy` (al devolver `Result.retry()`):** `BackoffPolicy.EXPONENTIAL` (recomendado para red: 10 s → 20 s → 40 s...) o `BackoffPolicy.LINEAR` (10 s → 20 s → 30 s...). El retardo mínimo inicial de *backoff* es de **10 segundos**.
  - Fuentes:
    - https://developer.android.com/develop/background-work/background-tasks/persistent
    - https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work
    - https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work

- **Corrutinas Kotlin vs `ExecutorService` (Java) y `StrictMode`:**
  - **Corrutinas en Android:** `viewModelScope` cancela automáticamente todas las corrutinas en `onCleared()`. Los *dispatchers* oficiales son:
    - `Dispatchers.Main`: hilo principal (UI y operaciones ligeras).
    - `Dispatchers.IO`: operaciones bloqueantes de disco y red (Room, DataStore, Retrofit).
    - `Dispatchers.Default`: cálculo intensivo de CPU (ordenación, parseo, algoritmos).
  - **`ExecutorService` (Java):** evita crear `new Thread()` por tarea; devuelve `Future<?>` cancelable cooperativamente (`cancel(true)` + comprobar `isInterrupted()`), y actualiza la UI vía `LiveData.postValue()`. Nunca invocar `future.get()` en el hilo principal (causa ANR a los 5 s).
  - **`StrictMode`:** herramienta de desarrollo (`StrictMode.ThreadPolicy.Builder().detectDiskReads().detectDiskWrites().detectNetwork().penaltyLog()`) que detecta accesos accidentales a disco o red en el hilo principal, así como fugas de recursos (`VmPolicy`: cursores o `Closeable` sin cerrar).
  - Fuentes:
    - https://developer.android.com/kotlin/coroutines/coroutines-best-practices
    - https://developer.android.com/topic/libraries/architecture/coroutines
    - https://developer.android.com/reference/android/os/StrictMode

---

## 6. Persistencia Android (Room 2.x vs Room 3, Migraciones, `TypeConverter` y DataStore)

- **Estado oficial de versiones: Room 2.x (`androidx.room`) vs Room 3.x (`androidx.room3`):**
  - Jetpack Room mantiene **dos ramas diferenciadas** por la transición arquitectónica a Kotlin Multiplatform (KMP):
    - **Room 2.7 / 2.8 (`androidx.room:room-*`, estable `2.8.5`):**
      - Room 2.7 introdujo soporte KMP, la nueva API multiplataforma `SQLiteDriver` y la generación de código Kotlin por defecto en KSP.
      - Room 2.8 elevó el `minSdk` de Android de API 21 a **API 23**, añadió `room-sqlite-wrapper` (`getSupportWrapper()`) para facilitar la migración desde `SupportSQLiteDatabase`, y **sigue soportando proyectos Java con `annotationProcessor`**, KAPT, consultas síncronas/bloqueantes en DAO y `LiveData` de serie.
    - **Room 3.0+ (`androidx.room3:room3-*`, estable `3.0.3` / pre-release `3.1.0-rc01`):**
      - Nuevo paquete y artefactos Maven (`androidx.room3.*`) para permitir coexistencia durante migraciones.
      - **Elimina por completo `annotationProcessor` de Java y KAPT:** requiere obligatoriamente **KSP** (`ksp("androidx.room3:room3-compiler:...")`) y genera exclusivamente código Kotlin (aunque KSP puede leer archivos fuente Java como entrada).
      - **Coroutines-first obligatorio:** toda función DAO no reactiva **debe ser `suspend`** (las consultas bloqueantes ya no compilan). Los tipos reactivos como `LiveData` o RxJava siguen soportándose pero deben declararse explícitamente mediante `@DaoReturnTypeConverters`.
      - Añade caché de *prepared statements* en el pool de conexiones para `SQLiteDriver` (como `BundledSQLiteDriver`).
  - Fuentes:
    - https://developer.android.com/jetpack/androidx/releases/room
    - https://developer.android.com/jetpack/androidx/releases/room3

- **Relaciones, tipos personalizados, migraciones y testing en Room:**
  - **`@ForeignKey`:** se declara en `@Entity(foreignKeys = [...])` para integridad referencial en SQLite (p. ej. `onDelete = ForeignKey.CASCADE`).
  - **`@Relation`:** se usa en un POJO junto a `@Embedded` para cargar relaciones 1:1, 1:N o N:M sin escribir `JOIN` manuales (Room ejecuta consultas atómicas con `@Transaction`).
  - **`@TypeConverter` / `@TypeConverters`:** convierte tipos no soportados por SQLite (`Date`, `Instant`, `UUID`, `Enum`, listas) a tipos SQLite (`INTEGER`, `REAL`, `TEXT`, `BLOB`) y viceversa.
  - **`AutoMigration` vs `Migration(1, 2)` manual:**
    - `AutoMigration(from = 1, to = 2)` (requiere `exportSchema = true`) resuelve automáticamente cambios simples (añadir columnas/tablas) o con `AutoMigrationSpec` (renombres/borrados).
    - `Migration(1, 2)` manual es obligatoria para transformaciones complejas de esquema o datos ejecutando SQL (`ALTER TABLE ...`).
    - `fallbackToDestructiveMigration(dropAllTables: Boolean)` (p. ej. `fallbackToDestructiveMigration(true)`) borra y recrea las tablas si falta una ruta de migración (útil solo en desarrollo o cachés no críticas).
  - **Testing (`inMemoryDatabaseBuilder`):** crea una base de datos temporal en RAM que se destruye al finalizar el proceso; ideal para tests instrumentados rápidos sin ensuciar el disco.
  - Fuentes:
    - https://developer.android.com/training/data-storage/room
    - https://developer.android.com/training/data-storage/room/relationships
    - https://developer.android.com/training/data-storage/room/referencing-data
    - https://developer.android.com/training/data-storage/room/migrating-db-versions
    - https://developer.android.com/training/data-storage/room/testing-db

- **Comparativa oficial: `SharedPreferences` vs Preferences DataStore vs Proto DataStore:**

| Criterio | `SharedPreferences` | Preferences DataStore | Proto DataStore |
| :--- | :--- | :--- | :--- |
| **API asíncrona** | No (lectura síncrona; `apply()` hace `fsync()` bloqueante al detener Activity) | Sí (Coroutines `Flow` / RxJava3) | Sí (Coroutines `Flow` / RxJava3) |
| **Seguro en hilo principal** | No (riesgo de ANR en carga inicial y `fsync`) | Sí (E/S automática en `Dispatchers.IO`) | Sí (E/S automática en `Dispatchers.IO`) |
| **Seguridad de tipos** | Ninguna (casting manual, `ClassCastException` en runtime) | Básica (claves tipadas `intPreferencesKey`, sin esquema) | **Total** (esquema definido con Protocol Buffers `.proto`) |
| **Manejo de errores** | Excepciones en tiempo de ejecución sin contrato | Señalización en `Flow` (`IOException`) + `CorruptionHandler` | Señalización en `Flow` (`IOException`) + `CorruptionHandler` |
| **Atomicidad / Transacciones** | No transaccional entre escrituras complejas | Transaccional (`edit` / `updateData`) | Transaccional (`updateData`) |

  - Fuente: https://developer.android.com/topic/libraries/architecture/datastore

---

## 7. `StateFlow`, `SharedFlow`, `stateIn` y Eventos Puntuales (One-off UI Events)

- **Conversión de `Flow` frío a `StateFlow` caliente con `stateIn` y `SharingStarted.WhileSubscribed(5_000)`:**
  - Patrón oficial en `ViewModel`:
    ```kotlin
    val uiState: StateFlow<MiUiState> = repositorio.datosFlow
        .map { MiUiState.Exito(it) }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = MiUiState.Cargando
        )
    ```
  - **Por qué `5_000` ms (5 segundos) es la recomendación oficial:**
    - Al girar la pantalla (cambio de configuración), la vista antigua se desuscribe y la nueva se suscribe milisegundos después. Un margen de 5 segundos mantiene vivo el flujo *upstream* durante la rotación sin reiniciar consultas ni parpadear.
    - Si el usuario envía la app a segundo plano (`ON_STOP`), pasados 5 segundos sin colectores activos el flujo *upstream* se detiene automáticamente, ahorrando CPU, red y batería.
  - Fuentes:
    - https://developer.android.com/kotlin/flow/stateflow-and-sharedflow
    - https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/state-in.html

- **`collectAsStateWithLifecycle()` vs `collectAsState()` vs `repeatOnLifecycle`:**
  - **`collectAsStateWithLifecycle()` (Compose — recomendado en Android):** inicia la recolección al alcanzar `Lifecycle.State.STARTED` y la detiene al bajar a `STOPPED`, trabajando en equipo con `WhileSubscribed(5_000)` para frenar el *upstream* en segundo plano.
  - **`collectAsState()` (Compose multiplataforma):** sigue recolectando mientras el composable esté en composición aunque la app pase a segundo plano (no detiene flujos *upstream* en `ON_STOP`).
  - **`repeatOnLifecycle(Lifecycle.State.STARTED)` (Views / XML):** equivalente oficial imperativo en `Activity` o `Fragment` usando `lifecycleScope.launch`.
  - Fuentes:
    - https://developer.android.com/kotlin/flow/stateflow-and-sharedflow
    - https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-state-flow/

- **Recomendación oficial para eventos puntuales (*One-off UI Events*, ej. `Snackbar` o navegación):**
  - La guía oficial de arquitectura de Android **recomienda modelar los eventos del `ViewModel` como estado dentro de `UiState`** (por ejemplo `val userMessage: String? = null` o una lista de mensajes con ID único), mostrar el `Snackbar` dentro de `LaunchedEffect(userMessage)` y notificar al `ViewModel` cuando se haya consumido (`viewModel.userMessageShown()` para ponerlo a `null`).
  - **Por qué desaconseja `Channel` o `SharedFlow` (con `replay = 0`) para eventos de `ViewModel` → UI:**
    - Si se emite un evento en un `SharedFlow` sin replay mientras la UI está en transición o en segundo plano, el evento se pierde silenciosamente.
    - Con `Channel`, el envío no garantiza que la UI haya completado la acción visual (por ejemplo, si el proceso muere o recompone justo tras consumir el elemento del canal).
    - Tratar el evento como una propiedad transitoria de `UiState` mantiene el principio UDF, sobrevive a rotaciones y garantiza sincronización determinista con lo que ve el usuario.
  - Fuente: https://developer.android.com/topic/architecture/ui-layer/events

---

## 8. Auditoría Factual frente a los Apuntes Actuales de RA-2

1. **Error factual en `ra2-guia.html` (Módulo 07 · Trampa 6) sobre Android 17 (API 37) y "modo oscuro":**
   - *Qué dice actualmente:* «En Android 17 (API 37), teclado/**modo oscuro** no recrean salvo `recreateOnConfigChanges`».
   - *Corrección verificada:* `CONFIG_COLOR_MODE` se refiere a **gama de color amplia / HDR**, y `CONFIG_UI_MODE` solo evita recrear al entrar/salir de **`UI_MODE_TYPE_DESK` (modo escritorio)**. El cambio de **modo oscuro/claro (`UI_MODE_NIGHT`)** sigue recreando la actividad por defecto salvo configuración explícita. Además, conviene precisar que el fin del bloqueo de `screenOrientation` en `sw >= 600dp` se introdujo en **Android 16 (API 36)** con *opt-out* temporal, y **Android 17 (API 37)** elimina dicho *opt-out*.
2. **Precisión en `ra2-guia.html` (Módulo 06) sobre Room 2.8 vs Room 3.0:**
   - *Qué dice actualmente:* «Usamos Room 2.8 (admite Java con `annotationProcessor`; Room 3 exige Kotlin + corrutinas)».
   - *Verificación:* **Es correcto en esencia** y conviene precisarlo: Room 2.8 (`androidx.room`, estable `2.8.5`, `minSdk` 23) mantiene Java `annotationProcessor` y consultas bloqueantes; Room 3 (`androidx.room3`, estable `3.0.3`) cambia de paquete, **elimina `annotationProcessor` y KAPT** (exige **KSP**), y exige funciones `suspend` para todo DAO no reactivo (`LiveData` requiere `@DaoReturnTypeConverters`).
3. **Contradicción con la guía oficial de Google en `ra2-stateflow.html` (Bloque 1 y pie) sobre `SharedFlow` para Snackbars/Toasts:**
   - *Qué dice actualmente:* Presenta `SharedFlow` como la herramienta para eventos puntuales tipo `"¡Toast: Guardado!"` y sugiere preguntar «cuándo usar `SharedFlow` para un Snackbar».
   - *Corrección verificada:* La guía oficial (`developer.android.com/topic/architecture/ui-layer/events`) recomienda modelar mensajes transitorios (`Snackbar`) **dentro del `UiState` + callback de consumo** (`userMessageShown()`), advirtiendo sobre la pérdida de eventos con `SharedFlow`/`Channel`.
4. **Lagunas de alto impacto detectadas en los 3 archivos HTML de RA-2:**
   - Falta `Flow.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), initialValue)` en `ra2-stateflow.html`.
   - Falta **State Hoisting** (`stateless` vs `stateful`) y el mapa de **Side-Effects** (`LaunchedEffect`, `DisposableEffect`, `rememberCoroutineScope`) en `ra2-guia.html` Módulo 03.
   - Falta el bloque de **Corrutinas Kotlin** (`viewModelScope`, `Dispatchers.Main`/`IO`/`Default`) + `PeriodicWorkRequest` (mínimo 15 min) + `BackoffPolicy` + `StrictMode` en `ra2-guia.html` Módulo 05.
   - Falta tabla comparativa **SharedPreferences vs Preferences DataStore vs Proto DataStore**, `@Relation`/`@ForeignKey`, `@TypeConverter` e `inMemoryDatabaseBuilder` en `ra2-guia.html` Módulo 06.
   - Falta la arquitectura oficial en **3 capas** (UI / Domain opcional / Data) y **`viewModelFactory` + `CreationExtras`** en `ra2-guia.html` Módulo 01.

---

## 9. Ampliación Técnica Verificada (Segunda Auditoría RA-2)

Puntos clave adicionales del ecosistema Android moderno (2025–2026) verificados contra `developer.android.com` y `kotlinlang.org` para completar las lagunas de `ra2-guia.html`:

- **Inyección de dependencias manual (`AppContainer` en `Application`) y Testing de `ViewModel`:**
  - En apps pequeñas/medianas (antes de introducir Hilt), la guía oficial recomienda un `AppContainer` (interfaz + `DefaultAppContainer(context)`) instanciado dentro de una subclase de `Application` registrada con `android:name=".MiApp"` en `AndroidManifest.xml`. A diferencia de un `object` Singleton global, permite sustituir el repositorio por un *Fake* en tests unitarios (`runTest` + `StandardTestDispatcher` o `InstantTaskExecutorRule` para `LiveData`).
  - Fuentes:
    - https://developer.android.com/training/dependency-injection/manual
    - https://developer.android.com/kotlin/coroutines/test

- **Permisos modernos (Android 13–15) y Navigation Compose Type-Safe (2.8+):**
  - **`Photo Picker` (`ActivityResultContracts.PickVisualMedia`):** permite elegir fotos/vídeos desde la hoja segura del sistema **sin solicitar ningún permiso peligroso de almacenamiento** (`READ_EXTERNAL_STORAGE` ni `READ_MEDIA_IMAGES`).
  - **`POST_NOTIFICATIONS` (Android 13 / API 33+):** permiso peligroso en tiempo de ejecución obligatorio en Manifest y en runtime antes de mostrar notificaciones (incluidas las de servicios en primer plano).
  - **Navigation Compose Type-Safe (`androidx.navigation:navigation-compose:2.8.0+` + `kotlinx.serialization`):** sustituye rutas de texto frágiles (`"detalle/{id}"`) por `@Serializable object Home` y `@Serializable data class Detalle(val id: Int)`, con `composable<Detalle> { val args = it.toRoute<Detalle>() }` y `navController.navigate(Detalle(42))`. En Compose, `BackHandler(enabled = ...)` intercepta el botón Atrás declarativamente sobre `OnBackPressedDispatcher`.
  - Fuentes:
    - https://developer.android.com/training/data-storage/shared/photopicker
    - https://developer.android.com/develop/ui/views/notifications/notification-permission
    - https://developer.android.com/guide/navigation/design/type-safety

- **Compose avanzado: `TextFieldState`, `derivedStateOf`, Estabilidad (`@Immutable`) y Testing UI (`createComposeRule`):**
  - **`TextField(state = rememberTextFieldState())`:** modelo moderno basado en buffer (`TextFieldState`) que evita recomposiciones masivas en cada pulsación y sobrevive a rotaciones automáticamente mediante `Saver`.
  - **`derivedStateOf`:** deriva estado (p. ej. `val puedeEnviar by remember { derivedStateOf { state.text.length >= 3 } }`) para que los hijos solo recompongan cuando cambia el resultado booleano, no en cada tecla o píxel de scroll.
  - **Estabilidad (`@Immutable` / `@Stable`):** pasar colecciones inmutables o clases `@Immutable` permite a Compose saltarse recomposiciones (*skipping*).
  - **Testing de UI en Compose:** `@get:Rule val composeTestRule = createComposeRule()`, buscadores por árbol semántico (`onNodeWithText`, `onNodeWithTag`), acciones (`performClick()`) y aserciones (`assertIsDisplayed()`).
  - Fuentes:
    - https://developer.android.com/develop/ui/compose/text/user-input
    - https://developer.android.com/develop/ui/compose/performance/stability
    - https://developer.android.com/develop/ui/compose/testing

- **Interoperabilidad inversa (`AndroidView`) y App Inspection (Android Studio):**
  - **`AndroidView(factory = { ctx -> ... }, update = { view -> ... })`:** inverso de `ComposeView`; permite incrustar vistas XML/clásicas (`WebView`, `MapView`, gráficas custom) dentro de una pantalla Compose.
  - **App Inspection y Logcat moderno:** `Layout Inspector` (árbol de composables y conteo de recomposiciones), `Database Inspector` (SQL en vivo sobre Room), `Background Task Inspector` (ver `WorkManager` en directo) y filtros de Logcat (`package:mine level:error tag:MI_APP`).
  - Fuentes:
    - https://developer.android.com/develop/ui/compose/migrate/interoperability-apis/views-in-compose
    - https://developer.android.com/studio/debug/app-inspection

- **Concurrencia estructurada en Corrutinas y operadores Flow clave:**
  - **Regla crítica `CancellationException`:** al usar `try { ... } catch (e: Exception)` dentro de una corrutina o transacción, **re-lanzar siempre `if (e is CancellationException) throw e`**; tragársela impide cancelar la corrutina y provoca fugas.
  - **`withContext(Dispatchers.IO)` / `supervisorScope`:** `withContext` cambia de dispatcher de forma *main-safe* (ojo: los DAO `suspend` de Room ya son *main-safe* por defecto); `supervisorScope` aísla fallos entre corrutinas hijas hermanas para que un error no cancele al resto.
  - **Operadores Flow útiles en UI:** `map`, `filter`, `flatMapLatest` (cancela búsquedas anteriores cuando el usuario sigue escribiendo), `combine` (fusiona varios flujos en un único `UiState`) y `catch { ... }`.
  - Fuentes:
    - https://developer.android.com/kotlin/coroutines/coroutines-best-practices
    - https://kotlinlang.org/docs/cancellation-and-timeouts.html

- **Room `@Upsert`, `@Transaction` y `AutoMigrationSpec`:**
  - **`@Upsert` (Room 2.5+):** inserta o actualiza automáticamente si hay conflicto de clave primaria en una sola anotación.
  - **`@Transaction`:** obligatorio en consultas DAO que devuelven POJOs con `@Relation` (ejecuta las múltiples consultas SQL de forma atómica) y en operaciones combinadas multi-tabla (`withTransaction` / `withWriteTransaction`).
  - Fuentes:
    - https://developer.android.com/training/data-storage/room/accessing-data#upsert
    - https://developer.android.com/training/data-storage/room/relationships

