# Investigación Primaria · PSP RA-3 (UT3 · Programación de Comunicaciones en Red: TCP, Multihilo y UDP)

Notas técnicas verificadas contra documentación oficial primaria de **Oracle / OpenJDK Java SE 21 Javadoc (`docs.oracle.com`)**, **IETF RFCs (`datatracker.ietf.org` — RFC 768, 791, 894, 1122, 1918, 5681, 5771, 6335, 8200, 9000, 9001, 9114, 9293)**, **IANA Service Name and Transport Protocol Port Number Registry (`iana.org`)**, **OpenJDK JEP 444 (`openjdk.org/jeps/444`)**, **Linux man-pages (`man7.org`)** y **Microsoft Learn WSL Networking (`learn.microsoft.com`)** para verificar, corregir y enriquecer la guía de estudio de **PSP · RA-3 (2.º DAM)**.

---

## 1. Fundamentos TCP/IP, Puertos (IANA / RFC 6335), Encapsulación, MTU y QUIC / HTTP/3

- **Rangos oficiales de puertos TCP/UDP (IANA y RFC 6335):**
  - El espacio de puertos es de 16 bits (`0`–`65535`). **RFC 6335** (*Internet Assigned Numbers Authority (IANA) Procedures for the Management of the Service Name and Transport Protocol Port Number Registry*) divide oficialmente los puertos en tres rangos:

| Rango | Denominación oficial (RFC 6335 / IANA) | Gestión y notas prácticas |
| :--- | :--- | :--- |
| **`0–1023`** | **System Ports** *(o Well-Known Ports)* | Asignados por IANA para servicios estándar del sistema (SSH `22`, DNS `53`, HTTP `80`, HTTPS `443`). En Linux/Unix enlazar a estos puertos exige privilegios de `root` o la capacidad `CAP_NET_BIND_SERVICE`. |
| **`1024–49151`** | **User Ports** *(o Registered Ports)* | Asignables por IANA a aplicaciones y servicios específicos (MySQL `3306`, PostgreSQL `5432`, HTTP alternativo `8080`). Rango habitual para servidores de prácticas en DAM (p. ej. `5000`, `6000`). |
| **`49152–65535`** | **Dynamic, Private, or Ephemeral Ports** | **No registrables ante IANA.** Reservados para uso privado/temporal y asignación dinámica por el SO como puertos origen de clientes TCP/UDP (o en servidores al abrir el puerto `0`). |

  - Fuentes:
    - https://datatracker.ietf.org/doc/html/rfc6335
    - https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml

- **TCP (`RFC 9293`, STD 7 — sustituye oficialmente a `RFC 793`):**
  - **Especificación vigente:** **RFC 9293** (agosto de 2022, Internet Standard STD 7) consolida décadas de actualizaciones y **obsoleta formalmente a RFC 793** (1981).
  - **Cabecera TCP:** mínimo obligatorio de **20 bytes** (puertos origen/destino, número de secuencia, número de acuse `ACK`, *data offset*, flags de control —incluyendo ECN—, tamaño de ventana, checksum y puntero urgente), extensible hasta **60 bytes** mediante opciones TCP (MSS, *Window Scale*, SACK, *Timestamps*).
  - **Establecimiento en 3 vías (*3-way handshake*):** `SYN` (cliente propone ISN) → `SYN-ACK` (servidor confirma y propone su ISN) → `ACK` (conexión en estado `ESTABLISHED`).
  - **Cierre en 4 vías (*4-way teardown*) y estado `TIME_WAIT`:** cada sentido cierra independientemente mediante `FIN` → `ACK` y `FIN` → `ACK`. El extremo que inicia el cierre activo entra en **`TIME_WAIT`** durante $2 \times \text{MSL}$ (*Maximum Segment Lifetime*) para garantizar que el último `ACK` llegue (o pueda retransmitirse) y que los segmentos duplicados rezagados en la red expiren antes de reutilizar la tupla IP:puerto.
  - **Control de flujo y control de congestión:**
    - *Control de flujo:* protege al receptor mediante **ventana deslizante (*sliding window*)** anunciando en cada segmento cuántos bytes de búfer libre tiene disponibles.
    - *Control de congestión (`RFC 5681`):* protege a la red mediante los cuatro algoritmos estándar: **slow start**, **congestion avoidance**, **fast retransmit** y **fast recovery**.
  - Fuentes:
    - https://datatracker.ietf.org/doc/html/rfc9293
    - https://datatracker.ietf.org/doc/html/rfc5681

