# Investigación Primaria · SGE RA-1 (UD1 · Identificación de Sistemas ERP/CRM + Presentación e Instalación de Odoo)

Notas técnicas, económicas y normativas verificadas exclusivamente contra **fuentes primarias oficiales** (`odoo.com`, `sap.com`, `microsoft.com`, `sage.com/es-es`, `infor.com`, `salesforce.com`, `hubspot.com`, `zoho.com`, `boe.es`, `sede.agenciatributaria.gob.es`, `incibe.es`, `eur-lex.europa.eu`) para enriquecer y actualizar la guía de estudio de **Sistemas de Gestión Empresarial (SGE) · RA-1 (2.º DAM)**.

---

## 0. Correcciones Críticas Respecto a los Apuntes Antiguos (2020)

| Punto en diapositivas antiguas (2020) | Realidad verificada actual | Impacto en SGE · RA-1 |
| :--- | :--- | :--- |
| **Odoo 13** como versión de referencia | **Odoo 13 está fuera de soporte estándar.** Odoo publica 1 versión mayor al año (otoño) y solo da soporte estándar a las **3 últimas versiones mayores** (p. ej. Odoo 18, 19 y 20 según año vigente). | En el aula y en proyectos actuales debe trabajarse con **Odoo 18 / 19** (o la versión estable vigente dentro de la ventana de 3 versiones). |
| **«SAP → SAP HANA / Oracle»** | **SAP S/4HANA funciona EXCLUSIVAMENTE sobre la base de datos en memoria SAP HANA.** Oracle, SQL Server y DB2 solo eran compatibles con el antiguo **SAP ECC (Business Suite 7)**, cuyo mantenimiento estándar termina el **31/12/2027**. | Corregir el error conceptual clásico: en S/4HANA no existe opción Oracle; la migración desde ECC exige migrar también a SAP HANA. |
| **Odoo Education: «10 meses con prefijo `edu-`»** | El programa educativo oficial actual ofrece **bases de datos gratuitas de 24 meses (2 años)** en Odoo Online con usuarios ilimitados y apps Enterprise (incluido Studio), usando el prefijo **`edu-`** (o plantillas compartidas del docente), requiriendo iniciar sesión al menos cada 3 meses. | Permite cubrir el ciclo completo de 2 años de DAM sin perder la instancia entre cursos. |
| **Facturación en ERP sin exigencia legal de software** | En España rigen la **Ley Antifraude 11/2021**, el **RD 1007/2023 (Veri*Factu)**, la **Orden HAC/1177/2024** y la **Ley 18/2022 (Crea y Crece) + RD 238/2026** (factura electrónica B2B). | La compatibilidad fiscal española (**Veri*Factu, SII, TicketBAI, factura electrónica B2B**) es hoy un criterio de selección técnico-legal obligatorio. |

---

## 1. Odoo Actual (Odoo 18 / 19): Arquitectura, Ediciones, Hosting, Precios y Flujo de Datos

### 1.1 Versiones vigentes, ciclo anual y política de soporte
- **Ciclo de lanzamiento anual:** Odoo publica una nueva versión mayor cada otoño (habitualmente entre septiembre y octubre, coincidiendo con *Odoo Experience*): **Odoo 18** (octubre de 2024), **Odoo 19** (septiembre de 2025) y **Odoo 20** (septiembre de 2026).
- **Política de soporte («regla de las 3 versiones»):** Odoo ofrece **soporte estándar** (parches de seguridad críticos y correcciones de errores) únicamente para las **3 versiones mayores más recientes**.
- **Matiz sobre «LTS»:** Odoo **no** distingue entre versiones estándar y versiones «LTS» al estilo de Ubuntu; **todas las versiones mayores anuales tienen exactamente 3 años de soporte estándar**. Al salir una nueva versión mayor, la más antigua de las tres sale del soporte estándar.
- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/administration/supported_versions.html
  - https://www.odoo.com/documentation/19.0/administration/supported_versions.html

### 1.2 Arquitectura técnica oficial y modelos `res.users` vs `res.partner`
- **Arquitectura de 3 capas (*three-tier architecture*):**
  1. **Capa de Presentación (Frontend):** HTML5, CSS y JavaScript sobre **Owl (Odoo Web Library)**, el framework reactivo basado en componentes creado por Odoo (inspirado en React/Vue), que sustituye progresivamente los antiguos widgets de jQuery.
  2. **Capa de Lógica / Aplicación (Backend):** Desarrollada íntegramente en **Python** (mínimo **Python 3.10+** en Odoo 18) con un **ORM propio** que abstrae el acceso a datos y expone APIs RPC/JSON/REST. En producción se recomienda el **modo multiproceso (`--workers > 0`)** frente al modo multihilo por defecto para aprovechar múltiples núcleos y evitar el cuello de botella del GIL de Python.
  3. **Capa de Datos (SGBD):** **PostgreSQL es el único SGBD soportado oficialmente** (puerto por defecto `5432`; PostgreSQL 12+ en Odoo 18 y PostgreSQL 13+ en Odoo 19; recomendación óptima en producción v15/v16+).
