# Investigación Primaria · PSP RA-2 (UT2 · Programación Multihilo en Java)

Notas técnicas verificadas contra documentación oficial primaria de **Oracle / OpenJDK Java SE 21 Javadoc (`docs.oracle.com`)**, **Java Language Specification SE 21 — Capítulos 8 y 17 (`docs.oracle.com/javase/specs/jls/se21/`)**, **JDK 20 Release Notes (`JDK-8289610`)**, **OpenJDK JEP 444 (`openjdk.org/jeps/444`)**, **Oracle JDK 21 Tool Specifications (`jstack`, `jcmd`)** y **Linux man-pages (`man7.org`)** para verificar, corregir y enriquecer la guía de estudio de **PSP · RA-2 (2.º DAM)**.

---

## 1. Hilos, `Thread.State`, `start()` vs `run()`, `join()`, `interrupt()` y Prioridades (`java.lang.Thread`)

- **Definición oficial de los 6 estados de `java.lang.Thread.State`:**
  - Son estados de la **JVM**, no reflejan directamente todos los estados internos del planificador del SO.

| Estado (`Thread.State`) | Definición exacta (Java SE 21 Javadoc) | Causas principales de entrada |
| :--- | :--- | :--- |
| **`NEW`** | Hilo creado pero **aún no iniciado**. | Instanciado con `new Thread(...)` antes de invocar `start()`. |
| **`RUNNABLE`** | Hilo **ejecutándose en la JVM** (puede estar en CPU o listo/esperando algún recurso del SO como el procesador o E/S de red/disco). | Tras `start()`, al recibir `notify()` y readquirir monitor, o al terminar `sleep`/`wait`/`park`. |
| **`BLOCKED`** | Hilo bloqueado **esperando exclusivamente un monitor intrínseco (`synchronized`)**. | Intentar entrar en un bloque/método `synchronized` ocupado, o re-entrar tras un `Object.wait()`. |
| **`WAITING`** | Hilo esperando **indefinidamente** a que otro hilo realice una acción concreta (sin *timeout*). | `Object.wait()` (sin timeout), `Thread.join()` (sin timeout), **`LockSupport.park()`** (base de `Semaphore.acquire()`, `ReentrantLock.lock()`, `CountDownLatch.await()`, `BlockingQueue.take()`, `Future.get()`). |
| **`TIMED_WAITING`** | Hilo esperando una acción durante un **tiempo máximo especificado**. | `Thread.sleep(ms)`, `Object.wait(ms)`, `Thread.join(ms)`, `LockSupport.parkNanos()`, `LockSupport.parkUntil()` (base de `tryAcquire(t, unit)`, `Future.get(t, unit)`). |
| **`TERMINATED`** | Hilo que ha **finalizado su ejecución** (normalmente o por excepción no capturada). | Retorno de `run()` o excepción propagada fuera de `run()`. |

  - **Matiz crítico de examen (`WAITING` vs `BLOCKED`):**
    - Esperar a entrar en un `synchronized` pone al hilo en **`BLOCKED`** (*waiting for monitor entry*).
    - Esperar un permiso en **`Semaphore.acquire()`** (o cualquier sincronizador de `java.util.concurrent` construido sobre `AbstractQueuedSynchronizer` / `LockSupport.park()`) pone al hilo en **`WAITING`** (`WAITING (parking)` en un *thread dump*), **NO** en `BLOCKED`.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.State.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/LockSupport.html

- **`start()` vs `run()`, reinicio prohibido y eliminación efectiva de `Thread.stop()`:**
  - **`start()` vs `run()`:** `t.start()` crea/arranca un nuevo hilo de ejecución (hilo de plataforma o virtual) y hace que la JVM invoque `t.run()` en esa nueva pila. Llamar directamente a `t.run()` **no crea ningún hilo**: ejecuta el método de forma síncrona dentro del hilo actual.
  - **Llamar a `start()` dos veces:** nunca es legal reiniciar un hilo (aunque ya esté en `TERMINATED`). Invocar `start()` sobre un hilo que no está en estado `NEW` lanza **`IllegalThreadStateException`** (excepción *unchecked* que extiende `IllegalArgumentException`).
  - **`Thread.stop()` en JDK 20+ (`JDK-8289610`):**
    - Obsoleto desde **JDK 1.2 (1998)** (`@Deprecated(since="1.2", forRemoval=true)`) por ser inherentemente inseguro: inyectaba un `ThreadDeath` asíncrono que liberaba abruptamente todos los monitores retenidos por el hilo, dejando objetos compartidos en estados corruptos o inconsistentes.
    - **Desde JDK 20** (y vigente en **Java 21+**), `Thread.stop()` fue degradado para lanzar incondicionalmente **`UnsupportedOperationException`** (al igual que `Thread.suspend()` y `Thread.resume()` desde JDK 19/20; `Thread.stop(Throwable)` ya había sido eliminado en JDK 11).
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalThreadStateException.html
    - https://www.oracle.com/java/technologies/javase/20-relnote-issues.html (JDK-8289610)