- **UDP (`RFC 768` y `RFC 8200`), encapsulación y límites de tamaño / MTU (`RFC 791`, `RFC 894`):**
  - **Cabecera UDP fija de 8 bytes:** 4 campos de 16 bits (2 bytes cada uno): `Source Port`, `Destination Port`, `Length` (cabecera + datos) y `Checksum`.
  - **Checksum UDP (diferencia IPv4 vs IPv6):**
    - En **IPv4 (`RFC 768`)**, el checksum es **opcional** (un valor `0x0000` indica que el emisor no lo calculó).
    - En **IPv6 (`RFC 8200` §8.1)**, el checksum UDP es **obligatorio** (si el cálculo da cero se transmite `0xFFFF`; los receptores IPv6 deben descartar datagramas con checksum `0`, salvo excepciones específicas de túneles RFC 6935/6936).
  - **Tamaño máximo teórico de carga útil UDP sobre IPv4:**
    - El campo *Total Length* de la cabecera IPv4 (`RFC 791`) es de 16 bits (máximo **65.535 bytes**). Descontando la cabecera IPv4 mínima (**20 bytes**) y la cabecera UDP (**8 bytes**):
      $$65\,535 - 20\text{ (IPv4)} - 8\text{ (UDP)} = \mathbf{65\,507\text{ bytes}}$$
  - **Límite práctico sin fragmentación — MTU Ethernet (`RFC 894`):**
    - La MTU estándar de Ethernet es de **1.500 bytes** de carga IP. Si un datagrama supera esa cifra se fragmenta en capa IP; en UDP, **la pérdida de un único fragmento IP descarta el datagrama completo**.
    - Carga útil UDP segura sin fragmentación sobre Ethernet:
      - **IPv4:** $1\,500 - 20 - 8 = \mathbf{1\,472\text{ bytes}}$.
      - **IPv6:** $1\,500 - 40 - 8 = \mathbf{1\,452\text{ bytes}}$ (o `1.232` bytes si se apunta al MTU mínimo garantizado IPv6 de `1.280` bytes de `RFC 8200`).
  - Fuentes:
    - https://datatracker.ietf.org/doc/html/rfc768
    - https://datatracker.ietf.org/doc/html/rfc791
    - https://datatracker.ietf.org/doc/html/rfc894
    - https://datatracker.ietf.org/doc/html/rfc8200

- **Matiz moderno de transporte — QUIC (`RFC 9000` / `RFC 9001`) y HTTP/3 (`RFC 9114`):**
  - Históricamente la web (HTTP/1.1 y HTTP/2) funcionó exclusivamente sobre TCP por su fiabilidad y orden garantizado. Sin embargo, TCP impone **bloqueo de cabecera de línea (*Head-of-Line blocking*)** a nivel de transporte: en HTTP/2, perder un solo paquete TCP detiene la entrega de *todos* los flujos multiplexados de esa conexión.
  - **QUIC (`RFC 9000`)** construye **fiabilidad, control de congestión, multiplexación de flujos independientes, migración de conexión y cifrado TLS 1.3 integrado (`RFC 9001`) *encima de UDP***. Sobre QUIC opera **HTTP/3 (`RFC 9114`)**.
  - *Conclusión didáctica:* UDP no implica «imposibilidad de fiabilidad»; significa que el kernel no la impone, permitiendo a protocolos modernos en espacio de usuario (como QUIC/HTTP/3) implementar su propia fiabilidad sin las rigideces de TCP.
  - Fuentes:
    - https://datatracker.ietf.org/doc/html/rfc9000
    - https://datatracker.ietf.org/doc/html/rfc9001
    - https://datatracker.ietf.org/doc/html/rfc9114

---

## 2. Sockets TCP en Java 21 (`ServerSocket`, `Socket`, `InetAddress`, Flujos y Timeouts)

