# Investigación Primaria · SGE RA-4 (Implantación y Adaptación de un SGE, Herencia XML/ORM, QWeb, Integraciones SEPA/EDI/Webhooks, Metodología Oficial Odoo y Defensa Oral del Supuesto Empresarial en Odoo 18–19)

Notas técnicas, funcionales y metodológicas verificadas exclusivamente contra **fuentes primarias oficiales** (`odoo.com/documentation/18.0`, `odoo.com/documentation/19.0`, `odoo.com/es_ES/slides`, `odoo.com/education`, `github.com/odoo/odoo`) para auditar, corregir y enriquecer **Sistemas de Gestión Empresarial (SGE) · RA-4 / UD4 (2.º DAM)**.

---

## 0. Correcciones y Actualizaciones Críticas (Diapositivas UD4 / Libro 2020 vs Odoo 18–19)

| Punto en diapositivas UD4 / libro de 2020 | Realidad verificada en fuentes primarias oficiales (Odoo 18–19) | Impacto en SGE · RA-4 |
| :--- | :--- | :--- |
| **Vista «árbol / lista (`tree`)»** (slide 9 UD4) y `<field name="view_mode">tree,form</field>` | Desde **Odoo 18.0** (y mantenido en **19.0**), la etiqueta XML `<tree>` y el tipo de vista `tree` han sido **eliminados y sustituidos por `<list>`** (`ir.ui.view.type = 'list'`, `view_mode = 'list,form'`, `xpath expr="//list"`). Usar `<tree>` en Odoo 18+ lanza `ValueError: Wrong value for ir.ui.view.type: 'tree'`. | Crítico al crear/heredar vistas de lista o acciones de ventana en Odoo 18/19. |
| **QWeb con `<t t-esc="o.name"/>`** (slide 12 UD4) y `t-raw` (libro 2020) | `t-raw` fue eliminado en **Odoo 15** por riesgo XSS. `t-esc` quedó **obsoleto/deprecado** en favor de la directiva unificada **`t-out`** (`<t t-out="o.name"/>`): en Odoo 18 emite advertencia de deprecación y en **Odoo 19** provoca error de compilación en plantillas QWeb de servidor/informes. `t-out` aplica **auto-escape HTML** a cadenas normales y solo renderiza HTML sin escapar si el valor viene envuelto explícitamente en `markupsafe.Markup`. | Evita plantillas rotas en informes QWeb/PDF y garantiza protección contra inyección XSS. |
| **Campos manuales sin mencionar el prefijo `x_`** (slide 9 UD4: *Cómo modificar vistas y agregar campos sin Studio ni Módulos*) | Cualquier campo dinámico creado desde *Ajustes → Técnico → Modelos* (`ir.model.fields`, `state = 'manual'`) **debe empezar obligatoriamente por `x_`** (ej. `x_nombre_mascota`); en caso contrario, el ORM (`ir_model.py`) lanza `ValidationError("Custom fields must have a name that starts with 'x_' !")`. Los campos de Studio usan `x_studio_`. | Requisito imprescindible en prácticas sin código/sin Studio en Odoo Online (`edu-`). |
| **Editar vistas estándar directamente sin advertir sobre actualizaciones** | Las vistas estándar de módulos core se definen con `noupdate="0"` por defecto. Editar directamente la vista padre introduce conflictos en actualizaciones (`-u`) y riesgo de **sobrescritura o ruptura de esquema** al migrar de versión. La práctica oficial es crear siempre una **vista heredada (`inherit_id`)** con `<xpath>`. | Regla de oro de mantenibilidad y actualización limpia en implantaciones ERP. |
| **ORM `read_group()` / `search(..., count=True)` y consultas SQL directas** (slide 10 UD4) | En Odoo 17–19, **`_read_group()`** sustituye a `read_group()` en backend y **`search_count()`** sustituye al parámetro `count=True` de `search()`. Además, Odoo prohíbe SQL directo (`cr.execute`) salvo casos extremos porque **salta `ir.model.access`, `ir.rule` (fuga multicompañía), campos computados no almacenados, caché ORM y `@api.constrains`**. Si se usa SQL, es obligatorio pasar parámetros `%s` en tupla a `psycopg2` (nunca `+`, `%` de Python ni f-strings). | Seguridad multi-compañía, integridad transaccional y prevención de SQL Injection. |
| **Pasarelas de pago nativas (Redsys citado como nativo genérico)** | En **Odoo 18.0**, **Redsys NO es nativo** (requiere módulo comunitario OCA `payment_redsys` de `l10n-spain` o conector de terceros). En **Odoo 19.0**, **Redsys pasa a ser pasarela nativa oficial** (con soporte para tarjetas y **Bizum**). Para pruebas sin cobros reales en el supuesto de clase se usa el proveedor nativo **Demo** o el **Modo Prueba (*Test Mode*)** de Stripe/PayPal/Adyen/Redsys. | Precisión exacta para el Epígrafe 5 (eCommerce) según si la instancia educativa corre 18.0 o 19.0. |
| **Conectores externos e-commerce (slide 14 UD4: Amazon, Shopify, WooCommerce en el mismo saco)** | **Amazon** (`sale_amazon`) es conector **nativo oficial** de Odoo Enterprise (SP-API, FBA/FBM). **Shopify** pasó a ser **conector nativo oficial en Odoo 19.0** (en 18.0 requería conector de terceros en Odoo Apps Store). **WooCommerce NO tiene conector nativo oficial** de Odoo ni en 18 ni en 19 (depende siempre de módulos de terceros/partners o OCA). | Matiz fundamental en la defensa de integraciones externas y licenciamiento. |
| **SEPA (slide 14 UD4) sin distinguir edición ni versión ISO 20022** | Los ficheros XML **SEPA SCT (`pain.001`, por defecto `pain.001.001.09` en Odoo 18)** y **SEPA SDD (`pain.008`)** son **exclusivos de Contabilidad Enterprise**; en **Community** requieren módulos **OCA** (`OCA/bank-payment`). | Evita confusiones entre Odoo Community y Odoo Enterprise en proyectos reales. |
| **EDI en España (slide 14 UD4) sin reflejar Veri\*Factu** | Además de **Facturae/FACe** (`l10n_es_edi_facturae`), **Peppol/UBL** y **SII** (`l10n_es_edi_sii`), Odoo 18 y 19 incorporan de forma oficial el módulo **Veri\*Factu** (`l10n_es_edi_verifactu` y `l10n_es_edi_verifactu_pos`) para la Ley Antifraude española (encadenamiento SHA-256, QR y remisión AEAT) y **TicketBAI** (`l10n_es_edi_tbai`). | Actualiza el bloque normativo español a 2025–2026. |
| **Odoo Education (`edu-`) asumido como instancia sin límites** | Las BD educativas corren en **Odoo Online (SaaS)** con **24 meses** de validez gratuita (Enterprise completo, usuarios ilimitados), pero **no permiten subir módulos Python propios**, **no permiten restaurar backups en una nueva BD educativa** para reiniciar los 24 meses, pierden el acceso/backup al expirar y están sujetas a políticas de actividad del entorno cloud (conviene iniciar sesión periódicamente, p. ej. al menos cada 3 meses, y descargar `.zip` antes del vencimiento). | Evita sorpresas durante el curso y fundamenta las decisiones de despliegue (Online vs Odoo.sh vs On-Premise). |