- **Contrato cooperativo de interrupción (`interrupt()`, `isInterrupted()`, `Thread.interrupted()`):**
  - Java **no** mata hilos a la fuerza; la cancelación es **cooperativa**.
  - Al invocar `hilo.interrupt()`:
    - Si el hilo está ejecutando código normal (no bloqueado), únicamente se activa a `true` su **bandera de interrupción** (*interrupt status*). El hilo debe consultarla periódicamente (`Thread.currentThread().isInterrupted()`).
    - Si el hilo está bloqueado en un método interrumpible (`Thread.sleep`, `Object.wait`, `Thread.join`, `Semaphore.acquire`, `Future.get`, `BlockingQueue.put/take`, `CountDownLatch.await`), la llamada despierta, **limpia (pone a `false`) la bandera de interrupción** y lanza **`InterruptedException`**.
  - **Diferencia entre `isInterrupted()` y `Thread.interrupted()`:** `t.isInterrupted()` consulta el estado **sin modificarlo**; el método estático `Thread.interrupted()` consulta el del hilo actual **y lo limpia a `false`**.
  - **Regla de oro al capturar `InterruptedException`:** nunca «tragarse» la excepción con un `catch` vacío. Si el método no puede propagar `InterruptedException` ni va a terminar el hilo inmediatamente, **debe restaurar la bandera** con `Thread.currentThread().interrupt()` para que capas superiores sepan que el hilo fue interrumpido.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#interrupt()
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/InterruptedException.html

- **Prioridades de hilos (`Thread.setPriority(int)`):**
  - Constantes oficiales: `Thread.MIN_PRIORITY = 1`, `Thread.NORM_PRIORITY = 5` (por defecto), `Thread.MAX_PRIORITY = 10` (fuera de `[1, 10]` lanza `IllegalArgumentException`).
  - **Advertencia oficial y realidad en Linux:** la prioridad es **solo una sugerencia (*hint*) al planificador del SO** y nunca debe usarse para garantizar corrección ni exclusión mutua. En OpenJDK HotSpot sobre **Linux**, el valor por defecto `-XX:ThreadPriorityPolicy=0` hace que **`setPriority()` sea prácticamente un no-op** (todos los hilos ejecutan con `nice = 0` bajo `SCHED_OTHER`); para mapear prioridades a valores `nice` negativos (`-XX:ThreadPriorityPolicy=1`) el proceso requiere privilegios de `root` o la capacidad POSIX **`CAP_SYS_NICE`**.
  - **Java 21 (Virtual Threads):** los hilos virtuales tienen prioridad fija `NORM_PRIORITY` (`5`); invocar `setPriority()` sobre un hilo virtual se ignora sin efecto.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#setPriority(int)
    - https://openjdk.org/jeps/444

---

## 2. Java Memory Model (JLS §17), `volatile`, `synchronized`, Atómicos y Problemas de Concurrencia

- **Java Memory Model (JLS §17.4) y relación *happens-before* (§17.4.5):**
  - La relación *happens-before* ($x \to y$) garantiza que los efectos en memoria de la acción $x$ son **visibles** para la acción $y$ y no se reordenan en su contra. Reglas clave del JLS §17.4.5:
    1. **Orden de programa:** dentro de un mismo hilo, cada acción *happens-before* cualquier acción posterior.
    2. **Regla del monitor (`synchronized`):** liberar (*unlock*) un monitor *happens-before* cualquier adquisición (*lock*) posterior **del mismo monitor**.
    3. **Regla de `volatile`:** escribir en un campo `volatile` *happens-before* cualquier lectura posterior **de ese mismo campo** (y arrastra por transitividad todas las escrituras previas del hilo escritor).
    4. **Reglas de ciclo de vida:** `t.start()` *happens-before* cualquier acción del hilo `t`; todas las acciones de `t` *happens-before* el retorno exitoso de `t.join()`.
    5. **Transitividad:** si $x \to y$ e $y \to z$, entonces $x \to z$.
  - Fuentes:
    - https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4
    - https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4.5