- **Por qué Odoo separa `res.users` (Usuarios) de `res.partner` (Contactos):**
  - **`res.partner` (Contactos):** almacena cualquier entidad física o jurídica con la que la empresa interactúa (clientes, proveedores, empresas, empleados, direcciones de envío/facturación, NIF/VAT, teléfono, email). **No implica acceso al sistema.**
  - **`res.users` (Usuarios del sistema):** gestiona credenciales de autenticación, grupos de seguridad (RBAC), permisos de acceso y preferencias de quienes inician sesión.
  - **Relación técnica (`_inherits` — herencia por delegación):** `res.users` delega en `res.partner` (`partner_id`). Por ello:
    - Al crear un usuario en *Ajustes → Usuarios*, Odoo **crea automáticamente un registro `res.partner` asociado** (necesario para mensajería interna, seguidores del *Chatter* y asignación de documentos).
    - Puede haber **miles de `res.partner` sin `res.users`** (clientes/proveedores que nunca inician sesión), pero **nunca un `res.users` sin `res.partner`**.
  - **Tipos de usuario en `res.users`:**
    1. **Usuario Interno (*Internal User*):** empleados con acceso al backend; **son los únicos que consumen licencia de pago en Odoo Enterprise**.
    2. **Usuario de Portal (*Portal User*):** clientes/proveedores externos con acceso restringido a su portal web (ver facturas, presupuestos, pedidos, tickets); **no consumen licencia de usuario**.
    3. **Usuario Público (*Public User*):** visitantes anónimos del sitio web / e-commerce.
- **Fuentes oficiales:**
  - https://www.odoo.com/documentation/18.0/administration/on_premise.html
  - https://www.odoo.com/documentation/18.0/administration/install.html
  - https://www.odoo.com/documentation/18.0/developer/reference/backend/orm.html
  - https://www.odoo.com/documentation/18.0/developer/reference/frontend/owl_components.html
  - https://www.odoo.com/documentation/18.0/applications/general/users.html

### 1.3 Ediciones (Community vs Enterprise) y 3 tipos de Hosting oficiales

#### Comparativa de ediciones
| Característica | Odoo Community | Odoo Enterprise |
| :--- | :--- | :--- |
| **Licencia** | Open Source (**LGPL v3**), **gratuita** | **Propietaria comercial** (suscripción por usuario interno/mes) |
| **Soporte y actualizaciones** | Comunidad (foros/OCA); migraciones de BD manuales | Soporte oficial de Odoo S.A. y **upgrades de versión incluidos** |
| **App móvil nativa (iOS/Android)** | No incluida oficialmente | **Incluida** (app oficial Odoo) |
| **Odoo Studio (No-Code)** | No disponible | **Disponible** (en plan Custom) |
| **Contabilidad** | Facturación básica y apuntes elementales | **Contabilidad completa** (OCR de facturas, conciliación bancaria, activos, presupuestos, localizaciones fiscales avanzadas) |
| **Apps exclusivas Enterprise** | Core básico (CRM, Ventas, Compras, Inventario, Proyectos, Sitio Web) | Añade **Helpdesk, Marketing Automation, Sign, Documents, Field Service, IoT, Nóminas, Spreadsheet BI, VoIP**, etc. |
| **Hosting permitido** | Solo **On-Premise** (servidor propio / VPS / Docker) | **Odoo Online (SaaS)**, **Odoo.sh (PaaS)** u **On-Premise** |

#### Comparativa de los 3 modelos oficiales de hosting
| Criterio | Odoo Online (SaaS) | Odoo.sh (PaaS) | On-Premise (Autogestionado) |
| :--- | :--- | :--- | :--- |
| **Ediciones compatibles** | Solo Enterprise | Solo Enterprise | **Community y Enterprise** |
| **Módulos a medida (Python) / terceros** | **No permitidos** (solo apps oficiales y Studio en plan Custom) | **Sí** (integración nativa con **GitHub**, CI y ramas Producción / Staging / Desarrollo) | **Sí** (control total sobre código, módulos OCA y dependencias del SO) |
| **Gestión de infraestructura y backups** | 100 % gestionada por Odoo S.A. | Gestionada por Odoo S.A. (backups, monitorización y entornos de pruebas automatizados) | 100 % responsabilidad de la empresa o partner (SO, PostgreSQL, parches, backups) |
| **Coste de alojamiento** | Incluido en la licencia Enterprise | **Coste adicional** según workers, almacenamiento y ramas *staging* | Coste propio de servidor/VPS/cloud y administración de sistemas |

