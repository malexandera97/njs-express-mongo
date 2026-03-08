# njs-express-mongo

Proyecto final del curso de Node.js, Express y MongoDB en Coursera.

## Descripcion

Aplicacion web construida con Node.js y Express que expone una API REST para
gestionar una coleccion de bicicletas. Incluye integracion con MongoDB mediante
Mongoose y una pagina web con un mapa interactivo centrado en Tegucigalpa, Honduras.

## Tecnologias utilizadas

- Node.js
- Express
- MongoDB / Mongoose
- Leaflet.js (mapas)
- NPM

## Instalacion

1. Clonar el repositorio:
   git clone <url-del-repositorio>

2. Instalar dependencias:
   npm install

3. Iniciar el servidor en modo desarrollo:
   npm run devstart

4. O iniciar en modo produccion:
   npm start

El servidor corre en: http://localhost:3000

## Scripts disponibles

- npm start        Inicia el servidor con node
- npm run devstart Inicia el servidor con nodemon (recarga automatica)

## Endpoints de la API

- GET    /api/bikes        Obtener todas las bicicletas
- GET    /api/bikes/:id    Obtener una bicicleta por ID
- POST   /api/bikes        Crear una nueva bicicleta
- PUT    /api/bikes/:id    Actualizar una bicicleta
- DELETE /api/bikes/:id    Eliminar una bicicleta

## Estructura del proyecto

njs-express-mongo/
  app.js           Servidor principal de Express
  package.json     Configuracion de dependencias y scripts
  README.md        Este archivo
  public/
    index.html     Pagina principal con mapa interactivo
  models/
    Bike.js        Modelo Mongoose para bicicletas
  routes/
    bikes.js       Rutas de la API REST
  data/
    bikes.js       Coleccion de bicicletas en memoria