- **Visibilidad (`volatile`) vs Atomicidad (`synchronized` / `Atomic*`) — por qué `volatile int c; c++;` falla:**
  - **`volatile`** garantiza **visibilidad inmediata** (lecturas/escrituras coherentes entre hilos + barreras contra reordenamiento) y atomicidad únicamente en lecturas/escrituras individuales (incluso para `long`/`double` de 64 bits según JLS §17.7).
  - **NO garantiza atomicidad en operaciones compuestas** (*read-modify-write*). `c++` se descompone en 3 pasos: (1) leer `c`, (2) sumar `1`, (3) escribir `c`. Dos hilos pueden leer el mismo valor `10`, calcular ambos `11` y escribir `11`, **perdiendo un incremento (*lost update*)** aunque `c` sea `volatile`.
  - Uso idóneo de `volatile`: banderas de parada (`private volatile boolean activo = true;`) escritas por un hilo y leídas por otros, o publicación segura de referencias inmutables.
  - Fuentes:
    - https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4.5
    - https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.7

- **Monitores intrínsecos (`synchronized`), reentrancia y elección del cerrojo (JLS §8.4.3.6 y §17.1):**
  - **Reentrancia:** los monitores de Java son **reentrantes**. Cada monitor lleva un contador de adquisiciones y un hilo propietario; si el hilo que ya posee el monitor entra en otro método/bloque `synchronized` sobre el mismo objeto, el contador se incrementa sin bloquearse y el monitor solo se libera al llegar el contador a `0`.
  - **Qué monitor se bloquea en cada forma:**
    - `synchronized void metodo()` (instancia) $\equiv$ `synchronized (this) { ... }` → bloquea el monitor de la instancia `this`.
    - `static synchronized void metodo()` (clase) $\equiv$ `synchronized (MiClase.class) { ... }` → bloquea el monitor del objeto `Class` de `MiClase` (independiente de los monitores de las instancias).
    - **Buena práctica (`private final Object lock = new Object();`):** usar un cerrojo privado y `final` impide que código externo sincronice sobre tu objeto (`synchronized (miObjeto)`) y provoque bloqueos o *deadlocks* accidentales, y evita errores fatales como sincronizar sobre una referencia reasignable o sobre literales/wrappers cacheados (`Integer`, `String`).
  - Fuentes:
    - https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.6
    - https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.1

- **Condición deslizada / *Check-Then-Act* (TOCTOU — *Time-Of-Check to Time-Of-Use*):**
  - Comprobar una condición fuera de la sección crítica y sincronizar solo la escritura **rompe la invariante**:
    ```java
    // INCORRECTO: dos hilos ven huecos == 1 y ambos pasan el if → huecos acaba en -1
    if (huecos > 0) {
        synchronized (lock) {
            huecos--;
        }
    }
    // CORRECTO: comprobación + modificación juntas en una única sección crítica atómica
    synchronized (lock) {
        if (huecos > 0) {
            huecos--;
        }
    }
    ```
  - Toda pareja *comprobar-y-actuar* (`if (huecos > 0) huecos--;`, `if (!map.containsKey(k)) map.put(k, v);`) debe ejecutarse de forma indivisible bajo el mismo cerrojo (o mediante operación atómica compuesta como `map.putIfAbsent(k, v)`).

- **`AtomicInteger` / `AtomicLong` (CAS — *Compare-And-Swap*, *lock-free*):**
  - En `java.util.concurrent.atomic`, las variables atómicas proporcionan operaciones *read-modify-write* atómicas (`incrementAndGet()`, `getAndAdd(delta)`, `compareAndSet(expected, update)`, `updateAndGet(...)`) respaldadas por instrucciones atómicas de CPU (CAS vía `VarHandle`) con semántica de memoria `volatile` **sin bloqueos de monitor**.
  - Alternativa moderna y de menor contención frente a `synchronized` para contadores, acumuladores o indicadores simples; cuando intervienen **múltiples variables con una invariante conjunta** (p. ej. transferir saldo entre dos cuentas), sigue siendo necesario `synchronized` o `Lock`.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicLong.html

