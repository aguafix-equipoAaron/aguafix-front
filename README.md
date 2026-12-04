# AguaFix Front

Portal ciudadano de AguaFix para registrarse, iniciar sesión y consultar reportes de fugas de agua con sus fotos y reparaciones. Está hecho con React, TypeScript, Vite y React Router.

## Instalar y ejecutar

Con Node.js 22.12 o posterior en la rama 22, o Node.js 24 o posterior, ejecuta estos comandos desde la raíz del repositorio.

```sh
npm ci
npm run dev
```

Abre la dirección que imprime Vite. Para verificar el código y generar la compilación de producción, ejecuta `npm run lint` y `npm run build`.

## Conectar con la API

Después de iniciar sesión, la pestaña **Usuarios** consulta `GET /api/users` y muestra el nombre y correo de cada usuario. El backend de la rama `main` incluye esta ruta y habilita CORS para el front.

La configuración predeterminada usa `http://aguafix-equipoN.ddns.net/api`, el dominio provisional de la guía. Cuando el equipo confirme el hostname de No-IP, actualiza ese valor en `src/config.ts`.

Para usar temporalmente otro entorno, crea un archivo `.env.local` con `VITE_API_URL` definida como la URL base de esa API con el sufijo `/api`. Reinicia Vite después de cambiar la variable. El archivo local está excluido de Git.

Para la prueba de integración, quita la variable local, inicia el front con `npm run dev` y prueba registro, login, consulta de reportes y acceso a Nuevo reporte. En **Red** de las herramientas del navegador verifica el hostname de las peticiones y revisa la consola por errores de CORS. El despliegue de la API debe permitir el origen que usa Vite.

## Integración de Nuevo reporte

El integrante 2 puede implementar el formulario en `src/pages/NewReportPage.tsx`. La ruta protegida `/reportes/nuevo` y el enlace de navegación ya están disponibles. Desde la pantalla, importa `createReport` de `src/api.ts` y pásale un `FormData` con `address`, `description`, `severity`, `reporterPhone` y el archivo `photo`. La API acepta `low`, `medium` y `high` para la severidad, y fotos de hasta 5 MB. El navegador genera automáticamente el encabezado multipart.

El cliente también expone `resolveReport(id, formData)` para el endpoint de resolución. Ese formulario multipart lleva el archivo con el campo `repairPhoto`. El login guarda el identificador, el nombre y el correo en la sesión local del navegador.

## Capturas

Las capturas usan datos ficticios y una API simulada.

### Inicio de sesión

![Pantalla de inicio de sesión de AguaFix](docs/capturas/inicio-de-sesion.png)

### Registro

![Pantalla de registro de AguaFix](docs/capturas/registro.png)

### Lista de reportes

![Lista de reportes con fotos, fechas y estados en AguaFix](docs/capturas/reportes.png)

[Ver la lista en móvil](docs/capturas/reportes-movil.png).

### Usuarios

![Usuarios registrados con su nombre y correo](docs/capturas/usuarios.png)

Fotografías de ejemplo recortadas en las tarjetas. [Burst water main, Richard Webb, CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Burst_water_main_(geograph_2646387).jpg), [licencia CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/), y [BCA pipe burst 10, Sarang, dominio público](https://commons.wikimedia.org/wiki/File:BCA_pipe_burst_10.jpg).
