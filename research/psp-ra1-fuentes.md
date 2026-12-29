# Investigación Primaria · PSP RA-1 (UT1 · Programación Multiproceso)

Notas técnicas verificadas contra documentación oficial primaria de **Linux man-pages (`man7.org`)**, **Linux Kernel Docs (`docs.kernel.org`)**, **POSIX.1-2024 (`pubs.opengroup.org`)**, **Oracle / OpenJDK Java 21–25 (`docs.oracle.com`, `openjdk.org`)**, **MPI Forum / Open MPI (`mpi-forum.org`, `open-mpi.org`)** y literatura fundacional de concurrencia para verificar, corregir y enriquecer la guía de estudio de **PSP · RA-1 (2.º DAM)**.

---

## 1. Procesos, Estados, BCP (`task_struct`) y `/proc` en Linux

- **BCP en el kernel de Linux (`struct task_struct`):**
  - El Bloque de Control de Proceso (BCP / PCB) se implementa en Linux mediante `struct task_struct` (definido en `include/linux/sched.h`), que almacena PID, TGID, PPID, estado de ejecución, prioridades de planificación, punteros a la tabla de páginas (`mm_struct`), tabla de descriptores de fichero abiertos (`files_struct`), señales pendientes y contabilidad de CPU.
  - Linux expone esta información al espacio de usuario a través del pseudosistema de ficheros `/proc`:
    - `/proc/<pid>/status`: resumen legible clave-valor (`Name`, `State`, `Tgid`, `Pid`, `PPid`, `Threads`, `VmSize`, `VmRSS`, máscaras de señales `SigPnd`/`SigBlk`/`SigIgn`/`SigCgt`).
    - `/proc/<pid>/stat`: una sola línea separada por espacios pensada para utilidades como `ps` y `top` (el 3.º campo es el carácter de estado).
  - Fuentes:
    - https://docs.kernel.org/filesystems/proc.html
    - https://www.man7.org/linux/man-pages/man5/proc_pid_status.5.html
    - https://www.man7.org/linux/man-pages/man5/proc_pid_stat.5.html

- **Códigos exactos de estado (`ps` `STAT` / `/proc/<pid>/status` ↔ constantes del kernel):**

| Código | Texto en `/proc/<pid>/status` | Constante del kernel | Significado exacto |
| :--- | :--- | :--- | :--- |
| **`R`** | `R (running)` | `TASK_RUNNING` | Ejecutándose en un núcleo de CPU **o** listo en la cola de preparados (*run queue*) esperando turno. |
| **`S`** | `S (sleeping)` | `TASK_INTERRUPTIBLE` | Dormido / bloqueado esperando un evento o E/S; **despierta ante señales**. |
| **`D`** | `D (disk sleep)` | `TASK_UNINTERRUPTIBLE` | Espera ininterrumpible (típicamente E/S de disco o driver de kernel); **no responde a señales (ni siquiera `SIGKILL`)** hasta salir del bloque de kernel. |
| **`T`** | `T (stopped)` | `__TASK_STOPPED` | Detenido por señal de control de trabajos (`SIGSTOP`, `SIGTSTP`, `SIGTTIN`, `SIGTTOU`). *(Nota: `t` minúscula indica `tracing stop` por un depurador como `gdb`/`strace`.)* |
| **`Z`** | `Z (zombie)` | `EXIT_ZOMBIE` | Terminado, pero su padre aún no ha recogido su estado de salida con `wait()`/`waitpid()`. |

  - Fuentes:
    - https://www.man7.org/linux/man-pages/man5/proc_pid_status.5.html
    - https://www.man7.org/linux/man-pages/man1/ps.1.html

- **Procesos huérfanos (*orphans*) y `PR_SET_CHILD_SUBREAPER`:**
  - Si un proceso padre termina antes que sus hijos, estos pasan a ser **huérfanos** y el kernel los readopta (*reparenting*) asignándolos por defecto a **`init`/`systemd` (PID 1)**, que se encarga de recoger su estado al finalizar.
  - Desde Linux 3.4, un ancestro puede invocarse a sí mismo `prctl(PR_SET_CHILD_SUBREAPER, 1)` para convertirse en **subreaper**: cualquier descendiente huérfano dentro de su subárbol se readopta por el **subreaper vivo más cercano** en lugar de saltar directamente a PID 1 (muy usado por `systemd --user`, gestores de contenedores y supervisores de servicios).
  - Fuente: https://www.man7.org/linux/man-pages/man2/prctl.2.html

