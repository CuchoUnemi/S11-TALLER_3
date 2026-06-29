# 📘 Guía y Explicación Técnica Exhaustiva: Taller Web Full-Stack (JWT, MongoDB & React SPA)
**Arquitectura Desacoplada y Seguridad Estándar de la Industria**

Este documento detalla a fondo la estructura, el propósito y **la explicación línea a línea de cada función de cada archivo del Backend**, junto con la arquitectura del Frontend y la guía de pruebas en Postman.

---

## 🏛️ PARTE 1: DESGLOSE TOTAL DE ARCHIVOS Y FUNCIONES DEL BACKEND (`backend/`)

El servidor está construido en **Node.js con Express**, aplicando una arquitectura modular estricta por capas (Controladores, Rutas, Middlewares, Modelos y Configuración).

---

### 1️⃣ `backend/server.js` (Punto de Entrada del Servidor)
Es el archivo principal que inicializa la aplicación Express y enciende el servidor.
* **`express()`**: Instancia y crea la aplicación web de Node.js.
* **`cors()`**: Middleware global que habilita el Cross-Origin Resource Sharing, permitiendo que el Frontend en el puerto `5173` se comunique sin bloqueos de seguridad con el Backend en el puerto `3000`.
* **`express.json()`**: Middleware nativo de Express que intercepta las peticiones entrantes y parsea (convierte) el cuerpo (`req.body`) en formato JSON para que las funciones puedan leerlo fácilmente.
* **`app.use('/api/suscriptores', suscriptorRoutes)`**: Monta el enrutador del taller en el prefijo `/api/suscriptores`.
* **`app.use('/api/auth', authRoutes)`**: Monta el enrutador de autenticación SPA y CRUD protegido en `/api/auth`.
* **`conectarDB()`**: Ejecuta la conexión hacia la base de datos MongoDB antes de escuchar peticiones.
* **`app.listen(PORT)`**: Ponga el servidor a escuchar peticiones HTTP de forma ininterrumpida en el puerto especificado (3000).

---

### 2️⃣ `backend/config/db.js` (Conexión a Base de Datos)
* **Función `conectarDB()`**:
  * Utiliza `mongoose.connect(process.env.MONGODB_URI)` para establecer la conexión mediante promesas asíncronas (`async/await`).
  * Si la conexión tiene éxito, imprime en consola un mensaje de confirmación verde. Si ocurre un error de red o credenciales en MongoDB, captura la excepción con el bloque `catch` y detiene el proceso (`process.exit(1)`) para evitar que el servidor opere sin persistencia de datos.

---

### 3️⃣ `backend/models/Suscriptor.js` (Esquema de Datos Mongoose)
Definición de la estructura de la tabla/colección en MongoDB.
* **`mongoose.Schema(...)`**: Define estrictamente los tipos y reglas de validación para cada documento:
  * `nombre`: Texto (`String`), obligatorio (`required: true`).
  * `correo`: Texto (`String`), único en la base de datos (`unique: true`) y obligatorio.
  * `clave`: Texto (`String`), almacena el hash criptográfico generado por `bcryptjs`.
  * `frecuencia`: Texto con valores permitidos (`enum: ['diaria', 'semanal', 'mensual', 'Administrador', 'Usuario SPA']`).
  * `terminos`: Booleano (`Boolean`) que confirma la aceptación de términos.
  * `fechaSuscripcion`: Fecha por defecto (`Date.now`).

---

### 4️⃣ `backend/middlewares/authMiddleware.js` (Seguridad y Blindaje)
* **Función `verificarToken(req, res, next)`**:
  * **Interceptar:** Extrae el encabezado HTTP `Authorization` (o `authorization`).
  * **Validar formato:** Comprueba que el encabezado exista y comience con la palabra clave `Bearer `. Si no es así, bloquea la petición inmediatamente devolviendo un código `401 Acceso denegado`.
  * **Decodificar:** Separa la palabra Bearer del código encriptado y ejecuta `jwt.verify(token, JWT_SECRET)`.
  * **Inyectar sesión:** Si la firma criptográfica es genuina y no ha expirado, adjunta los datos decodificados del usuario en la propiedad `req.usuario` y llama a `next()`, permitiendo que la petición continúe hacia el controlador protegido. Si el token expiró o fue manipulado, retorna `403 Token inválido`.

---