- **Fuentes oficiales:**
  - https://www.odoo.com/page/editions
  - https://www.odoo.com/documentation/18.0/administration/odoo_sh.html
  - https://www.odoo.com/documentation/18.0/administration/on_premise.html

### 1.4 Precios oficiales actuales en España / Europa (`odoo.com/es_ES/pricing`)
*Tarifas orientativas en EUR por usuario interno/mes (sin IVA), sujetas a promociones vigentes de primer año y región fiscal dentro de la UE:*

| Plan | Precio orientativo (EUR / usuario / mes) | Condiciones y capacidades clave |
| :--- | :--- | :--- |
| **Una aplicación gratis (*One App Free*)** | **0 €** (gratis indefinidamente) | **Usuarios ilimitados** en Odoo Online para **1 sola aplicación** (y sus dependencias técnicas obligatorias). Si se instala una **2.ª aplicación independiente**, la base de datos pasa a requerir plan de pago. |
| **Estándar (*Standard*)** | ~**19,90 €** (promo 1.er año anual) · ~**24,90 €** (anual lista) · ~**31,10 €** (mensual) | **Todas las aplicaciones** de Odoo incluidas, alojamiento en **Odoo Online (SaaS)** y soporte/upgrades. **Sin** Studio, **sin** multi-compañía, **sin** API externa y **sin** código a medida. |
| **Personalizado (*Custom*)** | ~**35,90 € – 44,90 €+** (anual según tarifa/promoción; ~**49 € – 61 €** en modalidad mensual o tarifa actualizada) | Todas las apps + **Odoo Studio**, **multi-compañía**, **API externa** (integración con terceros) y libre elección de hosting (**Odoo Online**, **Odoo.sh** —con coste PaaS aparte— u **On-Premise**). |

> **Nota práctica para clase:** Las tarifas exactas en euros deben contrastarse siempre en el configurador oficial de España (`odoo.com/es_ES/pricing`), ya que Odoo aplica descuentos promocionales el primer año y ajustes periódicos por país/divisa.

- **Fuentes oficiales:**
  - https://www.odoo.com/es_ES/pricing
  - https://www.odoo.com/pricing

### 1.5 Programa Educativo oficial (`odoo.com/education`)
- **Duración actual:** Las bases de datos educativas tienen una validez gratuita de **24 meses (2 años)** (en etapas anteriores del programa la duración era de 10 meses, motivo por el que las diapositivas de 2020 mencionaban esa cifra).
- **Condiciones y funcionamiento:**
  - **Usuarios ilimitados** y acceso completo a **Odoo Enterprise** (incluido Odoo Studio) en **Odoo Online** sin coste para docentes y alumnado.
  - Creación mediante el **prefijo `edu-`** en el nombre de la base de datos (p. ej., `edu-dam2-empresa`) o desde las plantillas compartidas del portal educativo.
  - **Requisito de actividad:** es necesario iniciar sesión al menos **una vez cada 3 meses** para evitar la desactivación automática por inactividad.
  - Incluye recursos docentes oficiales, bases de datos duplicables por el profesorado y el juego de simulación empresarial ***Scale-Up!***
- **Fuentes oficiales:**
  - https://www.odoo.com/education
  - https://www.odoo.com/slides/slide/what-is-an-educational-database-12614

### 1.6 Flujo oficial de Importación y Exportación (CSV / XLSX) y External IDs
- **Formatos soportados:** `.csv` (UTF-8) y hojas de cálculo Excel (`.xlsx`, `.xls`).
- **Papel crítico de los *External IDs* (IDs externos / columna `id`):**
  - Son identificadores textuales únicos que vinculan cada registro de un fichero externo con su registro interno en PostgreSQL (`ir.model.data`).
  - **Actualizar sin duplicar:** al importar un fichero con columna `External ID`, si el ID ya existe en la BD, **Odoo actualiza ese registro**; si no existe, crea uno nuevo. Sin `External ID`, reimportar un listado de clientes o productos genera **registros duplicados**.
  - **Campos relacionales (`Many2one`, `One2many`, `Many2many`):** permiten enlazar tablas de forma inequívoca referenciando el ID externo del registro padre (p. ej. `category_id/id` para asignar categoría a un producto o `parent_id/id` para vincular un contacto a su empresa).
- **Exportación compatible con importación:** en vista de lista → seleccionar registros → *Acciones (⚙) → Exportar* → activar la casilla **«Quiero actualizar datos (exportación compatible con importación)» / *Updatable fields only***, que inyecta automáticamente la columna `External ID` (oculta por defecto).
- **Botón *Test* (Probar) antes de importar:** en *Acciones → Importar registros*, pulsar siempre **Test** realiza una simulación (*dry-run*) contra la base de datos sin confirmar cambios, reportando línea y columna exacta de errores de formato, campos obligatorios vacíos o relaciones inexistentes antes de ejecutar **Importar**.
- **Fuente oficial:**
  - https://www.odoo.com/documentation/18.0/applications/essentials/export_import_data.html

