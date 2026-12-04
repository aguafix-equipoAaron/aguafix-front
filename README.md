# AguaFix Front

Portal ciudadano para consultar reportes de fugas de agua. La aplicación usa React, TypeScript y Vite.

## Desarrollo

Con Node.js 22.12+ (rama 22) o 24+, ejecuta:

```sh
npm ci
npm run dev
```

La URL predeterminada de la API es `http://aguafix-equipoN.ddns.net/api`. Para usar otro entorno, define `VITE_API_URL` en `.env.local` y reinicia Vite.

## Integración de Nuevo reporte

La ruta protegida `/reportes/nuevo` usa `src/pages/NewReportPage.tsx`. El integrante 2 puede reemplazar ese componente y usar `createReport(formData)` desde `src/api.ts`. El cliente conserva el encabezado multipart que genera el navegador.
