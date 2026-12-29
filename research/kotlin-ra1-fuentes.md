# Investigación Primaria · Kotlin RA-1 (UT1)

Notas de ampliación verificadas contra documentación oficial de **JetBrains (`kotlinlang.org`)** y **Google (`developer.android.com`)** para enriquecer los 5 PDFs de clase de **Kotlin · RA-1**.

## 1. Kotlin 2.0 / Compilador K2 y novedades del lenguaje
- **Compilador K2 (Kotlin 2.0+):** Nuevo frontend unificado para JVM, Android, JS, Native y Wasm; compila más rápido, mejora la inferencia de tipos y hace los **smart casts** más precisos con nulos y `is`.
  - Fuente: https://kotlinlang.org/docs/whatsnew20.html
- **`data object` en jerarquías `sealed`:** Frente a `object Cargando` (cuyo `toString()` imprime `Cargando@hash`), `data object Cargando` genera un `toString()` legible (`"Cargando"`) y `equals()`/`hashCode()` consistentes, siendo el estándar actual en `sealed interface` de estado de pantalla.
  - Fuente: https://kotlinlang.org/docs/object-declarations.html#data-objects
- **Rangos semiabiertos `..<` (`OpenEndRange`):** Alternativa idiomática moderna a `until` (`0..<10` en lugar de `0 until 10`), más visual e inequívoca al excluir el límite superior.
  - Fuente: https://kotlinlang.org/docs/ranges.html
- **Seguridad frente a nulos (`Null Safety`):** Distinción en compilación entre tipos no anulables (`String`) y anulables (`String?`), operadores `?.`, `?:`, `?.let`, `as?`, `*OrNull()` y `filterNotNull()`.
  - Fuente: https://kotlinlang.org/docs/null-safety.html

## 2. Interoperabilidad Kotlin ↔ Java
- **`@JvmStatic`:** Genera un método `static` real en Java dentro de `object` o `companion object` (evita escribir `Clase.Companion.metodo()`).
- **`@JvmOverloads`:** Genera sobrecargas de constructores o funciones en bytecode para que Java pueda omitir parámetros con valor por defecto.
- **`@JvmField`:** Expone el backing field como campo público de Java sin getter/setter (solo en propiedades con backing field que no sean `private`, `open`, `override` ni `const`).
- **Tipos plataforma (`T!`):** Los valores procedentes de código Java sin anotaciones `@Nullable` / `@NonNull` llegan como `String!` (nulabilidad desconocida); conviene tiparlos explícitamente (`val s: String? = ...`).
  - Fuente: https://kotlinlang.org/docs/java-to-kotlin-interop.html

## 3. Plataforma Android, Niveles de API y Gradle Kotlin DSL
- **Aclaración sobre versiones (actualizando la diapositiva de 2022):**
  - Android 13 (API 33) → Android 14 (API 34) → Android 15 (API 35) → Android 16 (API 36) → Android 17 (API 37).
- **Trío de SDK en `app/build.gradle.kts`:**
  - `minSdk`: versión mínima en la que Google Play permite instalar la app (ej. API 24).
  - `targetSdk`: versión contra la que se ha probado la app y que activa cambios de comportamiento del sistema (como *edge-to-edge* o permisos).
  - `compileSdk`: versión del SDK con la que compila Android Studio (debe ser `>= targetSdk`).
  - Fuente: https://developer.android.com/build
- **Arquitectura de plataforma Android (6 capas):** Linux Kernel → HAL (Hardware Abstraction Layer) → Android Runtime (ART con AOT/JIT + GC, sustituto de Dalvik desde Android 5.0 API 21) + Native C/C++ Libraries → Java API Framework → System Apps.
  - Fuente: https://developer.android.com/guide/platform

## 4. Jetpack Compose, Modifiers, Layouts y Material 3
- **Por qué el orden de `Modifier` importa:** Las restricciones (*constraints*) fluyen de izquierda a derecha (de fuera adentro) y los tamaños calculados vuelven de derecha a izquierda (de dentro afuera). Por eso `.padding(16.dp).background(color)` deja el margen sin pintar, mientras `.background(color).padding(16.dp)` pinta también el margen.
  - Fuente: https://developer.android.com/develop/ui/compose/modifiers
- **Modificadores de ámbito (*Scope*):** `Modifier.weight(1f)` solo existe dentro de `RowScope`/`ColumnScope`; `Modifier.align(...)` y `Modifier.matchParentSize()` dentro de `BoxScope`.
  - Fuente: https://developer.android.com/develop/ui/compose/layouts/basics
- **`Scaffold`, `innerPadding` y `LazyColumn`:**
  - En una `Column` normal se aplica `Modifier.padding(innerPadding)`.
  - En una `LazyColumn` conviene pasar `contentPadding = innerPadding` para que los elementos hagan scroll limpio por detrás de las barras sin cortarse ni taparse.
  - Nunca anidar una `LazyColumn` dentro de una `Column` con `verticalScroll` (lanza excepción de altura infinita).
  - Fuente: https://developer.android.com/develop/ui/compose/components/scaffold
  - Fuente: https://developer.android.com/develop/ui/compose/lists