- **Procesos zombi (*zombies*):**
  - Al terminar un proceso, el kernel libera su memoria de usuario, cierra sus descriptores de fichero y suelta sus recursos, **pero mantiene su entrada en la tabla de procesos (`task_struct`) y su PID reservado** únicamente para conservar el código de salida y estadísticas de uso hasta que el padre ejecute `wait(2)`/`waitpid(2)`.
  - Por eso **`kill -9` (`SIGKILL`) no puede matar un zombi** (ya está muerto); para eliminarlo, el padre debe hacer `wait` o bien morir (haciendo que PID 1 o el subreaper lo adopte y lo coseche). Acumular miles de zombis agota el espacio de PIDs (`pid_max`) e impide crear nuevos procesos.
  - Fuentes:
    - https://www.man7.org/linux/man-pages/man2/wait.2.html
    - https://www.man7.org/linux/man-pages/man2/_exit.2.html

- **Comportamiento exacto de `fork(2)`:**
  - **Valores de retorno:**
    - **`-1`** en el padre si falla la creación (no se crea hijo; `errno` suele ser `EAGAIN` o `ENOMEM`).
    - **`0`** dentro del **proceso hijo**.
    - **`> 0` (PID del hijo)** dentro del **proceso padre**.
  - **Copy-On-Write (COW):** Linux **no** duplica físicamente toda la RAM del padre al instante. Marca las páginas de memoria compartidas como de **solo lectura** en las tablas de páginas de ambos procesos; únicamente cuando el padre o el hijo intenta **escribir** en una página se dispara un fallo de página (*page fault*) y el kernel copia esa página física concreta para el escritor. Esto hace muy eficiente el patrón clásico `fork()` + `exec*()`.
  - **Herencia de descriptores y trampa de los buffers `stdio`:** el hijo hereda copias de la tabla de descriptores de fichero abiertos (compartiendo la misma *open file description*, incluido el puntero de desplazamiento de fichero) **y una copia exacta en memoria de usuario de los buffers de `stdio` (`stdout`/`stderr` sin vaciar)**. Si antes de `fork()` hubo un `printf()` sin `\n` (o con `stdout` redirigido a fichero/pipe, donde pasa de *line-buffered* a *fully-buffered*), tanto padre como hijo vaciarán el mismo texto al terminar → **salida duplicada**. Solución: `fflush(NULL)` antes de `fork()`.
  - Fuentes:
    - https://www.man7.org/linux/man-pages/man2/fork.2.html
    - https://www.man7.org/linux/man-pages/man3/stdio.3.html

---

## 2. Control de Procesos en Linux/POSIX (`system`, `exec*`, `wait/waitpid`, `pipe`, `fifo`, `signals`)