- **`ServerSocket` — backlog, `SO_REUSEADDR`, `accept()` y `setSoTimeout()`:**
  - **`new ServerSocket(int port)`:** crea un socket servidor enlazado a `port` (si es `0`, el SO asigna un puerto efímero) en todas las interfaces locales (`0.0.0.0` / `::`). Según el Javadoc oficial de Java SE 21, **el tamaño por defecto de la cola de conexiones entrantes (*backlog*) es `50`**: si llega una petición con la cola llena, la conexión es rechazada. Existen sobrecargas con backlog e interfaz explícitos: `ServerSocket(int port, int backlog)` y `ServerSocket(int port, int backlog, InetAddress bindAddr)`.
  - **`setReuseAddress(true)` (`SO_REUSEADDR`) — cómo evitar `BindException: Address already in use` tras reinicios:**
    - Permite reenlazarse a un puerto local aunque existan conexiones previas de ese servidor todavía en estado TCP **`TIME_WAIT`** ($2\text{MSL}$).
    - **Regla crítica del Javadoc:** el valor inicial de `SO_REUSEADDR` depende de la implementación y **debe configurarse ANTES de `bind()`** (llamarlo después tiene comportamiento indefinido). Por tanto, se usa el constructor sin enlazar:
      ```java
      ServerSocket servidor = new ServerSocket();
      servidor.setReuseAddress(true);
      servidor.bind(new InetSocketAddress(5000), 50);
      ```
  - **`accept()` y `ServerSocket.setSoTimeout(int timeout)`:**
    - `accept()` bloquea el hilo hasta que llega un cliente y devuelve un nuevo `Socket` dedicado a esa conexión.
    - Si se configura `setSoTimeout(ms)` (> `0`) antes de llamar a `accept()`, al expirar el plazo lanza **`SocketTimeoutException`** pero **el `ServerSocket` permanece abierto y totalmente válido** (patrón idóneo para salir limpiamente de un bucle `while (activo)`). Un valor de `0` significa espera infinita.
  - Fuente:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/ServerSocket.html

- **`Socket` — timeout de conexión vs timeout de lectura, y `shutdownOutput()` vs `close()`:**
  - **Timeout de conexión vs timeout de lectura:**
    - `new Socket(host, port)` intenta conectar sin *timeout* explícito (depende del *timeout* del SO, a menudo 60–120 s).
    - Para controlar el **tiempo máximo de conexión**, usar el constructor sin conectar + `connect(SocketAddress, int timeout)`:
      ```java
      Socket s = new Socket();
      s.connect(new InetSocketAddress("192.168.1.20", 5000), 5_000); // máx. 5 s para handshake
      s.setSoTimeout(10_000); // máx. 10 s bloqueado en cada read() / readLine()
      ```
    - Cuando expira `setSoTimeout(ms)` durante una lectura, se lanza **`SocketTimeoutException`** pero **el `Socket` sigue abierto y válido** (no se cierra automáticamente).
  - **`Socket.shutdownOutput()` (*half-close* TCP `FIN`) vs `close()`:**
    - **`shutdownOutput()`:** cierra únicamente el canal de escritura enviando un segmento TCP **`FIN`** al extremo remoto (que recibirá fin de flujo `EOF` / `readLine() == null`), mientras mantiene operativo el `InputStream` local para seguir recibiendo la respuesta completa del servidor.
    - **`close()`:** cierra ambos sentidos del socket y libera inmediatamente el descriptor de archivo del SO (y los flujos asociados).
  - **`InetAddress`:**
    - `InetAddress.getByName(host)`: resuelve nombre DNS o valida literal IP (`null` devuelve la dirección *loopback*).
    - `InetAddress.getLocalHost()`: obtiene el hostname del sistema y lo resuelve a una IP (puede lanzar `UnknownHostException`).
    - `InetAddress.getLoopbackAddress()` (*desde Java 7*): devuelve `127.0.0.1` o `::1` sin consultas DNS.
    - `isReachable(int timeout)`: prueba conectividad intentando ICMP Echo o conexión TCP al puerto `7` (Echo) según privilegios del SO.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/Socket.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/InetAddress.html

