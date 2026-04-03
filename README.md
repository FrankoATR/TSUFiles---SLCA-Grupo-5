# 1. Nombre del Proyecto

**TSUFiles: Plataforma Web de Gestion Segura de Archivos Cifrados**

Proyecto orientado a la administracion de archivos personales en la web con autenticacion mediante Google, almacenamiento cifrado del lado del servidor y una base de datos preparada para explotacion analitica en Power BI.

# 2. Descripcion del Problema o Necesidad

Muchas soluciones de almacenamiento dependen por completo de servicios de terceros y no ofrecen suficiente control sobre el flujo interno de autenticacion, trazabilidad de uso, cifrado del contenido ni explotacion analitica del comportamiento del sistema. En contextos academicos, institucionales o de prototipado profesional, esto dificulta construir una plataforma demostrable, segura y medible.

TSUFiles aborda esa necesidad mediante una aplicacion web full stack que permite:

- Autenticacion segura con Google OAuth.
- Organizacion de archivos en carpetas privadas por usuario.
- Cifrado AES-256-GCM antes de persistir archivos en almacenamiento objeto.
- Trazabilidad de acciones del usuario mediante auditoria y sesiones web.
- Exposicion de datos operativos y agregados para Power BI sin incrustar el dashboard dentro de la aplicacion.

# 3. Categoria del Proyecto

La categoria que mejor describe el proyecto es:

- **Desarrollo Web y Aplicaciones**
- **Gestion Empresarial y Productividad**
- **Seguridad y Ciberseguridad**

El proyecto combina gestion documental, seguridad de la informacion y analitica operativa.

# 4. Tecnologias Seleccionadas

## 4.1 Tabla General de Tecnologias

| Tipo de Software | Tecnologia | Version | Funcion en el Proyecto |
|---|---|---:|---|
| Software Libre | Next.js | 15.1.0 | Framework full stack con App Router para frontend y API routes |
| Software Libre | React | 19.0.0 | Construccion de la interfaz de usuario |
| Software Libre | TypeScript | 5.7.0 | Tipado estatico del proyecto |
| Software Libre | Tailwind CSS | 3.4.16 | Estilado de la interfaz |
| Software Libre | Prisma ORM | 5.22.0 | Acceso a datos, sincronizacion de esquema y cliente ORM |
| Software Libre | PostgreSQL | 16 | Base de datos relacional principal |
| Software Libre | MinIO | latest | Almacenamiento de objetos compatible con S3 |
| Software Libre | Docker Compose | N/A | Orquestacion de contenedores para desarrollo y despliegue local |
| Software Libre | Jest | 29.7.0 | Pruebas unitarias |
| Software Libre | Zod | 3.23.0 | Validacion de entradas |
| Software Libre | AWS SDK S3 Client | 3.700.0 | Comunicacion con MinIO |
| Software Propietario | Google OAuth | OAuth 2.0 | Inicio de sesion unico del usuario |
| Software Propietario | Power BI | Externo | Consumo analitico de tablas y vistas en PostgreSQL |

## 4.2 Funcion de Cada Tecnologia

- **Next.js + React**: implementan la experiencia web, las paginas, layouts y endpoints del servidor.
- **TypeScript**: reduce errores de integracion entre frontend, backend y modelos.
- **Prisma + PostgreSQL**: modelan usuarios, archivos, carpetas, auditoria y sesiones web.
- **MinIO**: guarda el binario cifrado de los archivos fuera de la base de datos.
- **Google OAuth**: resuelve autenticacion real sin formularios locales de credenciales.
- **Power BI**: explota reportes conectandose directamente a la base de datos y a vistas agregadas.
- **Docker Compose**: estandariza el entorno con aplicacion, base de datos y almacenamiento objeto.

# 5. Justificacion de la Seleccion Tecnologica

La seleccion tecnologica responde a criterios de integracion, seguridad, mantenibilidad y demostracion profesional.

- **Next.js** permite centralizar frontend y backend en una sola base de codigo, reduciendo complejidad operativa.
- **TypeScript** aporta robustez en un proyecto con multiples capas y contratos de datos.
- **Prisma** agiliza el modelado y acceso seguro a PostgreSQL sin perder legibilidad.
- **PostgreSQL** ofrece una base solida tanto para operaciones transaccionales como para reporting.
- **MinIO** permite simular una arquitectura de almacenamiento objeto profesional sin depender de AWS en local.
- **Google OAuth** evita desarrollar un sistema de contrasenas propio y mejora la experiencia de acceso.
- **Power BI** se integra como herramienta analitica externa, lo que separa claramente la operacion transaccional del consumo ejecutivo.
- **Docker Compose** facilita replicar el entorno completo y reduce friccion de instalacion.

