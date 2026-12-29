# Cuaderno DAM2 — Web Interactiva Multiplataforma

Hub interactivo de estudio de **2.º DAM** (PMDM, Acceso a Datos, Desarrollo de Interfaces, PSP, SGE y IPE2/Sostenibilidad) con calendario oficial sincronizado con la barra `DAM2 LIVE`, Aim Lab Gridshot, utilidades Dev y Radar Geek.

## Cómo subirlo a GitHub + Netlify (2 minutos)

1. Crea un repositorio nuevo en GitHub (por ejemplo `cuaderno-dam2`).
2. Dentro de esta carpeta `Cuaderno-DAM2`, sube el repo:
   ```bash
   git remote add origin https://github.com/TU_USUARIO/cuaderno-dam2.git
   git branch -M main
   git push -u origin main
   ```
3. En **Netlify** → **Add new site** → **Import an existing project** → elige `cuaderno-dam2` → **Deploy site** (sin comando de build, directorio raíz `.`).

## Cómo actualizar exámenes y entregas (`actividades.json`)

- En la web pública el calendario es **solo lectura** (nadie puede meter spam).
- Para añadir o borrar exámenes/entregas/presentaciones:
  1. Abre la web y pulsa **`MODO ADMIN (EDITAR JSON)`** en la sección Calendario.
  2. Añade o borra las fechas y pulsa **`COPIAR actividades.json`**.
  3. Pega el contenido en `actividades.json` en GitHub y haz commit.
  4. En ~10 segundos Netlify actualiza toda la web y la barra superior **`DAM2 LIVE`**.

## Cómo activar el Scoreboard Global de Aim Lab (Firebase gratis, 2 minutos)

Mientras no pegues tus claves, el Top 10 de Aim Lab funciona en **modo local**. Para hacerlo **global en tiempo real para toda la clase**:

1. Entra en [Firebase Console](https://console.firebase.google.com/) y crea un proyecto (plan gratuito **Spark**).
2. Ve a **Compilación → Firestore Database → Crear base de datos** (en modo producción).
3. En la pestaña **Reglas** de Firestore, pega el contenido de **`firestore.rules`** y pulsa **Publicar**.
4. Ve a **Configuración del proyecto → Tus apps → Web (`</>`)**, copia tu `firebaseConfig` dentro de **`firebase-config.js`**, guarda y haz `git push`.

## Estructura de apuntes

- `pmdm/` — Guía Interactiva UT2+UT3, 22 Ejercicios Progresivos + Labs Android Studio, StateFlow Visual, Práctica Receta.
- `acceso-datos/` — JDBC (Tests y Práctica), Hibernate ORM / JPA, Test Maratones, Examen RA3 Modelo A.
- `interfaces/` — C# vs Java (Guía + Test), Tema 4 Data Binding y Test por Niveles.
- `psp/` — UT3 Sockets TCP (Respuestas, Práctica Autónoma y Carta de Reto).
- `sge/` — Informes Odoo (Almacén, CRM, Pedidos/Facturación, Stripe) y Defensa Oral RA4.
- `ipe2/` — RA2 Personales, RA3 Emprendimiento y UD3 Sostenibilidad.