### 5️⃣ `backend/controllers/authController.js` (Controlador de Autenticación SPA y CRUD)
Contiene la lógica de negocio para la interfaz moderna SPA React y el Dashboard Protegido.

* **Función `login(req, res)`**:
  * **Sanitizar datos:** Aplica `.trim().toLowerCase()` al email y `.trim()` al password para eliminar espacios en blanco accidentales copiados por el usuario.
  * **Verificación Mock:** Compara primero con las credenciales maestras (`admin@sistema.com` / `password123`).
  * **Verificación MongoDB:** Si no es el usuario Mock, busca en MongoDB mediante `Suscriptor.findOne({ correo: email })`. Si existe, valida la contraseña comparando el hash mediante `bcrypt.compareSync(password, suscriptorMongo.clave)`.
  * **Firma JWT:** Si la validación es exitosa, emite un token criptográfico con `jwt.sign(...)` válido por 2 horas y lo retorna en JSON con código `200 OK`.
* **Función `register(req, res)`**:
  * Sanitiza los datos de entrada, comprueba con `Suscriptor.findOne()` que el correo no esté duplicado en MongoDB.
  * Encripta la contraseña en texto plano utilizando `bcrypt.hashSync(password, 10)` (aplicando 10 rondas de sal).
  * Crea y guarda el documento en MongoDB con `nuevoUsuario.save()`, firma su Token Bearer JWT de inmediato y retorna código `201 Creado`.
* **Función `datosProtegidos(req, res)`**:
  * Endpoint de prueba que solo se ejecuta si el middleware `verificarToken` dio luz verde. Retorna la información confidencial del servidor en formato JSON con código `200 OK`.
* **Función `listarSuscriptores(req, res)` (CRUD Protegido)**:
  * Filtra los registros en MongoDB: si el usuario autenticado es el administrador principal, devuelve todos los registros. Si es un usuario normal, **solo devuelve su propia cuenta**.
* **Función `crearSuscriptorCrud(req, res)` (CRUD Protegido)**:
  * Bloquea la petición con error `403` si no es el administrador, impidiendo que usuarios normales creen cuentas desde el panel CRUD.
* **Función `actualizarSuscriptorCrud(req, res)` (CRUD Protegido)**:
  * Permite al usuario editar únicamente su propio perfil (o al administrador editar cualquiera).
* **Función `eliminarSuscriptorCrud(req, res)` (CRUD Protegido)**:
  * Bloqueado para usuarios normales con error `403`. Solo el administrador del sistema puede eliminar cuentas.

---

### 6️⃣ `backend/controllers/suscriptorController.js` (Controlador Taller Tradicional)
Maneja las rutas del taller clásico sin comentarios innecesarios, aplicando las mejores prácticas.

* **Función `generarJWT(id, correo)`**:
  * Función auxiliar privada que centraliza la creación de tokens con `jwt.sign(...)` firmando el ID de MongoDB y el correo por 2 horas.
* **Función `crearSuscriptor(req, res)`**:
  * Valida duplicados, encripta la clave con `bcrypt.hashSync(clave, 10)`, guarda en MongoDB, genera un JWT temporal y retorna `201` ocultando la clave del payload devuelto.
* **Función `iniciarSesion(req, res)`**:
  * Busca por correo con `findOne`, compara hashes con `bcrypt.compareSync()`. Si coinciden, emite el JWT y retorna `200`. Si fallan, devuelve `401`.
* **Función `consultarPorToken(req, res)`**:
  * Recibe un token como parámetro de URL (`/buscar-por-token/:token`), lo verifica con `jwt.verify()`. Con el ID extraído, busca en MongoDB con `Suscriptor.findById().select('-clave')` y devuelve los datos del usuario autenticado.
* **Funciones `obtenerSuscriptores`, `obtenerSuscriptor`, `actualizarSuscriptor`, `eliminarSuscriptor`**:
  * Implementan las operaciones clásicas de lectura, búsqueda individual por ID, edición (encriptando la clave si fue modificada) y borrado en MongoDB.

---

### 7️⃣ `backend/routes/authRoutes.js` y `suscriptorRoutes.js` (Enrutadores)
Archivos que actúan como directores de tráfico conectando las URLs de peticiones HTTP (`GET`, `POST`, `PUT`, `DELETE`) con sus respectivas funciones en los controladores. En `authRoutes.js`, interponen el middleware `verificarToken` como escudo de protección antes de llamar a las funciones del CRUD o datos protegidos.