---

## 2. Comparativa Oficial de los 5 ERPs del Temario

### 2.1 Tabla comparativa de síntesis

| ERP | Fabricante / Licencia | SGBD oficial | Modalidades de despliegue | Público objetivo | Modelo de precios orientativo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SAP S/4HANA** | SAP SE · Propietario | **Exclusivamente SAP HANA** *(in-memory)* | Cloud Public (*GROW*), Cloud Private (*RISE*), On-Premise | Grandes empresas y multinacionales (y *mid-market* vía Public Cloud) | Suscripción anual por *FUE* (Full Use Equivalents) / presupuesto a medida |
| **Microsoft Dynamics 365** | Microsoft · Propietario | **Azure SQL** (SaaS) / **SQL Server** (On-Prem) + **Microsoft Dataverse** | Cloud SaaS (Azure) mayoritario; opción On-Premise en Business Central | **Business Central:** pymes · **Finance & SCM:** grandes empresas | BC Essentials ~**65,50–69,30 €** ($80) · Premium ~**93,60–95,30 €** ($110) · Team Members ~**6,90–7,50 €** ($8) · F&SCM desde ~$210/u/mes |
| **Odoo ERP** | Odoo S.A. · **Open-Core** (Community LGPL v3 / Enterprise propietario) | **Exclusivamente PostgreSQL** | Odoo Online (SaaS), Odoo.sh (PaaS), On-Premise | Micropymes, pymes y medianas empresas (muy modular) | **One App Free (0 €)** · Standard ~**19,90–24,90 €**/u/mes · Custom ~**35,90–44,90 €+**/u/mes (Community: 0 € licencia) |
| **Sage 200** | Sage · Propietario | **Microsoft SQL Server** (Express / Standard / Enterprise) | On-Premise (Windows Server) y Cloud (*Sage Partner Cloud*) / Híbrido | **Pymes españolas** (fuerte adaptación fiscal/laboral local) | Suscripción modular por módulos y usuarios vía partners (planes base orientativos desde ~50–235 €/mes + implantación) |
| **Infor CloudSuite** | Infor (Koch) · Propietario | Infraestructura cloud gestionada en **AWS** (motores relacionales/datalake gestionados en AWS) | **Cloud multi-tenant nativo sobre AWS** (y legado On-Premise en migración) | Empresas medianas y grandes con **alta especialización industrial** | Suscripción SaaS empresarial bajo presupuesto (por vertical, módulos y usuarios) |

### 2.2 Detalle técnico y matices clave por ERP

1. **SAP S/4HANA (`sap.com`)**
   - **Módulos nucleares:** Finanzas (FI/CO), Compras y Materiales (MM), Ventas y Distribución (SD), Producción (PP), Gestión de Almacenes (EWM), Proyectos (PS), RRHH (SuccessFactors).
   - **Corrección técnica crítica (S/4HANA vs ECC):** El antiguo **SAP ECC 6.0 (SAP Business Suite 7)** admitía múltiples SGBD (Oracle, Microsoft SQL Server, IBM DB2, MaxDB). Sin embargo, **SAP S/4HANA está rediseñado exclusivamente sobre la base de datos en memoria y almacenamiento columnar SAP HANA**. El mantenimiento estándar (*mainstream maintenance*) de SAP Business Suite 7 / ECC finaliza el **31 de diciembre de 2027** (con mantenimiento extendido opcional hasta 2030), mientras que SAP garantiza mantenimiento estándar para **SAP S/4HANA hasta 2040**.
   - **Fuentes oficiales:**
     - https://www.sap.com/products/erp/s4hana.html
     - https://news.sap.com/2020/02/sap-s4hana-maintenance-2040-clarity-choice-sap-business-suite-7/

2. **Microsoft Dynamics 365 (`microsoft.com`)**
   - **Dos familias ERP diferenciadas:**
     - **Dynamics 365 Business Central (pymes):** sucesor de Navision/NAV; ofrece planes **Essentials** (finanzas, compras, ventas, inventario, proyectos, almacén), **Premium** (añade **fabricación** y **gestión de servicios/SAT**), **Team Members** (lectura/aprobaciones) y **Device** (terminales compartidos de almacén/planta).
     - **Dynamics 365 Finance & Supply Chain Management (F&SCM, grandes empresas):** sucesor de Axapta/AX; orientado a multinacionales con consolidación financiera global y logística/fabricación compleja.
   - **Arquitectura e integración:** despliegue SaaS gestionado sobre **Azure SQL** (sin acceso SQL directo en SaaS; extensibilidad mediante **AL Extensions**, APIs REST/OData v4 y **tablas virtuales en Microsoft Dataverse**), con integración nativa con **Microsoft 365 (Excel, Outlook, Teams), Power Platform y Copilot**.
   - **Fuentes oficiales:**
     - https://www.microsoft.com/es-es/dynamics-365/products/business-central
     - https://www.microsoft.com/es-es/dynamics-365/products/finance
     - https://www.microsoft.com/es-es/dynamics-365/products/supply-chain-management

