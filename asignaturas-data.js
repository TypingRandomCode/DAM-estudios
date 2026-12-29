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
    ras: []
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