La combinacion de estas herramientas produce una solucion coherente: la aplicacion opera sobre datos seguros, registra actividad del usuario y deja la informacion preparada para analisis posterior.

# 6. Evaluacion de Factibilidad

## 6.1 Las tecnologias seleccionadas son compatibles entre si

**Si.**

Las piezas utilizadas son compatibles de forma natural:

- Next.js funciona correctamente con TypeScript, Tailwind y Auth.js.
- Prisma tiene soporte maduro para PostgreSQL.
- MinIO expone interfaz compatible con S3, por lo que puede usarse con `@aws-sdk/client-s3`.
- Power BI puede conectarse directamente a PostgreSQL para consultar tablas y vistas.
- Docker Compose puede orquestar todos los servicios requeridos para el entorno local.

## 6.2 Se cuenta con acceso a las herramientas necesarias

**Si.**

El proyecto puede ejecutarse localmente con herramientas accesibles:

- Docker y Docker Compose.
- Node.js 20 para desarrollo sin contenedores.
- Credenciales de Google OAuth configuradas por el equipo.
- Power BI Desktop para explotacion analitica externa.

## 6.3 Es viable completar el desarrollo en tres semanas

**Si, con alcance controlado.**

El proyecto es viable en tres semanas si se enfoca como MVP funcional con enfasis en autenticacion, gestion privada de archivos, cifrado, auditoria, dashboard de usuario y reporting externo. Funcionalidades mas avanzadas como compartir archivos, versionado, restauracion o colaboracion multiusuario deben quedar fuera del alcance inicial.

# 7. Plan de Trabajo (Cronograma de 3 Semanas)

| Semana | Actividades | Responsable(s) |
|---|---|---|
| Semana 1 | Levantamiento de requerimientos, definicion del alcance MVP, seleccion tecnologica, diseno de arquitectura, preparacion del entorno Docker, modelado inicial de base de datos y autenticacion con Google | Equipo de desarrollo |
| Semana 2 | Implementacion de modulos principales: subida de archivos, cifrado AES-256-GCM, almacenamiento en MinIO, gestion de carpetas, listados privados por usuario, descarga segura, eliminacion logica y auditoria de acciones | Equipo de desarrollo |
| Semana 3 | Construccion del dashboard de usuario, tracking de sesiones web, creacion de vistas SQL para Power BI, ajustes de interfaz, renombrado de archivos y carpetas, pruebas, documentacion tecnica y preparacion de la presentacion formal | Equipo de desarrollo |

# 8. Posibles Desafios y Soluciones Previstas

## Desafio 1: Integracion consistente entre autenticacion, base de datos y almacenamiento

**Riesgo:** que el usuario autentique correctamente pero exista incoherencia entre su identidad, sus registros de base de datos y sus archivos almacenados.

**Solucion:** centralizar el flujo de autenticacion con Auth.js y Prisma, y usar el `userId` como eje de autorizacion en archivos, carpetas, auditoria y sesiones.

## Desafio 2: Seguridad del contenido almacenado

**Riesgo:** exponer archivos en texto plano o depender unicamente del almacenamiento objeto para la proteccion.

**Solucion:** cifrar del lado del servidor con AES-256-GCM antes de subir cualquier archivo a MinIO, conservando IV, `authTag` y checksum en la base de datos.

## Desafio 3: Preparacion de reportes sin acoplar Power BI a la web

**Riesgo:** mezclar la capa transaccional con una capa visual embebida dificil de mantener.

**Solucion:** desacoplar Power BI de la interfaz web y exponer vistas SQL especificas para reporting.

## Desafio 4: Alcance de tiempo en un proyecto academico o de demostracion

**Riesgo:** intentar construir un gestor documental completo en una sola iteracion.

**Solucion:** delimitar el alcance a un MVP con operacion segura, analitica basica y documentacion completa, dejando mejoras avanzadas para una fase posterior.

# 9. Entregables Finales Esperados

- Aplicacion web funcional con autenticacion Google y gestion privada de archivos.
- Infraestructura local reproducible con Docker Compose.
- Base de datos PostgreSQL con estructura operativa y vistas de reporting.
- Almacenamiento cifrado en MinIO con control de acceso por propietario.
- Dashboard de usuario con metricas de uso y actividad reciente.
- Documento tecnico con arquitectura, stack, alcance, limitaciones y cronograma.
- Integracion lista para consumo externo desde Power BI Desktop o Power BI Service.

# 10. Arquitectura del Sistema

## 10.1 Vista General