3. **Odoo ERP (`odoo.com`)**
   - Arquitectura open-core Python + PostgreSQL + Owl, más de 40 apps oficiales integradas en una única BD sin conectores, detallado en la **Sección 1**.
   - **Fuentes oficiales:** https://www.odoo.com/es_ES/pricing · https://www.odoo.com/page/editions

4. **Sage 200 (`sage.com/es-es`)**
   - ERP modular referente para pymes en España (Finanzas, Comercial, Fabricación, Proyectos, CRM, Laboral).
   - **Ventaja diferencial local:** cumplimiento nativo y declaraciones responsables para la fiscalidad española: **SII** (Suministro Inmediato de Información), **TicketBAI** (Haciendas Forales vascas) y **Veri*Factu** (RD 1007/2023).
   - **Arquitectura:** cliente-servidor Windows / .NET sobre **Microsoft SQL Server** (recomendado SQL Server 2022+ y Windows Server actualizados), desplegable en local o en nube gestionada (*Sage Partner Cloud*).
   - **Fuentes oficiales:**
     - https://www.sage.com/es-es/productos/sage-200/
     - https://www.sage.com/es-es/blog/verifactu/

5. **Infor CloudSuite / Infor ERP (`infor.com`)**
   - Diferenciación por **micro-verticalización industrial de serie** para reducir personalizaciones a medida: **Infor CloudSuite Industrial / LN** (fabricación discreta y compleja), **Distribution** (distribución y WMS), **Automotive** (OEM y proveedores Tier, secuencias JIT/JIS y vehículo eléctrico) y **Aerospace & Defense** (trazabilidad estricta y cumplimiento de defensa).
   - **Infraestructura e IA:** desplegado de forma nativa sobre **Amazon Web Services (AWS)**, integrando analítica e *Infor Industry AI Agents* apoyados en servicios como Amazon Bedrock.
   - **Fuentes oficiales:**
     - https://www.infor.com/solutions/erp
     - https://www.infor.com/technology/cloud

---

## 3. Comparativa Oficial de los 5 CRMs del Temario

### 3.1 Tabla comparativa de síntesis

| CRM | Arquitectura / SGBD | Funcionalidades diferenciales | Plataforma de IA oficial | Precios oficiales orientativos (usuario / mes, anual) |
| :--- | :--- | :--- | :--- | :--- |
| **Salesforce Sales Cloud** | SaaS **multi-tenant** propietario en la nube (actualizaciones estacionales automáticas) | Líder enterprise; máxima personalización, AppExchange, automatización compleja, Slack y Tableau | **Einstein AI** (predictiva/generativa) + **Agentforce** (agentes autónomos con *Flex Credits*) | **Free Suite:** 0 € (2 u.) · **Starter Suite:** 25 € · **Pro Suite:** 100 € · **Core** *(antes Enterprise)*: 195 € · **Advanced:** 395 € · **Max:** 550 € |
| **HubSpot CRM** | SaaS multi-tenant cloud organizado por *Hubs* (Marketing, Sales, Service, Content, Operations) | Excelente entrada *freemium* e *inbound marketing*; CRM central compartido entre todos los Hubs | **Breeze AI**: *Breeze Assistant* (incluido) + *Breeze Agents* (consumo por *HubSpot Credits*) | **Free CRM:** 0 € (herramientas base, hasta 2 usuarios) · **Starter:** ~7–20 $/€ · **Professional:** desde ~50 $/€ · **Enterprise:** desde ~75 $/€ *(según Hub/asiento)* |
| **Zoho CRM** | SaaS multi-tenant cloud dentro del ecosistema Zoho (45+ apps) | Gran relación calidad-precio para pymes; flujos *Blueprint*, inventario/CPQ, personalización por módulos | **Zia AI** (predicción de cierre, detección de anomalías, sentimiento; plena potencia en Enterprise/Ultimate) | **Free:** 0 € (hasta 3 u., 5.000 reg.) · **Standard:** 14 € · **Professional:** 23 € · **Enterprise:** 40 € · **Ultimate:** 52 € |
| **Microsoft Dynamics 365 Sales** | SaaS sobre **Microsoft Dataverse** (Azure) | Integración nativa total con **Outlook, Teams, Microsoft 365 y Power Platform** | **Copilot in Dynamics 365** + *Sales Insights* (scoring predictivo y resúmenes en Outlook/Teams) | **Professional:** ~$65 *(sin Copilot nativo)* · **Enterprise:** ~$105 *(con Copilot y límites de Insights)* · **Premium:** ~$150 *(Insights ilimitados + créditos Copilot)* |
| **Odoo CRM** | 3 capas **Python + PostgreSQL + Owl** (SaaS / PaaS / On-Premise) | **Integración nativa con el ERP** (Ventas, Facturación, Inventario, Marketing) en la misma BD, sin conectores | Asistentes y automatizaciones integradas en Odoo (IA agéntica en planes Custom) | **0 € usuarios ilimitados** en *One App Free* (si solo se usa CRM) · Incluido en planes Standard (~19,90–24,90 €) y Custom (~35,90–44,90 €+) |