---

## 3. Coordinación Clásica: `wait()`, `notify()`, `notifyAll()` (`Object` Javadoc y JLS §17.2)

- **Propietario del monitor e `IllegalMonitorStateException`:**
  - `obj.wait()`, `obj.notify()` y `obj.notifyAll()` operan sobre el conjunto de espera (*wait set*) del monitor de `obj`.
  - El hilo actual **debe ser el propietario del monitor de `obj`** (estar dentro de un bloque o método `synchronized (obj)`). Invocar cualquiera de estos tres métodos fuera de `synchronized` sobre **ese mismo objeto** lanza **`IllegalMonitorStateException`** (excepción *unchecked*).
  - Al ejecutar `obj.wait()`, el hilo **libera atómicamente el monitor de `obj`** y pasa a `WAITING` (o `TIMED_WAITING`), permitiendo que otros hilos entren en el bloque `synchronized (obj)` y modifiquen la condición. Antes de retornar de `wait()`, el hilo debe **readquirir** el monitor (pasando temporalmente por `BLOCKED` si está ocupado).

- **Mandato oficial del Javadoc: siempre `while (!condicion)`, NUNCA `if`:**
  - El Javadoc de `Object.wait()` exige evaluar siempre la condición dentro de un bucle **`while`**:
    ```java
    synchronized (lock) {
        while (!condicionCumplida()) {
            lock.wait();
        }
        // Ejecutar acción con la condición garantizada y el monitor en propiedad
    }
    ```
  - **Dos razones obligatorias:**
    1. **Despertares espurios (*spurious wakeups*):** tanto POSIX (`pthread_cond_wait`) como JLS §17.2.1 y el Javadoc de `Object.wait()` advierten que un hilo puede despertar sin haber recibido `notify()`, `notifyAll()`, interrupción ni *timeout*.
    2. **Cambio de condición antes de readquirir el monitor (*stolen signal*):** entre que el productor llama a `notifyAll()` y el consumidor despertado logra readquirir el monitor, **otro hilo** puede haberse adelantado y consumido el recurso, haciendo que la condición vuelva a ser falsa. Con un `if`, el hilo procedería sobre un búfer vacío/lleno corrompiendo el estado.

- **`notify()` vs `notifyAll()` — cuándo `notify()` provoca *lost wakeups* o interbloqueo:**
  - `notify()` despierta a **un único hilo arbitrario** del *wait set* del monitor; `notifyAll()` despierta a **todos** los hilos esperando en ese monitor (que competirán por readquirirlo y reevaluarán su `while`).
  - **Peligro de `notify()`:** si en el mismo monitor esperan hilos con **predicados distintos** (p. ej. productores esperando «no lleno» y consumidores esperando «no vacío» en un búfer acotado), un productor puede hacer `notify()` y despertar a **otro productor** (que al ver el búfer lleno vuelve a `wait()`), dejando a todos los consumidores dormidos para siempre → **interbloqueo por señal perdida**.
  - **Regla práctica:** `notify()` solo es seguro si **todos** los hilos en espera aguardan exactamente la **misma condición** y una única señal solo puede beneficiar a **un** hilo (y aun así conviene comprobar interrupciones). En caso de duda o múltiples condiciones sobre un monitor único, usar siempre **`notifyAll()`** (o migrar a `ReentrantLock` con dos `Condition` separadas o a `BlockingQueue`).
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#wait()
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#notify()
    - https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.2

---

## 4. Sincronizadores de `java.util.concurrent` (`Semaphore`, `CountDownLatch`, `CyclicBarrier`, `Phaser`, `Exchanger`)