---

## 1. Vistas XML, Herencia de Vistas, Campos Manuales y QWeb en Odoo 18/19

### 1.1 Sustitución oficial de `<tree>` por `<list>` (Odoo 18.0 y 19.0)
A partir de **Odoo 18.0**, el framework eliminó la denominación histórica `tree` para las vistas tabulares y unificó toda la arquitectura bajo **`list`**:

1. **Arquitectura XML (`arch`):** el nodo raíz pasa de `<tree>` a `<list>`, y el campo `type` de `ir.ui.view` toma el valor `list`. Mantener `<tree>` en un módulo para Odoo 18/19 provoca un error de validación al cargar la vista:
   ```text
   ValueError: Wrong value for ir.ui.view.type: 'tree'
   ```
2. **Acciones de ventana (`ir.actions.act_window`):** el campo `view_mode` debe declararse como `list,form` (en lugar de `tree,form`).
3. **Herencia XML (`xpath`):** cualquier selector dirigido a la raíz de la tabla debe usar `//list` en lugar de `//tree`.
4. **Referencias contextuales:** atributos o claves de contexto como `tree_view_ref` se sustituyen por `list_view_ref`.

```xml
<!-- Odoo 18.0 / 19.0 (CORRECTO) -->
<record id="view_mi_modelo_list" model="ir.ui.view">
    <field name="name">mi.modelo.list</field>
    <field name="model">mi.modelo</field>
    <field name="arch" type="xml">
        <list string="Registros" editable="bottom" multi_edit="1">
            <field name="name"/>
            <field name="state" decoration-success="state == 'done'" decoration-danger="state == 'cancel'"/>
        </list>
    </field>
</record>

<record id="action_mi_modelo" model="ir.actions.act_window">
    <field name="name">Mis Registros</field>
    <field name="res_model">mi.modelo</field>
    <field name="view_mode">list,form</field>
</record>
```

### 1.2 Cambio de `<t t-esc="...">` a `<t t-out="...">` en QWeb (Odoo 15–19)
En el motor de plantillas **QWeb** (informes PDF, sitio web, correos y vistas Kanban/QWeb):

- **Evolución:**
  - `t-raw` (que inyectaba HTML sin escapar) fue **eliminado en Odoo 15** para erradicar vulnerabilidades **XSS (*Cross-Site Scripting*)**.
  - `t-esc` quedó **deprecado** en favor de **`t-out`**. En **Odoo 18** genera avisos de deprecación en servidor (`Found deprecated directive @t-esc="..." Replace by @t-out`) y en **Odoo 19** produce un error de compilación en plantillas QWeb de servidor/informes. *(Nota técnica: en plantillas frontend OWL en JavaScript, `t-esc` sigue existiendo como atajo de solo texto, pero el estándar oficial recomendado y obligatorio en informes QWeb es `t-out`).*
- **Comportamiento seguro de `t-out`:**
  - Si la expresión evalúa a una cadena normal (`str`), `t-out` **escapa automáticamente los caracteres HTML** (`<`, `>`, `&`, `"`) igual que hacía `t-esc`, bloqueando inyecciones XSS.
  - Si se necesita renderizar HTML enriquecido legítimo sin escapar, el desarrollador debe marcarlo explícitamente en Python usando **`markupsafe.Markup(...)`** (o `markup(...)` en OWL) en la capa de lógica, nunca desde una directiva insegura en la plantilla.

```xml
<!-- Obsoleto (slide 12 UD4) -->
<span t-esc="o.name"/>

<!-- Estándar oficial Odoo 18/19 -->
<span t-out="o.name"/>
```

### 1.3 Personalización sin código ni Studio: prefijo `x_` y Herencia de Vistas XML

#### A. Campos manuales (`ir.model.fields`) y el prefijo obligatorio `x_`
Cuando se añade un campo sin escribir módulos Python ni usar Odoo Studio (ruta en Modo Desarrollador: *Ajustes → Técnico → Estructura de la base de datos → Modelos* → editar el modelo → pestaña *Campos*):