### 3.2 Notas técnicas y fuentes primarias por CRM

- **Salesforce Sales Cloud:** su arquitectura **multi-tenant** comparte hardware e instancia de base de datos entre organizaciones con aislamiento lógico por metadatos, permitiendo desplegar actualizaciones globales sin migraciones manuales. Su oferta comercial actual combina suites de entrada (*Free / Starter / Pro Suite*) con los niveles empresariales reestructurados (*Core / Advanced / Max*) y **Agentforce** gestionado mediante *Flex Credits*.
  - Fuentes: https://www.salesforce.com/es/editions-pricing/sales-cloud/ · https://www.salesforce.com/sales/ · https://www.salesforce.com/agentforce/
- **HubSpot CRM:** destaca por su adopción progresiva: el plan gratuito permite gestionar contactos, empresas, negocios (*deals*) y tickets sin coste inicial, y al escalar se añaden asientos y *Hubs* (Sales, Marketing, Service). **Breeze Assistant** viene integrado en los asientos de pago, mientras que los **Breeze Agents** autónomos consumen créditos mensuales (*HubSpot Credits*).
  - Fuentes: https://www.hubspot.com/pricing · https://www.hubspot.com/products/crm · https://www.hubspot.com/products/artificial-intelligence
- **Zoho CRM:** opción muy competitiva en pymes por su plan gratuito hasta **3 usuarios** y sus tarifas en euros contenidas; a partir de *Professional* incorpora **Blueprint** (diseño estricto de procesos comerciales) y módulos de presupuestos/facturas, y en *Enterprise/Ultimate* despliega la analítica predictiva de **Zia**.
  - Fuentes: https://www.zoho.com/crm/zohocrm-pricing.html · https://www.zoho.com/crm/zia/
- **Microsoft Dynamics 365 Sales:** al residir directamente sobre **Microsoft Dataverse**, comparte esquema de datos y seguridad (Entra ID / RBAC) con Power Apps, Power Automate y los conectores de Business Central, permitiendo actualizar oportunidades y resumir reuniones directamente desde **Teams y Outlook**.
  - Fuentes: https://www.microsoft.com/es-es/dynamics-365/products/sales · https://www.microsoft.com/en-us/dynamics-365/products/sales/pricing
- **Odoo CRM:** su ventaja estructural frente a CRMs aislados es evitar la duplicación de clientes y el mantenimiento de integraciones externas (ETL/webhooks): una oportunidad ganada (`crm.lead`) genera directamente un presupuesto (`sale.order`), un albarán de almacén y una factura contable compartiendo el mismo `res.partner`.
  - Fuentes: https://www.odoo.com/app/crm · https://www.odoo.com/es_ES/pricing

---

## 4. Fundamentos de Sistemas de Información, Contabilidad, Normativa Española y Checklist Técnico (DAM)

### 4.1 Los 7 Sistemas de Información Empresariales (arquitectura funcional)

| Siglas | Nombre completo | Nivel organizativo | Función principal y tecnologías asociadas |
| :--- | :--- | :--- | :--- |
| **TPS** | *Transaction Processing System* | Operativo | Registra transacciones diarias repetitivas y de alto volumen (TPV, pedidos, nóminas, cobros) con propiedades ACID. |
| **BPM** | *Business Process Management* | Operativo / Táctico | Modela, automatiza, monitoriza y optimiza flujos de trabajo transversales (estándar **BPMN 2.0**). |
| **MIS** | *Management Information System* | Táctico / Gerencia media | Agrega datos procedentes de los TPS para generar informes periódicos, resúmenes y seguimiento de desviaciones. |
| **ERP** | *Enterprise Resource Planning* | Transversal (Operativo + Táctico) | Integra en una base de datos única los procesos nucleares de la empresa (finanzas, compras, ventas, inventario, producción, RRHH). |
| **DSS** | *Decision Support System* | Táctico / Estratégico | Apoya decisiones semiestructuradas mediante simulación (*what-if*) y **Business Intelligence**: **Data Warehouse** (repositorio histórico integrado), **OLAP** (análisis multidimensional en cubos *slice/dice/drill-down*) y **Data Mining** (descubrimiento de patrones y modelos predictivos). |
| **EIS** | *Executive Information System* | Estratégico (Alta dirección) | Cuadros de mando ejecutivos visuales de alto nivel con indicadores sintéticos (KPIs) internos y externos, con capacidad de *drill-down*. |
| **BSC** | *Balanced Scorecard* (Cuadro de Mando Integral) | Estratégico | Metodología formulada por **Robert S. Kaplan y David P. Norton (1992, *Harvard Business Review*)** que traduce la estrategia en objetivos e indicadores equilibrados en **4 perspectivas**: **1) Financiera**, **2) Clientes**, **3) Procesos Internos** y **4) Aprendizaje y Crecimiento**. |

