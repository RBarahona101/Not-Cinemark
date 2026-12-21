# Not-Cinemark

Desarrollamos Not-Cinemark, un catálogo de películas con categorías, búsqueda y favoritos por usuario.

Consulte el [informe técnico completo](docs/Informe%20Not-Cinemark.docx).

## Qué puede hacer en la app

- Explore **Now Playing**, **Upcoming** y **Top Rated**.
- Abra una ficha para consultar el título, la puntuación, la descripción y, cuando estén disponibles, el tráiler y la galería.
- Escriba un título en **Search** para ver resultados en tiempo real y abrir la misma ficha del catálogo.
- Regístrese o inicie sesión en **Profile** y guarde películas en **Favorites**.
- Consulte el catálogo guardado sin internet después de cargarlo. Puede buscar entre las películas guardadas y abrir sus datos básicos. Las fichas y las imágenes ya cargadas pueden conservarse en el dispositivo. Los tráileres, el inicio de sesión y los cambios en favoritos requieren conexión.

## Arquitectura

Organizamos la interfaz con Atomic Design en `mobile/src/components`. Usamos Expo **58.1.3**, React Native **0.88.2**, React **19.3.0** y TypeScript **6.0.3** en el cliente.

El backend usa Node.js **20 o superior**, Express **4.22.3** y Mongoose **8.24.15**. Consulta **TMDB** y administra los perfiles y favoritos en **MongoDB**. El cliente inicia sesión con **Firebase Auth** y el backend verifica su token con **Firebase Admin**. Puede consultar el [estado de la API en Render](https://not-cinemark.onrender.com/health).

## Cómo probarlo

Entre en `mobile/`, instale las dependencias con `npm ci` y ejecute `npm start`. Conecte su celular a la misma red que su equipo y escanee el código QR con Expo Go compatible con SDK 58.

Para probar el modo offline, cargue primero el catálogo y abra una ficha. Luego corte la conexión con la app abierta y busque una película que ya haya cargado.

El cliente usa la API de Render por defecto. Si necesita cambiarla, defina `EXPO_PUBLIC_API_URL` en la configuración local del cliente. Encontrará las versiones exactas en los archivos `package-lock.json` de `mobile/` y `backend/`.