- El campo se registra en `ir.model.fields` con `state = 'manual'`.
- **Restricción obligatoria del ORM (`odoo/addons/base/models/ir_model.py`):** todo campo manual/dinámico **debe comenzar por el prefijo `x_`** (ej. `x_nombre_mascota`, `x_codigo_interno`). Si se intenta guardar sin dicho prefijo, Odoo lanza:
  ```python
  raise ValidationError(_("Custom fields must have a name that starts with 'x_' !"))
  ```
- **Motivo técnico:** aislar el espacio de nombres (*namespace*) de personalizaciones en base de datos para evitar colisiones con futuros campos core de Odoo o módulos estándar. Los campos creados con **Odoo Studio** siguen la misma regla usando el prefijo **`x_studio_`**. *(Solo los campos declarados en código Python dentro de un módulo propio —`state = 'base'`— pueden omitir el prefijo `x_`.)*

#### B. Herencia de vistas XML (`ir.ui.view` + `inherit_id` + `<xpath>`)
Para mostrar ese campo `x_` en un formulario o lista sin corromper la vista base, se crea un **nuevo registro de vista heredada** (`ir.ui.view`) indicando la vista padre en **`inherit_id`** y localizando el nodo destino mediante **`<xpath>`** (o el atajo `<field name="..." position="...">`):

| Valor de `position` | Efecto sobre el nodo localizado por `expr` | Ejemplo de uso típico |
| :--- | :--- | :--- |
| **`after`** | Inserta los nuevos elementos como **hermanos justo después** del nodo destino. | Añadir `<field name="x_nombre_mascota"/>` debajo de `partner_id`. |
| **`before`** | Inserta los nuevos elementos como **hermanos justo antes** del nodo destino. | Colocar un campo prioritario encima de `date_order`. |
| **`inside`** *(defecto)* | Añade los nuevos elementos **al final de los hijos** del nodo contenedor. | Añadir una nueva `<page>` dentro de `<notebook>` o una columna dentro de `//list`. |
| **`replace`** | **Sustituye** por completo el nodo destino por el contenido del bloque *(admite `$0` para reinsertar/envolver el nodo original sin borrarlo)*. | Reemplazar un botón o envolver un campo en un `<div>`. |
| **`attributes`** | Modifica o añade **atributos XML** (`readonly`, `required`, `invisible`, `string`, `domain`) usando etiquetas hijas `<attribute name="...">valor</attribute>`. | Hacer obligatorio un campo estándar: `<attribute name="required">True</attribute>`. |

```xml
<record id="view_partner_form_inherit_mascota" model="ir.ui.view">
    <field name="name">res.partner.form.inherit.mascota</field>
    <field name="model">res.partner</field>
    <field name="inherit_id" ref="base.view_partner_form"/>
    <field name="arch" type="xml">
        <xpath expr="//field[@name='vat']" position="after">
            <field name="x_nombre_mascota"/>
        </xpath>
    </field>
</record>
```

#### C. ¿Por qué NO deben modificarse directamente las vistas estándar?
Las vistas estándar cargadas por los módulos oficiales de Odoo se registran por defecto sin bloqueo de actualización (**`noupdate="0"`**).
- Al actualizar un módulo (`-u modulo`) o realizar una migración de versión (p. ej. 18.0 → 19.0), Odoo vuelve a cargar las definiciones XML desde el código fuente del módulo.
- Si se editó directamente la vista padre en la base de datos (*Editar vista: Formulario*), los cambios **se sobrescriben al actualizar el módulo** o provocan conflictos estructurales/desincronización con las nuevas etiquetas del núcleo (como ocurrió masivamente al pasar de `<tree>` a `<list>`).
- Mediante una **vista heredada (`inherit_id`)**, la vista original permanece intacta y los parches XPath se aplican dinámicamente encima de forma desacoplada y reversible.

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/developer/reference/user_interface/view_records.html
  - https://www.odoo.com/documentation/18.0/developer/reference/user_interface/view_architectures.html
  - https://www.odoo.com/documentation/19.0/developer/reference/user_interface/view_architectures.html
  - https://www.odoo.com/documentation/18.0/developer/reference/frontend/qweb.html
  - https://www.odoo.com/documentation/18.0/developer/reference/web_framework/qweb.html
  - https://www.odoo.com/documentation/19.0/developer/reference/web_framework/qweb.html
  - https://www.odoo.com/documentation/18.0/developer/reference/backend/data.html
  - https://github.com/odoo/odoo/blob/18.0/odoo/addons/base/models/ir_model.py

---

## 2. Consultas ORM (`search`, `search_read`, `_read_group`), Seguridad SQL y Riesgos del SQL Directo

### 2.1 Métodos principales de consulta del ORM en Odoo 18/19

| Método ORM | Retorno | Comportamiento y uso recomendado |
| :--- | :--- | :--- |
| **`search(domain, offset=0, limit=None, order=None)`** | **Recordset** (instancias del modelo) | Filtra registros respetando ACLs, reglas de registro y `active=True`. Ideal cuando se van a invocar métodos de negocio o iterar campos en Python. *(Para contar registros en Odoo 17–19 se usa **`search_count(domain)`**, ya que el antiguo parámetro `count=True` fue retirado).* |
| **`search_read(domain=None, fields=None, offset=0, limit=None, order=None, load='_classic_read')`** | **Lista de diccionarios (`list[dict]`)** | Combina `search()` + `read()` en una operación optimizada. Ideal para APIs RPC, exportación ligera, vistas cliente e informes donde solo se necesitan valores concretos sin instanciar lógica pesada. |
| **`_read_group(domain, groupby=(), aggregates=(), having=(), offset=0, limit=None, order=None)`** | **Lista de tuplas** `(grupo..., agregado...)` | Sustituto moderno en backend del antiguo `read_group()`. Ejecuta `GROUP BY` y agregaciones (`amount_total:sum`, `__count`, `price:avg`, etc.) directamente en PostgreSQL devolviendo recordsets reales en las claves relacionales. |