- **`Semaphore(int permits)` y `Semaphore(int permits, boolean fair)`:**
  - Mantiene un contador lógico de **permisos** (*permits*) para limitar el acceso concurrente a un recurso (p. ej. $N$ plazas de aparcamiento o conexiones) o señalizar eventos (incluso inicializado con `0` permisos).
  - **Sin propiedad de hilo (*no thread ownership*):** a diferencia de `synchronized` o `ReentrantLock`, **los permisos no pertenecen a ningún hilo concreto**. El Javadoc indica explícitamente que *no hay ningún requisito de que el hilo que llama a `release()` haya llamado antes a `acquire()`* (incluso puede superar el número inicial de permisos).
  - **Fuga de permisos (*permit leak*):** olvidar `release()` (típicamente por no ponerlo en un bloque `finally` tras un `acquire()` exitoso) **pierde el permiso para siempre**. Cuando los permisos llegan a `0`, los demás hilos quedan aparcados indefinidamente en estado **`WAITING (parking)`**, y **la JVM NO detecta ni reporta un deadlock** porque no existe ciclo de propiedad de monitores.
    ```java
    semaforo.acquire(); // fuera del try para no liberar un permiso no adquirido si salta InterruptedException
    try {
        usarRecurso();
    } finally {
        semaforo.release();
    }
    ```
  - **Equidad (`fair = true`) y trampa de *barging* en `tryAcquire()`:** con `fair = true` el semáforo concede permisos en orden aproximado FIFO a los hilos bloqueados en `acquire()`, evitando inanición (*starvation*) a costa de menor rendimiento. **Matiz del Javadoc:** el método sin timeout **`tryAcquire()` ignora la política `fair`** (puede «colarse» / *barging* si hay un permiso libre); si se desea un intento no bloqueante que **sí respete la equidad**, usar **`tryAcquire(0, TimeUnit.SECONDS)`**.
  - Fuente: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html

- **Comparativa exacta de los 5 sincronizadores de `java.util.concurrent`:**

| Sincronizador | Reutilizable | Mecánica exacta | Caso de uso típico |
| :--- | :--- | :--- | :--- |
| **`Semaphore`** | Sí (permisos van y vienen) | Controla $N$ permisos sin propiedad de hilo (`acquire()` / `release()`). | Limitar concurrencia máxima ($N$ conexiones, plazas, *rate limit*) o señalización productor-consumidor. |
| **`CountDownLatch`** | **No (*one-shot*)** | Uno o más hilos llaman `await()` hasta que el contador llega a `0` mediante `countDown()`. Una vez en `0` **no se puede resetear**. | Esperar a que $K$ servicios/hilos terminen la inicialización, o dar un «pistoletazo de salida» simultáneo (`new CountDownLatch(1)`). |
| **`CyclicBarrier`** | **Sí** (se resetea automáticamente al romperse) | $N$ hilos llaman `await()` y esperan hasta que los $N$ llegan al punto común; admite un `Runnable` opcional (*barrier action*) que ejecuta el último hilo en llegar. | Algoritmos iterativos por rondas/fases con número **fijo** de trabajadores (simulaciones, matrices por pasos). |
| **`Phaser`** | **Sí** (múltiples fases numeradas) | Barrera flexible que combina `CyclicBarrier` y `CountDownLatch`, permitiendo **registrar y desregistrar participantes dinámicamente** (`register()`, `arriveAndAwaitAdvance()`, `arriveAndDeregister()`). | Procesamiento por etapas donde el número de tareas cambia en tiempo de ejecución o con árbol de fases. |
| **`Exchanger<V>`** | Sí | Punto de encuentro (*rendezvous*) para **exactamente 2 hilos**: ambos llaman a `exchange(miDato)` y reciben el objeto aportado por el otro (forma bidireccional de `SynchronousQueue`). | Intercambio de búferes lleno/vacío entre dos hilos (doble *buffering* productor-consumidor). |

  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CountDownLatch.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CyclicBarrier.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Phaser.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Exchanger.html

---

## 5. `ExecutorService`, `Callable`, `Future`, `ScheduledExecutorService` vs `Timer`

- **`ExecutorService`, `Callable<V>` y `Future<V>`:**
  - `submit(Callable<T>)` (a diferencia de `Runnable`, devuelve un resultado `T` y puede lanzar excepciones *checked*) retorna un **`Future<T>`**.
  - **`Future.get()` y excepciones:**
    - **`ExecutionException`:** envuelve cualquier excepción lanzada dentro de la tarea; la causa original se obtiene con **`e.getCause()`**.
    - **`TimeoutException`** (en `get(long timeout, TimeUnit unit)`): venció el tiempo de espera, pero **la tarea sigue corriendo en segundo plano** salvo que se cancele explícitamente.
    - **`CancellationException`** (*unchecked*): si el `Future` ya fue cancelado.
    - **`InterruptedException`:** si el hilo llamador fue interrumpido mientras esperaba.
  - **`future.cancel(boolean mayInterruptIfRunning)`:**
    - Si la tarea aún no comenzó, no se ejecutará nunca.
    - Si ya está ejecutándose: **`cancel(true)`** envía `interrupt()` al hilo trabajador (patrón estándar tras capturar `TimeoutException`); **`cancel(false)`** deja que la tarea termine aunque marca el `Future` como cancelado.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Callable.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Future.html