- **Referencias fundacionales:**
  - Kaplan, R. S., & Norton, D. P. (1992). *The Balanced Scorecard—Measures That Drive Performance*. Harvard Business Review: https://hbr.org/1992/01/the-balanced-scorecard-measures-that-drive-performance-2
  - OMG BPMN 2.0 Specification: https://www.omg.org/spec/BPMN/2.0/

### 4.2 Conceptos contables clave en ERP (Plan General de Contabilidad — España)
Alineados con el **Plan General de Contabilidad (Real Decreto 1514/2007, `BOE-A-2007-19884`)**:

- **Balance de Situación:** fotografía estática del patrimonio de la empresa en una fecha concreta. Cumple la ecuación contable fundamental:
  $$\text{Activo} = \text{Patrimonio Neto} + \text{Pasivo}$$
  - *Activo No Corriente* (inmovilizado a largo plazo) y *Activo Corriente* (existencias, clientes, tesorería a corto plazo).
  - *Patrimonio Neto* (fondos propios) + *Pasivo No Corriente* (deudas > 1 año) = *Capitales Permanentes*; *Pasivo Corriente* (deudas ≤ 1 año).
- **Fondo de Maniobra (*Working Capital*):** mide la capacidad de la empresa para afrontar sus obligaciones a corto plazo y financiar su ciclo operativo sin tensiones de liquidez:
  $$\text{Fondo de Maniobra} = \text{Activo Corriente} - \text{Pasivo Corriente}$$
  *(Equivalentemente: $\text{Capitales Permanentes} - \text{Activo No Corriente}$. Un valor positivo suele indicar equilibrio financiero; negativo señala posible riesgo de suspensión de pagos a corto plazo, salvo modelos con cobro al contado y pago diferido como gran distribución).*
- **Cuenta de Explotación / Cuenta de Pérdidas y Ganancias (PyG):** estado dinámico que resume **ingresos y gastos devengados** durante un ejercicio para calcular el resultado (Resultado de Explotación / EBIT, Resultado Financiero y Resultado del Ejercicio).
- **Tesorería (*Cash Flow* / Flujo de Caja):** registro de **cobros y pagos reales** (entradas y salidas efectivas de dinero en bancos/caja). **Distinción esencial en ERP:** una empresa puede dar beneficio en la PyG (facturas emitidas = ingresos devengados) y quebrar por falta de tesorería si los clientes no pagan a tiempo.
- **Presupuesto:** previsión cuantificada de ingresos, gastos e inversiones para un periodo futuro que el ERP contrasta contra la ejecución real (*análisis presupuestario y control de desviaciones*).
- **Fuente oficial:**
  - Real Decreto 1514/2007 (PGC): https://www.boe.es/buscar/act.php?id=BOE-A-2007-19884

### 4.3 Marco normativo español actual como criterio de selección de ERP (Veri*Factu y Factura Electrónica)
Hoy en España, elegir o implantar un ERP sin verificar su adaptación a la normativa tributaria y mercantil vigente supone un riesgo legal y sancionador directo:

1. **Ley 11/2021 (Ley Antifraude, `BOE-A-2021-11473`):** modificó el art. 29.2.j) de la Ley General Tributaria para prohibir el **«software de doble uso»** y exigir que los sistemas informáticos de facturación garanticen integridad, conservación, accesibilidad, legibilidad, trazabilidad e inalterabilidad de los registros.
2. **Real Decreto 1007/2023 (`BOE-A-2023-24840`) y Orden HAC/1177/2024 (`BOE-A-2024-22138`) — Reglamento Veri*Factu (SIF):**
   - Exigen generación de registros de facturación encadenados mediante huella criptográfica (*hash*), inclusión de **código QR** verificable en la factura y **declaración responsable** del fabricante del software.
   - Permite operar en modalidad **Veri*Factu** (remisión inmediata y automática de registros a la AEAT) o modalidad **No Veri*Factu** (conservación inalterable firmada localmente a disposición de la AEAT).
   - **Obligación para fabricantes y comercializadores de software:** vigente desde el **29 de julio de 2025** (prohibido comercializar ERP/software de facturación no adaptado).