### 2.2 Por qué Odoo desaconseja SQL directo (`self.env.cr.execute`)
La guía oficial *Security in Odoo* establece la regla taxativa: **nunca usar el cursor SQL directo cuando el ORM puede lograr el mismo resultado**. El SQL directo solo se justifica en casos extremos (informes analíticos masivos, *joins* complejos o cargas masivas donde el ORM resulta ineficiente) debido a cinco riesgos críticos:

1. **Omisión total de `ir.model.access` (ACLs) e `ir.rule` (Reglas de registro):** una consulta SQL directa ignora la capa RBAC de Odoo. En entornos **multicompañía** o con comerciales con visibilidad restringida, provoca **fugas graves de datos entre compañías o departamentos** salvo que el desarrollador replique manualmente todas las comprobaciones de acceso.
2. **Omisión de campos computados no almacenados (`store=False`) y traducciones:** los campos calculados al vuelo no existen como columnas en PostgreSQL; además, los campos traducibles (`JSONB` en Odoo 16–19) requieren resolución de idioma por contexto.
3. **Desincronización de la caché del ORM:**
   - Leer por SQL sin haber volcado cambios pendientes en memoria (`flush_all()` / `flush_model()`) devuelve datos obsoletos.
   - Modificar filas con `UPDATE`/`DELETE` por SQL sin invalidar caché (`env.invalidate_all()`) deja valores incoherentes en la transacción en curso.
4. **Omisión de reglas de negocio Python y automatizaciones:** escribir por SQL salta `@api.constrains`, sobreescrituras de `create()`/`write()`/`unlink()`, el registro de auditoría en el *chatter* (`tracking=True`), el cálculo automático de campos dependientes (`@api.depends`) y las reglas de automatización (`base.automation`).
5. **Exposición a SQL Injection (SQLi):** construir sentencias concatenando cadenas abre vulnerabilidades críticas de compromiso total de la base de datos.

### 2.3 Regla obligatoria de parametrización segura en `self.env.cr.execute`
Cuando el SQL directo sea estrictamente imprescindible, los valores dinámicos **nunca** deben interpolarse mediante `+`, `%` de Python, `.format()` ni *f-strings*. Deben pasarse siempre como **parámetros separados (`%s`)** en el segundo argumento (tupla/lista) para que **`psycopg2`** realice el escapado seguro (o mediante el constructor `odoo.tools.SQL` en Odoo 17–19):

```python
# ❌ MUY PELIGROSO — Vulnerable a SQL Injection (NUNCA hacer esto)
self.env.cr.execute(f"SELECT id FROM res_partner WHERE name = '{user_input}'")
self.env.cr.execute("SELECT id FROM sale_order WHERE id IN (" + ",".join(map(str, ids)) + ")")

# ✅ CORRECTO Y SEGURO — Parametrización delegada a psycopg2
self.env.cr.execute(
    "SELECT id FROM sale_order WHERE id IN %s AND state = %s",
    (tuple(ids), 'sale'),
)
order_ids = [row[0] for row in self.env.cr.fetchall()]

# ✅ PREFERIDO SIEMPRE QUE SEA POSIBLE — ORM seguro (ACLs + ir.rule + caché)
orders = self.env['sale.order'].search([
    ('id', 'in', ids),
    ('state', '=', 'sale'),
])
```

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/developer/reference/backend/orm.html
  - https://www.odoo.com/documentation/18.0/developer/reference/backend/security.html
  - https://www.odoo.com/documentation/19.0/developer/reference/backend/orm.html
  - https://www.odoo.com/documentation/19.0/developer/reference/backend/security.html

---

## 3. Funcionalidades del Epígrafe 5 del Supuesto Empresarial (RA-4) en Odoo 18/19

### 3.1 Productos y Variantes (`product.template` vs `product.product` y `product.attribute`)
Activación previa: *Ventas → Configuración → Ajustes → Catálogo de productos → Variantes*.

| Concepto / Modelo | Rol en la arquitectura de Odoo | Qué almacena |
| :--- | :--- | :--- |
| **Plantilla de producto (`product.template`)** | Definición general del producto (ej. *Camiseta técnica*). | Nombre base, categoría, precio de venta base (`list_price`), impuestos, rutas, descripción e imagen principal. |
| **Variante de producto (`product.product`)** | Combinación tangible y almacenable / SKU concreto (ej. *Camiseta técnica — Talla L, Color Rojo*). | Stock físico (`qty_available`) y previsto independiente, código de barras, referencia interna, coste propio, historial de ventas/compras y movimientos de almacén. |
| **Atributo (`product.attribute`) y Valores (`product.attribute.value`)** | Características configurables (ej. *Talla*, *Color*) y sus opciones (*S/M/L*, *Rojo/Azul*). | Tipo de visualización (*Botón de opción*, *Pastillas*, *Selección*, *Color*, *Casillas múltiples*) y modo de creación de variantes. |

- **Coste / Precio adicional por valor (`price_extra`):** en la pestaña *Atributos y variantes* de la plantilla (botón *Configurar*), cada valor puede llevar un suplemento de precio (ej. Talla XL `+3,00 €`). Si se eligen varios atributos con suplemento, los importes extra **se acumulan** sobre el precio base de la plantilla.
- **Modos de creación de variantes** *(configurados en el atributo; **no pueden cambiarse** una vez el atributo se utiliza en un producto)*:

