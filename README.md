# Cuaderno DAM2 — Hub Interactivo de Estudio (2.º DAM)

> **Web en producción:** [https://dam.cuaderno-estudios.workers.dev/](https://dam.cuaderno-estudios.workers.dev/)

**Cuaderno DAM2** es una plataforma web interactiva de estudio para **2.º de Desarrollo de Aplicaciones Multiplataforma (DAM)** construida con estética **Neo-Brutalist** en HTML, CSS y JavaScript puro (sin frameworks pesados ni pasos de compilación), desplegada en **Cloudflare Workers** y conectada a **Firebase Firestore**.

Su objetivo es transformar apuntes dispersos y diapositivas extensas en **guías claras, visuales y accionables** (diseñadas para estudiar rápido y sin saturación cognitiva), combinando teoría verificada contra documentación oficial, visualizadores animados, ejercicios progresivos, utilidades reales de desarrollo y minijuegos para desconectar entre bloques de estudio.

---

## Qué incluye la plataforma

### 1. Temario interactivo organizado por Resultados de Aprendizaje (RAs)
Cada asignatura se organiza por **RAs (`RA-1`, `RA-2`, `RA-3`, `RA-4`…)** accesibles desde [`asignatura.html`](./asignatura.html) y el índice central [`asignaturas-data.js`](./asignaturas-data.js). Cada RA publicado sigue el mismo sistema de aprendizaje activo:

- **Guía Interactiva (`raX-guia.html`):**
  - Módulos divididos en bloques manejables con seguimiento de progreso y **sistema XP** persistido en `localStorage`.
  - **Visualizadores y simuladores animados (`.viz-lab`)** para ver cómo funcionan los conceptos en vivo (estados de procesos, layouts XAML/WinForms, contraste WCAG 2.2, Routed Events, Data Binding, Figma Canvas, SVG DOM, flujos MVVM, etc.).
  - **Herramientas de enfoque:** temporizador **Pomodoro**, **Modo Foco** (oculta la barra lateral) y **buscador instantáneo** con la tecla `/`.
  - **Repaso activo:** flashcards 3D, entrenadores de preguntas/conceptos clave, chuleta **Top 12 Trampas (Examen vs. Industria)** y **Simulacro Global barajable de 20 preguntas** con retroalimentación inmediata.
- **Dojo de 20 Ejercicios Progresivos (`raX-ejercicios.html`):**
  - 5 niveles de dificultad creciente: *Caza el bug*, *Completa sintaxis*, *Diagnóstico técnico*, *Prácticas guiadas* y *Mini-labs completos* con código listo para copiar.
- **Auditoría de Fuentes Primarias (`research/*.md`):**
  - Todos los apuntes están contrastados contra documentación oficial (**Microsoft Learn**, **Oracle / OpenJDK**, **Android / Kotlin Docs**, **W3C**, **Odoo**, **Figma**, **Khronos**, **NN/g**, etc.) para corregir erratas de clase y sustituir APIs obsoletas o inseguras por el estándar profesional vigente.

### 2. Portada interactiva y herramientas de productividad (`index.html`)
- **Agenda oficial `DAM2 LIVE`:** barra superior en vivo y calendario de exámenes/entregas alimentados desde [`actividades.json`](./actividades.json) (solo lectura en la web pública para evitar ediciones no autorizadas).
- **Terminal interactiva:** acceso rápido por comandos a asignaturas, cambio de tema, efectos visuales y lanzamiento directo de utilidades.
- **Dev Tools integradas:** formateador JSON, snippets de DAM, chuleta de atajos de IDE y generador/conversor UUID · Base64 · Hex.
- **Aim Lab Gridshot + Marcador Global:** minijuego de reflejos (techo de 25.000 pts y medición real de tiempo de reacción) con **Top 10 global en tiempo real** mediante **Firebase Firestore** (con fallback local automático).
- **Radar de Actualidad (IA · Tech · Gaming):** servido desde `/api/radar` en [`worker.js`](./worker.js), agrega prensa tecnológica de España, Reino Unido y EE. UU. (*Xataka, Genbeta, VidaExtra, BBC Tech, Eurogamer, The Verge, Ars Technica*), traduce automáticamente al español los titulares en inglés y cachea la respuesta 30 minutos en el borde de Cloudflare.
- **Diseño 100 % responsive:** adaptado a escritorio y móvil con hoja de estilo compartida [`temas/dam2-neobrutal.css`](./temas/dam2-neobrutal.css).

---

## Estado actual del temario (13 RAs publicados)

| Asignatura | RAs publicados | Contenidos principales |
| :--- | :---: | :--- |
| **Desarrollo de Interfaces (`di`)** | **RA-1 a RA-4** | UX/UI, Usabilidad, Nielsen, WCAG 2.2, Prototipado, C#/.NET 8–10, WinForms, WPF/XAML, JavaFX/FXML, Swing, .NET MAUI/MVVM, Librerías UI (Qt 6/GTK 4), APIs GPU (Vulkan/Metal/DirectX), Figma UI3, Design Thinking, Routed Events, Data Binding, DataGrid y XML (XUL/SVG/UIML/MXML). |
| **Kotlin / PMDM (`kotlin`)** | **RA-1 a RA-2** | Fundamentos de Kotlin, POO, nulabilidad, arquitectura Android/Gradle, Jetpack Compose, Material 3, MVC vs. MVVM, ciclo de vida de Activities, StateFlow interactivo, hilos y persistencia con Room. |
| **PSP (`psp`)** | **RA-1 a RA-3** | Programación multiproceso (BCP, Round Robin, `fork`/`exec`/`pipe` en C y `ProcessBuilder` en Java 21), programación multihilo y sincronización, y comunicaciones en red con Sockets TCP/UDP y servidores multihilo. |
| **Sistemas de Gestión (`sge`)** | **RA-1 a RA-4** | Implantación y arquitectura ERP/CRM, administración de Odoo (servicio Linux, RRHH, empleados, nóminas, ausencias, calendario), reglas de abastecimiento, TPV/usuarios y metodología de implantación y defensa técnica. |
| **Acceso a Datos (`ad`)** | *Próximamente* | Preparado en el índice para incorporar los RAs de ficheros, JDBC seguro y Hibernate/JPA. |

---

## Estructura del repositorio

```text
Cuaderno-DAM2/
├── index.html                  # Portada principal (DAM2 LIVE, Terminal, Dev Tools, Aim Lab, Radar)
├── asignatura.html             # Vista dinámica de cada asignatura y sus RAs
├── asignaturas-data.js         # Catálogo central de asignaturas, RAs y tarjetas de temas
├── actividades.json            # Fechas oficiales de exámenes, entregas y presentaciones
├── worker.js                   # Cloudflare Worker (/api/radar RSS + traducción + caché Edge)
├── wrangler.jsonc              # Configuración de Cloudflare Workers y static assets
├── firebase-config.js          # Configuración pública de Firebase Web SDK
├── firestore.rules             # Reglas de seguridad para el scoreboard global de Aim Lab
├── favicon.svg                 # Logotipo vectorial DAM
├── research/                   # 13 informes de verificación contra fuentes primarias (Markdown)
│   ├── di-ra1-fuentes.md … di-ra4-fuentes.md
│   ├── kotlin-ra1-fuentes.md … kotlin-ra2-fuentes.md
│   ├── psp-ra1-fuentes.md … psp-ra3-fuentes.md
│   └── sge-ra1-fuentes.md … sge-ra4-fuentes.md
└── temas/                      # Guías interactivas, ejercicios y sistema de diseño compartido
    ├── dam2-neobrutal.css      # Estilos Neo-Brutalist y diseño móvil (390 px+)
    ├── dam2-neobrutal.js       # Barra superior común, tema y navegación interna
    ├── di/                     # RA-1 a RA-4 (guías + 20 ejercicios cada uno)
    ├── kotlin/                 # RA-1 a RA-2 (guías + ejercicios + StateFlow visual)
    ├── psp/                    # RA-1 a RA-3 (guías + ejercicios)
    └── sge/                    # RA-1 a RA-4 (guías + ejercicios)
```

---

## Stack técnico y despliegue

| Capa | Tecnología | Uso |
| :--- | :--- | :--- |
| **Frontend** | HTML5 · CSS3 · JavaScript Vanilla · Lenis · GSAP | Interfaz Neo-Brutalist ligera, sin build ni dependencias pesadas. |
| **Hosting & Edge API** | **Cloudflare Workers** (`worker.js` + `wrangler.jsonc`) | Sirve los archivos estáticos y el endpoint `/api/radar` con caché de 30 min. |
| **Base de datos** | **Firebase Firestore** (`firebase-config.js` + `firestore.rules`) | Persistencia en tiempo real del Top 10 global de Aim Lab Gridshot. |
| **CI / Deploy** | **GitHub → Cloudflare Workers** | Cada `git push` a `main` publica automáticamente los cambios en producción. |

### Desarrollo local

Si quieres probar la web en local junto con el endpoint `/api/radar` del Worker:

```bash
npx wrangler dev
```

### Actualizar fechas del calendario (`actividades.json`)

1. Edita [`actividades.json`](./actividades.json) añadiendo o modificando los eventos (examen, entrega o presentación).
2. Haz `commit` y `push` a la rama `main`.
3. Cloudflare Workers actualizará automáticamente la agenda y la marquesina superior **`DAM2 LIVE`**.

---

## Propósito educativo y desarrollo asistido por IA

Este proyecto ha sido creado con **fines exclusivamente educativos** como herramienta personal de apoyo al estudio para 2.º de DAM. El diseño, la organización del temario, las pruebas y el despliegue se han desarrollado con **asistencia de herramientas de IA**, auditando y contrastando siempre el contenido técnico frente a **documentación oficial y fuentes primarias** (recogidas en la carpeta [`research/`](./research)).