---

## 💻 PARTE 2: FRONTEND REACT Y FLUJO VISUAL (`frontend/`)

El frontend funciona sobre **Vite + React** y se comunica al backend mediante proxy o peticiones REST directas.

*   **`src/pages/LoginPage.jsx`**:
    *   Presenta una interfaz de pestañas dobles (**Iniciar Sesión** y **Crear Nueva Cuenta**).
    *   Al recibir el token del backend, lo imprime en verde brillante en la **Consola F12 (`console.log`)** y lo guarda en `localStorage.setItem('jwt_token', token)`.
*   **`src/pages/DashboardPage.jsx`**:
    *   Al cargar, lee el token del `localStorage` y hace una petición con `headers: { 'Authorization': 'Bearer ' + token }`.
    *   Muestra el token en una caja verde en pantalla y en consola.
    *   Incluye el **Módulo CRUD Protegido** conectado a las funciones protegidas de Node.js.
*   **`src/components/Header.jsx`**:
    *   Barra de navegación limpia configurada para mostrar las pestañas **🛡️ Login SPA** y **📊 Dashboard Protegido**.

---

## 📬 PARTE 3: CONSULTAS Y JSON EXACTOS PARA POSTMAN

Abre Postman y asegúrate de que tu backend esté corriendo en **`http://localhost:3000`**.

### 1️⃣ Crear Cuenta (Registro en MongoDB)
* **Método:** `POST`
* **URL:** `http://localhost:3000/api/auth/register`
* **Headers:** `Content-Type: application/json`
* **Body (`raw` → `JSON`):**
```json
{
  "nombre": "Carlos Postman",
  "email": "carlos@postman.com",
  "password": "miClaveSegura123",
  "rol": "QA Tester"
}
```
💡 *¡Nota! Copia el valor del `token` largo devuelto en la respuesta JSON para usarlo en el paso 3 en adelante.*

---

### 2️⃣ Iniciar Sesión (Login)
* **Método:** `POST`
* **URL:** `http://localhost:3000/api/auth/login`
* **Headers:** `Content-Type: application/json`
* **Body (`raw` → `JSON`):**
```json
{
  "email": "admin@sistema.com",
  "password": "password123"
}
```

---

### 3️⃣ Consultar Endpoint Protegido (Verificación Bearer)
* **Método:** `GET`
* **URL:** `http://localhost:3000/api/auth/protected`
* **Pestaña Authorization en Postman:**
  * **Type:** Selecciona **`Bearer Token`**
  * **Token:** Pega tu token largo (ej. `eyJhbGciOi...`).

---

### 4️⃣ CRUD PROTEGIDO: Listar Todos los Registros
* **Método:** `GET`
* **URL:** `http://localhost:3000/api/auth/crud/suscriptores`
* **Pestaña Authorization:** `Bearer Token` → Pega tu token.

---

### 5️⃣ CRUD PROTEGIDO: Crear Nuevo Registro
* **Método:** `POST`
* **URL:** `http://localhost:3000/api/auth/crud/suscriptores`
* **Pestaña Authorization:** `Bearer Token` → Pega tu token.
* **Headers:** `Content-Type: application/json`
* **Body (`raw` → `JSON`):**
```json
{
  "nombre": "Ana VIP",
  "correo": "anavip@empresa.com",
  "frecuencia": "diaria"
}
```

---

### 6️⃣ CRUD PROTEGIDO: Actualizar Registro
*(Reemplaza `ID_DEL_USUARIO` en la URL por un `_id` real de MongoDB obtenido en el paso 4 o 5).*
* **Método:** `PUT`
* **URL:** `http://localhost:3000/api/auth/crud/suscriptores/ID_DEL_USUARIO`
* **Pestaña Authorization:** `Bearer Token` → Pega tu token.
* **Headers:** `Content-Type: application/json`
* **Body (`raw` → `JSON`):**
```json
{
  "nombre": "Ana VIP Editada",
  "frecuencia": "Administrador"
}
```

---

### 7️⃣ CRUD PROTEGIDO: Eliminar Registro
*(Reemplaza `ID_DEL_USUARIO` en la URL por un `_id` real de MongoDB).*
* **Método:** `DELETE`
* **URL:** `http://localhost:3000/api/auth/crud/suscriptores/ID_DEL_USUARIO`
* **Pestaña Authorization:** `Bearer Token` → Pega tu token.