| Modo de creación | Comportamiento técnico | Cuándo usarlo / Limitación clave |
| :--- | :--- | :--- |
| **Al instante (*Instantly*)** | Genera de inmediato todas las combinaciones posibles (producto cartesiano) en `product.product` al guardar la plantilla. | Catálogos acotados (ej. 3 tallas × 3 colores = 9 variantes). Visible al instante en Inventario, TPV y eCommerce. Evitar si hay miles de combinaciones (degrada rendimiento). |
| **Dinámicamente (*Dynamically*)** | No crea variantes al guardar la plantilla; instancia cada `product.product` **bajo demanda** solo cuando aparece en un presupuesto o pedido de venta. | Productos altamente personalizables con cientos/miles de permutaciones. Mantiene la BD ligera, pero **no aparece en inventario ni en el TPV hasta que se vende por primera vez**. |
| **Nunca (*Never*)** | **No crea variantes** (`product.product`) para ese atributo; funciona como opción informativa o de personalización en la línea de pedido. | Obligatorio si el tipo de visualización es **Casillas múltiples (*Multi-checkbox*)** o para extras que no requieren SKU ni control de stock separado. |

### 3.2 Sitio Web / eCommerce y Pasarelas de Pago (`payment.provider`)
Ruta de configuración: *Sitio web / Contabilidad / Ventas → Configuración → Proveedores de pago*.

- **Pasarelas nativas en Odoo 18.0:** Stripe, Adyen, PayPal, Authorize.Net, Mollie, Mercado Pago, Worldline, Buckaroo, Razorpay, Flutterwave, Nuvei, AsiaPay, Xendit, Amazon Payment Services, además de Transferencia bancaria (*Wire Transfer*), Adeudo directo SEPA y el simulador **Demo**.
- **Matiz crítico sobre Redsys (Odoo 18 vs Odoo 19):**
  - En **Odoo 18.0**, **Redsys NO viene integrado de forma nativa**; requiere el módulo de la comunidad OCA (`payment_redsys` dentro de `l10n-spain`) o conectores de terceros.
  - En **Odoo 19.0**, **Redsys se incorpora oficialmente como proveedor de pago nativo** (`payment_redsys`), admitiendo tarjetas (Visa/Mastercard) y **Bizum** tras configurar el código de comercio (FUC), número de terminal y clave secreta SHA-256 en el portal del banco/Redsys.
- **Uso sin cargos reales en el supuesto de clase (Modo Prueba / Demo):**
  1. **Proveedor `Demo` integrado:** no exige cuenta externa ni claves API; permite simular en `/shop` pagos aprobados, pendientes, cancelados o fallidos para validar todo el circuito Pedido → Pago → Factura → Albarán.
  2. **Modo Prueba (*Test Mode*) en pasarelas reales (Stripe, PayPal, Adyen, Redsys):** cambiar el estado del proveedor a **Modo de prueba** (*Test Mode*), introducir claves *Sandbox/Test*, marcar como **Publicado** y abonar en el checkout con tarjetas de prueba oficiales sin mover dinero real.

### 3.3 Asistencias / Fichaje de jornada (`hr_attendance`)
- **Dos formas de fichar entrada/salida:**
  1. **Desde la barra superior (*Systray*):** para empleados con usuario en Odoo (`res.users`), haciendo clic en el indicador verde/rojo de la cabecera.
  2. **Modo Quiosco (*Kiosk Mode*):** convierte cualquier tablet, PC o móvil en terminal de fichaje compartido para empleados **sin necesidad de licencia/cuenta de usuario Odoo**, abriendo la URL dedicada (*URL del quiosco de asistencias* en *Asistencias → Configuración → Ajustes*).
- **Identificación y control en Modo Quiosco:**
  - Métodos seleccionables: **Código de barras / RFID** (con lector físico o cámara frontal/trasera e impresión de tarjetas desde la ficha del empleado), **Selección manual** (con opción de exigir **PIN de empleado**) o ambos combinados.
  - Opciones adicionales: captura opcional de fotografía al fichar (*Take Pictures on Check-In*) y registro de **geolocalización / IP** consultable en mapa desde el registro de asistencia.
- **Cálculo automático de horas extra (*Extra Hours / Overtime*):**
  - Odoo compara las horas reales trabajadas frente al horario laboral asignado al empleado (`resource.calendar`), aplicando umbrales de tolerancia configurables en *Ajustes*.
  - Distingue entre horas extra trabajadas y aprobadas, pudiendo integrarse con **Ausencias (*Time Off*)** (compensación en días libres) y **Nómina (*Payroll*)**.

### 3.4 Gastos de empleados (`hr_expense`)
Ciclo completo en Odoo 18/19:
1. **Registro y digitalización OCR:** el empleado registra el gasto desde la web, la app móvil o enviando el ticket por correo electrónico a un alias. El motor **OCR** de Odoo (consumo de créditos IAP) extrae automáticamente **importe total, fecha y proveedor/concepto** para crear el borrador sin picado manual.
2. **Envío y aprobación por responsable:** el empleado agrupa/envía los gastos (*Informe de gastos* / envío directo a aprobación). El responsable asignado revisa los justificantes adjuntos y pulsa **Aprobar** o **Rechazar** (con motivo).
3. **Contabilización (*Post Journal Entries*):** el departamento financiero valida y publica los asientos contables en las cuentas de gasto y deuda con el empleado.
4. **Reembolso por dos vías:**
   - **Pago directo desde Contabilidad:** botón *Registrar pago* (transferencia bancaria, caja, cheque o lote SEPA) y conciliación bancaria.
   - **Reembolso en nómina (*Reimburse in Payslip*):** activando la opción en *Gastos → Configuración → Ajustes* y pulsando *Informar en la siguiente nómina*, el importe se suma automáticamente como línea de reembolso al generar la nómina en `hr_payroll`.