- **Flujos de texto sobre TCP: UTF-8 explícito, trampas de `PrintWriter` y detección de fin de conexión:**
  - **Codificación explícita (`StandardCharsets.UTF_8`):** fijar siempre UTF-8 en ambos extremos para evitar corrupción de caracteres (`ñ`, tildes) entre clientes Windows y servidores Linux:
    ```java
    BufferedReader in = new BufferedReader(
        new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
    // Equivalente clásico:
    PrintWriter out = new PrintWriter(
        new OutputStreamWriter(socket.getOutputStream(), StandardCharsets.UTF_8), true);
    // Atajo directo desde Java 10+:
    // PrintWriter out = new PrintWriter(socket.getOutputStream(), true, StandardCharsets.UTF_8);
    ```
  - **Trampa #1 — `PrintWriter(..., true)` NO hace *auto-flush* en `print()`:**
    - El Javadoc de Java SE 21 advierte expresamente que, a diferencia de `PrintStream`, el modo `autoFlush = true` de `PrintWriter` **solo vacía el búfer en `println()`, `printf()` y `format()`**, **nunca** en `print()` (ni siquiera aunque la cadena contenga `\n`).
    - *Consecuencia:* usar `out.print("hola\n")` sin `out.flush()` deja los bytes retenidos en el búfer local y provoca un **interbloqueo de protocolo** si el remoto espera una línea con `readLine()`.
  - **Trampa #2 — `PrintWriter` silencia las `IOException`:**
    - Ningún método de escritura de `PrintWriter` lanza `IOException`; los errores de red se registran internamente y solo se detectan llamando a **`out.checkError()`** (devuelve `true` si falló la escritura/flush).
  - **Fin de flujo limpio (`EOF`) vs desconexión abrupta (`RST`):**
    - **`BufferedReader.readLine()` devuelve `null`** cuando el remoto cierra limpiamente la conexión (`close()` o `shutdownOutput()`, paquete TCP `FIN`).
    - Si el proceso remoto muere bruscamente o la red reinicia la conexión (paquete TCP `RST`), `readLine()` lanza **`SocketException: Connection reset`** (y escribir sobre un socket ya cerrado por el remoto provoca `SocketException: Broken pipe` / `Connection reset by peer`).
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/PrintWriter.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/BufferedReader.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/InputStreamReader.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/StandardCharsets.html

- **Jerarquía exacta de excepciones de red bajo `java.io.IOException`:**

| Excepción | Superclase directa | Causa típica en Java 21 |
| :--- | :--- | :--- |
| **`UnknownHostException`** | `java.io.IOException` *(NO extiende `SocketException`)* | No se pudo resolver la IP de un nombre de host (error DNS o nombre mal escrito). |
| **`SocketTimeoutException`** | `java.io.InterruptedIOException` → `IOException` *(NO extiende `SocketException`)* | Venció el plazo en `connect(addr, timeout)`, `ServerSocket.accept()` o lectura `read()`/`receive()` tras `setSoTimeout()`. **El socket sigue válido.** |
| **`SocketException`** | `java.io.IOException` | Error genérico al crear o usar un socket (`Connection reset`, `Broken pipe`, `Socket closed`). |
| **`BindException`** | `java.net.SocketException` | Fallo al enlazar IP/puerto local (`Address already in use` por otro proceso o estado `TIME_WAIT`, o falta de permisos en puerto `< 1024`). |
| **`ConnectException`** | `java.net.SocketException` | Conexión rechazada remotamente (`Connection refused`): ningún proceso está escuchando en esa IP:puerto o un firewall respondió con `RST`. |
| **`PortUnreachableException`** | `java.net.SocketException` *(es checked)* | Se recibió un mensaje ICMP *Port Unreachable* sobre un `DatagramSocket` **conectado** (`connect()`). |

  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/SocketException.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/BindException.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/ConnectException.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/UnknownHostException.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/SocketTimeoutException.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/PortUnreachableException.html

---

## 3. Servidores TCP Multihilo, Pools, Virtual Threads (Java 21) y Broadcast Seguro

- **Evolución de modelos de concurrencia en servidores TCP:**

| Estrategia | Cómo funciona | Ventajas | Riesgos y límites |
| :--- | :--- | :--- | :--- |
| **`new Thread(new Trabajador(s)).start()` sin límite** | Crea un hilo de plataforma del SO por cada cliente aceptado. | Código mínimo y directo para aprender el patrón *accept → spawn*. | **Vulnerable a DoS / OOM:** cada hilo de plataforma reserva pila nativa (~512 KB–1 MB) y un LWP del kernel; miles de conexiones simultáneas agotan la memoria (`OutOfMemoryError: unable to create native thread`) y degradan la CPU por cambios de contexto. |
| **`Executors.newFixedThreadPool(N)`** | Pool acotado de `N` hilos de plataforma reutilizables. | Protege memoria y CPU; límite predecible bajo carga. | En protocolos de **conexión persistente** (chat, *keep-alive*), solo pueden conversar **`N` clientes simultáneos**; el cliente `N+1` queda bloqueado en la cola del pool sin recibir atención hasta que otro desconecte. |
| **`Executors.newVirtualThreadPerTaskExecutor()` (Java 21, JEP 444)** | Crea un **hilo virtual** ligero por cada conexión aceptada, planificado M:N sobre *carrier threads*. | **Lo mejor de ambos mundos:** código secuencial clásico con `readLine()`/`println()` que escala limpiamente a **decenas de miles de sockets bloqueantes** porque la JVM desmonta el hilo virtual al esperar red (`epoll`/`kqueue`). | **Matiz JDK 21–23 (*pinning*):** ejecutar E/S bloqueante de socket **dentro de un bloque `synchronized`** fija (*pins*) el *carrier thread* y frena el escalado (evitar E/S dentro de `synchronized` o usar `ReentrantLock`; solucionado en JDK 24 por JEP 491). |

  - Fuentes:
    - https://openjdk.org/jeps/444
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executors.html#newVirtualThreadPerTaskExecutor()
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executors.html#newFixedThreadPool(int)