- **Cierre ordenado de `ExecutorService`: Java 19+ `AutoCloseable` y receta oficial de Oracle:**
  - **Novedad Java 19+ (`@since 19`):** `ExecutorService` extiende **`AutoCloseable`** con un método `default void close()`, permitiendo usarlo en **`try-with-resources`**:
    ```java
    try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
        Future<Integer> f = pool.submit(() -> 42);
        System.out.println(f.get(5, TimeUnit.SECONDS));
    } // close() llama a shutdown(), espera a que terminen todas las tareas y gestiona interrupciones
    ```
    - **Contrato exacto de `close()`:** inicia `shutdown()` (no acepta nuevas tareas, permite completar las pendientes) y espera en bucle hasta la terminación completa. Si el hilo que cierra es interrumpido, invoca `shutdownNow()`, sigue esperando la terminación y **restaura la bandera de interrupción** antes de salir.
    - *Advertencia práctica:* `close()` espera **indefinidamente** a que acaben las tareas en curso; si una tarea puede colgarse sin timeout, conviene aplicar el patrón explícito con tiempo límite.
  - **Receta oficial de Oracle (`shutdownAndAwaitTermination` en Javadoc de `ExecutorService`):**
    ```java
    void shutdownAndAwaitTermination(ExecutorService pool) {
        pool.shutdown(); // 1. Deja de aceptar nuevas tareas
        try {
            // 2. Espera un tiempo razonable a que terminen las tareas activas
            if (!pool.awaitTermination(60, TimeUnit.SECONDS)) {
                pool.shutdownNow(); // 3. Interrumpe tareas en ejecución y devuelve las encoladas
                if (!pool.awaitTermination(60, TimeUnit.SECONDS)) {
                    System.err.println("El pool no terminó");
                }
            }
        } catch (InterruptedException ex) {
            pool.shutdownNow(); // Re-cancela si el hilo actual es interrumpido
            Thread.currentThread().interrupt(); // Preserva el estado de interrupción
        }
    }
    ```
  - Fuente: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html

- **`ScheduledExecutorService` vs `java.util.Timer`:**
  - **Diferencia exacta entre los dos métodos periódicos:**
    - **`scheduleAtFixedRate(cmd, initialDelay, period, unit)`:** programa ejecuciones según el **instante de inicio** teórico (`t0`, `t0 + period`, `t0 + 2*period`, ...). Si una ejecución dura más que `period`, **nunca se solapan** ejecuciones concurrentes de la misma tarea: la siguiente arranca inmediatamente al acabar la anterior (pudiendo encadenarse para recuperar ritmo).
    - **`scheduleWithFixedDelay(cmd, initialDelay, delay, unit)`:** garantiza una pausa fija `delay` **entre la finalización** de una ejecución y el **comienzo** de la siguiente (ideal para *polling* a BD/red donde se requiere descanso fijo).
    - **Excepciones en tareas periódicas:** si una ejecución lanza una excepción no capturada, `ScheduledExecutorService` **suprime silenciosamente las ejecuciones futuras de esa tarea** (el pool y el resto de tareas siguen sanos) → conviene envolver el cuerpo de la tarea en `try-catch` si debe seguir repitiéndose.
  - **Por qué `ScheduledExecutorService` (`ScheduledThreadPoolExecutor`) sustituye oficialmente a `java.util.Timer`:**
    1. **Un solo hilo en `Timer`:** todas las `TimerTask` comparten un único hilo en segundo plano; una tarea lenta retrasa y apila a todas las demás. `ScheduledThreadPoolExecutor` usa un pool configurable de hilos.
    2. **Fallo catastrófico por excepción en `Timer`:** si una `TimerTask` lanza cualquier `RuntimeException` no capturada, **mata el único hilo del `Timer`** y cancela de golpe **todas las demás tareas** programadas (las futuras llamadas a `schedule` lanzan `IllegalStateException`).
    3. **Sensibilidad al reloj del sistema:** `Timer` se apoya en el reloj de pared (`System.currentTimeMillis()` / `Object.wait`), vulnerable a saltos NTP o cambios de hora del SO; `ScheduledThreadPoolExecutor` usa tiempo relativo monotónico (`System.nanoTime()`).
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledThreadPoolExecutor.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Timer.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#nanoTime()