### 3.5 ¿Qué hace Odoo al confirmar un Pedido de Venta sin stock suficiente? *(Pregunta #17 de la Defensa Oral)*

La respuesta rigurosa distingue **dos escenarios** y **cinco comportamientos exactos**:

#### Escenario A · Odoo estándar (sin módulos de bloqueo ni reglas automáticas de compra/fabricación)
1. **NO bloquea la confirmación del pedido:** Odoo permite confirmar el Pedido de Venta (`sale.order` pasa a `sale`) aunque el stock a mano (*On Hand*) sea `0`.
2. **Alerta visual en previsión (icono rojo):** en la línea del pedido, el icono de gráfico de disponibilidad/previsión se marca en **rojo** (y el informe *Previsto* muestra cantidad negativa en rojo, alertando de que la demanda supera al stock disponible + entradas previstas).
3. **Albarán de entrega en estado *En espera (Waiting)*:** Odoo genera automáticamente la orden de entrega (`WH/OUT/xxxxx`, `stock.picking`), pero como no hay unidades físicas que reservar, el albarán queda bloqueado en estado **En espera (*Waiting*)** hasta que entre mercancía (por compra, fabricación o ajuste de inventario).
4. **Si el almacenero fuerza la validación con `0` unidades en stock:** si se introduce manualmente la cantidad hecha igual a la demandada y se pulsa *Validar*, Odoo lo permite y genera **stock negativo** en la ubicación de existencias (visible como cantidad negativa en informes de stock y previsión).
5. **Si existe stock parcial (ej. 3 u. en mano para un pedido de 10 u.):** al validar las 3 unidades disponibles, Odoo muestra el asistente de **Entrega parcial (*Backorder*)**:
   - **Crear entrega parcial (*Create Backorder*):** despacha 3 u. y crea un nuevo albarán *En espera* por las 7 u. restantes.
   - **Sin entrega parcial (*No Backorder*):** despacha 3 u. y cancela las 7 u. faltantes.

#### Escenario B · Con reglas de reabastecimiento automático activas
| Mecanismo | Configuración | Qué dispara al confirmar el SO sin stock | Diferencia clave en reserva y trazabilidad |
| :--- | :--- | :--- | :--- |
| **Regla de reordenamiento `0/0/1`** (`stock.warehouse.orderpoint`) | `Mín = 0`, `Máx = 0`, `Múltiplo = 1` + ruta *Comprar* o *Fabricar*. | Genera automáticamente una solicitud de presupuesto (PO) o una orden de fabricación (MO) por el **déficit neto** (si hay 3 u. y se piden 10 u., pide solo 7 u.). | El stock recibido entra al almacén general; **NO se reserva exclusivamente** ni enlaza el PO al SO con botón inteligente. |
| **Ruta MTO (*Reabastecer sobre pedido*)** | Ruta archivada por defecto (hay que desarchivarla en *Inventario → Configuración → Rutas*) + ruta *Comprar* o *Fabricar*. | Genera automáticamente un PO o MO por la **cantidad íntegra del SO** (ignora stock libre existente). | **Enlaza directamente** el PO/MO con el SO (botón inteligente) y **reserva estrictamente** esa mercancía para ese pedido de venta concreto. |

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/applications/sales/sales/products_prices/products/variants.html
  - https://www.odoo.com/documentation/18.0/applications/finance/payment_providers.html
  - https://www.odoo.com/documentation/18.0/applications/finance/accounting/payments/online_payments.html
  - https://www.odoo.com/documentation/19.0/applications/finance/payment_providers/redsys.html
  - https://www.odoo.com/documentation/18.0/applications/hr/attendances.html
  - https://www.odoo.com/documentation/18.0/applications/finance/expenses.html
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/reordering_rules.html
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/mto.html
  - https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/shipping_receiving.html

---

## 4. Integraciones Empresariales en Odoo 18/19 (Slide 14 UD4)

### 4.1 Pagos y cobros SEPA (ISO 20022: `pain.001` y `pain.008`)
| Esquema SEPA | Dirección / Uso | Estándar XML ISO 20022 en Odoo 18 | Flujo operativo | Disponibilidad por edición |
| :--- | :--- | :--- | :--- | :--- |
| **SEPA Credit Transfer (SCT)** | **Transferencias salientes** a proveedores (EUR, zona SEPA). | **`pain.001`** (en Odoo 18 el valor por defecto es **`pain.001.001.09`**, sustituyendo a `pain.001.001.03`; configurable por diario bancario). | Registrar pagos a proveedores con IBAN válido → agrupar en **Pago por lotes** (*Batch Payment*) → exportar XML → subir a banca online. | **Nativo exclusivo de Odoo Enterprise** (`account_sepa`, `account_batch_payment`). En **Community** requiere módulos **OCA** (`OCA/bank-payment`). |
| **SEPA Direct Debit (SDD)** | **Adeudos directos entrantes** (domiciliaciones a clientes, suscripciones). | **`pain.008`** (ej. `pain.008.001.02` u otra versión configurada en el diario). | Registrar **Mandato SEPA** firmado en la ficha del cliente → cobrar facturas por domiciliación → agrupar en lote SDD → exportar XML al banco. | **Nativo exclusivo de Odoo Enterprise** (`account_sepa_direct_debit`). En **Community** requiere módulos **OCA**. |

### 4.2 EDI y Localización Fiscal Española (`l10n_es`) en Odoo 18/19
El Intercambio Electrónico de Datos (**EDI**) permite emitir y recibir facturas electrónicas estructuradas directamente entre sistemas y administraciones tributarias. En la localización oficial de España:

