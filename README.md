# Mueblería Hermanos Jota

<p align="center">
  <img src="img/logo.svg" width="300">
</p>

## Sitios Web
### Entrega 1:
- **Sitio Web:** [Visitar Mueblería Hermanos Jota](https://alanro21.github.io/muebleria_hermanos_jota_g3/)

### Entrega 2:
- **Sitio Web:** [Visitar Mueblería Hermanos Jota](https://muebleria-hermanos-jota-g3-six.vercel.app/)
- **API:** [Ver API](https://muebleria-hermanos-jota-g3.onrender.com/)

### Entrega 3:
- **Sitio Web:** [Visitar Mueblería Hermanos Jota](https://muebleria-hermanos-jota-g3-ylpt.vercel.app/)
- **API:** [Ver API](https://muebleria-hermanos-jota-g3.onrender.com/)

### Entrega 4:
- **Sitio Web:** [Visitar Mueblería Hermanos Jota](https://muebleriahermanosjotag3.vercel.app/)
- **API:** [Ver API](https://muebleria-hermanos-jota-g3-2.onrender.com//)


# Entrega 1

## Descripción de Funcionalidades
La página tiene una navegación adaptable a celulares, tablets y computadoras, con un menú hamburguesa para pantallas pequeñas. Además, cuenta con un catálogo dinámico, buscador de productos, páginas de detalle, carrito persistente y formulario de contacto validado. También incluye información sobre la identidad artesanal y la sustentabilidad de Hermanos Jota, junto con un footer que reúne las categorías, los datos de ubicación del taller y los medios de contacto.
El sitio utiliza HTML semántico, recursos accesibles, diseño responsive y una identidad visual basada en colores y tipografías definidas. 

## Tecnologías Utilizadas
- **HTML:** Estructura semántica de las páginas.
- **CSS:** Estilo avanzado y enfoque Mobile First con media queries.
- **JavaScript:** Lógica del cliente, manejos de eventos y renderizado de catálogo.
- **Git y Github:** Control de versiones del proyecto, colaboración del equipo y despliegue del sitio web.

# Entrega 2

## Instalación y ejecución
La entrega tiene dos proyectos separados: client (frontend) y backend, cada uno con su propio package.json y package-lock.json. Por eso, hay que instalar las dependencias en cada carpeta por separado. Para ejecutar el proyecto se necesita Node.js y Express para el backend, y React junto con Vite para el frontend.

1. Servidor Backend - API Express:
Una vez instalado Node.js en la computadora, se instala Express desde la terminal utilizando el comando **npm install express**, ubicándonos previamente en la carpeta del backend.
Luego se crea un archivo server.js, que funciona como archivo principal del backend y se encarga de configurar y levantar el servidor, los middlewares y las rutas de la API.

2. Servidor frontend - React y Vite:
Para desarrollar el frontend se utiliza React junto con Vite. El proyecto se puede crear mediante Vite desde la terminal utilizando el comando **npm create vite@latest carpeta -- --template react**. Se visualizará una serie de opciones, donde se deberá elegir React, JavaScript y ESLint.
Luego, se podrá proceder con el armado de la interfaz, utilizando componentes (Components) para organizar y estructurar la aplicación. 

## Arquitectura:
- **Separación cliente-servidor:** React se encarga de renderizar la interfaz y Express de exponer la API. Ambos se ejecutan como procesos independientes, en puertos diferentes, y cuentan con sus propias carpetas y dependencias.

- **API REST:** Express organiza las rutas de productos mediante un router montado bajo **/api/productos**. Además, incorpora registro de solicitudes, CORS, lectura de datos JSON y manejadores para rutas inexistentes y errores.

- **Catálogo en memoria:** Los productos se obtienen desde una lista JavaScript estática ubicada en **backend/data/productosLista.js**.

## Decisiones tomadas
- **Continuidad de la interfaz:** Se decidió mantener la misma interfaz visual desarrollada en la Entrega 1, reutilizando su estructura y diseño y adaptándola a los nuevos requerimientos funcionales.

- **Estado local del carrito:** Se decidió almacenar el carrito en el localStorage del navegador, mediante las funciones definidas en **client/src/utils/cart.js**

- **Formulario demostrativo:** Se decidió implementar la validación de los campos directamente en el cliente. El formulario no envía datos al backend, ya que su función dentro del proyecto es únicamente demostrativa.

- **Despliegue separado:** Se decidió utilizar Vercel para el frontend desarrollado con React y Vite, y Render para el backend desarrollado con Node.js y Express.

# Entrega 3

## Instalación y ejecución

La entrega cuenta con dos proyectos separados: client (frontend) y backend. Cada uno posee su propio package.json, por lo que las dependencias deben instalarse por separado.

1. Servidor Backend:

Ubicarse en la carpeta entrega3-crud/backend e instalar las dependencias:

npm install

Crear un archivo .env con la siguiente variable:

**MONGO_URI=tu_url_de_conexion_a_mongodb
PORT=3000**

MONGO_URI contiene la dirección de conexión a MongoDB Atlas. PORT define el puerto del servidor y puede omitirse para utilizar el puerto 3000 por defecto.

Iniciar el servidor:

**npm run dev**

2. Servidor Frontend:

Ubicarse en la carpeta entrega3-crud/client e instalar las dependencias:

**npm install**

Crear un archivo .env con la siguiente variable:

**VITE_API_URL=http://localhost:3000**

Esta variable indica la URL del backend al que se conecta el frontend.

Iniciar la aplicación:

**npm run dev**

Con el servidor frontend en ejecución, se puede acceder a la administración
ingresando directamente estas rutas en el navegador:

- Crear un producto: `http://localhost:5173/admin/crear-producto`
- Editar un producto: `http://localhost:5173/admin/editar-producto`
- Eliminar un producto: `http://localhost:5173/admin/eliminar-producto`

También se puede reemplazar `http://localhost:5173` por la URL base del frontend
desplegado. La ruta de creación, por ejemplo, es `/admin/crear-producto`.

## Arquitectura: 

- **Separación cliente-servidor:** Se mantiene la separación entre React (frontend) y Node.js con Express (backend), permitiendo que ambos funcionen de manera independiente.
 
- **API REST:** Se implementan operaciones CRUD para administrar productos mediante los métodos GET, POST, PUT y DELETE, utilizando las rutas /api/productos.
 
- **Base de datos:** Se reemplaza el almacenamiento en memoria de la entrega anterior por MongoDB, utilizando Mongoose para la gestión y persistencia de los productos.

## Decisiones tomadas

- **Persistencia de datos:** Se decidió utilizar MongoDB Atlas para almacenar los productos de manera persistente.
 
- **Gestión de productos:** Se incorporaron las operaciones de creación, consulta, modificación y eliminación de productos.
 
- **Variables de entorno:** Se utilizan archivos .env para configurar la conexión a la base de datos y la comunicación entre frontend y backend, evitando exponer información sensible en el repositorio.
 
- **Despliegue separado:** Se mantiene Vercel para el frontend y Render para el backend, configurando las variables de entorno correspondientes en cada plataforma.


## Entrega 4
## Backend
- **Novedades:** Implementamos uso de JWT TOKEN para tener un sistema de autenticacion, ademas de crear una funcion para verificar el token en cada solicitud que hacemos, agregamos en nuestras funciones que realizan solicitudes a la API le agregamos el envio del JWT.
Además la implementacion de JWT TOKEN  nos permite poder ciertas rutas de nuestro sistema.

## FrontEnd
-**Novedades:** en primer lugar implementamos el uso de React Router los cual nos facilita la navegacion entre rutas, pero tambien nos permite poder tener, gestionar administrar los accesos a algunas rutas protegidas.
Otra novedad es la implementacion 

También incorporamos React Context API para gestionar el estado global de la aplicación:

- AuthContext: administra el estado de autenticación y la sesión del usuario.

- CartContext: permite gestionar el estado global del carrito de compras.

Además, incorporamos mecanismos de protección de rutas para restringir el acceso a determinadas secciones a usuarios no autenticados.

## Otras
 -**Novedades:** Agregamos variables de entorno en nuestra plataforma de servidor y hosting, lo cual es una importante medida de seguridad para no exponer datos de manera innecesaria.


## Integrantes

- Rinaudo Marco Eneas
- Castillo Santiago Ezequiel
- Jerez Luca
- Segura Matheo
- Rodriguez Agostini Alan Hernan