- **Estado compartido y *Broadcast* seguro en un servidor Mini-Chat:**
  - **La trampa clásica de `Collections.synchronizedList(...)`:**
    - Aunque `add()` y `remove()` están sincronizados individualmente, el Javadoc oficial advierte explícitamente que **recorrer la lista con un iterador o bucle `for-each` NO es seguro** si no se envuelve todo el recorrido en un bloque `synchronized (clientes)`:
      ```java
      // INCORRECTO: lanza ConcurrentModificationException si otro cliente entra/sale durante el broadcast
      for (PrintWriter pw : clientesSync) {
          pw.println(msg);
      }

      // CORRECTO si se usa synchronizedList (pero bloquea la lista entera durante E/S de red):
      synchronized (clientesSync) {
          for (PrintWriter pw : clientesSync) {
              pw.println(msg);
          }
      }
      ```
    - Además, mantener un cerrojo global (`synchronized (clientesSync)`) mientras se hace escritura de red (`println`) hace que un único cliente con conexión lenta congele la entrada/salida de todos los demás (y causa *pinning* en hilos virtuales de Java 21).
  - **Alternativas concurrentes recomendadas (`java.util.concurrent`):**
    - **`CopyOnWriteArrayList<PrintWriter>`:** iterador sobre instantánea (*snapshot*) inmutable; **nunca lanza `ConcurrentModificationException`** ni requiere bloque `synchronized` al iterar. Muy adecuada para chats donde se envían muchos mensajes (lecturas) frente a pocas conexiones/desconexiones (escrituras).
    - **`Set<PrintWriter> clientes = ConcurrentHashMap.newKeySet();`:** iterador *weakly consistent* (nunca lanza `CME`), sin bloqueo global, inserción y borrado $O(1)$ sin copiar el array entero. Superior cuando el número de clientes o la tasa de entradas/salidas es alta.
  - **Limpieza obligatoria en `finally`:**
    - Al desconectarse un cliente (`readLine() == null` o `IOException`), **eliminar siempre su `PrintWriter` de la colección en un bloque `finally`** y cerrar los recursos con `try-with-resources`; durante el *broadcast*, comprobar `if (pw.checkError()) clientes.remove(pw);` evita acumular clientes fantasma que cayeron en silencio.
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#synchronizedList(java.util.List)
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CopyOnWriteArrayList.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html#newKeySet()

---

## 4. Sockets UDP en Java 21 (`DatagramSocket`, `DatagramPacket`, `MulticastSocket` / `DatagramChannel`)

- **Creación y rol de `DatagramSocket`:**
  - **Servidor UDP:** `new DatagramSocket(int port)` enlaza el socket a un puerto conocido para recibir datagramas entrantes.
  - **Cliente UDP:** `new DatagramSocket()` (sin argumentos) deja que el SO asigne automáticamente un puerto local efímero disponible (`49152–65535`).
  - Fuente:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/DatagramSocket.html