---

## 6. Colecciones Concurrentes (`java.util.concurrent`)

- **Por qué fallan `ArrayList`, `LinkedList` y `HashMap` bajo acceso concurrente:**
  - No están sincronizadas. Su mutación concurrente sin cerrojo externo provoca **pérdida de elementos**, índices inconsistentes (`ArrayIndexOutOfBoundsException`), corrupción estructural interna (en `HashMap`, punteros/árboles rotos o entradas desaparecidas) y **`ConcurrentModificationException`** en sus iteradores **fail-fast** (diseñados solo como detección *best-effort* de errores, nunca como mecanismo de sincronización).
  - Incluso los wrappers clásicos `Collections.synchronizedList(...)` / `synchronizedMap(...)` bloquean toda la colección con un único monitor y **siguen exigiendo sincronización manual** alrededor de cualquier iteración o operación compuesta.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html

- **Semántica y casos de uso exactos de las colecciones de `java.util.concurrent`:**

| Colección | Mecanismo interno | Iterador | `null` permitido | Semántica clave y caso de uso |
| :--- | :--- | :--- | :--- | :--- |
| **`ConcurrentHashMap<K,V>`** | Lecturas sin bloqueo (*lock-free*) + escrituras con CAS y `synchronized` fino por cubeta (*bin*). | **Weakly consistent** (nunca lanza `CME`) | **No** (ni clave ni valor → `NPE`) | Mapa concurrente de propósito general con operaciones compuestas atómicas (`putIfAbsent`, `compute`, `merge`). Sustituye a `Hashtable` y `synchronizedMap`. |
| **`ConcurrentLinkedQueue<E>`** / **`ConcurrentLinkedDeque<E>`** | Algoritmo *lock-free* no acotado basado en CAS (Michael & Scott). | **Weakly consistent** | **No** (`NPE`) | Colas FIFO / doble extremo no bloqueantes de altísimo rendimiento. **Trampa:** `size()` es **$O(n)$** (recorre los nodos y puede ser inexacto bajo concurrencia); usar `isEmpty()` en vez de `size() == 0`. |
| **`CopyOnWriteArrayList<E>`** | Cada escritura (`add`, `set`, `remove`) **copia el array interno entero** bajo cerrojo; lecturas sin bloqueo. | **Snapshot** inmutable del momento de creación (nunca lanza `CME`; no soporta `iterator.remove()`) | Sí | Solo cuando las **lecturas/recorridos superan abrumadoramente a las escrituras** (listas de *listeners*, observadores, configuración). Costosísima si se escribe mucho. |
| **`ArrayBlockingQueue<E>`** | Array circular de **capacidad fija obligatoria** + un único `ReentrantLock` (opción `fair`). | **Weakly consistent** | **No** (`NPE`, `null` es centinela de `poll()`) | Productor-consumidor acotado con memoria predecible y contrapresión (*backpressure*). `put()` bloquea si está llena; `take()` bloquea si está vacía. |
| **`LinkedBlockingQueue<E>`** | Nodos enlazados **opcionalmente acotada** (por defecto `Integer.MAX_VALUE`, cuidado con OOM) + **dos cerrojos independientes** (uno para `put`, otro para `take`). | **Weakly consistent** | **No** (`NPE`) | Mayor rendimiento que `ArrayBlockingQueue` en productor-consumidor de alta concurrencia porque productor y consumidor no compiten por el mismo lock (a costa de crear nodos en heap). |

  - **Resumen de operaciones de `BlockingQueue<E>`:**
    - Lanza excepción: `add(e)` / `remove()` / `element()`
    - Valor especial (`false`/`null`): `offer(e)` / `poll()` / `peek()`
    - **Bloquea indefinidamente:** **`put(e)`** / **`take()`** (responden a `InterruptedException`)
    - Bloquea con *timeout*: `offer(e, t, unit)` / `poll(t, unit)`
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentLinkedQueue.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentLinkedDeque.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CopyOnWriteArrayList.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/BlockingQueue.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ArrayBlockingQueue.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/LinkedBlockingQueue.html

---

## 7. Diagnóstico Real de Hilos (`jstack`, `jcmd`, `ps -o nlwp`, `top -H`, Deadlocks y Virtual Threads)

