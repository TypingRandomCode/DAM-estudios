# Investigación Primaria · SGE RA-2 (Implantación Linux/systemd, RRHH, Ausencias, Automatizaciones, Nóminas PGC, Calendario y Ciclo ERP en Odoo 18/19)

Notas técnicas, funcionales y contables verificadas exclusivamente contra **fuentes primarias oficiales** (`odoo.com/documentation/18.0`, `odoo.com/documentation/19.0`, `github.com/odoo/odoo`, `freedesktop.org`, `boe.es`, `github.com/OCA/payroll`) para verificar, actualizar y enriquecer la guía de estudio de **Sistemas de Gestión Empresarial (SGE) · RA-2 (2.º DAM)**.

---

## 0. Correcciones Críticas Respecto a los Apuntes Antiguos (Odoo 13 / Ecuador)

| Punto en apuntes antiguos (Odoo 13 / capturas de clase) | Realidad verificada en Odoo 18/19 y normativa vigente | Impacto en SGE · RA-2 |
| :--- | :--- | :--- |
| **`xmlrpc_port`, `longpolling_port`, `xmlrpcs_port`** en `odoo.conf` | **`http_port`** (`8069`) sustituye a `xmlrpc_port`; **`gevent_port`** (`8072`) sustituye a `longpolling_port` (obsoleto desde Odoo 16 con el paso de longpolling a **WebSockets** en `/websocket`); **`xmlrpcs_port`** fue eliminado (HTTPS se termina en un proxy inverso como Nginx/Caddy con `proxy_mode = True`). | Evita advertencias de deprecación (`DeprecationWarning`), fallos de chat/notificaciones en tiempo real y configuraciones inseguras en producción. |
| **`PermissionsStartOnly=true`** en unidades `systemd` | Directiva **obsoleta** en `systemd` moderno; sustituida por el **prefijo `+`** directamente en la línea concreta (p. ej., `ExecStartPre=+/bin/mkdir -p ...`). | Garantiza compatibilidad y buenas prácticas en Linux moderno (Debian 12 / Ubuntu 24.04). |
| **Contratos (`hr_contract`) y estados** | En **Odoo 18**, `hr_contract` sigue siendo módulo Community independiente (`draft`, `open`, `close`, `cancel`). En **Odoo 19**, `hr_contract` se fusiona dentro de `hr` y el modelo pasa a llamarse **`hr.version`** (versionado temporal del empleado). | Crítico al desarrollar o migrar código/prácticas entre Odoo 18 y Odoo 19. |
| **Módulos «gratuitos» de RRHH (`hr_appraisal`, `hr_payroll`)** | **`hr_appraisal` (Valoración)** y **`hr_payroll` (Nóminas)** son **exclusivos de Odoo Enterprise**. En Odoo Community existen `hr`, `hr_contract` (v18), `hr_skills`, `hr_recruitment`, `fleet` y `hr_holidays`; para nóminas en Community se usa **OCA `payroll`**. | Evita buscar módulos inexistentes en instalaciones Community locales y justifica el uso de OCA o Odoo Education. |
| **Sintaxis Jinja2 `${object...}`** en plantillas de correo (`mail.template`) y «Acciones automatizadas» | Desde **Odoo 15** se eliminó Jinja2/Mako: el cuerpo (`body_html`) usa **QWeb** (`<t t-out="object..."/>`) y los campos de texto inline (`email_to`, `subject`) usan **inline templates** con doble llave (`{{ object... }}`). El menú desde Odoo 17 se llama **Reglas de automatización** (*Automation Rules*, modelo `base.automation`). | Las plantillas escritas con `${...}` fallan o envían texto literal sin evaluar en Odoo 15–19. |
| **Cuentas contables de nómina de Ecuador** (capturas de clase: IESS, décimos) | En España rige el **Plan General de Contabilidad (RD 1514/2007)**: **Debe** `640` (Sueldos y salarios) + `642` (SS empresa); **Haber** `4751` (IRPF), `476` (SS acreedores), `465` (Remuneraciones pendientes) y `460` (Anticipos, si los hay). | Corrige la localización contable para que el asiento de nómina sea válido en empresas españolas. |
| **3 tipos de producto: Almacenable / Consumible / Servicio** | En **Odoo 18 y 19** se elimina `type='product'` en `product.template`. Los tipos pasan a ser **Bienes (`consu`)** + casilla **Rastrear inventario (`is_storable`)**, **Servicios (`service`)** y **Combo (`combo`)**. | Cambiar la lógica del Manual Básico: un almacenable hoy es `Bienes` + `Rastrear inventario = True`. |
| **Ruta MTO (Bajo Pedido) visible directamente** | En **Odoo 18/19**, la ruta **Reabastecer bajo pedido (MTO)** viene **archivada por defecto**; es obligatorio activar *Rutas multietapa* y **desarchivarla** manualmente en *Inventario → Configuración → Rutas*. | Evita el bloqueo típico del alumnado cuando no encuentra la casilla MTO en la ficha del producto. |
| **Integración externa solo por XML-RPC** | En Odoo 18 siguen activos **XML-RPC** (`/xmlrpc/2/*`) y **JSON-RPC** (`/jsonrpc`), pero en **Odoo 19** se introduce la nueva **External JSON-2 API** (`POST /json/2/<model>/<method>` con `Bearer <api-key>` y docs en `/doc`), marcando XML-RPC/JSON-RPC como *legacy*/deprecados. | Permite implementar la práctica DAM de integración externa con clientes modernos HTTP/JSON (Java, Kotlin, Python). |

---

## 1. Servicio Linux `systemd` y Configuración de `odoo.conf` (Odoo 18/19 vs Odoo 13)

### 1.1 Ubicación de unidades `systemd` y jerarquía de precedencia
Según la especificación oficial de `systemd.unit(5)`, los ficheros de unidad del sistema se buscan en un orden estricto de precedencia:

| Directorio | Prioridad | Propósito oficial | Regla de administración |
| :--- | :---: | :--- | :--- |
| **`/etc/systemd/system/`** | **1.ª (Máxima)** | Unidades creadas o personalizadas por el administrador local. | **Colocar aquí** los servicios propios (`odoo.service`) o *drop-ins* (`odoo.service.d/override.conf`). Sobrescribe a los directorios de proveedor. |
| **`/run/systemd/system/`** | 2.ª | Unidades volátiles generadas en tiempo de ejecución. | Se pierden al reiniciar el sistema. |
| **`/usr/lib/systemd/system/`** *(y symlink histórico `/lib/systemd/system/`)* | 3.ª (Mínima) | Unidades suministradas por paquetes del sistema operativo (`.deb` / `.rpm`). | **No editar nunca aquí**: una actualización del paquete `odoo` sobrescribirá los cambios. |