| Estándar / Sistema | Módulo oficial Odoo 18/19 | Propósito y alcance técnico |
| :--- | :--- | :--- |
| **Facturae (FACe / B2G)** | `l10n_es_edi_facturae` | Genera XML **Facturae** firmado con certificado digital para facturación obligatoria a Administraciones Públicas españolas (códigos DIR3: Oficina Contable, Órgano Gestor y Unidad Tramitadora). |
| **Veri\*Factu (Ley Antifraude)** | `l10n_es_edi_verifactu` (+ `l10n_es_edi_verifactu_pos` para TPV) | Cumplimiento del Reglamento de sistemas informáticos de facturación: genera registros inalterables encadenados mediante **hash SHA-256**, imprime **código QR** verificable y remite registros XML a la **AEAT**. |
| **SII (Suministro Inmediato de Información)** | `l10n_es_edi_sii` | Envío telemático casi en tiempo real de los libros registro de IVA a la AEAT (obligatorio para grandes empresas > 6 M€, REDEME o acogimiento voluntario). |
| **TicketBAI (País Vasco)** | `l10n_es_edi_tbai` y `l10n_es_pos_tbai` | Cumplimiento foral obligatorio para las Diputaciones de Álava, Bizkaia y Gipuzkoa. |
| **Peppol / UBL** | `account_edi_ubl_cii` / `account_peppol` | Facturación electrónica estructurada UBL/CII para intercambio europeo transfronterizo B2B y B2G a través de la red Peppol. |

### 4.3 Webhooks nativos en Odoo 17–19 (`base_automation` / `base.automation`)
Los webhooks permiten integración **event-driven en tiempo real** sin escribir controladores HTTP a medida. Se configuran mediante **Reglas de automatización** (`base.automation`, accesible desde **Odoo Studio → Automatización** o en Modo Desarrollador desde *Ajustes → Técnico → Automatización → Reglas de automatización*):

- **Webhooks salientes (Odoo → Sistema externo):**
  - **Disparador:** cualquier evento de modelo (*Al guardar*, *Campos actualizados*, *Condiciones de tiempo*, *Al eliminar*, etc.).
  - **Acción a realizar:** **`Enviar notificación de webhook`** (*Send Webhook Notification*).
  - **Configuración:** URL destino, selección de campos del registro a incluir y vista previa automática del **payload JSON** enviado vía `HTTP POST` (incluye `_model`, `_id` y campos elegidos).
- **Webhooks entrantes (Sistema externo → Odoo):**
  - **Disparador:** **`En webhook`** (*On Webhook*).
  - **Funcionamiento:** Odoo genera una **URL única de webhook** con token. Al recibir una petición `HTTP POST` con carga JSON desde un servicio externo (Make, Zapier, Shopify, app propia), evalúa la expresión de **Registro destino** (*Target Record*) sobre el diccionario `payload` y ejecuta las acciones configuradas (actualizar registros, crear tareas, ejecutar código Python, enviar correos).
- **Advertencia oficial:** probar siempre los webhooks en una base de datos duplicada/staging antes de activarlos en producción para evitar bucles infinitos o degradación del servidor.

### 4.4 Conectores E-commerce externos (Matiz clave frente a la slide 14 UD4)
La diapositiva 14 agrupa Amazon, Shopify y WooCommerce como si tuvieran el mismo tipo de integración con Odoo. La realidad verificada en la documentación oficial de Odoo 18 y 19 presenta **tres niveles distintos**:

| Plataforma externa | Estado oficial en Odoo 18.0 | Estado oficial en Odoo 19.0 | Alcance técnico |
| :--- | :--- | :--- | :--- |
| **Amazon** | **Conector nativo oficial** (Enterprise, `sale_amazon`). | **Conector nativo oficial** (Enterprise). | Conecta vía Amazon **SP-API**; soporta **FBM** y **FBA**, múltiples cuentas/marketplaces, importación automática de pedidos y sincronización de envíos/stock. |
| **Shopify** | **NO nativo** (requiere módulos de terceros/partners en Odoo Apps Store o OCA). | **Conector nativo oficial** (`shopify_connector`). | En Odoo 19 sincroniza de forma nativa productos, variantes, pedidos confirmados, stock bidireccional, entregas/tracking y devoluciones/notas de crédito. |
| **WooCommerce** | **NO nativo** (conector de terceros en Odoo Apps Store o comunidad OCA). | **NO nativo** (conector de terceros o OCA). | Integración externa vía **WooCommerce REST API**; requiere mantenimiento de módulo de terceros en cada cambio de versión de Odoo. |

- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/applications/finance/accounting/payments/sepa_payments.html
  - https://www.odoo.com/documentation/18.0/applications/finance/accounting/payments/batch.html
  - https://www.odoo.com/documentation/18.0/applications/finance/fiscal_localizations/spain.html
  - https://www.odoo.com/documentation/19.0/applications/finance/fiscal_localizations/spain.html
  - https://www.odoo.com/documentation/18.0/applications/studio/automated_actions.html
  - https://www.odoo.com/documentation/18.0/applications/sales/sales/amazon_connector.html
  - https://www.odoo.com/documentation/19.0/applications/sales/sales/shopify_connector.html

---

## 5. Metodología Oficial de Implantación de Odoo (*Odoo Implementation Methodology*) y Límites Reales de Odoo Education (`edu-`)

### 5.1 Principios vigentes de la Metodología Oficial de Implantación (OIM / QuickStart)
La metodología oficial de Odoo prioriza entregas **a tiempo y en presupuesto** maximizando la adopción del estándar y minimizando la deuda técnica:

