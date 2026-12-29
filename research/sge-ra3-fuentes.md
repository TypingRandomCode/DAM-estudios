# Investigación Primaria · SGE RA-3 (Organización y Consulta de la Información, TPV/PoS, Proyectos/Gantt/Partes de Horas, Reabastecimiento, Monitorización, Incidencias y ETL/BI en Odoo 17–19)

Notas técnicas, funcionales y arquitectónicas verificadas exclusivamente contra **fuentes primarias oficiales** (`odoo.com/documentation/17.0`, `18.0`, `19.0`, `odoo.com/page/editions`, `github.com/odoo/odoo`, `postgresql.org`, `prometheus.io`, `grafana.com`, `learn.microsoft.com`, `cloud.google.com`, `support.sap.com`, `make.com`, `github.com/OCA/spreadsheet`) para verificar, actualizar y enriquecer la guía de estudio de **Sistemas de Gestión Empresarial (SGE) · RA-3 (2.º DAM)**.

---

## 0. Correcciones y Actualizaciones Críticas (Apuntes / Diapositivas vs Realidad 2025–2026 y Odoo 17–19)

| Punto en apuntes / slides antiguas | Realidad verificada en fuentes primarias oficiales | Impacto en SGE · RA-3 |
| :--- | :--- | :--- |
| **«Google Data Studio»** (slide 8 de BI) | En **octubre de 2022** (Google Cloud Next '22) Google lo renombró a **Looker Studio** (*Looker Studio Pro*). *(Actualización abril 2026: Google revirtió la marca comercial a **Data Studio** / `datastudio.google.com` para diferenciarlo de la plataforma empresarial Looker, migrando la documentación a Google Cloud).* | En contexto académico y de mercado reciente debe conocerse el salto **Google Data Studio → Looker Studio** (y su reposicionamiento en 2026 como **Data Studio** dentro de Google Data Cloud). |
| **«Integromat»** (slide 11 de automatización/ETL) | En **febrero de 2022**, tras ser adquirida por **Celonis** (2020), la plataforma Integromat se renombró oficialmente a **Make** (`make.com`). | Actualiza el catálogo de plataformas iPaaS / automatización visual no-code (junto a n8n y Zapier). |
| **«SAP Solution Manager»** como estándar actual de monitorización SAP | El mantenimiento estándar (*Mainstream Maintenance*) de **SAP Solution Manager 7.2** finaliza el **31 de diciembre de 2027** (con mantenimiento extendido opcional hasta 2030 solo para clientes de Business Suite 7 y capacidades reducidas). Su sucesor estratégico oficial es **SAP Cloud ALM**. | Evita recomendar una herramienta al final de su ciclo de vida en entornos SAP cloud/híbridos. |
| **Campos `customer` y `supplier` booleanos** en `res.partner` | Reemplazados desde **Odoo 13** por los campos enteros **`customer_rank`** y **`supplier_rank`**, definidos en el módulo **`account`** (no en `base`) e incrementados automáticamente al contabilizar facturas/abonos. | Crucial para escribir dominios correctos (`[('customer_rank', '>', 0)]`) y declarar `'account'` en `depends`. |
| **Vista Gantt en el módulo Proyectos (`project`)** sin distinción de edición | Según la matriz oficial `odoo.com/page/editions`, la **vista Gantt (`web_gantt`)** y la app **Planeación (`planning`)** son **exclusivas de Odoo Enterprise**. En Odoo Community, `project` ofrece vistas *Kanban, Lista, Calendario y Gráfico*, pero NO Gantt nativo. | Explica por qué la **Actividad RA3.3 (Diagrama de Gantt)** requiere Odoo Online / Odoo Education (Enterprise) o módulos de terceros/OCA en Community. |
| **Regla `0/0/1` tratada como sinónimo exacto de MTO** | Ambas disparan reposición ante demanda sin mantener stock permanente, pero **difieren en stock existente y reserva**: si hay 3 u. en mano y piden 10 u., **`0/0/1` pide solo el déficit (7 u.)** y NO reserva ni enlaza el PO al SO; **MTO ignora el stock en mano y pide las 10 u. enteras** reservándolas y vinculándolas al pedido de venta. | Diferencia decisiva en gestión de inventario y pruebas prácticas de abastecimiento. |
| **Categorías de Unidades de Medida (`uom.category`) en Odoo 19** | En **Odoo 17 y 18** existen categorías (`uom.category`) con unidad de referencia única. En **Odoo 19**, se **elimina `uom.category`** y se unifican **Unidades de Medida y Embalajes** en `uom.uom` mediante `relative_uom_id` y `relative_factor`. | Evita errores de migración y adapta la explicación de UdM a la arquitectura Odoo 19. |
| **Almacenamiento offline del TPV solo en memoria / `localStorage`** | Desde **Odoo 18 y 19**, el TPV (`point_of_sale`) migra su almacenamiento offline a **IndexedDB**, permitiendo que los pedidos en cola sobrevivan incluso a recargas completas del navegador o cierre accidental de pestaña. | Refuerza la resiliencia PWA del TPV manteniendo las restricciones reales de operativa sin red. |
| **ORM `read_group()` y campos `numbercall`/`doall` en `ir.cron`** | En Odoo 17–19, **`_read_group()`** sustituye a `read_group()` en desarrollo backend (devuelve tuplas con recordsets reales y soporta `aggregates` y `having`). Además, desde **Odoo 18**, los campos **`numbercall` y `doall` fueron eliminados** de `ir.cron`. | Evita `KeyError`/errores de validación XML en módulos modernos y código ORM deprecado. |
| **`EXPLAIN ANALYZE` sin `BUFFERS` en PostgreSQL** | Para diagnosticar caché vs disco se recomienda **`EXPLAIN (ANALYZE, BUFFERS)`** (`shared hit` vs `shared read`). En **PostgreSQL 18**, `BUFFERS` pasa a activarse **por defecto** al ejecutar `EXPLAIN ANALYZE`. | Mejora la precisión del análisis de rendimiento SQL sobre la base de datos de Odoo. |

---

## 1. Punto de Venta / TPV en Odoo (`point_of_sale`, Odoo 17 → 18 → 19)

### 1.1 Arquitectura web PWA y funcionamiento con y sin conexión (*Offline Mode*)
El módulo **Punto de Venta (`point_of_sale`)** es una aplicación web (PWA / SPA sobre OWL) que corre en cualquier navegador moderno (PC, tablet, terminal táctil) sin requerir instalación nativa de escritorio.

- **Requisito obligatorio de arranque online:**
  - Para **abrir una sesión de TPV** el dispositivo **debe tener conexión a internet**. Durante la carga inicial, Odoo descarga y almacena en el navegador los datos maestros necesarios (productos, variantes, tarifas, clientes, impuestos, métodos de pago y configuración de `pos.config`).
- **Evolución de la persistencia local (Odoo 17 vs Odoo 18/19):**
  - En versiones anteriores (≤ 17), el estado local dependía principalmente de memoria del cliente y `localStorage`, por lo que recargar la página o vaciar caché sin sincronizar podía provocar pérdida de pedidos pendientes.
  - Desde **Odoo 18 y 19**, la arquitectura de datos del TPV utiliza **IndexedDB** como espejo local estructurado. Cuando cae la red, el cliente detecta el evento offline (`network.offline = true`), muestra el indicador de modo sin conexión en la cabecera y encola los pedidos y pagos en **IndexedDB**, sobreviviendo a recargas de página o cierres accidentales de pestaña.
- **Reconexión automática:**
  - En cuanto vuelve la conectividad, el TPV sincroniza automáticamente los pedidos pendientes con el backend (`sync_from_ui`).

#### Qué funciona y qué NO funciona sin conexión (*Offline*)

| Operación en TPV | ¿Funciona offline? | Comportamiento técnico verificado |
| :--- | :---: | :--- |
| **Crear pedidos, escanear códigos de barras, aplicar tarifas/descuentos precargados** | **Sí** | Se calculan localmente contra los datos cargados en caché / IndexedDB. |
| **Cobro en efectivo o métodos de pago manuales/locales (sin pasarela integrada)** | **Sí** | El pago se registra en el pedido local y queda en cola hasta reconectar. |
| **Impresión de tickets en impresora local conectada / recibo navegador** | **Sí** | Funciona localmente (o vía IoT Box en red LAN si sigue accesible localmente). |
| **Terminales de pago integrados (Adyen, Stripe, Worldline, Ingenico, etc.)** | **No** | Requieren comunicación en vivo con el proveedor de pagos; Odoo avisa de pérdida de conexión y obliga a continuar con funcionalidad limitada o usar un método alternativo. |
| **Cerrar la sesión de caja (*Close Register / Close Session*)** | **No** | **Nunca debe cerrarse la sesión offline**: el cierre exige sincronizar todos los pedidos pendientes para cuadrar el arqueo y publicar asientos contables y movimientos de inventario en el servidor. |
| **Generación/envío de facturas fiscales en tiempo real o verificación online de tarjetas regalo/fidelización remota** | **No** | Requiere respuesta síncrona del servidor backend (y de servicios fiscales si aplica localización como VeriFactu/SII/NFC-e). |
| **Abrir una sesión nueva desde cero** | **No** | Es imprescindible tener red para descargar el estado inicial de la sesión. |

### 1.2 Flujo operativo oficial y modelos subyacentes
1. **Configuración del punto de venta (`pos.config`):**
   - Ruta: *Punto de Venta → Configuración → Ajustes* (o *Puntos de Venta*).
   - Define almacén/tipo de operación de inventario, diarios contables de ventas y facturas, métodos de pago (`pos.payment.method`), control de efectivo (*Cash Control*), límite máximo de diferencia autorizada, programas de fidelización, facturación y acceso multi-empleado.
2. **Apertura de sesión de caja (`pos.session`):**
   - Al pulsar *Abrir caja / Nueva sesión*, el sistema solicita el **control de apertura de efectivo** (*Opening Cash Control*): conteo inicial de billetes/monedas (fondo de caja) y notas de apertura.
3. **Operativa diaria (Ventas, Pagos, Facturas y Fidelización):**
   - Cada venta genera un registro **`pos.order`** (con líneas `pos.order.line`) y sus cobros asociados en **`pos.payment`**.
   - Si el cliente solicita factura en el TPV (botón *Factura*), Odoo emite la factura de cliente (`account.move`, tipo `out_invoice`) enlazada al pedido TPV.
   - Permite aplicar programas de fidelización, cupones y listas de precios.
   - *Nota Odoo 19:* refuerza controles de cumplimiento fiscal en TPV, como bloquear ventas que superen el límite legal usando clientes genéricos (*Consumidor Final*) para exigir identificación y factura nominativa.
4. **Cierre de sesión (*Close Register / Close Session*), arqueo y contabilización automática:**
   - Desde el menú superior (icono hamburguesa) → **Cerrar caja** (*Close Register*).
   - Se muestra el saldo esperado por cada método de pago; el cajero/responsable introduce el **arqueo físico de efectivo** (calculadora de monedas/billetes).
   - **Gestión de descuadres:** si hay diferencia entre el efectivo esperado y el contado, Odoo la registra automáticamente en la cuenta/diario de **ganancias o pérdidas por diferencia de efectivo** (o bloquea el cierre si supera el umbral configurado en *Diferencia máxima autorizada*).
   - **Impacto automático en Contabilidad e Inventario:** al confirmar el cierre, Odoo valida la sesión y genera/publica automáticamente:
     - **Asientos contables (`account.move`):** resumen de ingresos por ventas, impuestos repercutidos, cobros por método de pago (caja/banco), diferencias de caja y, si hay valoración automatizada, asientos de coste de mercancía vendida.
     - **Movimientos de stock (`stock.picking` / `stock.move`):** albaranes de salida que descuentan del almacén configurado las cantidades vendidas (en tiempo real o al cierre según configuración).

### 1.3 Permisos RBAC en TPV y gestión Multi-Empleado (PIN / Badge)
Odoo combina **dos niveles de control de acceso** para el TPV:

1. **Grupos de usuario de base de datos (`res.users`):**
   - **Usuario (`point_of_sale.group_pos_user`):** acceso operativo al TPV para realizar ventas y cobros cotidianos.
   - **Administrador (`point_of_sale.group_pos_manager`):** acceso total a `pos.config`, métodos de pago, informes, ajustes avanzados y cierre/recuperación de sesiones.
2. **Inicio de sesión con múltiples empleados (*Log in with Employees*):**
   - Permite que varios dependientes compartan un mismo terminal sin cambiar de usuario Odoo (`res.users`), identificándose mediante **PIN** o **tarjeta/badge** asociada a su ficha de empleado (`hr.employee`).
   - En **Odoo 18/19**, los empleados asignados a un TPV se clasifican en niveles de permisos (p. ej., *Restrictive*, *Supervised*, *Cashier* / derechos básicos y *Manager* / derechos avanzados):
     - Los perfiles básicos/cajeros pueden cobrar pedidos, pero **NO pueden cerrar la sesión de caja ni aplicar acciones restringidas** (como reembolsos o descuentos sin autorización según configuración).
     - La facultad de **cerrar la sesión de TPV** queda reservada a empleados en la categoría **Manager** del TPV (o usuarios con permiso de *Administrador* de TPV).

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/17.0/es/applications/sales/point_of_sale.html
  - https://www.odoo.com/documentation/18.0/applications/sales/point_of_sale.html
  - https://www.odoo.com/documentation/18.0/applications/sales/point_of_sale/employee_login.html
  - https://www.odoo.com/documentation/19.0/applications/sales/point_of_sale.html
  - https://www.odoo.com/documentation/19.0/applications/sales/point_of_sale/configuration.html
  - https://www.odoo.com/odoo-19-release-notes

---

## 2. Usuarios, Derechos de Acceso (RBAC), Modo Desarrollador y `res.partner`

### 2.1 Seguridad RBAC en Odoo: `ir.model.access` (ACLs) vs `ir.rule` (Reglas de Registro)
El control de acceso basado en roles (RBAC) en Odoo se estructura en **dos capas complementarias** (evaluadas siempre salvo cuando se invoca `.sudo()` o con el superusuario técnico `base.user_root` / `OdooBot`):

| Dimensión | Derechos de Acceso / ACLs (`ir.model.access`) | Reglas de Registro (`ir.rule`) |
| :--- | :--- | :--- |
| **Granularidad** | **Nivel de modelo completo** (tabla entera, ej. `sale.order`, `res.partner`). | **Nivel de fila / registro concreto** dentro de un modelo. |
| **Qué controla** | Permisos CRUD básicos: Lectura (`perm_read`), Escritura (`perm_write`), Creación (`perm_create`) y Borrado (`perm_unlink`). | Filtrado condicional mediante expresiones de **dominio** (`domain_force`), además de indicar a qué operaciones CRUD aplica (`perm_read/write/create/unlink`). |
| **Regla por defecto** | **Denegación por defecto:** si un modelo no tiene ACL para ninguno de los grupos del usuario, el acceso queda bloqueado (`AccessError`). | Si no hay reglas definidas, se accede a todos los registros permitidos por las ACLs. |
| **Combinación de múltiples reglas** | **Aditiva (unión `OR`):** pertenecer a varios grupos suma los permisos concedidos por cada uno. | **Reglas globales** (`groups` vacío): se combinan con **`AND`** (todas deben cumplirse, ej. aislamiento multicompañía). **Reglas de grupo:** se combinan con **`OR`** entre ellas y el resultado se une con **`AND`** a las globales. |
| **Definición técnica** | Fichero CSV `security/ir.model.access.csv` en el módulo (o *Ajustes → Usuarios y empresas → Grupos*). | Fichero XML `<record model="ir.rule">` (o *Ajustes → Técnico → Seguridad → Reglas de registro* con Modo Desarrollador activo). |
| **Ejemplo típico** | El grupo *Ventas / Usuario* tiene `read=1, write=1, create=1, unlink=0` sobre `sale.order`. | Un comercial solo ve sus propios presupuestos/pedidos: `[('user_id', '=', user.id)]`. |

### 2.2 Modo Desarrollador (`?debug=1`) vs Modo Desarrollador con Activos (`?debug=assets`) — *Actividad 4.1*
Odoo dispone de varios modos de depuración accesibles desde *Ajustes → Ajustes generales → Herramientas de desarrollador*, mediante **parámetros URL**, la **paleta de comandos** (`Ctrl + K` / `Cmd + K` → escribir `debug`) o extensiones oficiales del navegador (*Odoo Debug*):

| Modo | Parámetro URL | Qué activa exactamente | Cuándo usarlo |
| :--- | :--- | :--- | :--- |
| **Desactivado** | `?debug=0` | Interfaz estándar de producción; activos JS/CSS compilados en *bundles* minificados. | Uso diario de usuarios finales. |
| **Modo Desarrollador estándar** | `?debug=1` | Activa el menú **Técnico** (*Ajustes → Técnico*), el icono del escarabajo (*bug*) en la barra superior, inspección de campos/modelos al pasar el ratón, edición de vistas XML, consulta de metadatos (`Ver metadatos`), dominios y **Odoo Profiler**. Los assets JS/CSS siguen empaquetados y minificados. | Administración técnica, configuración de ACLs/reglas de registro, inspección de modelos y campos, acciones planificadas (`ir.cron`). |
| **Modo Desarrollador con Activos** | **`?debug=assets`** | Incluye todo lo de `?debug=1` y **desactiva la minificación y el empaquetado (*bundling*) de los activos frontend (CSS/SCSS y JavaScript/OWL)**, sirviendo los archivos individuales legibles con sus nombres y líneas originales. | Depuración de JavaScript/OWL y estilos CSS en las DevTools del navegador (*breakpoints* reales y *stack traces* legibles). *(Ralentiza ligeramente la carga por mayor número de peticiones HTTP).* |
| **Modo Desarrollador con Activos de Prueba** | **`?debug=tests`** *(o **`?debug=assets,tests`**)* | Además de los activos sin minificar, carga los **activos de test del frontend** (tours automatizados y suites de pruebas JS). | Ejecución y depuración de *tours* y tests automáticos de interfaz. |

### 2.3 `customer_rank` y `supplier_rank` en `res.partner`
- **Evolución histórica:** hasta Odoo 12 existían los campos booleanos `customer` y `supplier` en `res.partner`. **Desde Odoo 13 (vigente en 17, 18 y 19)** fueron sustituidos por dos campos enteros (`fields.Integer`): **`customer_rank`** y **`supplier_rank`**.
- **Módulo propietario:** ambos campos se declaran en el módulo **`account`** (no en `base`). Si un módulo personalizado filtra o lee `customer_rank` / `supplier_rank`, debe incluir `'account'` en el array `depends` de su `__manifest__.py` para evitar el error `Unknown field res.partner.customer_rank`.
- **Comportamiento automático:**
  - Al crear un contacto desde el menú *Clientes*, Odoo pasa un contexto que inicializa `customer_rank = 1` (y análogamente `supplier_rank = 1` desde *Proveedores*).
  - Cada vez que se contabiliza una factura de cliente o de proveedor (`account.move`), Odoo incrementa automáticamente el rango correspondiente, reflejando también la relevancia/volumen de relación comercial para ordenar sugerencias en búsquedas.
  - **Regla de filtrado estándar en dominios:**
    - Clientes: `[('customer_rank', '>', 0)]`
    - Proveedores: `[('supplier_rank', '>', 0)]`

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/17.0/es/applications/general/users.html
  - https://www.odoo.com/documentation/19.0/applications/general/users/access_rights.html
  - https://www.odoo.com/documentation/19.0/applications/general/developer_mode.html
  - https://www.odoo.com/documentation/19.0/developer/reference/backend/security.html
  - https://github.com/odoo/odoo/blob/18.0/addons/account/models/partner.py

---

## 3. Gestión de Proyectos (`project`), Partes de Horas (`hr_timesheet`) y Vista Gantt / Planeación (Actividad RA3.3)

### 3.1 Modelos técnicos principales
- **`project.project`**: representa un proyecto (cliente, responsable, cuenta analítica asociada, etapas de tareas, configuración de hitos, dependencias y partes de horas).
- **`project.task`**: cada tarea o subtarea dentro de un proyecto (asignados, fechas planificadas `date_assign`/`planned_date_begin`/`date_deadline`, horas asignadas `allocated_hours`, hitos `milestone_id`, tareas bloqueantes `depend_on_ids`).
- **`account.analytic.line`**: modelo subyacente de los **partes de horas** (`hr_timesheet`). Cada registro de tiempo imputado por un empleado en una tarea (mediante cronómetro *Start/Stop*, cuadrícula semanal o entrada manual) se guarda como una **línea analítica** vinculada a la cuenta analítica del proyecto, lo que permite cruzar automáticamente **coste interno** (coste horario del empleado) frente a **ingresos facturados** en rentabilidad de proyectos.

### 3.2 Matiz crítico de ediciones: Vista Gantt (`web_gantt`) y Planeación (`planning`)
Según la matriz oficial de ediciones de Odoo (`odoo.com/page/editions`), existe una diferencia determinante para la **Actividad RA3.3 (Diagrama de Gantt)**:

| Capacidad / Módulo | Odoo Community Edition (CE) | Odoo Enterprise Edition (EE) |
| :--- | :--- | :--- |
| **Aplicación Proyectos (`project`)** | **Incluida** con vistas **Kanban, Lista, Calendario y Gráfico**. | **Incluida** + **vista Gantt nativa (`web_gantt`)**, dependencias visuales con flechas, hitos en línea temporal y gestión avanzada de rentabilidad. |
| **Vista Gantt nativa (`web_gantt`)** | **NO incluida** (requiere módulos de terceros / OCA). | **Exclusiva de Enterprise**. |
| **Aplicación Planeación (`planning`)** | **NO incluida**. | **Exclusiva de Enterprise** (planificación de turnos, asignación de recursos por rol/proyecto sobre interfaz Gantt). |
| **Partes de Horas (`hr_timesheet`)** | Módulo base de imputación en tareas disponible en CE (`hr_timesheet`). | Añade la app completa de **Partes de Horas** (`timesheet_grid`: cuadrícula semanal, validación de responsables, temporizador móvil/escritorio y facturación avanzada). |
| **Servicio de Asistencia (`helpdesk`)** | **NO incluida** (alternativa OCA `helpdesk_mgmt`). | **Exclusiva de Enterprise** (tickets, SLAs, Centro de Ayuda). |
| **Hojas de Cálculo / Tableros BI** | `spreadsheet_dashboard` base (solo lectura de tableros predefinidos) / Edición requiere **OCA `spreadsheet_oca`**. | **Odoo Spreadsheet (`spreadsheet_edition` / `documents_spreadsheet`)** nativo completo para crear/editar pivotes, fórmulas vivas y dashboards personalizados. |

> **Conclusión didáctica para RA3.3:** El diagrama de Gantt nativo de Odoo que se practica en clase está disponible porque el entorno educativo utiliza **Odoo Online / Odoo Education (Enterprise)**. En un despliegue on-premise Community puro, esa pestaña Gantt no existe de serie.

### 3.3 Dependencias, Hitos, Jornada Laboral (`resource.calendar`) y Facturación de Horas
1. **Dependencias entre tareas (*Task Dependencies*):**
   - Se activan por proyecto en *Proyecto → (⋮) Ajustes → Gestión de tareas → Dependencias de tareas*.
   - Se configuran en la pestaña **Bloqueada por** (*Blocked by*) de la ficha de tarea o directamente en la **vista Gantt** arrastrando un conector desde la tarea predecesora hasta la sucesora (se dibuja una flecha).
   - **Control automático:** la tarea sucesora adquiere estado **En espera** (*Waiting*) y Odoo impide pasarla a *En progreso* hasta que todas sus predecesoras estén *Aprobadas*, *Hechas* o *Canceladas*.
2. **Hitos (*Milestones*):**
   - Activados en *Ajustes del proyecto → Hitos*. Permiten definir entregables clave con fecha límite y vincularles tareas.
   - En la vista Gantt se representan como **líneas verticales con un rombo** en su fecha límite. Cuando todas las tareas asociadas se completan o cancelan, Odoo marca el hito como **Alcanzado** (*Reached*).
3. **Jornada laboral (`resource.calendar`):**
   - Define el horario de trabajo estándar de empleados y proyectos (por ejemplo, **L–V de 8:00 a 16:00**, 8 h/día, 40 h/semana).
   - Interactúa con ausencias y festivos (`resource.calendar.leaves`) para calcular la **capacidad real** en la vista Gantt/Planeación y validar límites máximos de imputación diaria/semanal en partes de horas.
4. **Modelos de facturación de servicios con proyectos y partes de horas:**
   - **Precio fijo / Prepago (*Prepaid / Fixed Price*):** se factura el importe acordado en el Pedido de Venta independientemente de las horas reales invertidas (los partes de horas miden la desviación de margen interno).
   - **Basado en partes de horas (*Based on Timesheets* / *Time & Materials*):** la cantidad entregada del Pedido de Venta se actualiza automáticamente con las horas registradas (y validadas, si se configura) en `account.analytic.line`, facturando exactamente el tiempo real trabajado.
   - **Basado en hitos (*Based on Milestones*):** la facturación se desbloquea progresivamente conforme se marcan hitos como *Alcanzados*.
5. **Novedad en Odoo 19:**
   - Permite crear proyectos a partir de **plantillas de proyecto** con planificación automática de fechas de todas sus tareas, y asignar **plantillas de tareas** específicas a productos de servicio para generarlas automáticamente al confirmar un Pedido de Venta.

- **Fuentes oficiales:**
  - https://www.odoo.com/page/editions
  - https://www.odoo.com/documentation/19.0/applications/services/project.html
  - https://www.odoo.com/documentation/19.0/applications/services/project/tasks/dependencies.html
  - https://www.odoo.com/documentation/19.0/applications/services/project/tasks/timesheet.html
  - https://www.odoo.com/documentation/19.0/applications/services/timesheets.html
  - https://www.odoo.com/documentation/19.0/applications/sales/sales/invoicing/time_materials.html
  - https://www.odoo.com/odoo-19-release-notes

---

## 4. Reglas de Reabastecimiento (`stock.warehouse.orderpoint`), Regla `0/0/1` vs MTO, Unidades de Medida y Control 3 Vías

### 4.1 Regla de Reabastecimiento `0/0/1` frente a la ruta MTO (*Make to Order*)
Las reglas de reabastecimiento (`stock.warehouse.orderpoint`) vigilan el **stock previsto** (*Forecasted Quantity* = Stock en mano + Entradas previstas − Salidas previstas) por producto y ubicación.

#### Ejemplo numérico verificado: Stock actual en mano = `3 u.` | Pedido de Venta (SO) = `10 u.`
- **Con Regla `0/0/1` (`Min = 0`, `Max = 0`, `Múltiplo = 1`):**
  1. Al confirmar el SO de `10 u.`, el stock previsto pasa de `3` a **`-7`** (`3 − 10 = -7`).
  2. Como `-7 < Min (0)`, la regla se dispara para devolver el stock previsto a `Max (0)`, con múltiplos de `1`.
  3. **Resultado:** Odoo genera un Pedido de Compra (o de Fabricación) por **exactamente `7 unidades`** (solo el déficit real).
  4. Las 7 unidades que entren irán al stock general **sin quedar reservadas en exclusiva** para el SO que las disparó, y el PO no mostrará enlace directo por botón inteligente con el SO.
- **Con Ruta MTO (*Replenish on Order*):**
  1. Al confirmar el SO de `10 u.`, la ruta MTO **ignora el stock disponible en almacén** (las 3 u. existentes).
  2. **Resultado:** Odoo genera automáticamente un PO (o MO) por las **`10 unidades completas`**.
  3. Las 10 unidades quedan **vinculadas mediante botón inteligente** y **reservadas automáticamente** para ese SO concreto (no pueden destinarse a otro pedido sin cancelar/desvincular la reserva).
  4. *Nota obligatoria Odoo 18/19:* la ruta MTO viene **archivada por defecto**; para usarla hay que activar *Rutas multietapa* en *Inventario → Ajustes* y desarchivarla manualmente en *Inventario → Configuración → Rutas* (filtro *Archivado*).

#### Tabla comparativa de estrategias de abastecimiento en Odoo

| Criterio | MTS clásico (`Min > 0, Max > Min`) | Regla `0/0/1` (`Min=0, Max=0, Mult=1`) | Ruta MTO (*Replenish on Order*) |
| :--- | :--- | :--- | :--- |
| **Stock habitual en almacén** | Mantiene stock de seguridad (`≥ Min`). | Cero (`0`) salvo sobrantes/devoluciones. | Cero (`0`) para el pedido; ignora stock previo. |
| **Cálculo si hay `3 u.` y piden `10 u.`** | Pide `Max − (-7)` redondeado al múltiplo. | Pide **`7 u.`** (solo el déficit exacto). | Pide **`10 u.`** (la demanda completa del SO). |
| **Reserva automática al SO origen** | No (entra a stock libre). | **No** (puede asignarse a otro pedido prioritario). | **Sí** (reserva exclusiva al SO origen). |
| **Trazabilidad directa (botón inteligente SO ↔ PO/MO)** | No. | **No**. | **Sí** (enlace bidireccional directo). |
| **Caso de uso óptimo** | Productos de alta rotación. | Productos bajo demanda que pueden aprovechar devoluciones/restos en stock y flexibilidad en compras consolidadas. | Productos a medida, configurados o de alto valor dedicados a un cliente específico. |

### 4.2 Unidades de Medida (UdM) y unificación arquitectónica en Odoo 19
Las **Unidades de Medida** permiten comprar, almacenar y vender un mismo producto en unidades distintas manteniendo conversiones exactas en inventario y valoración.
- **Ejemplo clásico de cableado / ferretería:** comprar cable de red al proveedor en **Bobinas de 305 m** (*Purchase UoM / Packaging*), gestionar el inventario y vender al cliente por **metros (m)**. Al recibir 1 bobina en almacén, Odoo da entrada automáticamente a `305 m` en stock (y convierte el coste unitario al metro).
- **Cambio arquitectónico crítico entre Odoo 17/18 y Odoo 19:**
  - **Odoo 17 y 18:** las unidades se agrupan en **Categorías de UdM (`uom.category`)** (Longitud, Peso, Volumen, Unidades…), donde cada categoría debe tener exactamente una *Unidad de referencia* y el resto se definen como *Más grande* o *Más pequeña* con un ratio.
  - **Odoo 19:** **se elimina el modelo `uom.category`** y se unifican **Unidades de Medida y Embalajes (*Units of Measure & Packagings*)** dentro de `uom.uom` mediante relaciones directas (**`relative_uom_id`** y **`relative_factor`**). Se activa en *Inventario → Configuración → Ajustes → Unidades de medida y embalajes*, elimina el clásico error de validación de categoría única y permite además seleccionar embalajes/UdM directamente en eCommerce y catálogo.

### 4.3 Asignación de 3 vías (*3-Way Matching*) en Compras
Mecanismo de control interno financiero-logístico para evitar pagar facturas de proveedores por mercancía no pedida o no recibida.
- **Activación y prerrequisitos:**
  1. Activar **Asignación de 3 vías** (*3-way matching*) en *Compras → Configuración → Ajustes → Facturación*.
  2. Configurar la política de control de facturas del producto en **Sobre cantidades recibidas** (*On received quantities*) en la pestaña *Compras* de la ficha del producto.
- **Cotejo automático de los 3 documentos:**
  1. **Pedido de Compra (PO)** — qué se pidió y a qué precio.
  2. **Albarán de Recepción (`stock.picking`)** — qué cantidad llegó físicamente al almacén (convertida automáticamente a la UdM base si se compró en otra unidad/embalaje).
  3. **Factura de Proveedor (`account.move`, tipo `in_invoice`)** — qué cantidad e importe está cobrando el proveedor.
- **Campo `¿Debe pagarse?` (*Should Be Paid*, pestaña *Otra información* de la factura):**
  - **`Sí` (*Yes*):** las cantidades facturadas coinciden con las recibidas (y pedidas) → factura aprobada para pago.
  - **`No` (*No*):** la mercancía aún no se ha recibido (o la factura supera lo pendiente de forma inválida) → retener pago.
  - **`Excepción` (*Exception*):** existe discrepancia entre pedido, recepción y factura (p. ej., se facturan más unidades de las recibidas o hay variación manual no reconciliada) → requiere revisión humana antes de autorizar el pago.

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/reordering_rules.html
  - https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/reordering_rules.html
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/mto.html
  - https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/inventory/product_management/configure/uom.html
  - https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/purchase/manage_deals/control_bills.html

---

## 5. Consultas, Informes QWeb/Spreadsheet, Monitorización, Incidencias y ETL / BI (UD3)

### 5.1 Consultas en Odoo (ORM / PostgreSQL) e Informes (QWeb PDF vs Spreadsheets)

#### A. Consultas en el ORM de Odoo: Dominios y `_read_group()`
- **Dominios:** listas de tuplas `(campo, operador, valor)` combinadas con operadores lógicos en **notación polaca prefija** (`&` por defecto, `|` para OR, `!` para NOT). Ejemplo: `['&', ('customer_rank', '>', 0), '|', ('country_id.code', '=', 'ES'), ('is_company', '=', True)]`.
- **Agregación eficiente con `_read_group()` (sustituto moderno de `read_group()` en Odoo 17–19):**
  - Delega `WHERE`, `GROUP BY`, `HAVING` y funciones agregadas directamente al motor **PostgreSQL**, evitando traer miles de registros a Python (anti-patrón N+1).
  - A diferencia del antiguo `read_group()` (que devolvía diccionarios con pares `(id, display_name)`), **`_read_group()`** devuelve una lista de **tuplas con recordsets reales** y valores agregados:
    ```python
    groups = self.env['sale.order']._read_group(
        domain=[('state', '=', 'sale')],
        groupby=['partner_id', 'date_order:month'],
        aggregates=['amount_total:sum', 'id:count'],
        having=[('amount_total:sum', '>', 1000)],
        order='amount_total:sum desc',
    )
    for partner, month, total, count in groups:
        ...
    ```

#### B. Consultas SQL directas y optimización en PostgreSQL (`EXPLAIN ANALYZE`)
Para consultas analíticas complejas o diagnóstico de cuellos de botella en tablas masivas de Odoo (`account_move_line`, `stock_move`, `mail_message`):
```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT partner_id, SUM(amount_total)
FROM sale_order
WHERE state = 'sale' AND date_order >= '2026-01-01'
GROUP BY partner_id;
```
- **`ANALYZE`:** ejecuta realmente la consulta y compara filas estimadas (*rows*) vs reales (*actual rows*) y tiempos en ms. *(En consultas de escritura `UPDATE`/`DELETE`, envolver siempre en `BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;`).*
- **`BUFFERS`** *(activo por defecto junto a `EXPLAIN ANALYZE` desde **PostgreSQL 18**)*: muestra tráfico de bloques de 8 KB:
  - `shared hit`: bloques leídos desde caché RAM (*shared buffers*, rápido).
  - `shared read`: bloques leídos desde disco/SO (alto volumen sugiere índice faltante o RAM insuficiente).
- **Lectura de nodos de acceso con índices:**
  - `Seq Scan`: lectura secuencial completa de tabla (normal en tablas pequeñas o filtros poco selectivos; problema en tablas grandes con filtros selectivos).
  - `Index Scan`: recorre el árbol B-Tree del índice y luego busca cada fila en el *heap* de la tabla.
  - `Index Only Scan`: responde completamente desde el índice sin tocar la tabla (máxima eficiencia cuando todas las columnas necesarias están cubiertas por el índice).
  - `Bitmap Index Scan` + `Bitmap Heap Scan`: construye un mapa de bits de páginas coincidentes y las lee en orden físico para reducir E/S aleatoria en volúmenes intermedios.

#### C. Informes QWeb PDF vs Odoo Spreadsheets / Dashboards
| Aspecto | Informes QWeb PDF (`ir.actions.report`) | Odoo Spreadsheets y Dashboards |
| :--- | :--- | :--- |
| **Propósito principal** | Documentos formales imprimibles / legales (facturas, albaranes, pedidos, nóminas, certificados). | Análisis interactivo en vivo, cuadros de mando directivos (KPIs), tablas dinámicas y reporting financiero dinámico. |
| **Tecnología** | Acción `ir.actions.report` (`report_type='qweb-pdf'`) + plantilla HTML/QWeb (`<template>`, `<t t-call="web.external_layout">`) compilada a PDF mediante **`wkhtmltopdf`**. Variables inyectadas: `docs`, `doc_ids`, `doc_model`, `user`, `res_company`, `time`, `context_timestamp`. | Motor **`o-spreadsheet`** conectado en vivo a Odoo mediante fórmulas nativas (`ODOO.PIVOT`, `ODOO.LIST`, `ODOO.BALANCE`, `ODOO.CREDIT`), tablas dinámicas, gráficos y filtros globales. |
| **Disponibilidad por edición** | **Community y Enterprise** (core de Odoo). | **Enterprise** (`spreadsheet_edition` / `documents_spreadsheet` / `spreadsheet_dashboard` completo). En **Community**: visor base de tableros + ecosistema open-source **`OCA/spreadsheet`** (`spreadsheet_oca` y `spreadsheet_dashboard_oca`). |

### 5.2 Monitorización, Perfilado y Rendimiento
1. **Trazado SQL por CLI (`--log-sql`):**
   - Ejecutar `odoo-bin --log-sql -d <db>` (equivalente a `--log-handler=odoo.sql_db:DEBUG` o `log_handler = odoo.sql_db:DEBUG` en `odoo.conf`).
   - Muestra todas las sentencias SQL ejecutadas; debe limitarse a desarrollo, staging o ventanas cortas de diagnóstico porque degrada el rendimiento y llena rápidamente los ficheros de log.
2. **Odoo Profiler (`ir.profile` / `odoo.tools.profiler`):**
   - Integrado en **Modo Desarrollador**: se habilita en *Ajustes → Ajustes generales → Rendimiento → Habilitar perfilado hasta* (o desde el menú del escarabajo) y también programáticamente con `with Profiler(...):`.
   - Utiliza **3 colectores principales**:
     - `sql`: registra cada consulta SQL con su *stack trace* de Python (ideal para detectar consultas N+1).
     - `periodic` / `sync`: muestrea periódicamente la pila de ejecución para detectar cuellos de botella en CPU/Python.
     - `qweb`: mide tiempo y consultas originadas por directivas de renderizado QWeb.
   - Los registros se guardan en el modelo **`ir.profile`** (*Ajustes → Técnico → Rendimiento → Perfilado*) y se visualizan directamente como **flamegraphs interactivos con Speedscope**.
3. **Observabilidad de infraestructura y base de datos: Prometheus + Grafana:**
   - **Prometheus:** sistema open-source de monitorización y alertas basado en series temporales numéricas y **modelo *pull* (*scraping*)**: consulta periódicamente (`scrape_interval`) endpoints HTTP `/metrics` de sus *targets*.
   - **Exporters oficiales clave para un ERP Odoo:**
     - **`postgres_exporter`** (`github.com/prometheus-community/postgres_exporter`): expone salud (`pg_up`), conexiones activas/inactivas, *deadlocks*, tasa de aciertos en caché (*cache hit ratio*), tamaño de BD, *bloat* y consultas personalizadas.
     - **`node_exporter`**: expone CPU, RAM, latencia de disco I/O y tráfico de red del servidor Linux.
   - **Grafana:** capa de visualización y alertas conectada a Prometheus como *data source* mediante consultas **PromQL** para construir paneles unificados de salud del ERP y alertas proactivas (Slack/email/PagerDuty).
4. **Actualización sobre SAP Solution Manager → SAP Cloud ALM:**
   - En entornos SAP corporativos, **SAP Solution Manager 7.2** alcanza el **fin de mantenimiento estándar (*End of Mainstream Maintenance*) el 31 de diciembre de 2027** (mantenimiento extendido opcional hasta 2030 únicamente para clientes con mantenimiento extendido de SAP Business Suite 7 y sin cubrir operaciones de aplicaciones/código personalizado desde enero de 2028).
   - **SAP Cloud ALM** es la plataforma estratégica oficial de SAP para monitorización, gestión del ciclo de vida y operaciones en arquitecturas cloud e híbridas.

### 5.3 Gestión de Incidencias (ITIL 4, Odoo Helpdesk, Jira Service Management y GLPI)
- **Clasificación operativa estándar en un ERP:**
  1. **Funcionales:** discrepancias en reglas de negocio, configuración de impuestos, flujos de compras/ventas, rutas de inventario o permisos RBAC mal asignados.
  2. **Técnicas:** caídas de servicio (`odoo.service` / PostgreSQL), errores 500 / *tracebacks* Python, bloqueos SQL, degradación de rendimiento, fallos en cron o APIs externas.
  3. **De usuario:** dudas de uso, olvido de credenciales, errores de introducción de datos o necesidad de formación.
- **Flujo de gestión en 4 fases (alineado con ITIL 4):**
  1. **Registro y clasificación:** captura multicanal (portal, correo, formulario), asignación de categoría, prioridad/impacto y activación del reloj **SLA**.
  2. **Diagnóstico y escalado:** soporte Nivel 1 (funcional/usuario) y escalado a Nivel 2/3 (técnico/desarrollo/DBA) si requiere parche o análisis con Profiler/logs.
  3. **Resolución y verificación:** aplicación de solución o *workaround* temporal y confirmación con el usuario afectado.
  4. **Cierre y documentación:** cierre formal del ticket, verificación de cumplimiento SLA y publicación del procedimiento en la **Base de Conocimiento (KB)** para prevenir recurrencias.
- **Herramientas de referencia:**
  - **Odoo Helpdesk** *(Enterprise; en Community: OCA `helpdesk_mgmt`)*: pipeline Kanban por etapas, **Políticas SLA** configurables por equipo/prioridad/etiqueta con etapa objetivo y pausa automática en estados de espera (*Waiting for Customer*), más integración con el **Centro de Ayuda / Knowledge**.
  - **GLPI** (open-source muy extendido en pymes y administración española: ITSM + inventario CMDB de activos TI).
  - **Jira Service Management** (ecosistema Atlassian, enfoque DevOps/ITSM con escalado directo a incidencias de desarrollo en Jira).

### 5.4 ETL vs ELT, Data Warehouse, Business Intelligence (BI) y `ir.cron`

#### A. ETL vs ELT y Data Warehouse
| Característica | ETL (*Extract, Transform, Load*) | ELT (*Extract, Load, Transform*) |
| :--- | :--- | :--- |
| **Orden de operaciones** | Extrae de fuentes → **Transforma en un servidor intermedio** (*staging*) → Carga datos ya limpios en el destino. | Extrae de fuentes → **Carga datos en bruto directamente** al destino → **Transforma dentro del motor analítico** destino. |
| **Arquitectura típica** | Data Warehouses tradicionales / SMP (ej. SQL Server + SSIS, Pentaho/Hop, Talend). | *Modern Data Warehouses* y *Lakehouses* cloud con procesamiento masivamente paralelo (MPP) y cómputo elástico (ej. **Microsoft Fabric / Azure Synapse**, BigQuery, Snowflake). |
| **Ventaja clave** | Cumplimiento estricto de privacidad antes de cargar (anonimización previa) y esquemas rígidos estables. | Mayor velocidad de ingesta, preservación del dato crudo (*raw / bronze*) para reprocesar y aprovechamiento del escalado paralelo (SQL/Spark). |
| **Relación con ERP (Odoo)** | Exportar tablas operacionales (OLTP) de PostgreSQL, limpiar/desnormalizar y cargar un modelo en estrella (OLAP) separado para no penalizar el ERP en vivo. | Ingestar réplica de lectura de PostgreSQL/API en OneLake/Data Lake y transformar con dbt/SQL/Spark hacia capas *Silver* y *Gold*. |

#### B. Mapa actualizado de herramientas de BI y automatización / integración
- **Business Intelligence (BI):**
  - **Microsoft Power BI:** herramienta de visualización y modelado semántico (con **Power Query** para ETL de autoservicio y modos *Import*, *DirectQuery* y **DirectLake** sobre Microsoft Fabric).
  - **Tableau** (Salesforce) y **Qlik** (Qlik Sense): plataformas líderes de analítica visual y exploración asociativa.
  - **Looker Studio / Data Studio (Google):** herramienta gratuita/cloud de dashboards e informes de Google. *(Historial oficial importante: nació como **Google Data Studio**, fue renombrada a **Looker Studio** en **octubre de 2022**, y en **abril de 2026** Google revirtió el nombre comercial a **Data Studio** para diferenciarla de la plataforma empresarial Looker).*
- **Integración y automatización visual (iPaaS / No-Code / Orquestadores):**
  - **Make** *(antes **Integromat**, renombrado oficialmente en **febrero de 2022** bajo Celonis)*: plataforma visual de escenarios e integraciones API/webhook.
  - **n8n** (open-source / self-hosted, muy popular junto a Odoo) y **Zapier**.
  - **Azure Data Factory / Microsoft Fabric Data Factory** y **Apache Airflow** (orquestación de pipelines de datos empresariales).

#### C. Acciones Planificadas en Odoo (`ir.cron` / Odoo Scheduler)
El planificador interno de Odoo (`ir.cron`, visible en *Ajustes → Técnico → Automatización → Acciones planificadas*) permite automatizar tareas periódicas internas (cálculo de KPIs con `_read_group()`, sincronización con APIs externas, limpieza de logs o generación de informes).
- **Cambio crítico en Odoo 18 y 19:** los antiguos campos **`numbercall`** y **`doall`** fueron **eliminados** del modelo `ir.cron`. Incluirlos en XML provoca un error de validación al instalar/actualizar módulos. Las acciones planificadas ahora corren de forma continua según su intervalo mientras `active = True` (si se necesita detener tras *N* ejecuciones, debe controlarse en Python poniendo `active = False`).

```xml
<!-- Definición válida de ir.cron en Odoo 18 y 19 (sin numbercall ni doall) -->
<odoo>
    <record id="ir_cron_sync_bi_metrics" model="ir.cron">
        <field name="name">BI: Consolidar métricas diarias de ventas</field>
        <field name="model_id" ref="sale.model_sale_order"/>
        <field name="state">code</field>
        <field name="code">model._cron_consolidate_daily_sales()</field>
        <field name="interval_number">1</field>
        <field name="interval_type">days</field>
        <field name="active" eval="True"/>
    </record>
</odoo>
```

---

## 6. Síntesis Arquitectónica: Escenario Scale-Up Odoo 19 (Hilo Conductor RA-3)

En un escenario empresarial real de crecimiento (*Scale-Up*) sobre **Odoo 19**, todas las piezas de RA-3 encajan como una arquitectura coherente:
1. **Capa de operación multicanal y seguridad:** tiendas físicas operando con **TPV PWA sobre IndexedDB** (resiliente a cortes breves de red, cierre diario con arqueo y asientos automáticos en `account.move`), permisos estrictos en dos capas (`ir.model.access` + `ir.rule` + control multi-empleado por PIN/badge) y contactos segmentados por `customer_rank` / `supplier_rank`.
2. **Capa de servicios y logística precisa:** proyectos de implantación/consultoría gestionados con **dependencias, hitos y vista Gantt (Enterprise)** acotados a `resource.calendar` (L–V 8:00–16:00) y facturados por `account.analytic.line`; compras con **UdM/embalajes unificados (Odoo 19)**, **Control de 3 vías** sobre cantidades recibidas y estrategia híbrida **Regla `0/0/1`** (material estándar con aprovechamiento de stock) frente a **MTO** (pedidos dedicados a proyecto).
3. **Capa de analítica, observabilidad y soporte:** consultas ORM optimizadas con **`_read_group()`**, validación SQL con **`EXPLAIN (ANALYZE, BUFFERS)`**, diagnóstico de incidencias mediante **Odoo Profiler (`ir.profile`)** + **Prometheus (`postgres_exporter`) + Grafana**, soporte estructurado ITIL con **SLAs y Base de Conocimiento**, y pipelines **ELT / Make / Power BI** alimentados desde réplica de lectura sin sobrecargar el PostgreSQL transaccional.

---

## 7. Índice Consolidado de Fuentes Primarias Oficiales

### Punto de Venta (TPV / PoS)
- Odoo 17.0 (ES) · Punto de Venta: https://www.odoo.com/documentation/17.0/es/applications/sales/point_of_sale.html
- Odoo 18.0 · Point of Sale: https://www.odoo.com/documentation/18.0/applications/sales/point_of_sale.html
- Odoo 18.0 · Multi-employee login (PIN / Badge): https://www.odoo.com/documentation/18.0/applications/sales/point_of_sale/employee_login.html
- Odoo 19.0 · Point of Sale & Configuration:
  - https://www.odoo.com/documentation/19.0/applications/sales/point_of_sale.html
  - https://www.odoo.com/documentation/19.0/applications/sales/point_of_sale/configuration.html
- Odoo 19.0 · Release Notes: https://www.odoo.com/odoo-19-release-notes

### Usuarios, RBAC, Modo Desarrollador y `res.partner`
- Odoo 17.0 (ES) · Usuarios: https://www.odoo.com/documentation/17.0/es/applications/general/users.html
- Odoo 19.0 · Access Rights (`ir.model.access` / `ir.rule`): https://www.odoo.com/documentation/19.0/applications/general/users/access_rights.html
- Odoo 19.0 · Security Reference (Developer): https://www.odoo.com/documentation/19.0/developer/reference/backend/security.html
- Odoo 19.0 · Developer Mode (`debug`, `assets`, `tests`): https://www.odoo.com/documentation/19.0/applications/general/developer_mode.html
- Código fuente `account` (`customer_rank` / `supplier_rank` en `res.partner`): https://github.com/odoo/odoo/blob/18.0/addons/account/models/partner.py

### Proyectos, Partes de Horas, Gantt y Comparativa de Ediciones
- Matriz oficial Community vs Enterprise: https://www.odoo.com/page/editions
- Odoo 19.0 · Project, Dependencies & Timesheets:
  - https://www.odoo.com/documentation/19.0/applications/services/project.html
  - https://www.odoo.com/documentation/19.0/applications/services/project/tasks/dependencies.html
  - https://www.odoo.com/documentation/19.0/applications/services/project/tasks/timesheet.html
  - https://www.odoo.com/documentation/19.0/applications/services/timesheets.html
  - https://www.odoo.com/documentation/19.0/applications/sales/sales/invoicing/time_materials.html

### Reglas de Reabastecimiento, MTO, Unidades de Medida y Control 3 Vías
- Odoo 18.0 / 19.0 · Reordering Rules (`0/0/1` vs MTO):
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/reordering_rules.html
  - https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/reordering_rules.html
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/mto.html
- Odoo 19.0 · Units of Measure & Packagings: https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/inventory/product_management/configure/uom.html
- Odoo 19.0 · Purchase Bill Control & 3-Way Matching: https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/purchase/manage_deals/control_bills.html

### Consultas ORM/SQL, Informes QWeb/Spreadsheet, Monitorización, Incidencias y ETL/BI
- Odoo 19.0 · ORM API (`_read_group`, dominios): https://www.odoo.com/documentation/19.0/developer/reference/backend/orm.html
- Odoo 19.0 · QWeb PDF Reports: https://www.odoo.com/documentation/19.0/developer/reference/backend/reports.html
- Odoo 19.0 · Spreadsheet & Dashboards:
  - https://www.odoo.com/documentation/19.0/applications/productivity/spreadsheet.html
  - https://www.odoo.com/documentation/19.0/applications/productivity/dashboard.html
- OCA Community Spreadsheet (`spreadsheet_oca`, `spreadsheet_dashboard_oca`): https://github.com/OCA/spreadsheet
- Odoo 19.0 · Performance & Profiling (`ir.profile`, `--log-sql`): https://www.odoo.com/documentation/19.0/developer/reference/backend/performance.html
- Odoo 19.0 · Helpdesk (SLAs, Stages, Help Center): https://www.odoo.com/documentation/19.0/applications/services/helpdesk.html
- PostgreSQL · Using `EXPLAIN` (`ANALYZE`, `BUFFERS`): https://www.postgresql.org/docs/current/using-explain.html
- Prometheus · Overview & Architecture: https://prometheus.io/docs/introduction/overview/
- Prometheus Community · `postgres_exporter`: https://github.com/prometheus-community/postgres_exporter
- Grafana · Prometheus Data Source: https://grafana.com/docs/grafana/latest/datasources/prometheus/
- SAP Support · SAP Solution Manager 7.2 Mainstream Maintenance (2027) & Transition to SAP Cloud ALM: https://support.sap.com/en/alm/solution-manager.html
- Microsoft Learn · ETL vs ELT, Modern Data Warehouse & Power BI: https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/etl
- Google Cloud · Looker Studio / Data Studio Documentation: https://cloud.google.com/looker-studio
- Make (antes Integromat) · Plataforma oficial: https://www.make.com/