### 1.2 Archivo de servicio `odoo.service` oficial y gestión con `systemctl`
Unidad de referencia basada en `debian/odoo.service` de Odoo 18 y la guía oficial de despliegue on-premise (`/etc/systemd/system/odoo.service`):

```ini
[Unit]
Description=Odoo Open Source ERP and CRM
Documentation=https://www.odoo.com/documentation/18.0/
Requires=postgresql.service
After=network.target postgresql.service

[Service]
Type=simple
SyslogIdentifier=odoo
User=odoo
Group=odoo
# Si se instala con paquete oficial (.deb):
# ExecStart=/usr/bin/odoo --config=/etc/odoo/odoo.conf
# Si se despliega desde código fuente con entorno virtual Python:
ExecStart=/opt/odoo/venv/bin/python3 /opt/odoo/odoo-bin -c /etc/odoo/odoo.conf
StandardOutput=journal+syslog
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

- **Significado de directivas clave:**
  - `Requires=postgresql.service`: declara dependencia fuerte; si PostgreSQL falla o se detiene, el servicio depende de él.
  - `After=network.target postgresql.service`: ordena el arranque de Odoo **después** de tener red y PostgreSQL levantados (`Requires=` sin `After=` no garantiza el orden).
  - `Type=simple`: `systemd` considera el servicio activo inmediatamente tras lanzar `ExecStart` (Odoo se ejecuta en primer plano sin hacer `fork()`).
  - `User=odoo` / `Group=odoo`: ejecuta el proceso sin privilegios de `root` (principio de mínimo privilegio).
  - `WantedBy=multi-user.target`: habilita el arranque automático en el nivel multiusuario estándar al ejecutar `systemctl enable`.

- **Nota técnica sobre `PermissionsStartOnly=true` (obsoleto):**
  - En apuntes antiguos de Odoo 13 aparecía `PermissionsStartOnly=true` para que `ExecStartPre` pudiera ejecutarse como `root` (por ejemplo, creando `/var/run/odoo`) mientras `ExecStart` corría como `User=odoo`.
  - Según `systemd.service(5)`, **`PermissionsStartOnly=` está obsoleta (*deprecated*)**. El mecanismo oficial moderno consiste en anteponer el **prefijo `+`** únicamente al comando que necesite privilegios completos de `root`:
    ```ini
    [Service]
    User=odoo
    Group=odoo
    ExecStartPre=+/bin/mkdir -p /run/odoo
    ExecStartPre=+/bin/chown odoo:odoo /run/odoo
    ExecStart=/opt/odoo/venv/bin/python3 /opt/odoo/odoo-bin -c /etc/odoo/odoo.conf
    ```
  - Otros prefijos oficiales combinables en `ExecStart*`: **`-`** (ignora códigos de salida distintos de 0, p. ej. `ExecStartPre=-/bin/rm ...`), **`!`** y **`!!`** (elevación controlada con `RootUser=` / sin desactivar ciertos aislamientos).

- **Comandos de administración esenciales (`systemctl` y `journalctl`):**
  ```bash
  sudo systemctl daemon-reload       # Obligatorio tras crear o modificar cualquier .service
  sudo systemctl enable --now odoo   # Habilita en el arranque e inicia inmediatamente
  sudo systemctl start odoo          # Inicia el servicio
  sudo systemctl status odoo         # Verifica estado, PID, memoria y últimas líneas de log
  sudo systemctl restart odoo        # Reinicia (obligatorio tras cambiar odoo.conf o código Python)
  sudo journalctl -u odoo -f         # Sigue los logs en tiempo real desde systemd journal
  ```

### 1.3 Correcciones críticas en `odoo.conf` (Odoo 16–19 vs Odoo 13)

| Parámetro antiguo (Odoo 13) | Parámetro oficial (Odoo 16–19) | Valor por defecto / recomendado | Detalle técnico verificado |
| :--- | :--- | :--- | :--- |
| `xmlrpc_port` | **`http_port`** *(CLI: `-p` / `--http-port`)* | `8069` | Puerto TCP del servidor HTTP principal (web cliente, backend, RPC). `xmlrpc_port` se mantiene solo por compatibilidad heredada interna. |
| `longpolling_port` | **`gevent_port`** *(CLI: `--gevent-port`)* | `8072` | Desde **Odoo 16**, la comunicación en tiempo real (chat, bus, notificaciones) migró de *longpolling* a **WebSockets** sobre un worker `gevent`. Usar `longpolling_port` emite `DeprecationWarning`. |
| `xmlrpcs_port` / `xmlrpcs` | **Eliminado** | *(N/A — usar proxy inverso)* | Odoo no debe gestionar TLS directamente; el cifrado HTTPS (puerto `443`) se termina en **Nginx**, **Caddy** o **Apache** delante de Odoo. |
| `proxy_mode` *(omitido)* | **`proxy_mode = True`** | `False` (dev) / **`True` (prod)** | Activa los wrappers WSGI para confiar en cabeceras `X-Forwarded-For`, `X-Forwarded-Host` y `X-Forwarded-Proto` del proxy inverso. **No activar sin proxy inverso fiable delante.** |
| `list_db` *(por defecto `True`)* | **`list_db = False`** *(CLI: `--no-database-list`)* | `True` (dev) / **`False` (prod)** | Oculta y deshabilita públicamente el gestor web de bases de datos (`/web/database/manager`), medida crítica de seguridad en producción. |
| `dbfilter` | **`dbfilter`** *(CLI: `-f` / `--db-filter`)* | `^%h$` o `^odoo_prod$` | Expresión regular que filtra qué bases de datos son visibles/accesibles según el dominio de la petición (`%h` = hostname completo, `%d` = primer subdominio). Imprescindible para aislar instancias de *test* y *producción* en un mismo servidor. |
| `addons_path` | **`addons_path`** | Rutas separadas por comas | Orden de búsqueda de módulos: core de Odoo, enterprise (si aplica) y módulos propios/OCA (ej.: `/opt/odoo/addons,/opt/odoo/custom_addons`). |
| `logfile` | **`logfile`** | `/var/log/odoo/odoo-server.log` | Fichero de log de Odoo (con permisos del usuario `odoo`); si se omite bajo `systemd`, la salida estándar va a `journald`. |
| `workers` | **`workers`** | `0` (dev) / **`(2 × CPU) + 1`** (prod) | `0` usa modo multihilo (limitado por el GIL de Python). Valores `> 0` activan el modo multiproceso en producción y arrancan automáticamente el proceso `gevent` en `gevent_port` (`8072`). |
| `http_interface` | **`http_interface`** | `127.0.0.1` (detrás de Nginx) | Restringe la escucha a *localhost* para impedir accesos directos al puerto `8069`/`8072` saltándose el proxy HTTPS. |

#### Ejemplo de `odoo.conf` de producción (Odoo 18/19) y enrutamiento Nginx
```ini
[options]
admin_passwd = $pbkdf2-sha512$...hash_generado_por_odoo...
db_host = False
db_port = False
db_user = odoo
db_password = False

