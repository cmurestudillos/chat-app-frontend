# ⚡ Quick Start - Chat App v2.0

## 🚀 Inicio Rápido (5 minutos)

### 1️⃣ Prerequisitos

```bash
# Verificar versiones
node --version  # >= 18.0.0
npm --version   # >= 9.0.0
mongod --version # >= 6.0
```

### 2️⃣ Instalación

```bash
# Clonar repositorio
git clone <tu-repo>
cd chat-app

# Backend
cd backend
npm install
cp .env.example .env
# Editar .env con tus configuraciones

# Frontend
cd ../frontend
npm install
cp .env.example .env
# Editar .env con tus configuraciones
```

### 3️⃣ Iniciar MongoDB

```bash
# Terminal 1
mongod
```

### 4️⃣ Iniciar Backend

```bash
# Terminal 2
cd backend
npm run dev
```

### 5️⃣ Iniciar Frontend

```bash
# Terminal 3
cd frontend
npm run dev
```

### 6️⃣ Abrir Navegador

Navega a `http://localhost:5173`

## 📚 Documentación Completa

- **README.md** - Documentación principal
- **DEPLOYMENT.md** - Guía de despliegue en producción
- **ELECTRON.md** - Configuración de app de escritorio
- **PWA.md** - Configuración de Progressive Web App

## 🎯 Características Principales

### ✅ Fase 1 - COMPLETADA

- Arquitectura moderna (Backend + Frontend separados)
- TypeScript en todo el proyecto
- Autenticación JWT
- Socket.io v4 para tiempo real
- MongoDB para persistencia
- Material-UI para interfaz
- Context API para estado
- Salas de chat múltiples
- Usuarios online/offline
- Indicador "escribiendo..."
- Diseño responsive

### 🚧 Fase 2 - Por Implementar

- Mensajes privados completos
- Emojis y markdown
- Notificaciones push
- Historial paginado
- Búsqueda de mensajes
- Adjuntar archivos
- Reacciones a mensajes

### 📱 Fase 3 - Por Implementar

- PWA completa (offline, installable)
- App de escritorio con Electron
- Optimizaciones de rendimiento
- Tests automatizados

## 🛠️ Comandos Útiles

### Backend

```bash
npm run dev      # Desarrollo
npm run build    # Compilar
npm start        # Producción
npm run lint     # Verificar código
npm run format   # Formatear código
```

### Frontend

```bash
npm run dev     # Desarrollo
npm run build   # Compilar para producción
npm run preview # Preview del build
npm run lint    # Verificar código
```

## 🔧 Configuración Rápida

### Backend .env

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/chat-app
JWT_SECRET=cambiar_en_produccion_minimo_32_caracteres
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

### Frontend .env

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

## 📁 Estructura del Proyecto

```
chat-app/
├── backend/               # Servidor Node.js
│   ├── src/
│   │   ├── config/       # Configuraciones
│   │   ├── models/       # Modelos MongoDB
│   │   ├── controllers/  # Lógica de negocio
│   │   ├── routes/       # Rutas Express
│   │   ├── socket/       # Socket.io handlers
│   │   └── server.ts     # Entry point
│   └── package.json
├── frontend/             # Cliente React
│   ├── src/
│   │   ├── components/   # Componentes React
│   │   ├── contexts/     # Context API
│   │   ├── pages/        # Páginas
│   │   ├── services/     # API & Socket
│   │   └── App.tsx       # App principal
│   └── package.json
├── electron/             # App de escritorio (Fase 3)
├── README.md            # Documentación principal
├── DEPLOYMENT.md        # Guía de despliegue
├── ELECTRON.md          # Guía Electron
└── PWA.md              # Guía PWA
```

## 🌐 API Endpoints

### Autenticación

- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Perfil (requiere auth)

### Mensajes

- `GET /api/messages` - Obtener mensajes
- `GET /api/messages/private/:id` - Mensajes privados

### Usuarios

- `GET /api/users` - Todos los usuarios
- `GET /api/users/online` - Usuarios online
- `GET /api/users/:id` - Usuario específico

## 🔌 Eventos Socket.io

### Cliente → Servidor

- `room:join` - Unirse a sala
- `message:send` - Enviar mensaje
- `message:private` - Mensaje privado
- `typing:start` - Empezar a escribir
- `typing:stop` - Dejar de escribir

### Servidor → Cliente

- `room:joined` - Confirmación de sala
- `message:receive` - Nuevo mensaje
- `message:private:receive` - Mensaje privado
- `typing:update` - Actualización typing
- `users:online` - Lista usuarios online
- `error` - Error

## 🐛 Solución de Problemas

### MongoDB no conecta

```bash
# Verificar que MongoDB esté corriendo
sudo systemctl status mongodb

# O en macOS
brew services list
```

### Puerto ya en uso

```bash
# Cambiar puerto en .env
PORT=3001  # Backend
# o en vite.config.ts para frontend
```

### CORS Error

Verificar que `CORS_ORIGIN` en backend coincida con la URL del frontend.

### Socket.io no conecta

1. Verificar que backend esté corriendo
2. Verificar `VITE_SOCKET_URL` en frontend
3. Verificar proxy en vite.config.ts

## 📊 Tecnologías Usadas

### Backend

- Node.js + Express
- TypeScript
- Socket.io v4
- MongoDB + Mongoose
- JWT + Bcrypt
- Helmet, Morgan, Compression

### Frontend

- React 18 + TypeScript
- Material-UI v5
- Socket.io Client
- React Router v6
- Axios
- Context API
- Vite

## 🎓 Próximos Pasos

1. **Completar Fase 2**
   - Implementar mensajes privados UI
   - Añadir emojis
   - Implementar notificaciones

2. **Iniciar Fase 3**
   - Configurar PWA (ver PWA.md)
   - Configurar Electron (ver ELECTRON.md)

3. **Desplegar en Producción**
   - Seguir guía en DEPLOYMENT.md
   - Configurar MongoDB Atlas
   - Desplegar en Railway/Render/Heroku

## 📞 Soporte

- 📖 Documentación completa en README.md
- 🐛 Reportar issues en GitHub
- 💬 Preguntas en Discussions

## 👨‍💻 Autor

**Carlos Mur**

## 📄 Licencia

MIT

---

**¡Happy Coding! 🚀**