3. **Ley 18/2022 («Ley Crea y Crece», `BOE-A-2022-15810`) y Real Decreto 238/2026 (`BOE-A-2026-7295`):**
   - Generalizan la **factura electrónica estructurada obligatoria en operaciones B2B** (entre empresas y profesionales) para combatir la morosidad comercial e integrar la solución pública de facturación electrónica.
4. **Calendario vigente convergente (AEAT):**
   - Tras la armonización normativa para unificar el despliegue técnico de Veri*Factu y la factura electrónica B2B, la **fecha límite obligatoria única** para que empresas, autónomos y profesionales tengan adaptados sus sistemas informáticos de facturación (SIF) es antes del **6 de octubre de 2028** (manteniéndose hasta entonces el periodo voluntario/de pruebas).
5. **Regímenes forales y específicos ya activos:** **SII** (Suministro Inmediato de Información del IVA para grandes empresas > 6 M€ o inscritas en REDEME) y **TicketBAI** (obligatorio en las Haciendas Forales del País Vasco).

- **Fuentes oficiales:**
  - Ley 11/2021: https://www.boe.es/buscar/act.php?id=BOE-A-2021-11473
  - Ley 18/2022 (Crea y Crece): https://www.boe.es/buscar/act.php?id=BOE-A-2022-15810
  - Real Decreto 1007/2023 (Veri*Factu): https://www.boe.es/buscar/act.php?id=BOE-A-2023-24840
  - Orden HAC/1177/2024: https://www.boe.es/buscar/doc.php?id=BOE-A-2024-22138
  - Real Decreto 238/2026: https://www.boe.es/buscar/doc.php?id=BOE-A-2026-7295
  - Portal SIF / Veri*Factu AEAT: https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu.html

### 4.4 Checklist técnico de implantación y verificación (RA-1 DAM)

| Fase / Dimensión | Qué verificar técnicamente antes y durante el despliegue | Referencia oficial |
| :--- | :--- | :--- |
| **1. Requisitos HW / SO / SGBD** | Dimensionar vCPU, RAM y almacenamiento SSD/NVMe según usuarios concurrentes; verificar compatibilidad de SO (Ubuntu/Debian LTS para Odoo; Windows Server para Sage 200), versión exacta de Python/PostgreSQL/SQL Server y configurar `--workers` + `postgresql.conf` (`shared_buffers`, `max_connections`) en producción. | `odoo.com/documentation/18.0/administration/on_premise.html` |
| **2. Entornos separados y pruebas** | Mantener separación estricta **Desarrollo → Staging (pruebas) → Producción** (nativa en Odoo.sh o mediante contenedores/VMs). Ejecutar pruebas piloto con usuarios reales, pruebas de carga y validación de migraciones mediante **External IDs + botón *Test***. | `odoo.com/documentation/18.0/administration/odoo_sh.html` |
| **3. Copias de seguridad (Regla 3-2-1)** | Aplicar la estrategia **3-2-1** recomendada por **INCIBE**: **3** copias de los datos (original + 2 backups), en **2** soportes/tecnologías distintos (p. ej. NAS local + nube), con al menos **1** copia *off-site* (fuera de las instalaciones y preferiblemente inmutable frente a ransomware). Verificar periódicamente la restauración real (**RPO** y **RTO**). | https://www.incibe.es/empresas/tematicas/copias-seguridad |
| **4. Seguridad y RBAC** | Aplicar el **principio de mínimo privilegio** mediante grupos y permisos por modelo/registro (RBAC), separar usuarios internos (`res.users`) de usuarios de portal, exigir contraseñas robustas / MFA, cifrar tráfico con **HTTPS/TLS** (proxy inverso Nginx/Caddy) y activar auditoría de accesos y bloqueo ante intentos fallidos. | `odoo.com/documentation/18.0/applications/general/users.html` |
| **5. Cumplimiento RGPD / LOPDGDD** | Dado que ERP y CRM tratan datos personales de clientes, proveedores y empleados: firmar contrato de Encargado del Tratamiento (DPA) si es SaaS, verificar ubicación de centros de datos (EEE/cláusulas tipo), cifrado en tránsito y reposo, gestión de derechos ARSULIPO y protocolo de notificación de brechas a la **AEPD en ≤ 72 horas** (art. 33 RGPD). | RGPD (UE 2016/679): https://eur-lex.europa.eu/eli/reg/2016/679/oj · LOPDGDD (LO 3/2018): https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673 · INCIBE: https://www.incibe.es/empresas |
| **6. Cumplimiento fiscal local** | Confirmar antes de contratar si el ERP incluye localización española oficial (PGC, modelos IVA/IRPF, SII, TicketBAI) y declaración responsable conforme al **RD 1007/2023 (Veri*Factu)** y factura electrónica B2B. | AEAT SIF / Veri*Factu: https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu.html |