- **`system(3)` vs familia `exec*` (`execl`, `execlp`, `execv`, `execvp`, `execve`):**
  - **`system(const char *command)`:** hace internamente `fork(2)` + `execl("/bin/sh", "sh", "-c", command, (char *) NULL)` + `waitpid(2)` (bloqueando `SIGCHLD` e ignorando `SIGINT`/`SIGQUIT` en el llamador mientras espera).
    - **Riesgo de inyección de comandos (*command injection*):** al pasar por `/bin/sh -c`, cualquier metacaracter en datos de usuario (`;`, `&&`, `|`, `` ` ``, `$()`) ejecuta comandos arbitrarios.
    - **Trampa del valor de retorno (*wait status*):** `system()` devuelve `-1` si falla el `fork`/`wait`, o un **wait status** (no el código de salida crudo). Si `/bin/sh` no se puede ejecutar, el hijo hace `_exit(127)`, lo que en el formato de `wait` de Linux equivale a `127 << 8` = **`127 * 256` (`32512`)**. Siempre debe decodificarse con `WIFEXITED(ret)` y `WEXITSTATUS(ret)`.
  - **Familia `exec*` (`execve(2)` es la llamada al sistema real; `execl`/`execlp`/`execv`/`execvp` son wrappers de `libc` en `exec(3)`):**
    - Sufijos: **`l`** = lista variádica terminada en `(char *) NULL`; **`v`** = vector `char *const argv[]`; **`p`** = busca el ejecutable en `PATH`; **`e`** = recibe entorno explícito `envp[]`.
    - **Reemplaza por completo la imagen del proceso actual** (código, pila, heap) **conservando el mismo PID** y los descriptores abiertos sin bandera `FD_CLOEXEC`.
    - **Nunca retorna si tiene éxito**; solo devuelve **`-1`** en caso de error (estableciendo `errno`).
    - **Por qué usar `_exit(127)` tras un `exec*` fallido en el hijo:** `exit(3)` vacía los buffers `stdio` heredados del padre y ejecuta manejadores `atexit()`, duplicando salida o corrompiendo ficheros compartidos; **`_exit(2)`** (o `_Exit(3)`) termina el proceso en el kernel de inmediato sin tocar buffers de espacio de usuario. (Convención POSIX/shell: `127` = comando no encontrado, `126` = encontrado pero no ejecutable.)
  - Fuentes:
    - https://www.man7.org/linux/man-pages/man3/system.3.html
    - https://www.man7.org/linux/man-pages/man3/exec.3.html
    - https://www.man7.org/linux/man-pages/man2/execve.2.html
    - https://www.man7.org/linux/man-pages/man2/_exit.2.html
    - https://www.man7.org/linux/man-pages/man3/exit.3.html

- **`wait(2)` / `waitpid(2)` y macros de inspección de estado (`<sys/wait.h>`):**
  - `wait(&status)` espera a cualquier hijo; `waitpid(pid, &status, options)` permite esperar a un PID concreto y admite `WNOHANG` (no bloqueante).
  - El entero `status` es una máscara de bits que **nunca debe leerse directamente**; se inspecciona con las macros POSIX:
    - **`WIFEXITED(status)`:** verdadero si el hijo terminó normalmente (`exit`, `_exit` o `return` desde `main`).
    - **`WEXITSTATUS(status)`:** (solo válida si `WIFEXITED` es verdadero) extrae los **8 bits bajos** del código de salida (`0–255`).
    - **`WIFSIGNALED(status)`:** verdadero si el hijo fue terminado por una señal no capturada.
    - **`WTERMSIG(status)`:** (solo válida si `WIFSIGNALED` es verdadero) devuelve el número de la señal que terminó al hijo.
  - Fuentes:
    - https://www.man7.org/linux/man-pages/man2/wait.2.html
    - https://pubs.opengroup.org/onlinepubs/9799919799/functions/wait.html

- **Tuberías anónimas (`pipe(2)` y `pipe(7)`):**
  - **Unidireccionales en Linux:** `pipe(fd)` crea `fd[0]` (extremo de lectura) y `fd[1]` (extremo de escritura). Para comunicación bidireccional segura hacen falta **dos pipes**.
  - **Capacidad del buffer en Linux:** desde Linux 2.6.11 es de **16 páginas = 65.536 bytes (64 KiB)** en arquitecturas con página de 4 KiB (configurable desde Linux 2.6.35 vía `fcntl(2)` con `F_GETPIPE_SZ` / `F_SETPIPE_SZ`).
  - **Semántica de bloqueo:** `read()` bloquea si la tubería está vacía y existe al menos un escritor abierto; `write()` bloquea si el buffer está lleno y existe al menos un lector abierto.
  - **Regla de oro del EOF:** `read()` devuelve **`0` (EOF) únicamente cuando TODOS los descriptores de escritura del pipe se han cerrado** en todos los procesos (padre e hijos). Olvidar `close(fd[1])` en el proceso lector provoca un **bloqueo infinito**.
  - **`SIGPIPE` y `EPIPE`:** escribir en un pipe cuando **todos los extremos de lectura están cerrados** envía la señal **`SIGPIPE`** al escritor (acción por defecto: terminar el proceso). Si `SIGPIPE` se ignora, bloquea o captura, `write(2)` devuelve `-1` con `errno = EPIPE`.
  - **Atomicidad (`PIPE_BUF`):** POSIX exige `PIPE_BUF >= 512` bytes; en Linux **`PIPE_BUF` = 4.096 bytes**. Las escrituras `<= PIPE_BUF` bytes son **atómicas** (no se entremezclan con otros escritores concurrentes); por encima de `PIPE_BUF`, el kernel puede intercalar fragmentos.
  - Fuentes:
    - https://www.man7.org/linux/man-pages/man2/pipe.2.html
    - https://www.man7.org/linux/man-pages/man7/pipe.7.html

- **Tuberías con nombre (`mkfifo(3)` y `fifo(7)`):**
  - Permiten comunicar **procesos no emparentados** mediante una entrada especial en el sistema de ficheros (tipo `p` en `ls -l`), aunque **los datos nunca se escriben en disco** (viajan en memoria del kernel igual que un pipe).
  - **Bloqueo en `open()`:** abrir un FIFO en modo bloqueante solo para lectura (`O_RDONLY`) se bloquea hasta que otro proceso lo abra para escritura (`O_WRONLY`), y viceversa. Abrir con `O_WRONLY | O_NONBLOCK` sin lector activo falla de inmediato con `ENXIO`.
  - Fuentes:
    - https://www.man7.org/linux/man-pages/man3/mkfifo.3.html
    - https://www.man7.org/linux/man-pages/man7/fifo.7.html

- **Señales (`signal(7)`, `sigaction(2)`, `signal-safety(7)`) y códigos de salida `128 + señal`:**
  - **Por qué `sigaction(2)` y no `signal(2)`:** `signal(2)` tiene semántica históricamente inconsistente entre System V y BSD (reseteo automático del handler a `SIG_DFL` y reinicio de syscalls interrumpidas). `man signal(2)` recomienda explícitamente evitar `signal()` en favor de **`sigaction(2)`**, que ofrece comportamiento POSIX portable, máscara de bloqueo (`sa_mask`) y banderas como `SA_RESTART`.
  - **Señales imposibles de capturar, bloquear o ignorar:** **`SIGKILL` (9)** y **`SIGSTOP` (19 en x86/ARM)**; `sigaction()` devuelve `EINVAL` al intentar instalar handler sobre ellas y el kernel ignora silenciosamente su inclusión en `sa_mask`.
  - **Seguridad asíncrona (`signal-safety(7)`):** un manejador de señal puede interrumpir al proceso en cualquier instrucción. Solo puede invocar funciones **async-signal-safe** listadas por POSIX:
    - **Seguras:** `write(2)`, `_exit(2)`, `kill(2)`, `sigaction(2)`.
    - **PROHIBIDAS en handlers:** `printf(3)`, `fprintf(3)`, `malloc(3)`, `free(3)`, `exit(3)` (usan locks internos y buffers globales → corrupción de memoria o *deadlock*). Las banderas compartidas con el bucle principal deben declararse `volatile sig_atomic_t`.
  - **Convención POSIX de salida por señal (`128 + N`):** los shells POSIX (`sh`, `bash`, `dash`) y la JVM en sistemas Unix reportan la terminación por señal `N` como **`128 + N`**:
    - `SIGTERM` (15) → **`143`** (`128 + 15`)
    - `SIGKILL` (9) → **`137`** (`128 + 9`)
    - `SIGINT` (2) → **`130`** (`128 + 2`)
  - Fuentes:
    - https://www.man7.org/linux/man-pages/man7/signal.7.html
    - https://www.man7.org/linux/man-pages/man2/sigaction.2.html
    - https://www.man7.org/linux/man-pages/man2/signal.2.html
    - https://www.man7.org/linux/man-pages/man7/signal-safety.7.html
    - https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html#tag_19_08_02

---

## 3. Gestión de Procesos en Java 21–25 (`ProcessBuilder`, `Process`, `ProcessHandle`, `Runtime.exec`)

- **Deprecación oficial de `Runtime.exec(String)` en JDK 18:**
  - Desde **JDK 18** (`@Deprecated(since="18")`, JDK-8276412), están obsoletas las **tres sobrecargas de cadena única**:
    - `Runtime.exec(String command)`
    - `Runtime.exec(String command, String[] envp)`
    - `Runtime.exec(String command, String[] envp, File dir)`
  - **Motivo oficial:** dividen el `String` con `StringTokenizer` separando estrictamente por espacios en blanco e **ignorando comillas**, lo que rompe rutas con espacios (p. ej. `C:\Program Files\...`) y provoca división inesperada de argumentos.
  - **Alternativa oficial:** usar **`ProcessBuilder`** (opción recomendada) o las sobrecargas `Runtime.exec(String[] cmdarray, ...)`.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Runtime.html
    - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Runtime.html

- **`ProcessBuilder` (construcción, redirección y pipelines):**
  - **Configuración principal:**
    - `command(String...)` / `command(List<String>)`: cada elemento es un argumento intacto (sin pasar por shell salvo que se invoque explícitamente `bash -c` o `cmd /c`).
    - `directory(File)`: cambia el directorio de trabajo del subproceso (por defecto hereda el de la JVM).
    - `environment()`: devuelve un `Map<String, String>` mutable con copia del entorno heredado para añadir, modificar o eliminar variables antes de `start()`.
  - **Redirección de E/S y `ProcessBuilder.Redirect`:**
    - `redirectInput(...)`, `redirectOutput(...)`, `redirectError(...)` admiten:
      - `Redirect.PIPE` (por defecto: conectado al padre mediante streams/pipes).
      - `Redirect.INHERIT` (hereda stdin/stdout/stderr de la JVM).
      - `Redirect.DISCARD` (**Java 9+**: descarta salida como `/dev/null` o `NUL`, evitando llenar pipes cuando la salida no interesa).
      - `Redirect.from(File)`, `Redirect.to(File)` (sobrescribe), `Redirect.appendTo(File)` (añade al final).
    - `inheritIO()`: atajo exacto para `INHERIT` en input, output y error a la vez.
    - `redirectErrorStream(true)`: fusiona `stderr` dentro de `stdout` (se leen ambos correlacionados por `getInputStream()` / `inputReader()`, simplificando la prevención de bloqueos).
  - **`ProcessBuilder.startPipeline(List<ProcessBuilder>)` (Java 9+):**
    - Lanza varios subprocesos encadenados conectando directamente el `stdout` de cada proceso con el `stdin` del siguiente (equivalente nativo a `cmd1 | cmd2 | cmd3` **sin invocar una shell**).
    - Exige que los extremos intermedios estén en `Redirect.PIPE` (si no, lanza `IllegalArgumentException`) y, si falla el arranque de cualquiera, destruye forzosamente los ya iniciados.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ProcessBuilder.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ProcessBuilder.Redirect.html

- **`Process` (APIs clásicas y modernización Java 9–21/25):**
  - **Streams de bytes (perspectiva del padre — clásico error de examen):**
    - `getInputStream()`: lee la **salida estándar (`stdout`)** del hijo.
    - `getErrorStream()`: lee la **salida de error (`stderr`)** del hijo.
    - `getOutputStream()`: escribe en la **entrada estándar (`stdin`)** del hijo.
  - **Readers/Writers de texto (Java 17+):**
    - **`inputReader()` / `inputReader(Charset)`**, **`errorReader()` / `errorReader(Charset)`**, **`outputWriter()` / `outputWriter(Charset)`** (`@since 17`).
    - Devuelven directamente `BufferedReader` / `BufferedWriter` sin boilerplate de `InputStreamReader`.
    - **Matiz crítico de Javadoc:** las variantes sin parámetros usan la propiedad de sistema **`native.encoding`** (no `Charset.defaultCharset()` / UTF-8 de JEP 400), recurriendo a `Charset.defaultCharset()` solo si `native.encoding` no está disponible. Además, cachean la instancia creada (llamar después con otro `Charset` lanza `IllegalStateException`) y **no deben mezclarse** con lecturas directas sobre `getInputStream()`.
  - **Espera, estado y ciclo de vida:**
    - `waitFor()`: bloquea hasta terminar y devuelve `int` (exit code).
    - `waitFor(long timeout, TimeUnit unit)` (Java 8+): espera acotada; devuelve `boolean` (`true` si terminó a tiempo, `false` si venció el timeout).
    - `exitValue()`: **no bloquea**; devuelve el código de salida si ya terminó o lanza `IllegalThreadStateException` si sigue vivo.
    - `isAlive()` (Java 8+): comprueba si el subproceso sigue ejecutándose.
    - `pid()` (Java 9+): devuelve el PID nativo (`long`).
    - **`onExit()` (Java 9+):** devuelve `CompletableFuture<Process>` que se completa de forma **asíncrona y no bloqueante** cuando termina el proceso (ideal para composición reactiva y limpieza sin bloquear hilos).
    - `destroy()` vs `destroyForcibly()` (Java 8+): `destroy()` solicita terminación normal si `supportsNormalTermination()` es `true` (`SIGTERM` en Unix); `destroyForcibly()` fuerza la muerte inmediata (`SIGKILL` en Unix, `TerminateProcess` en Windows).
  - **Advertencia oficial de deadlock por buffers de pipe limitados:**
    - El Javadoc de `java.lang.Process` advierte explícitamente que las plataformas nativas asignan **buffers de tamaño limitado** (p. ej. 64 KiB en Linux) a stdin/stdout/stderr. Si el subproceso escribe mucha salida y el padre llama directamente a `waitFor()` **sin drenar** `stdout` y `stderr` (o sin usar `redirectErrorStream(true)`, `inheritIO()`, `Redirect.DISCARD` o ficheros), el buffer se llena, el hijo se bloquea en `write()` y el padre en `waitFor()` → **interbloqueo (*deadlock*)**.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Process.html
    - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Process.html

- **`ProcessHandle` y `ProcessHandle.Info` (Java 9+):**
  - Permite inspeccionar y controlar **cualquier proceso visible del sistema operativo**, no solo los lanzados por la JVM actual (`process.toHandle()` enlaza ambos mundos).
  - Métodos clave:
    - `ProcessHandle.current().pid()`: PID de la propia JVM.
    - `parent()`: `Optional<ProcessHandle>` del proceso padre.
    - `children()`: `Stream<ProcessHandle>` con foto instantánea de hijos directos.
    - `descendants()`: `Stream<ProcessHandle>` con todos los descendientes recursivos (imprescindible para matar árboles enteros de procesos antes de destruir al padre).
    - `ProcessHandle.allProcesses()`: `Stream<ProcessHandle>` de todos los procesos visibles.
    - `info()` (`ProcessHandle.Info`): devuelve `Optional` para `command()`, `commandLine()`, `arguments()`, `startInstant()`, `totalCpuDuration()` y `user()`.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ProcessHandle.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ProcessHandle.Info.html

---

## 4. Concurrencia, Condiciones de Bernstein, Exclusión Mutua y Primer Vistazo a Hilos (Java 21+)

- **Condiciones de Bernstein (1966):**
  - En su artículo fundacional (*Analysis of Programs for Parallel Processing*, IEEE Transactions on Electronic Computers, 1966), A. J. Bernstein formalizó cuándo dos instrucciones o procesos $S_i$ y $S_j$ pueden ejecutarse concurrentemente ($S_i \parallel S_j$) garantizando determinismo (mismo resultado que en ejecución secuencial).
  - Definiendo $I_k$ como el conjunto de variables **leídas** (*Input / Read Set*) y $O_k$ como el conjunto de variables **escritas** (*Output / Write Set*) por $S_k$, deben cumplirse simultáneamente tres condiciones:
    1. **$I_j \cap O_i = \emptyset$** → ausencia de riesgo **RAW** (*Read After Write*, dependencia de flujo / verdadera).
    2. **$I_i \cap O_j = \emptyset$** → ausencia de riesgo **WAR** (*Write After Read*, anti-dependencia).
    3. **$O_i \cap O_j = \emptyset$** → ausencia de riesgo **WAW** (*Write After Write*, dependencia de salida).
  - **Por qué `contador++` las viola:** en Java/CPU, `contador++` no es atómico; se descompone en 3 operaciones (*leer valor de memoria* → *sumar 1 en registro* → *escribir nuevo valor*). Dos hilos ejecutando `contador++` sobre la misma variable tienen $I_1 = O_1 = I_2 = O_2 = \{\text{contador}\}$, violando las **tres** condiciones (RAW, WAR y WAW) → **condición de carrera (*race condition*)** con pérdida de incrementos (*lost update*). Requiere exclusión mutua (`synchronized`, `Lock`) o primitivas atómicas (`AtomicInteger`).
  - Fuente primaria: A. J. Bernstein, *"Analysis of Programs for Parallel Processing"*, IEEE Trans. Electronic Computers, EC-15(5), pp. 757–763, Oct. 1966 (DOI: `10.1109/PGEC.1966.264565`, https://ieeexplore.ieee.org/document/4038909).

- **Proceso vs Hilo (*Thread*) — puente hacia UT2:**

| Dimensión | Proceso (SO / JVM) | Hilo (*Thread* dentro de un proceso) |
| :--- | :--- | :--- |
| **Espacio de memoria** | Aislado por proceso (Heap, código, datos propios) | **Comparte** Heap, área de métodos/código y descriptores de fichero |
| **Estado privado** | Completo (BCP / `task_struct`, tablas de páginas) | **Pila (*Stack*)**, Contador de Programa (**PC**) y registros propios |
| **Coste de creación / cambio de contexto** | Alto (aislamiento de memoria, cambio de tablas de páginas) | Mucho menor (mismo espacio de direcciones) |
| **Aislamiento de fallos** | Alto (si muere un hijo, el padre sobrevive) | Bajo (una excepción no capturada o corrupción puede afectar al proceso) |
| **Comunicación** | IPC explícito (`pipe`, FIFO, sockets, memoria compartida) | Directa vía memoria compartida (exige sincronización) |

- **Nota prospectiva Java 21+ — Virtual Threads (JEP 444):**
  - Finalizados en **Java 21** (JEP 444), los **hilos virtuales** (`Thread.ofVirtual().start(...)` o `Executors.newVirtualThreadPerTaskExecutor()`) son hilos ligeros gestionados por la JVM y multiplexados sobre un reducido pool de *carrier threads* del SO (modelo M:N).
  - Permiten escalar a cientos de miles de tareas concurrentes ligadas a **E/S bloqueante** (sockets, HTTP, BD) con el código secuencial clásico, mientras los *platform threads* tradicionales (1:1 con hilos del SO) siguen aplicándose igual para entender sincronización en UT2.
  - Fuentes:
    - https://openjdk.org/jeps/444
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html

---

## 5. Programación Paralela y Distribuida (Amdahl, Gustafson, Maestro-Esclavo, PVM vs MPI)

- **Ley de Amdahl (1967 — *Strong Scaling* / tamaño de problema fijo):**
  - Sea $p \in [0, 1]$ la fracción paralelizable de un programa y $(1 - p)$ la fracción estrictamente secuencial; al ejecutar en $N$ procesadores, la aceleración (*speedup*) teórica es:
    $$S(N) = \frac{1}{(1 - p) + \frac{p}{N}}$$
  - **Límite teórico asintótico** cuando $N \to \infty$:
    $$\lim_{N \to \infty} S(N) = \frac{1}{1 - p}$$
  - *Ejemplo numérico:* si el 10% del programa es secuencial ($1 - p = 0{,}10$, $p = 0{,}90$), incluso con infinitos núcleos nunca superará un speedup de $10\times$ (con $N = 8$ núcleos obtiene $S(8) = 1 / (0{,}10 + 0{,}90/8) \approx 4{,}71\times$).
  - Fuente primaria: G. M. Amdahl, *"Validity of the single processor approach to achieving large scale computing capabilities"*, AFIPS '67 (Spring), pp. 483–485 (DOI: `10.1145/1465482.1465560`).

- **Contraste con la Ley de Gustafson (1988 — *Weak Scaling* / tiempo fijo con carga escalada):**
  - J. L. Gustafson demostró que en supercomputación real no se mantiene fijo el tamaño del problema al añadir nodos, sino que **se aumenta el tamaño del problema proporcionalmente a $N$** manteniendo constante el tiempo de cómputo por nodo.
  - Fórmula de aceleración escalada (siendo $\alpha$ la fracción secuencial del tiempo paralelo):
    $$S_{\text{scaled}}(N) = \alpha + N(1 - \alpha) = N - \alpha(N - 1)$$
  - Muestra que el speedup puede crecer de forma casi lineal con $N$ cuando la carga escala con el clúster, justificando las arquitecturas masivamente paralelas (MPP).
  - Fuente primaria: J. L. Gustafson, *"Reevaluating Amdahl's Law"*, Communications of the ACM, 31(5), pp. 532–533, May 1988 (DOI: `10.1145/42411.42415`).

- **PVM (1989) vs MPI (Estándar MPI Forum 4.1 / 5.0 y Open MPI) y sistemas distribuidos modernos:**
  - **PVM (*Parallel Virtual Machine*, 1989):** desarrollado en Oak Ridge National Laboratory (ORNL) junto con la Universidad de Tennessee y Emory; pionero en agrupar estaciones de trabajo heterogéneas como una máquina paralela virtual con gestión dinámica de procesos (`pvm_spawn`). Quedó relegado por carecer de especificación estándar multi-fabricante y por mayor sobrecarga en comunicaciones de alto rendimiento.
  - **MPI (*Message Passing Interface*):** estándar abierto mantenido por el **MPI Forum** —especificaciones recientes **MPI 4.1** (noviembre 2023) y **MPI 5.0** (junio 2025)— con implementaciones de referencia como **Open MPI** (rama estable actual `v5.0.x`; rama estable previa `v4.1.x`) y MPICH.
  - **Por qué MPI dominó la HPC:** estandarización portable (C/Fortran), comunicaciones punto a punto (`MPI_Send`/`MPI_Recv`) y colectivas altamente optimizadas (`MPI_Bcast`, `MPI_Scatter`, `MPI_Gather`, `MPI_Reduce`), soporte directo de interconexiones de ultra-baja latencia (InfiniBand, RDMA) y escalabilidad a millones de núcleos.
  - **Puente con la arquitectura distribuida actual:** el patrón **Maestro-Esclavo (*Master-Worker*)** y el **paso de mensajes sin memoria compartida (*shared-nothing*)** de MPI son la base conceptual de colas de mensajes (Kafka, RabbitMQ), frameworks de datos distribuidos (Spark, Flink), microservicios y RPC/gRPC en la nube.
  - Fuentes:
    - https://www.mpi-forum.org/docs/
    - https://docs.open-mpi.org/
    - https://www.netlib.org/pvm3/

---

## 6. Buenas Prácticas y Diferencias Críticas Windows vs Linux/WSL en Java (`ProcessBuilder`)

| Aspecto | Linux / macOS / WSL | Windows (`cmd.exe` / Win32) | Trampa frecuente / Solución recomendada |
| :--- | :--- | :--- | :--- |
| **Invocación de shell** | `new ProcessBuilder("bash", "-c", "ls -la \| wc -l")` | `new ProcessBuilder("cmd", "/c", "dir")` | `dir`, `echo`, `copy` son *built-ins* de `cmd.exe`, **no** ejecutables `.exe`; lanzarlos sin `"cmd", "/c"` lanza `IOException` (*CreateProcess error=2*). |
| **Comandos básicos equivalentes** | `ls`, `sleep 5`, `ping -c 4 host` | `dir`, `timeout /t 5 /nobreak` (o PowerShell `Start-Sleep`), `ping -n 4 host` | `ping -c` falla en Windows (allí es `-n`); `timeout /t` falla si `stdin` está redirigido (sin consola interactiva). |
| **Terminación y códigos de salida** | `supportsNormalTermination() == true`; `destroy()` → `SIGTERM` (**143**); `destroyForcibly()` → `SIGKILL` (**137**) | `supportsNormalTermination() == false`; tanto `destroy()` como `destroyForcibly()` llaman a Win32 **`TerminateProcess`** (código **`1`**) | En Windows, matar `cmd /c ...` **no mata automáticamente** al subproceso nieto lanzado por `cmd`: recorrer primero `p.descendants().forEach(ProcessHandle::destroyForcibly)` antes de `p.destroyForcibly()`. |
| **Codificación de caracteres (JEP 400 vs `native.encoding` vs OEM)** | UTF-8 de extremo a extremo (`Charset.defaultCharset()`, `native.encoding` y terminal coinciden en UTF-8) | **Triple capa de codificación:**<br>1. `Charset.defaultCharset()` = **UTF-8** (desde **JDK 18 / JEP 400**).<br>2. `native.encoding` = **CP1252** (ANSI Windows España).<br>3. Salida de `cmd.exe` (`dir`, `ipconfig`) = **CP850** (OEM consola España). | **¡Gran trampa en clase!** Aunque JDK 18+ fijó UTF-8 por defecto (JEP 400), `Process.inputReader()` (JDK 17+) usa **`native.encoding` (`Cp1252`)**, que **tampoco coincide** con `CP850` de `cmd.exe` → tildes y `ñ` salen corruptas (*mojibake*).<br>**Soluciones:** usar `p.inputReader(Charset.forName("CP850"))` (o `System.out.charset()` / `stdout.encoding`) al invocar `cmd.exe`, **o** anteponer `chcp 65001 > nul && ...` y leer con `p.inputReader(StandardCharsets.UTF_8)`. |
| **Detección de SO en código portable** | `System.getProperty("os.name").toLowerCase(Locale.ROOT)` no contiene `"win"` | Contiene `"win"` | Preferir comandos directos o pipelines Java (`ProcessBuilder.startPipeline`) sin shell siempre que sea posible, evitando inyección y dependencias de SO. |

- **Fuentes oficiales de JEP 400, codificación de consola y `Process` en Windows:**
  - https://openjdk.org/jeps/400
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Process.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#getProperties()
