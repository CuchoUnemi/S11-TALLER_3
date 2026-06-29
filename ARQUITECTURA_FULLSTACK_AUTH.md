# 🏛️ Arquitectura Full-Stack & Guía de Consultas Postman
**Desarrollado bajo estándares de Senior Software Engineer & Solutions Architect**

Este documento contiene la estructura del proyecto y **todas las consultas exactas de Postman** para probar la seguridad JWT y el CRUD Protegido del Backend Node.js (`http://localhost:3000`).

---

## 📬 GUÍA COMPLETA DE CONSULTAS EN POSTMAN

Abre Postman y crea las siguientes peticiones. Recuerda que el Backend debe estar corriendo en el puerto **3000**.

### 1️⃣ Crear Cuenta (Registro en MongoDB)
Permite registrar un usuario en la base de datos con contraseña encriptada y devuelve un Token JWT firmado.
* **Método:** `POST`
* **URL:** `http://localhost:3000/api/auth/register`
* **Pestaña Headers:**
  * `Content-Type`: `application/json`
* **Pestaña Body (Seleccionar `raw` → `JSON`):**
```json
{
  "nombre": "Carlos Postman",
  "email": "carlos@postman.com",
  "password": "miClaveSegura123",
  "rol": "QA Tester"
}
```
💡 *Copia el `token` que te devuelva en la respuesta JSON para usarlo en el paso 3 y 4.*

---

### 2️⃣ Iniciar Sesión (Login)
Autentica con credenciales válidas y genera un nuevo Bearer Token JWT con 2 horas de caducidad.
* **Método:** `POST`
* **URL:** `http://localhost:3000/api/auth/login`
* **Pestaña Headers:**
  * `Content-Type`: `application/json`
* **Pestaña Body (Seleccionar `raw` → `JSON`):**
```json
{
  "email": "admin@sistema.com",
  "password": "password123"
}
```
*(También puedes usar el email y password que registraste en el paso 1).*

---

### 3️⃣ Consultar Endpoint Protegido
Demuestra el rechazo de acceso sin token (`401 Unauthenticated`) y el éxito adjuntando el Bearer Token (`200 OK`).
* **Método:** `GET`
* **URL:** `http://localhost:3000/api/auth/protected`
* **Pestaña Authorization:**
  * **Auth Type:** Selecciona **`Bearer Token`**
  * **Token:** Pega aquí el token largo que obtuviste en el Login o Registro (ej. `eyJhbGciOi...`).

---

### 4️⃣ CRUD PROTEGIDO: Listar Todos los Registros
Devuelve la lista completa de usuarios en MongoDB. Requiere token.
* **Método:** `GET`
* **URL:** `http://localhost:3000/api/auth/crud/suscriptores`
* **Pestaña Authorization:**
  * **Auth Type:** `Bearer Token` → Pega tu Token.

---

### 5️⃣ CRUD PROTEGIDO: Crear Nuevo Registro
Inserta un nuevo elemento al sistema protegido.
* **Método:** `POST`
* **URL:** `http://localhost:3000/api/auth/crud/suscriptores`
* **Pestaña Authorization:**
  * **Auth Type:** `Bearer Token` → Pega tu Token.
* **Pestaña Body (`raw` → `JSON`):**
```json
{
  "nombre": "Ana VIP",
  "correo": "anavip@empresa.com",
  "frecuencia": "diaria"
}
```

---

### 6️⃣ CRUD PROTEGIDO: Actualizar Registro
Modifica el nombre o rol de un registro usando su ID de MongoDB.
* **Método:** `PUT`
* **URL:** `http://localhost:3000/api/auth/crud/suscriptores/PEGA_AQUI_EL_ID_DEL_REGISTRO`
* **Pestaña Authorization:**
  * **Auth Type:** `Bearer Token` → Pega tu Token.
* **Pestaña Body (`raw` → `JSON`):**
```json
{
  "nombre": "Ana VIP Editada",
  "frecuencia": "Administrador"
}
```

---

### 7️⃣ CRUD PROTEGIDO: Eliminar Registro
Elimina permanentemente un registro en MongoDB.
* **Método:** `DELETE`
* **URL:** `http://localhost:3000/api/auth/crud/suscriptores/PEGA_AQUI_EL_ID_DEL_REGISTRO`
* **Pestaña Authorization:**
  * **Auth Type:** `Bearer Token` → Pega tu Token.

---

## 📂 Resumen de Arquitectura de Archivos en el Servidor

```
backend/
├── controllers/authController.js  ← Contiene toda la lógica de los 7 endpoints de arriba
├── middlewares/authMiddleware.js  ← Valida que el Bearer Token sea genuino
└── routes/authRoutes.js           ← Define las rutas y las conecta con Express
```