```text
Usuario Web
  |
  v
Next.js 15 App Router
  |
  +-- UI React 19 + Tailwind CSS
  +-- API Routes
  +-- Auth.js con Google OAuth
  |
  +-- Servicios de negocio
      |
      +-- file.service.ts
      +-- folder.service.ts
      +-- analytics.service.ts
      +-- audit.service.ts
      +-- session-activity.service.ts
      +-- encryption.service.ts
      +-- storage.service.ts
  |
  +-- Prisma ORM
      |
      +-- PostgreSQL 16
      |    |
      |    +-- User
      |    +-- File
      |    +-- Folder
      |    +-- AuditLog
      |    +-- WebSession
      |    +-- Vistas de reporting
      |
      +-- MinIO (objetos cifrados)
```

## 10.2 Capas

- **Presentacion**: paginas publicas, login, dashboard y vista de archivos.
- **Aplicacion**: route handlers de Next.js y hooks de cliente.
- **Dominio**: servicios que encapsulan reglas de negocio.
- **Persistencia**: Prisma contra PostgreSQL y SDK S3 contra MinIO.
- **Analitica**: vistas SQL para Power BI y endpoint de metricas internas.

# 11. Alcance Actual del Proyecto

El alcance implementado actualmente incluye:

- Login exclusivamente mediante Google OAuth.
- Gestion privada por usuario autenticado.
- Creacion y eliminacion de carpetas.
- Subida, listado, descarga y eliminacion de archivos.
- Renombrado de archivos y carpetas.
- Cifrado AES-256-GCM del lado del servidor.
- Registro de auditoria de acciones relevantes.
- Registro de sesiones web para analitica de uso.
- Dashboard personal con almacenamiento, archivos activos, actividad reciente y tendencia de almacenamiento.
- Vistas SQL orientadas a reporting externo en Power BI.
- Contenerizacion completa con Docker Compose.

# 12. Limitaciones Actuales

Actualmente el proyecto presenta estas limitaciones deliberadas del MVP:

- No existe comparticion de archivos entre usuarios.
- No hay vista previa enriquecida de documentos o imagenes.
- No existe papelera con restauracion desde interfaz.
- No hay versionado de archivos.
- No se implemento busqueda avanzada por nombre o contenido.
- No hay cuotas por usuario ni alertas de capacidad.
- No existe colaboracion en tiempo real.
- El acceso es unicamente por Google; no existe login local.
- Power BI no esta incrustado en la web; su uso es externo.

# 13. Reporting y Analitica Disponibles

## 13.1 Tablas operativas relevantes

- `User`
- `File`
- `Folder`
- `AuditLog`
- `WebSession`

## 13.2 Vistas preparadas para Power BI

- `report_top_user_storage`
- `report_top_file_extensions`
- `report_uploads_per_day`
- `report_daily_user_usage`

Estas vistas ya exponen:

- almacenamiento en MB
- tiempos de uso en minutos
- conteos agregados listos para visualizacion

# 14. Tecnologias y Versiones Consolidadas

| Componente | Version / Tag |
|---|---:|
| Node.js runtime | 20 (`node:20-bookworm-slim`) |
| Next.js | 15.1.0 |
| React | 19.0.0 |
| React DOM | 19.0.0 |
| TypeScript | 5.7.0 |
| Auth.js / NextAuth | 5.0.0-beta.25 |
| Prisma ORM / Client | 5.22.0 |
| PostgreSQL | 16 (`postgres:16-alpine`) |
| MinIO | `latest` |
| Tailwind CSS | 3.4.16 |
| Zod | 3.23.0 |
| AWS SDK S3 Client | 3.700.0 |
| Jest | 29.7.0 |
| ts-jest | 29.2.0 |

# 15. Puesta en Marcha

## 15.1 Variables de entorno requeridas

Las variables activamente usadas por la aplicacion son:

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_URL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `MINIO_ENDPOINT`
- `MINIO_PORT`
- `MINIO_USE_SSL`
- `MINIO_ACCESS_KEY`
- `MINIO_SECRET_KEY`
- `MINIO_BUCKET`
- `FILE_ENCRYPTION_KEY`
- `MAX_UPLOAD_SIZE_MB`

## 15.2 Ejecucion con Docker

```bash
docker compose up --build -d
```

Servicios expuestos:

- Aplicacion: `http://localhost:3000`
- PostgreSQL: `localhost:5432`
- MinIO API: `http://localhost:9000`
- MinIO Console: `http://localhost:9001`

# 16. Estado de Madurez

TSUFiles se encuentra en estado de **MVP funcional**. El proyecto ya es apto para demostracion tecnica, defensa academica, validacion de arquitectura y construccion de reportes operativos. Aun no debe considerarse un producto final empresarial sin una fase adicional de endurecimiento, pruebas end-to-end, politicas de retencion y ampliacion funcional.