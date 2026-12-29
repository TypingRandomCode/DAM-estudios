// =====================================================================
// CONFIGURACIÓN DE FIREBASE PARA EL SCOREBOARD GLOBAL DE AIM LAB (DAM2)
// =====================================================================
// Cómo activarlo (2 minutos, 100% gratis con el plan Spark de Firebase):
// 1. Entra en https://console.firebase.google.com/ y crea un proyecto.
// 2. Ve a "Compilación -> Firestore Database -> Crear base de datos" (modo producción).
// 3. En la pestaña "Reglas" de Firestore, pega el contenido de `firestore.rules` y pulsa Publicar.
// 4. Ve a Configuración del proyecto (icono engranaje) -> Tus apps -> icono Web (</>).
// 5. Copia los valores de `firebaseConfig` aquí abajo, guarda y sube a GitHub.
//
// Mientras `apiKey` esté vacío (""), el Scoreboard funciona automáticamente en modo LOCAL.

window.DAM2_FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};