#### A. Fases del proyecto y reparto temporal estándar (QuickStart)
| Fase | Peso estándar | Objetivo y entregables clave |
| :--- | :---: | :--- |
| **1. Análisis ROI / GAP** | **~10 %** | Evaluación de procesos actuales (*As-Is*) con *Key Users*, comparación contra el estándar de Odoo (*GAP Analysis*), dimensionamiento del ROI, alcance y presupuesto. |
| **2. Kick-Off** | **~5 %** | Alineación de expectativas entre dirección y equipo implantador, reglas de gobernanza y formación inicial estándar del **SPoC**. |
| **3. Implantación** | **~80 %** | Ciclos iterativos por aplicación/proceso: configuración estándar, prototipos validados, importación de datos maestros, desarrollos a medida estrictamente mínimos y formación a *Key Users*. |
| **4. Go-Live (Puesta en marcha)** | **~5 %** | Formación a usuarios finales, corte a producción (*cutover*), soporte intensivo inicial y corrección de incidencias post-arranque. |

*(Nota: en proyectos empresariales de mayor complejidad o guías de Partner Bootcamp de Odoo Slides, el bloque de implantación se desglosa a veces en subfases detalladas: Kick-Off ~10 %, GAP y Prototipo ~15 %, Importación de datos y Desarrollo específico ~50 %, Validación y Formación ~10 %, Go-Live ~10 %).*

#### B. El papel crítico del SPoC (*Single Point of Contact*)
- Es el **interlocutor único** del lado del cliente.
- **Requisitos imprescindibles:** debe contar con **autoridad real de decisión** (para validar flujos estándar y decir «no» a peticiones superfluas), **disponibilidad de tiempo dedicada** al proyecto y liderazgo en la **gestión del cambio** (*change management*).
- Debe aprender a fondo Odoo estándar (apoyándose en *Odoo Slides* / eLearning) para no intentar replicar mecánicamente los vicios del ERP anterior.

#### C. Minimizar el desarrollo a medida: la regla del ~25 % anual de deuda técnica
- Odoo documenta que cada desarrollo a medida (*customization*) arrastra una **deuda técnica media de ~25 % anual sobre su coste inicial de desarrollo** (aproximadamente **~17 % en mantenimiento continuo** + **~8 % en costes de migración/actualización** en futuras versiones).
- **Regla de oro:** el cliente define *qué* necesidad de negocio tiene; el consultor/implantador decide *cómo* resolverla priorizando siempre **configuración estándar → adaptación del proceso del cliente → desarrollo a medida solo si aporta ventaja competitiva crítica o exigencia legal ineludible**.

#### D. Matriz de Oportunidades Digitales (*Digital Opportunities Matrix*)
Herramienta de priorización que cruza **Valor / Impacto de negocio** frente a **Esfuerzo / Complejidad de implantación**:

| Cuadrante | Impacto / Valor | Esfuerzo / Complejidad | Estrategia oficial de decisión |
| :--- | :---: | :---: | :--- |
| **Quick Wins** (*Victorias rápidas*) | Alto | Bajo | **Prioridad máxima:** implantar en la primera fase para generar valor inmediato y confianza del equipo. |
| **Game Changers** (*Transformadores*) | Alto | Alto | Proyectos estratégicos capaces de transformar el negocio, pero con mayor riesgo: planificar en fases controladas tras consolidar la base. |
| **Fine Tuning** (*Ajuste fino*) | Bajo | Bajo | Mejoras menores cómodas de aplicar: **posponer a fases posteriores al Go-Live**. |
| **To Avoid** (*A evitar*) | Bajo | Alto | **Descartar / rechazar:** consumen presupuesto y crean deuda técnica sin retorno proporcional. |

### 5.2 Limitaciones reales del Programa Odoo Education (`edu-`)
Las instancias del Programa Educativo de Odoo (`odoo.com/education`, habitualmente creadas con el prefijo **`edu-`** mediante `odoo.com/trial?edu`) corren sobre **Odoo Online (SaaS)** con licencia **Odoo Enterprise completa y usuarios ilimitados**:

| Aspecto | Regla oficial verificada | Consecuencia práctica para el alumnado DAM |
| :--- | :--- | :--- |
| **Duración de validez** | **24 meses** gratuitos (frente a los 15 días de un trial comercial estándar). | Permite trabajar todo el ciclo/curso sobre la misma empresa simulada sin coste. |
| **Código Python propio** | **No permitido** en Odoo Online (SaaS). Solo admite personalización vía **Odoo Studio**, vistas XML heredadas, campos manuales `x_` y acciones de servidor/automatización (`base.automation`) en entorno restringido. | Para desarrollar e instalar módulos Python completos (RA-5) es obligatorio usar **Odoo On-Premise / Docker local** o **Odoo.sh**. |
| **Backups y vencimiento** | Se pueden descargar copias `.zip` desde el gestor de BD mientras la instancia está activa, pero **NO está permitido restaurar una copia en una nueva BD educativa** para reiniciar el plazo de 24 meses, ni ampliar/renovar la BD una vez expirada (al caducar se desactiva/pierde el acceso a la descarga). | Descargar copias de seguridad preventivas antes de entregar el proyecto final o acercarse a la expiración. |
| **Actividad periódica** | Las bases de datos gratuitas en Odoo Online están sujetas a políticas de ciclo de vida e inactividad de la nube. | Recomendable iniciar sesión periódicamente (al menos **cada 3 meses**) para evitar desactivación o archivado por inactividad antes de los 24 meses. |

- **Fuentes oficiales:**
  - https://www.odoo.com/slides
  - https://www.odoo.com/es_ES/slides
  - https://www.odoo.com/education/program
  - https://www.odoo.com/es_ES/education/program
  - https://www.odoo.com/documentation/18.0/administration/odoo_online.html
  - https://www.odoo.com/documentation/18.0/administration/hosting.html