- **`DatagramPacket`: truncamiento silencioso, reutilización en bucle y decodificación UTF-8:**
  - **Truncamiento silencioso (Javadoc oficial de `DatagramSocket.receive`):**
    - Si el datagrama recibido es más largo que la longitud configurada en el `DatagramPacket`, **el exceso de datos se trunca silenciosamente sin lanzar ninguna excepción**.
  - **Trampa clásica al reutilizar un `DatagramPacket` dentro de `while (true)`:**
    - Al retornar de `socket.receive(pet)`, el campo `length` interno del `DatagramPacket` se actualiza al tamaño del mensaje recién recibido (`pet.getLength()`).
    - **Regla defensiva obligatoria:** antes de cada nueva llamada a `receive()`, o bien **crear un nuevo `DatagramPacket(buffer, buffer.length)`**, o bien **restaurar explícitamente su capacidad llamando a `pet.setLength(buffer.length)`**; de lo contrario, si un paquete corto (p. ej. `"OK"`, 2 bytes) o una reutilización con `setLength` reduce el límite, los datagramas posteriores más largos quedarán **silenciosamente truncados**.
  - **Decodificación correcta con `getOffset()`, `getLength()` y `StandardCharsets.UTF_8`:**
    ```java
    byte[] buffer = new byte[1024];
    while (activo) {
        DatagramPacket pet = new DatagramPacket(buffer, buffer.length);
        // Si se reutiliza 'pet' fuera del bucle, llamar SIEMPRE a: pet.setLength(buffer.length);
        socket.receive(pet);
        String msg = new String(
            pet.getData(), pet.getOffset(), pet.getLength(), StandardCharsets.UTF_8);
    }
    ```
    *(Nunca usar `new String(buffer)` sin `offset` y `length`: incluiría bytes nulos o restos de datagramas anteriores del mismo array.)*
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/DatagramPacket.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/DatagramSocket.html#receive(java.net.DatagramPacket)

- **Timeouts, `DatagramSocket.connect()`, `PortUnreachableException`, Broadcast y Multicast:**
  - **`setSoTimeout(int ms)` en UDP:** imprescindible en clientes UDP. Como UDP no ofrece confirmación ni aviso de desconexión, un `receive()` sin timeout puede bloquearse **para siempre** si se pierde el paquete o el servidor está apagado. Con `setSoTimeout(3000)` lanza `SocketTimeoutException` manteniendo el socket válido para reintentar.
  - **`DatagramSocket.connect(InetAddress addr, int port)`:**
    - **No** realiza ningún *handshake* por red (UDP sigue siendo no orientado a conexión).
    - Configura a nivel de socket local que solo se envíen y acepten datagramas de ese par remoto (filtrando el resto) y habilita que el SO entregue errores **ICMP *Port Unreachable*** a la aplicación lanzando **`PortUnreachableException`** (subclase de `SocketException`) en `receive()` o `send()` cuando el puerto remoto no está escuchando.
  - **Broadcast (`setBroadcast(true)`):** activa `SO_BROADCAST` (en Java SE 21 habilitado por defecto en nuevos `DatagramSocket` cuando el SO lo soporta) para permitir envíos a la dirección de difusión de subred o `255.255.255.255`.
  - **Multicast (`224.0.0.0` – `239.255.255.255`, bloque Clase D / `RFC 5771`):**
    - **`224.0.0.0/24`** está reservado para protocolos de control local (los routers no lo reenvían); **`239.0.0.0/8`** es el bloque de ámbito administrativo/privado ideal para prácticas en LAN.
    - En Java clásico se usa **`MulticastSocket`** (nota Java 14+: `joinGroup(InetAddress)` está obsoleto; debe usarse `joinGroup(SocketAddress, NetworkInterface)`). Para código moderno NIO, Java recomienda **`DatagramChannel`** (que implementa `MulticastChannel`, soporta multicast *any-source* y *source-specific*).
  - Fuentes:
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/DatagramSocket.html#connect(java.net.InetAddress,int)
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/MulticastSocket.html
    - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/DatagramChannel.html
    - https://datatracker.ietf.org/doc/html/rfc5771

---

## 5. Diagnóstico de Red y Pruebas en LAN / WSL 2 (2 Ordenadores)

- **Comandos de diagnóstico reales (Linux moderno y Windows):**
  - **`ss -tuln`** (Linux, `iproute2`): reemplazo oficial, más rápido y preciso de `netstat` (la propia página manual `netstat(8)` advierte que `netstat` está obsoleto y su sustituto es `ss`).
    - `-t`: sockets TCP · `-u`: sockets UDP · `-l`: solo sockets en escucha (`LISTEN`) · `-n`: formato numérico (sin resolución DNS/nombres de servicio). Con `-p` (`ss -tulnp`) muestra además el PID y nombre del proceso (`java`).
  - **Descubrir IPs de interfaces:** **`ip addr`** en Linux (`ip-address(8)`, sustituye a `ifconfig`) e **`ipconfig`** en Windows.
  - Fuentes:
    - https://man7.org/linux/man-pages/man8/ss.8.html
    - https://man7.org/linux/man-pages/man8/netstat.8.html
    - https://man7.org/linux/man-pages/man8/ip-address.8.html