addons_path = /opt/odoo/odoo/addons,/opt/odoo/custom_addons
logfile = /var/log/odoo/odoo-server.log

# Red, WebSockets y Proxy Inverso
http_interface = 127.0.0.1
http_port = 8069
gevent_port = 8072
proxy_mode = True

# Seguridad y aislamiento de BD
list_db = False
dbfilter = ^%h$

# Multiproceso (ejemplo servidor 2 vCPU)
workers = 5
max_cron_threads = 1
```

En **Nginx**, el tráfico WebSocket (`/websocket`) debe dirigirse a `gevent_port` (`8072`) y el tráfico HTTP estándar (`/`) a `http_port` (`8069`):
```nginx
upstream odoo     { server 127.0.0.1:8069; }
upstream odoochat { server 127.0.0.1:8072; }

location /websocket {
    proxy_pass http://odoochat;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header X-Forwarded-Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
location / {
    proxy_pass http://odoo;
    proxy_set_header X-Forwarded-Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/administration/on_premise/deploy.html
  - https://www.odoo.com/documentation/19.0/administration/on_premise/deploy.html
  - https://www.odoo.com/documentation/18.0/developer/reference/cli.html
  - https://github.com/odoo/odoo/blob/18.0/odoo/tools/config.py
  - https://github.com/odoo/odoo/blob/18.0/debian/odoo.service
  - https://www.freedesktop.org/software/systemd/man/systemd.service.html
  - https://www.freedesktop.org/software/systemd/man/systemd.unit.html

---

## 2. Suite de Recursos Humanos en Odoo 18/19 (Modelos Técnicos y Community vs Enterprise)

### 2.1 Disponibilidad oficial: Odoo Community vs Odoo Enterprise

| Módulo funcional | Nombre técnico | Modelos principales | Community | Enterprise | Notas clave Odoo 18 vs 19 |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Empleados** | `hr` | `hr.employee`, `hr.department`, `hr.job` | **Sí** | **Sí** | Núcleo maestro del resto de apps RRHH. |
| **Contratos** | `hr_contract` *(v18)* → integrado en `hr` *(v19)* | `hr.contract` *(v18)* → **`hr.version`** *(v19)* | **Sí** | **Sí** | En Odoo 19 desaparece el módulo separado `hr_contract` y los contratos pasan a versiones temporales (`hr.version`). |
| **Habilidades / CV** | `hr_skills` | `hr.skill`, `hr.employee.skill`, `hr.resume.line` | **Sí** | **Sí** | Gestión de currículum, titulaciones, idiomas y niveles de competencia. |
| **Contratación** | `hr_recruitment` | `hr.applicant`, `hr.job`, `hr.recruitment.stage` | **Sí** | **Sí** | ATS completo con pipeline Kanban y conversión directa de candidato a empleado. |
| **Flota** | `fleet` | `fleet.vehicle`, `fleet.vehicle.model`, `fleet.vehicle.log.contract`, `fleet.vehicle.log.services`, `fleet.vehicle.odometer` | **Sí** | **Sí** | Gestión de vehículos, conductores, contratos de renting/seguros, mantenimiento y kilometraje. |
| **Ausencias (Time Off)** | `hr_holidays` | `hr.leave.type`, `hr.leave`, `hr.leave.allocation`, `hr.leave.accrual.plan` | **Sí** | **Sí** | Solicitudes, asignaciones, planes de devengo y aprobaciones. |
| **Valoración (Appraisals)** | `hr_appraisal` | `hr.appraisal`, `hr.appraisal.goal` | **No** | **Exclusivo** | Evaluaciones periódicas, encuestas/plantillas, objetivos y *feedback 360°*. |
| **Nóminas (Payroll)** | `hr_payroll` | `hr.payslip`, `hr.work.entry`, `hr.payroll.structure`, `hr.salary.rule` | **No** *(alternativa: OCA `payroll`)* | **Exclusivo** | Extraído de Community desde Odoo 13; incluye localizaciones fiscales/laborales oficiales en Enterprise. |

### 2.2 Empleados (`hr`), Contratos (`hr_contract` / `hr.version`) y Habilidades (`hr_skills`)
- **Relación técnica `hr.employee` ↔ `res.users` ↔ `res.partner`:**
  - `hr.employee` representa a una persona contratada en la empresa; **no necesita tener cuenta de usuario** para existir (p. ej., operarios de almacén o fábrica que no acceden al ERP, por lo que no consumen licencia Enterprise).
  - **`user_id`** (`Many2one` → `res.users`): vincula opcionalmente al empleado con su usuario interno del ERP (el cual a su vez delega en `res.partner` mediante `_inherits`).
  - **`work_contact_id`** (`Many2one` → `res.partner`): contacto laboral asociado al empleado (sincronizado automáticamente con el `partner_id` del usuario si existe). En Odoo 17–19 los datos privados del domicilio se almacenan en campos privados directos del propio empleado (`private_street`, `private_email`, etc.) con acceso restringido a oficiales de RRHH, sustituyendo el antiguo enlace público `address_home_id`.
- **Organigrama y jerarquía:**
  - **`parent_id`** (`Many2one` → `hr.employee`): responsable jerárquico directo (construye el organigrama interactivo de la ficha).
  - **`coach_id`** (`Many2one` → `hr.employee`): tutor/mentor funcional.
  - **`department_id`** (`Many2one` → `hr.department`, con su propio `manager_id`) y **`job_id`** (`Many2one` → `hr.job`).
- **Estados del contrato en Odoo 18 (`hr.contract`):**
  - El campo `state` (`fields.Selection`) gestiona el ciclo de vida del contrato con los 4 estados visibles en el tablero oficial de Odoo 18:
    1. **`draft`** (*Nuevo / New*): borrador inicial aún no vigente.
    2. **`open`** (*En proceso / Running*): contrato activo en vigor (requerido para generar entradas de trabajo y nóminas).
    3. **`close`** (*Vencido / Expired*): contrato finalizado al alcanzar su fecha fin.
    4. **`cancel`** (*Cancelado / Cancelled*): contrato anulado.
- **Evolución arquitectónica crítica en Odoo 19 (`hr.version`):**
  - En **Odoo 19**, Odoo eliminó el módulo independiente `hr_contract` y fusionó la gestión contractual dentro de `hr` mediante el modelo **`hr.version`** (*Employee Record*).
  - `hr.employee` delega en `hr.version` (`_inherits = {'hr.version': 'version_id'}`). Campos dependientes del tiempo como `department_id`, `job_id`, `wage` o el horario laboral pasan a gestionarse como **versiones fechadas** (línea temporal/historial), permitiendo programar ascensos o cambios salariales futuros que una acción planificada activa automáticamente en su fecha efectiva.

### 2.3 Contratación (`hr_recruitment`), Flota (`fleet`) y Valoración (`hr_appraisal`)
- **Contratación (`hr_recruitment`, Community y Enterprise):**
  - Flujo real en Odoo 18/19: crear puesto vacante (`hr.job`) → publicar oferta (opcionalmente en Sitio Web) → recibir/registrar candidaturas (`hr.applicant`) → avanzar al candidato por etapas Kanban (`hr.recruitment.stage`: Cualificación inicial, 1.ª entrevista, 2.ª entrevista, Propuesta de contrato, Contrato firmado) → generar propuesta/contrato y pulsar **Crear empleado** (crea el registro en `hr.employee` heredando datos y CV) o **Rechazar** (con motivo de rechazo y envío de plantilla de correo).
- **Flota (`fleet`, Community y Enterprise):**
  - Modelo central `fleet.vehicle` vinculado al conductor (`driver_id` → `res.partner` / empleado). Registra matrícula, modelo (`fleet.vehicle.model`), lecturas de odómetro (`fleet.vehicle.odometer`), contratos de *leasing*/seguros con alertas de vencimiento (`fleet.vehicle.log.contract`) y costes de mantenimiento/reparaciones (`fleet.vehicle.log.services`).
- **Valoración (`hr_appraisal`, exclusivo Enterprise):**
  - Planificación periódica automática de evaluaciones (`hr.appraisal`), autoevaluación del empleado + evaluación del responsable en plantillas estructuradas, definición y seguimiento de metas (`hr.appraisal.goal`), solicitud de *feedback 360°* a compañeros/subordinados y análisis de evolución de habilidades.

- **Fuentes oficiales:**
  - https://www.odoo.com/page/editions
  - https://www.odoo.com/documentation/18.0/applications/hr/employees.html
  - https://www.odoo.com/documentation/18.0/applications/hr/payroll/contracts.html
  - https://www.odoo.com/documentation/18.0/applications/hr/recruitment.html
  - https://www.odoo.com/documentation/18.0/applications/hr/fleet.html
  - https://www.odoo.com/documentation/18.0/applications/hr/appraisals.html
  - https://www.odoo.com/documentation/19.0/applications/hr/employees.html
  - https://github.com/odoo/odoo/tree/18.0/addons/hr
  - https://github.com/odoo/odoo/tree/18.0/addons/hr_contract
  - https://github.com/odoo/odoo/tree/18.0/addons/hr_skills
  - https://github.com/odoo/odoo/tree/18.0/addons/hr_recruitment
  - https://github.com/odoo/odoo/tree/18.0/addons/fleet

---

## 3. Módulo Ausencias / Time Off (`hr_holidays`) y Automatizaciones (`base_automation` + `mail.template`)

### 3.1 Modelos, validación y asignaciones en `hr_holidays`
- **Modelos técnicos principales:**
  - **`hr.leave.type`**: define cada categoría de ausencia (Vacaciones pagadas, Baja médica, Asuntos propios, Días compensatorios), unidad de disfrute (**Días**, **Medios días** u **Horas**), modo de validación y vínculo con tipos de entrada de trabajo para Nóminas.
  - **`hr.leave`**: cada solicitud concreta de ausencia realizada por un empleado (fechas, duración, estado de aprobación, integración con el calendario de equipo).
  - **`hr.leave.allocation`**: saldo de días/horas asignado a un empleado, departamento, etiqueta o compañía.
- **Modos de validación (`leave_validation_type` en `hr.leave.type`):**

| Valor técnico | Etiqueta en interfaz (Odoo 18/19) | Comportamiento |
| :--- | :--- | :--- |
| **`no_validation`** | **Sin validación** (*No Validation*) | La solicitud queda aprobada automáticamente al enviarse. |
| **`hr`** | **Por Oficial de ausencias** (*By Time Off Officer*) | Debe aprobarla el oficial de RRHH/ausencias configurado (valor por defecto). |
| **`manager`** | **Por Aprobador del empleado** (*By Employee's Approver*) | Debe aprobarla el aprobador de ausencias asignado en la ficha del empleado (*Información de trabajo*). |
| **`both`** | **Doble validación** (*By Employee's Approver and Time Off Officer*) | Flujo en dos pasos: primero aprueba el responsable del empleado y después valida definitivamente el oficial de ausencias. |

- **Tipos de asignación en `hr.leave.allocation`:**
  1. **Asignación regular (*Regular Allocation*):** concede de una sola vez el total de días/horas configurados (p. ej., 22 días laborables al inicio del año natural).
  2. **Asignación devengada (*Accrual Allocation*):** vinculada a un **Plan de devengo (*Accrual Plan*, `hr.leave.accrual.plan`)** compuesto por niveles/hitos (*Accrual Levels*) que acumulan días u horas progresivamente (p. ej., `2,5` días naturales por mes trabajado o por horas trabajadas, con límites máximos y reglas de arrastre de saldo al año siguiente).

### 3.2 Reglas de automatización (`base_automation`)
- **Nomenclatura oficial (Odoo 17–19):** renombradas de *Acciones automatizadas* a **Reglas de automatización (*Automation Rules*)**, respaldadas por el modelo **`base.automation`** (módulo Community `base_automation`, accesible en **Modo Desarrollador** desde *Ajustes → Técnico → Automatización → Reglas de automatización*, y de forma visual en Enterprise desde **Odoo Studio → Automatizaciones**).
- **Anatomía de una regla (`base.automation`):**
  1. **Modelo destino:** p. ej. `hr.leave` (Ausencias).
  2. **Disparador (*Trigger*):**
     - *Valores actualizados* (*Values Updated*): al cambiar uno o varios campos supervisados (ej. cambio de estado o etapa Kanban).
     - *Eventos de correo* (*Email Events*): al recibir o enviar un email.
     - *Condiciones de tiempo* (*Timing Conditions*): relativo a un campo fecha/hora (ej. 7 días antes del vencimiento de un contrato).
     - *Personalizado* (*Custom*): al crear (*On Save / On Create*), al eliminar (*On Deletion*) o al modificar en interfaz (*On UI Change*).
     - *Externo* (*External*): disparado mediante llamada **Webhook** entrante.
  3. **Filtros de dominio:** *Dominio antes de actualizar* (*Before Update Domain*) y *Aplicar en* (*Apply On*) para evitar ejecuciones innecesarias y bucles.
  4. **Acciones a realizar (*Actions To Do*, `ir.actions.server`):** Actualizar registro, Crear registro, Crear actividad, **Enviar correo electrónico** (usando `mail.template`), Enviar SMS, Añadir/quitar seguidores, Ejecutar código Python o Enviar notificación Webhook saliente.

### 3.3 Corrección crítica en Plantillas de correo (`mail.template`): de Jinja2 a QWeb + Inline Templates
Uno de los errores más frecuentes al seguir apuntes de Odoo 13 en Odoo 18/19 es la sintaxis de los marcadores dinámicos en `mail.template`:

- **Odoo 13–14 (OBSOLETO — motor Jinja2/Mako):**
  ```text
  ${object.department_id.manager_id.user_id.email}
  ```
  **Esta sintaxis dejó de funcionar a partir de Odoo 15.**

- **Odoo 15–19 (OFICIAL — `mail.render.mixin` en `addons/mail/models/mail_template.py`):**
  Odoo divide el renderizado de las plantillas de correo en **dos motores distintos según el tipo de campo**:
  1. **Campos de texto plano / cabeceras (`email_to`, `email_cc`, `email_from`, `subject`, `reply_to`) → motor `inline_template`:**
     Usan **doble llave `{{ ... }}`** con expresiones Python seguras sobre la variable `object` (el registro que dispara la regla):
     ```text
     Email To: {{ object.department_id.manager_id.user_id.email or object.employee_id.parent_id.work_email or '' }}
     Subject:  Nueva solicitud de ausencia: {{ object.employee_id.name }} ({{ object.holiday_status_id.name }})
     ```
     > **Buenas prácticas anti-error:** si una relación intermedia está vacía (`False`), evaluar `.email` sin comprobación lanza `The template inline_template could not be rendered`. Conviene proteger la cadena con `and` / `or` (p. ej. `{{ object.department_id and object.department_id.manager_id and object.department_id.manager_id.work_email or '' }}`).
  2. **Cuerpo del mensaje (`body_html`, `render_engine='qweb'`) → motor QWeb:**
     Usa directivas XML **QWeb** (`t-out`, que escapa HTML automáticamente contra XSS; `t-if`, `t-foreach`, `t-attf-href`), editables tanto mediante la paleta visual **`/` (*powerbox*)** como en vista código **`</>`**:
     ```xml
     <p>Hola <t t-out="object.department_id.manager_id.name or 'Responsable'"/>,</p>
     <p>
       El empleado <strong><t t-out="object.employee_id.name"/></strong> ha solicitado
       <t t-out="object.duration_display"/> de <t t-out="object.holiday_status_id.name"/>.
     </p>
     <p>
       Correo del responsable del departamento:
       <t t-out="object.department_id.manager_id.user_id.email"/>
     </p>
     ```

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/applications/hr/time_off/time_off_types.html
  - https://www.odoo.com/documentation/18.0/applications/hr/time_off/allocations.html
  - https://www.odoo.com/documentation/18.0/applications/studio/automated_actions.html
  - https://www.odoo.com/documentation/18.0/applications/general/email_communication/
  - https://www.odoo.com/documentation/18.0/developer/reference/frontend/qweb.html
  - https://github.com/odoo/odoo/blob/18.0/addons/hr_holidays/models/hr_leave_type.py
  - https://github.com/odoo/odoo/tree/18.0/addons/base_automation
  - https://github.com/odoo/odoo/blob/18.0/addons/mail/models/mail_template.py

---

## 4. Módulo Nóminas (`hr_payroll`), Contabilidad Española (PGC RD 1514/2007) e Integración API (DAM)

### 4.1 Licenciamiento: Odoo Enterprise vs alternativa OCA `payroll`
- **`hr_payroll` oficial:** desde Odoo 13 en adelante, el módulo oficial de Nóminas (`hr_payroll`, junto con `hr_payroll_account` y las localizaciones oficiales de nómina por país) es **exclusivo de Odoo Enterprise** (disponible también en entornos **Odoo Education**).
- **Alternativa Open Source para Odoo Community:** la **Odoo Community Association (OCA)** mantiene el repositorio oficial comunitario **`OCA/payroll`** (`https://github.com/OCA/payroll`), que proporciona el motor base de estructuras salariales, reglas y recibos para instalaciones Community on-premise.

### 4.2 Flujo funcional y técnico completo de Nóminas en Odoo 18/19

```
Contrato activo (hr.contract v18 / hr.version v19)
       │  (salario, horario, hr.payroll.structure.type)
       ▼
Entradas de trabajo (hr.work.entry)
       │  (generadas desde Asistencias, Planificación y Ausencias; sin conflictos)
       ▼
Estructura salarial (hr.payroll.structure) + Reglas salariales (hr.salary.rule)
       │  (Básico → Devengos → Bruto → Deducciones IRPF/SS → Neto)
       ▼
Recibo de nómina (hr.payslip / lote hr.payslip.run)
       │  Estados: draft (Borrador) → verify (En espera) → done (Hecho) → paid (Pagado)
       ▼
Asiento contable automático (account.move en Diario de Nóminas)
       │  Borrador → Revisión → Publicar (Post) → Pago bancario / remesa SEPA
```

- **Detalle de estados del recibo (`hr.payslip`):**
  1. **`draft` (Borrador):** recién creado, editable, importes sin calcular definitivamente.
  2. **`verify` (En espera / *Waiting*):** hoja calculada; permite auditar las líneas en la pestaña *Cálculo del salario* (*Salary Computation*).
  3. **`done` (Hecho / *Done*):** al pulsar *Crear asiento en borrador* (*Create Draft Entry*), el recibo se cierra en estado *Hecho* y genera un botón inteligente **Asiento contable (Borrador)** (`account.move`).
  4. **`paid` (Pagado / *Paid*):** en Odoo 18/19 **es requisito previo publicar (*Post*) el asiento contable** antes de ejecutar el pago/remesa bancaria y marcar la nómina como pagada.

### 4.3 Corrección de localización (Ecuador → España): Asiento de Nómina según el PGC (RD 1514/2007)
Las diapositivas originales mostraban cuentas y conceptos propios de la legislación laboral de Ecuador (aportes IESS, fondos de reserva, décimos). En España, el **Plan General de Contabilidad** aprobado por el **Real Decreto 1514/2007, de 16 de noviembre** (`BOE-A-2007-19884`, Cuarta y Quinta Parte) tipifica las siguientes cuentas oficiales:

| Cuenta PGC | Denominación oficial (BOE · RD 1514/2007) | Lado habitual en devengo | Significado en la nómina |
| :---: | :--- | :---: | :--- |
| **`640`** | **Sueldos y salarios** | **Debe** (Gasto) | Remuneraciones fijas y eventuales al personal (**salario bruto** total devengado). |
| **`642`** | **Seguridad Social a cargo de la empresa** | **Debe** (Gasto) | Cuota patronal obligatoria a cargo de la empresa. |
| **`4751`** | **Hacienda Pública, acreedora por retenciones practicadas** | **Haber** (Pasivo) | Retenciones de **IRPF** practicadas al trabajador, pendientes de ingreso trimestral/mensual en la AEAT (Mod. 111). |
| **`476`** | **Organismos de la Seguridad Social, acreedores** | **Haber** (Pasivo) | Deuda total con la TGSS: suma de la **cuota patronal (`642`)** + la **cuota obrera** retenida al trabajador. |
| **`465`** | **Remuneraciones pendientes de pago** | **Haber** (Pasivo) | **Salario líquido (neto)** pendiente de abonar al trabajador por transferencia/banco. |
| **`460`** | **Anticipos de remuneraciones** | **Haber** *(al compensar)* | Si se entregó un anticipo previo (registrado en el Debe de `460` contra `572`), se abona en el Haber al liquidar la nómina, reduciendo `465`. |

#### Ejemplo práctico de asiento cuadrado (Nómina mensual en España)
Supongamos un empleado con **2.000,00 € de salario bruto**, **600,00 € de Seguridad Social a cargo de la empresa**, **127,00 € de Seguridad Social a cargo del trabajador**, **300,00 € de retención de IRPF** y un **anticipo previo de 200,00 €**:
- Total Seguridad Social a ingresar (`476`) = `600,00 + 127,00 = 727,00 €`.
- Salario neto pendiente de transferir (`465`) = `2.000,00 - 300,00 - 127,00 - 200,00 = 1.373,00 €`.

| Cuenta | Concepto | Debe (€) | Haber (€) |
| :---: | :--- | ---: | ---: |
| `640` | Sueldos y salarios (bruto) | 2.000,00 | |
| `642` | Seguridad Social a cargo de la empresa | 600,00 | |
| `4751` | Hacienda Pública, acreedora por retenciones practicadas (IRPF) | | 300,00 |
| `476` | Organismos de la Seguridad Social, acreedores (600 + 127) | | 727,00 |
| `460` | Anticipos de remuneraciones (compensación de anticipo) | | 200,00 |
| `465` | Remuneraciones pendientes de pago (neto a transferir) | | 1.373,00 |
| | **TOTAL ASIENTO (Debe = Haber)** | **2.600,00** | **2.600,00** |

Posteriormente, al pagar la nómina por banco se contabiliza **`465` (Debe) → `572` Bancos c/c (Haber)** por `1.373,00 €`, y al liquidar Seguridad Social e IRPF se cargan **`476`** y **`4751`** contra **`572`**.

### 4.4 Integración DAM vía API Externa de Odoo (Actividad 12: Java / Kotlin / Python)
Para automatizar consultas o altas (p. ej., leer recibos de nómina, consultar contratos/empleados o crear registros desde una app externa DAM), Odoo ofrece dos generaciones de API externa (siempre usando **API Keys** generadas en *Preferencias del usuario → Seguridad de la cuenta*, nunca contraseñas en claro):

| Aspecto | Odoo 18 y anteriores (XML-RPC / JSON-RPC) | Odoo 19+ (External JSON-2 API) |
| :--- | :--- | :--- |
| **Endpoints** | `/xmlrpc/2/common`, `/xmlrpc/2/object` o `/jsonrpc` | **`POST /json/2/<model>/<method>`** |
| **Autenticación** | Llamada previa `authenticate(db, user, api_key, {})` → devuelve `uid`; después pasar `(db, uid, api_key)` en cada llamada. | Cabecera HTTP **`Authorization: Bearer <api-key>`** + opcional **`X-Odoo-Database: <dbname>`** (sin paso previo de login). |
| **Formato de cuerpo** | Envoltorio XML-RPC o JSON-RPC 2.0 (`execute_kw`). | **JSON directo** sin envoltorio RPC; respuesta JSON directa. |
| **Documentación interactiva** | Estática en `odoo.com/documentation`. | Ruta integrada **`/doc`** en la propia instancia (lista dinámica de modelos, campos y ejemplos de código). |
| **Estado del ciclo de vida** | Activa en Odoo 18; marcada como **legacy/deprecada** a partir de Odoo 19. | **Estándar recomendado** desde Odoo 19. |
| **Requisito de plan (SaaS)** | Plan **Custom** en Odoo Online (o cualquier despliegue **Odoo.sh**, **On-Premise** o **Education**). | Igual: plan **Custom**, **Odoo.sh**, **On-Premise** o **Education**. |

#### Ejemplo 1 — Odoo 18 (Python estándar `xmlrpc.client`, lectura de empleados/nóminas)
```python
import xmlrpc.client

url = "https://mi-odoo.ejemplo.es"
db = "edu-dam2-empresa"
username = "admin@ejemplo.es"
api_key = "MI_API_KEY_GENERADA_EN_ODOO"

common = xmlrpc.client.ServerProxy(f"{url}/xmlrpc/2/common")
uid = common.authenticate(db, username, api_key, {})

models = xmlrpc.client.ServerProxy(f"{url}/xmlrpc/2/object")
# Consultar empleados activos
empleados = models.execute_kw(
    db, uid, api_key,
    "hr.employee", "search_read",
    [[["active", "=", True]]],
    {"fields": ["name", "work_email", "department_id"], "limit": 10},
)
# Consultar nóminas (requiere hr_payroll instalado)
nominas = models.execute_kw(
    db, uid, api_key,
    "hr.payslip", "search_read",
    [[["state", "in", ["done", "paid"]]]],
    {"fields": ["name", "employee_id", "date_from", "date_to", "state"]},
)
```

#### Ejemplo 2 — Odoo 19 (JSON-2 API, reutilizable directamente desde Java `HttpClient`, Kotlin `OkHttp`/`Ktor` o `curl`)
```http
POST /json/2/hr.payslip/search_read HTTP/1.1
Host: mi-odoo.ejemplo.es
Authorization: Bearer MI_API_KEY_GENERADA_EN_ODOO
X-Odoo-Database: edu-dam2-empresa
Content-Type: application/json

{
  "domain": [["state", "in", ["done", "paid"]]],
  "fields": ["name", "employee_id", "date_from", "date_to", "state"],
  "limit": 20
}
```

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/applications/hr/payroll.html
  - https://www.odoo.com/documentation/18.0/applications/hr/payroll/work_entries.html
  - https://www.odoo.com/documentation/18.0/applications/hr/payroll/payslips.html
  - https://github.com/OCA/payroll
  - https://www.boe.es/buscar/act.php?id=BOE-A-2007-19884
  - https://www.odoo.com/documentation/18.0/developer/reference/external_api.html
  - https://www.odoo.com/documentation/19.0/developer/reference/external_api.html
  - https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html

---

## 5. Módulo Calendario (`calendar`) y Ciclo Funcional ERP del Manual Básico (Odoo 18/19)

### 5.1 Módulo Calendario (`calendar` → `calendar.event`)
- **Modelo y vistas:** gestionado por `calendar.event` (Community y Enterprise), con vistas nativas de **Día, Semana, Mes, Año y Lista**, más filtros laterales de calendarios de compañeros.
- **Campos técnicos principales:**
  - **`partner_ids`** (`Many2many` → `res.partner`): asistentes invitados al evento; al añadir participantes, Odoo crea y sincroniza automáticamente registros `calendar.attendee` (`attendee_ids`) para gestionar invitaciones y confirmaciones (*Aceptado / Rechazado / Pendiente*).
  - **`alarm_ids`** (`Many2many` → `calendar.alarm`): recordatorios configurables antes del inicio del evento (notificación en pantalla, correo electrónico o SMS).
  - **`recurrency`** (`Boolean`) y **`recurrence_id`** (`Many2one` → `calendar.recurrence`): gestiona series recurrentes mediante reglas `rrule_type` (diaria, semanal, mensual, anual), `interval`, `count` y `end_type`.
- **Sincronización bidireccional nativa:**
  - **Google Calendar:** habilitar *Google Calendar API* en Google Cloud Console → crear credenciales *OAuth 2.0 Client ID* (Aplicación Web) con URI de redirección `https://<tu-odoo>/google_account/authentication` → introducir *Client ID* y *Client Secret* en *Calendario → Configuración → Ajustes* → pulsar *Google Sync* en la app Calendario.
  - **Microsoft Outlook:** registrar aplicación en Microsoft Azure Portal → añadir permiso delegado `Calendars.ReadWrite` y URI de redirección `https://<tu-odoo>/microsoft_account/authentication` → introducir *Client ID* y *Client Secret* en *Calendario → Configuración → Ajustes* → pulsar *Outlook Sync*.
  - En ambos casos, las altas, modificaciones y bajas se sincronizan en **doble sentido** (con opción de *Pausar sincronización* para diagnóstico sin borrar credenciales).

### 5.2 Actualización crítica de Tipos de Producto en Odoo 18/19 (`product.template`)
En el Manual Básico basado en Odoo 13 (y hasta Odoo 17), el campo `type` ofrecía 3 opciones excluyentes: `product` (*Almacenable*), `consu` (*Consumible*) y `service` (*Servicio*). En **Odoo 18 y 19**, Odoo eliminó `'product'` del campo `type` y desacopló el control de stock en un campo booleano independiente (`is_storable`):

| Tipo en Odoo 13–17 (`type`) | Configuración equivalente en Odoo 18/19 (`product.template`) | Comportamiento en Inventario / Ventas |
| :--- | :--- | :--- |
| **Almacenable** (`type = 'product'`) | **Bienes** (`type = 'consu'`) + **Rastrear inventario = Activado** (`is_storable = True`) | Gestiona existencias reales (*A mano*, *Previsto*), valoración de inventario, lotes/números de serie, rutas y reglas de reabastecimiento. |
| **Consumible** (`type = 'consu'`) | **Bienes** (`type = 'consu'`) + **Rastrear inventario = Desactivado** (`is_storable = False`) | Producto físico entregable/comprable sin control estricto de stock disponible (se asume siempre disponible). |
| **Servicio** (`type = 'service'`) | **Servicios** (`type = 'service'`) | Bien intangible (consultoría, horas, mantenimiento); no genera movimientos de inventario. |
| *(No existía como tipo base)* | **Combo** (`type = 'combo'`) | Agrupación/paquete con opciones combinables de bienes y/o servicios vendido como una sola unidad (muy usado en TPV y Ventas). |

### 5.3 Lista de Materiales (`mrp.bom`), Rutas Logísticas (MTS vs MTO) y Reabastecimiento
- **Tipos de Lista de Materiales (`mrp.bom`, campo `type`):**
  1. **`normal` (*Fabricar este producto / Manufacture this product*):** producción estándar. Al lanzar una **Orden de Fabricación (MO)**, consume los componentes del almacén y da entrada al producto terminado en inventario.
  2. **`phantom` (*Kit* / BoM fantasma):** agrupación comercial sin fabricación previa. **No crea ninguna Orden de Fabricación**; al confirmar un pedido de venta del kit, Odoo **explota** el kit en el albarán de entrega (*Delivery Order*) sustituyéndolo por las líneas individuales de sus componentes para recogerlos y expedirlos directamente.
- **Rutas y estrategias de abastecimiento en Odoo 18/19:**
  - **Rutas base:** **Comprar (*Buy*)** (genera Solicitud de Presupuesto / Pedido de Compra al proveedor configurado) y **Fabricar (*Manufacture*)** (genera Orden de Fabricación usando la BoM).
  - **MTS (*Make to Stock* — Contra Stock) y Reglas de Reabastecimiento:**
    - Los pedidos de venta se sirven desde el stock mantenido en almacén.
    - Las **Reglas de Reabastecimiento** (*Inventario → Configuración → Reglas de reabastecimiento*) definen una **Cantidad Mínima**, una **Cantidad Máxima** y un **Múltiplo** por ubicación y ruta (*Comprar* / *Fabricar*). Cuando el stock previsto cae por debajo del mínimo, el disparador **Automático** crea directamente la compra/fabricación, o el disparador **Manual** la lista en el panel *Inventario → Operaciones → Reabastecimiento*.
    - **Regla especial `0/0/1`** (`Min = 0`, `Max = 0`, `Múltiplo = 1`): imita un abastecimiento *Just-In-Time* al dispararse cuando una venta deja el previsto por debajo de `0`, pero **no reserva** el suministro al pedido de venta concreto (permite reasignación flexible).
  - **MTO (*Make to Order* / *Replenish on Order* — Bajo Pedido):**
    - Al confirmar un Pedido de Venta, crea automáticamente una Solicitud de Presupuesto (si se combina con *Comprar*) o una Orden de Fabricación (si se combina con *Fabricar*) y **reserva directamente** esa mercancía para el pedido de venta origen.
    - **Procedimiento obligatorio en Odoo 18/19 (MTO archivada por defecto):**
      1. Ir a *Inventario → Configuración → Ajustes* y activar **Rutas multietapa** (*Multi-Step Routes*).
      2. Ir a *Inventario → Configuración → Rutas*.
      3. En la barra de búsqueda, abrir filtros y seleccionar **Archivado** (*Archived*).
      4. Marcar **Reabastecer bajo pedido (MTO)** (*Replenish on Order (MTO)*) y pulsar **Acciones → Desarchivar** (*Unarchive*).
      5. Quitar el filtro *Archivado* y marcar en la pestaña *Inventario* del producto **MTO + Comprar** (o **MTO + Fabricar**).

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/applications/productivity/calendar/google.html
  - https://www.odoo.com/documentation/18.0/applications/productivity/calendar/outlook.html
  - https://github.com/odoo/odoo/blob/18.0/addons/calendar/models/calendar_event.py
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/product_management/configure/type.html
  - https://github.com/odoo/odoo/blob/18.0/addons/product/models/product_template.py
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/manufacturing/basic_setup/bill_configuration.html
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/manufacturing/advanced_configuration/kit_shipping.html
  - https://github.com/odoo/odoo/blob/18.0/addons/mrp/models/mrp_bom.py
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/mto.html
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/reordering_rules.html

---

## 6. Índice Consolidado de Fuentes Primarias Oficiales

### Infraestructura Linux, `systemd` y Despliegue Odoo
- Odoo 18.0 · Deploying Odoo: https://www.odoo.com/documentation/18.0/administration/on_premise/deploy.html
- Odoo 19.0 · Deploying Odoo: https://www.odoo.com/documentation/19.0/administration/on_premise/deploy.html
- Odoo 18.0 · Command-line interface (`odoo-bin` / `odoo.conf`): https://www.odoo.com/documentation/18.0/developer/reference/cli.html
- Código fuente Odoo 18.0 (`config.py` y `debian/odoo.service`):
  - https://github.com/odoo/odoo/blob/18.0/odoo/tools/config.py
  - https://github.com/odoo/odoo/blob/18.0/debian/odoo.service
- `systemd` oficial (freedesktop.org):
  - https://www.freedesktop.org/software/systemd/man/systemd.service.html
  - https://www.freedesktop.org/software/systemd/man/systemd.unit.html

### Recursos Humanos, Ausencias, Automatizaciones y Plantillas de Correo
- Comparativa oficial Community vs Enterprise: https://www.odoo.com/page/editions
- Odoo 18.0 · HR (Employees, Contracts, Recruitment, Fleet, Appraisals, Time Off):
  - https://www.odoo.com/documentation/18.0/applications/hr/employees.html
  - https://www.odoo.com/documentation/18.0/applications/hr/payroll/contracts.html
  - https://www.odoo.com/documentation/18.0/applications/hr/recruitment.html
  - https://www.odoo.com/documentation/18.0/applications/hr/fleet.html
  - https://www.odoo.com/documentation/18.0/applications/hr/appraisals.html
  - https://www.odoo.com/documentation/18.0/applications/hr/time_off/time_off_types.html
  - https://www.odoo.com/documentation/18.0/applications/hr/time_off/allocations.html
- Odoo 19.0 · HR (evolución a `hr.version`): https://www.odoo.com/documentation/19.0/applications/hr/employees.html
- Automatizaciones y Plantillas QWeb:
  - https://www.odoo.com/documentation/18.0/applications/studio/automated_actions.html
  - https://www.odoo.com/documentation/18.0/applications/general/email_communication/
  - https://www.odoo.com/documentation/18.0/developer/reference/frontend/qweb.html
  - https://github.com/odoo/odoo/blob/18.0/addons/mail/models/mail_template.py
  - https://github.com/odoo/odoo/blob/18.0/addons/hr_holidays/models/hr_leave_type.py
  - https://github.com/odoo/odoo/tree/18.0/addons/base_automation

### Nóminas, PGC España y API Externa
- Odoo 18.0 · Payroll (Work Entries & Payslips):
  - https://www.odoo.com/documentation/18.0/applications/hr/payroll.html
  - https://www.odoo.com/documentation/18.0/applications/hr/payroll/work_entries.html
  - https://www.odoo.com/documentation/18.0/applications/hr/payroll/payslips.html
- OCA Community Payroll: https://github.com/OCA/payroll
- BOE · Real Decreto 1514/2007 (Plan General de Contabilidad España): https://www.boe.es/buscar/act.php?id=BOE-A-2007-19884
- API Externa Odoo 18 (XML-RPC / JSON-RPC) y Odoo 19 (JSON-2 + RPC legacy):
  - https://www.odoo.com/documentation/18.0/developer/reference/external_api.html
  - https://www.odoo.com/documentation/19.0/developer/reference/external_api.html
  - https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html

### Calendario, Productos, BoM y Rutas Logísticas
- Calendario y sincronización Google / Outlook:
  - https://www.odoo.com/documentation/18.0/applications/productivity/calendar/google.html
  - https://www.odoo.com/documentation/18.0/applications/productivity/calendar/outlook.html
  - https://github.com/odoo/odoo/blob/18.0/addons/calendar/models/calendar_event.py
- Productos, BoM/Kit, MTO y Reglas de Reabastecimiento:
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/product_management/configure/type.html
  - https://github.com/odoo/odoo/blob/18.0/addons/product/models/product_template.py
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/manufacturing/basic_setup/bill_configuration.html
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/manufacturing/advanced_configuration/kit_shipping.html
  - https://github.com/odoo/odoo/blob/18.0/addons/mrp/models/mrp_bom.py
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/mto.html
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/reordering_rules.html
