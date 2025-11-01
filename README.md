# 🚀 Chat App v2.0 - Aplicación de Chat Moderna

Aplicación de chat en tiempo real construida con **Node.js**, **Express**, **Socket.io**, **React**, **TypeScript** y **MongoDB**.

## ✨ Características

### Fase 1 - Completada ✅
- ✅ Arquitectura moderna separada (Backend + Frontend)
- ✅ TypeScript en todo el proyecto
- ✅ Autenticación con JWT
- ✅ Socket.io v4 para comunicación en tiempo real
- ✅ MongoDB para persistencia de datos
- ✅ Material-UI para interfaz moderna
- ✅ Context API para manejo de estado
- ✅ Múltiples salas de chat
- ✅ Lista de usuarios online/offline
- ✅ Indicador "escribiendo..."
- ✅ Responsive design

### Fase 2 - Por implementar 🚧
- 🔄 Mensajes privados
- 🔄 Emojis y formato de texto
- 🔄 Notificaciones push
- 🔄 Historial paginado
- 🔄 Búsqueda de mensajes

### Fase 3 - Por implementar 📱
- 🔄 PWA completa (offline, installable)
- 🔄 Aplicación de escritorio con Electron
- 🔄 Optimizaciones de rendimiento

## 🛠️ Stack Tecnológico

### Backend
- **Node.js** + **Express**
- **TypeScript**
- **Socket.io v4**
- **MongoDB** + **Mongoose**
- **JWT** para autenticación
- **Bcrypt** para encriptación
- **Express Validator** para validaciones
- **Helmet** para seguridad
- **Morgan** para logging
- **Compression** para optimización

### Frontend
- **React 18**
- **TypeScript**
- **Material-UI v5**
- **Socket.io Client**
- **React Router v6**
- **Axios** para HTTP
- **Context API** para estado
- **Vite** como build tool
- **date-fns** para manejo de fechas

## 📋 Requisitos Previos

- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB >= 6.0 (local o MongoDB Atlas)

## 🚀 Instalación y Configuración

### 1. Clonar el repositorio

```bash
git clone <tu-repositorio>
cd chat-app
```

### 2. Configurar Backend

```bash
cd backend
npm install
```

Crear archivo `.env` basado en `.env.example`:

```bash
cp .env.example .env
```

Editar `.env` con tus configuraciones:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/chat-app
JWT_SECRET=tu_secreto_super_seguro_cambialo_en_produccion
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

### 3. Configurar Frontend

```bash
cd ../frontend
npm install
```

Crear archivo `.env` basado en `.env.example`:

```bash
cp .env.example .env
```

Editar `.env`:

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

### 4. Iniciar MongoDB

Si usas MongoDB local:

```bash
mongod
```

O configura MongoDB Atlas en el archivo `.env` del backend.

## 🎮 Modo Desarrollo

### Iniciar Backend

```bash
cd backend
npm run dev
```

El servidor estará disponible en `http://localhost:3000`

### Iniciar Frontend

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🏗️ Producción

### Build Backend

```bash
cd backend
npm run build
npm start
```

### Build Frontend

```bash
cd frontend
npm run build
npm run preview
```

## 📁 Estructura del Proyecto

```
chat-app/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuraciones (DB, etc.)
│   │   ├── models/          # Modelos de MongoDB
│   │   ├── controllers/     # Lógica de negocio
│   │   ├── middleware/      # Middleware (auth, error)
│   │   ├── routes/          # Rutas de Express
│   │   ├── socket/          # Manejadores de Socket.io
│   │   ├── types/           # Tipos TypeScript
│   │   ├── utils/           # Utilidades
│   │   └── server.ts        # Punto de entrada
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
├── frontend/
│   ├── public/              # Archivos estáticos
│   ├── src/
│   │   ├── components/      # Componentes React
│   │   │   └── Chat/        # Componentes del chat
│   │   ├── contexts/        # Context API
│   │   ├── pages/           # Páginas
│   │   ├── services/        # Servicios (API, Socket)
│   │   ├── types/           # Tipos TypeScript
│   │   ├── App.tsx          # Componente principal
│   │   └── main.tsx         # Punto de entrada
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env
└── README.md
```

## 🔧 Scripts Disponibles

### Backend

```bash
npm run dev      # Modo desarrollo con nodemon
npm run build    # Compilar TypeScript
npm start        # Iniciar servidor (producción)
npm run lint     # Verificar código
npm run lint:fix # Corregir código
npm run format   # Formatear código
```

### Frontend

```bash
npm run dev     # Modo desarrollo
npm run build   # Build para producción
npm run preview # Preview del build
npm run lint    # Verificar código
npm run lint:fix # Corregir código
```

## 🌐 API Endpoints

### Autenticación

- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/profile` - Obtener perfil (requiere auth)

### Mensajes

- `GET /api/messages` - Obtener mensajes de sala
- `GET /api/messages/private/:recipientId` - Mensajes privados

### Usuarios

- `GET /api/users` - Obtener todos los usuarios
- `GET /api/users/online` - Usuarios online
- `GET /api/users/:userId` - Usuario específico

## 🔌 Eventos de Socket.io

### Cliente → Servidor

- `room:join` - Unirse a sala
- `message:send` - Enviar mensaje
- `message:private` - Mensaje privado
- `typing:start` - Iniciar escritura
- `typing:stop` - Detener escritura

### Servidor → Cliente

- `room:joined` - Confirmación de sala
- `message:receive` - Nuevo mensaje
- `message:private:receive` - Mensaje privado
- `typing:update` - Actualización de escritura
- `users:online` - Usuarios online
- `error` - Error

## 🔐 Seguridad

- Autenticación JWT
- Passwords encriptados con Bcrypt
- Helmet para headers de seguridad
- CORS configurado
- Validación de inputs
- Rate limiting (por implementar)

## 🐛 Troubleshooting

### MongoDB no conecta

Verifica que MongoDB esté corriendo y la URI sea correcta en `.env`

### Socket.io no conecta

Verifica el CORS_ORIGIN en el backend y VITE_SOCKET_URL en el frontend

### Error de TypeScript

```bash
npm run build
```

## 📝 Próximos Pasos

1. **Fase 2**: Implementar mensajes privados completamente
2. **Fase 2**: Añadir emojis y markdown
3. **Fase 2**: Sistema de notificaciones
4. **Fase 3**: Configurar PWA completa
5. **Fase 3**: Crear aplicación Electron

## 👨‍💻 Autor

**Carlos Mur**

## 📄 Licencia

MIT

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request.

---

**¡Disfruta del chat! 🎉**