- **Direcciones clave al enlazar servidores y conectar clientes (`RFC 1122`, `RFC 1918`):**

| Dirección | Estándar | Significado exacto en sockets |
| :--- | :--- | :--- |
| **`127.0.0.1`** (`localhost`) | `RFC 1122` (`127.0.0.0/8`) | Interfaz **loopback** estrictamente local; el tráfico nunca sale de la tarjeta de red. Si un servidor se enlaza solo a `127.0.0.1`, **ningún otro PC de la LAN podrá conectar**. |
| **`0.0.0.0`** (wildcard / *unspecified*) | `RFC 1122` (`{0, 0}`) | En un **servidor (`bind`)**, escucha simultáneamente en **todas** las interfaces IPv4 de la máquina (loopback + Wi-Fi/Ethernet). Es el valor por defecto de `new ServerSocket(5000)` y `new DatagramSocket(6000)`. **Nunca** se usa como IP destino en un cliente. |
| **IP privada LAN** (`192.168.x.x`, `10.x.x.x`, `172.16–31.x.x`) | `RFC 1918` | Dirección real de la tarjeta de red en la LAN del aula/casa a la que debe apuntar el cliente desde el **segundo ordenador**. |

  - Fuentes:
    - https://datatracker.ietf.org/doc/html/rfc1122
    - https://datatracker.ietf.org/doc/html/rfc1918

- **Red en WSL 2 y pruebas con 2 ordenadores en la misma LAN (Microsoft Learn):**
  - **Por qué falla por defecto al conectar desde un 2.º PC:** WSL 2 ejecuta el kernel Linux detrás de un **adaptador virtual Hyper-V en modo NAT** con su propia IP interna aislada (p. ej. `172.24.x.x`). Windows ofrece reenvío automático de `localhost` para pruebas dentro del mismo equipo, pero **los dispositivos externos de la LAN no pueden enrutar directamente a esa IP virtual**.
  - **Opción 1 (Recomendada en Windows 11 22H2+) — Modo espejo (`networkingMode=mirrored`):**
    - Refleja directamente las interfaces de red del host Windows dentro de WSL 2, compartiendo la misma IP LAN del PC y dando soporte nativo a **TCP y UDP** (e IPv6).
    - Configurar en `%UserProfile%\.wslconfig`:
      ```ini
      [wsl2]
      networkingMode=mirrored
      firewall=true
      ```
    - Reiniciar WSL (`wsl --shutdown` en PowerShell) y crear la regla de entrada en **Windows Defender Firewall** (PowerShell como Administrador):
      ```powershell
      New-NetFirewallRule -DisplayName "PSP Lab TCP 5000" -Direction Inbound -LocalPort 5000 -Protocol TCP -Action Allow
      New-NetFirewallRule -DisplayName "PSP Lab UDP 6000" -Direction Inbound -LocalPort 6000 -Protocol UDP -Action Allow
      ```
  - **Opción 2 (Modo NAT tradicional — SOLO para TCP):**
    - Obtener la IP interna de WSL (`wsl.exe hostname -I`), crear un reenvío con `netsh interface portproxy` y abrir el puerto en Windows Defender Firewall (PowerShell como Administrador):
      ```powershell
      netsh interface portproxy add v4tov4 listenport=5000 listenaddress=0.0.0.0 connectport=5000 connectaddress=<IP_WSL>
      New-NetFirewallRule -DisplayName "PSP WSL TCP 5000" -Direction Inbound -LocalPort 5000 -Protocol TCP -Action Allow
      ```
    - **Limitación crítica para RA-3:** `netsh interface portproxy` **SOLO soporta TCP** (no existe soporte UDP). Para probar un servidor **UDP** desde un segundo ordenador en LAN, es obligatorio usar **`networkingMode=mirrored`** en WSL 2 o ejecutar el servidor Java directamente sobre Windows con su regla entrante UDP en el firewall.
  - Fuentes:
    - https://learn.microsoft.com/en-us/windows/wsl/networking
    - https://learn.microsoft.com/en-us/windows/wsl/wsl-config
    - https://learn.microsoft.com/en-us/windows-server/networking/technologies/netsh/netsh-interface-portproxy