- **Volcados de hilos con `jstack` y `jcmd` (recomendación oficial de Oracle):**
  - `jstack <PID>` (o `jstack -l <PID>` para incluir información adicional de *ownable synchronizers* de `java.util.concurrent.locks` como `ReentrantLock`) imprime el estado y la pila de todos los hilos de la JVM.
  - En JDK modernos, Oracle recomienda preferir **`jcmd <PID> Thread.print`** (y `jcmd <PID> Thread.print -l`) por su menor sobrecarga.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/specs/man/jstack.html
    - https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html

- **Cómo distinguir en `jstack` un Deadlock de Monitores vs una Fuga de Permisos en `Semaphore`:**

| Síntoma en *thread dump* (`jstack` / `jcmd Thread.print`) | Deadlock clásico de monitores (`synchronized`) | Fuga de permisos (*permit leak*) en `Semaphore` |
| :--- | :--- | :--- |
| **`java.lang.Thread.State`** | **`BLOCKED (on object monitor)`** | **`WAITING (parking)`** |
| **Líneas clave de pila** | `- waiting to lock <0x...>` y `- locked <0x...>` formando un ciclo entre hilos | `at jdk.internal.misc.Unsafe.park(Native Method)`<br>`- parking to wait for <0x...> (a java.util.concurrent.Semaphore$NonfairSync)` *(o `FairSync`)* |
| **Detección automática de la JVM** | **Sí:** al final del volcado imprime **`Found one Java-level deadlock:`** con el ciclo exacto de monitores y propietarios. *(Con `-l` también detecta ciclos de `ReentrantLock` porque son ownable synchronizers.)* | **NO:** la JVM **no** reporta ningún deadlock porque `Semaphore` no tiene hilo propietario de permisos. El diagnóstico exige buscar la dirección `<0x...>` de `Semaphore$NonfairSync`, ver cuántos hilos esperan en ella y auditar `acquire()`/`release()` en `finally`. |

  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/troubleshoot/diagnostic-tools.html
    - https://docs.oracle.com/en/java/javase/21/docs/specs/man/jstack.html

- **Mapeo 1:1 de hilos de plataforma Java en Linux (`ps -o nlwp` y `top -H`):**
  - En Linux, cada **hilo de plataforma** de la JVM (*platform thread*, creado con `new Thread(...)` o pools clásicos) se mapea **1:1** a un hilo del kernel / proceso ligero (**LWP**, *Light-Weight Process*, creado con `clone(2)`).
  - **Inspección en Linux:**
    - `ps -o pid,nlwp,stat,cmd -p <PID>`: la columna **`NLWP`** (*Number of Light-Weight Processes*) muestra el recuento total de hilos nativos del proceso JVM (incluyendo hilos propios de la JVM: GC, JIT compiler, `Finalizer`, `Signal Dispatcher`, etc., más los hilos de aplicación).
    - `top -H -p <PID>` (o `ps -L -p <PID>`): el flag **`-H`** muestra cada hilo individual (con su `TID`/LWP y consumo de CPU propio). Ese `TID` en decimal coincide en hexadecimal con el campo **`nid=0x...`** (*native thread ID*) de cada hilo en la salida de `jstack`, permitiendo localizar al instante qué hilo Java consume el 100 % de CPU.
  - Fuentes:
    - https://www.man7.org/linux/man-pages/man1/ps.1.html
    - https://www.man7.org/linux/man-pages/man1/top.1.html

- **Nota prospectiva Java 21 — Virtual Threads (JEP 444):**
  - Los hilos virtuales de Java 21 (`Executors.newVirtualThreadPerTaskExecutor()`, `Thread.ofVirtual().start(...)`) rompen el mapeo 1:1: la JVM los planifica en modelo **M:N** montándolos y desmontándolos sobre un pequeño pool de *carrier threads* del SO (por lo que 100.000 hilos virtuales **no** crean 100.000 LWPs en `ps -o nlwp`).
  - No deben agruparse en pools (*thread pools*); están pensados para tareas ligadas a E/S bloqueante manteniendo el modelo secuencial clásico (aunque los fundamentos de sincronización, `jmm` y `java.util.concurrent` siguen aplicando, evitando `synchronized` alrededor de E/S larga para no fijar —*pin*— el *carrier thread* en Java 21).
  - Fuentes:
    - https://openjdk.org/jeps/444
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executors.html#newVirtualThreadPerTaskExecutor()
