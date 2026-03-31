# METRIMAQ - Sistema de Inventario y Facturación Electrónica

Sistema completo de gestión de inventario, ventas, cotizaciones y facturación electrónica para El Salvador.

## 🚀 Tecnologías

### Backend
- Node.js + Express
- Prisma ORM
- MySQL 8.0
- JWT Authentication

### Frontend
- React 18
- Vite
- Axios
- React Router DOM
- Lucide React (íconos)

## 📦 Instalación

### Requisitos Previos
- Node.js 18+ 
- Docker y Docker Compose
- Git

### 1. Clonar o extraer el proyecto

```bash
cd metrimaq-full
```

### 2. Iniciar Base de Datos

```bash
# Iniciar MySQL y phpMyAdmin
docker-compose up -d

# Verificar que estén corriendo
docker-compose ps

# Acceder a phpMyAdmin: http://localhost:8080
# Usuario: root
# Password: password
```

### 3. Configurar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp .env.example .env

# Editar .env con tus datos (importante para DTE)
nano .env  # o usar tu editor favorito

# Generar cliente de Prisma
npx prisma generate

# Crear base de datos y tablas
npx prisma migrate dev --name init

# (Opcional) Ver base de datos en navegador
npx prisma studio
```

### 4. Configurar Frontend

```bash
cd ../frontend

# Instalar dependencias
npm install
```

### 5. Iniciar Aplicación

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 6. Acceder a la Aplicación

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **phpMyAdmin**: http://localhost:8080
- **Prisma Studio**: http://localhost:5555

## 📊 Estructura del Proyecto

```
metrimaq-full/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Esquema de base de datos
│   ├── src/
│   │   ├── config/                # Configuraciones
│   │   ├── controllers/           # Lógica de negocio
│   │   ├── routes/                # Rutas API
│   │   ├── services/              # Servicios externos
│   │   ├── middleware/            # Middleware
│   │   ├── utils/                 # Utilidades
│   │   └── server.js              # Servidor principal
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/            # Componentes React
│   │   ├── pages/                 # Páginas
│   │   ├── services/              # Cliente API
│   │   ├── styles/                # Estilos CSS
│   │   ├── App.jsx                # App principal
│   │   └── main.jsx               # Entry point
│   └── package.json
│
└── docker-compose.yml             # Configuración Docker
```

## 🔑 Configuración de Facturación Electrónica (DTE)

### Opción 1: Usar Servicio Firmador en la Nube (Recomendado)

1. Crear cuenta en Railway.app o Render.com
2. Subir el firmador del Ministerio de Hacienda
3. Obtener URL pública
4. Configurar en `.env`:

```env
DTE_URL_FIRMADOR=https://tu-firmador.railway.app/firmardocumento/
```

### Opción 2: Usar Ngrok (Desarrollo Local)

```bash
# Ejecutar firmador local
docker run -p 8113:8113 firmador-mh

# En otra terminal
ngrok http 8113

# Copiar URL de ngrok al .env
DTE_URL_FIRMADOR=https://abc123.ngrok.io/firmardocumento/
```

## 📚 API Endpoints

### Productos
- `GET /api/productos` - Listar productos
- `GET /api/productos/:id` - Obtener producto
- `POST /api/productos` - Crear producto
- `PUT /api/productos/:id` - Actualizar producto
- `DELETE /api/productos/:id` - Eliminar producto

### Clientes
- `GET /api/clientes` - Listar clientes
- `POST /api/clientes` - Crear cliente
- `PUT /api/clientes/:id` - Actualizar cliente

### Ventas
- `GET /api/ventas` - Listar ventas
- `POST /api/ventas` - Crear venta
- `GET /api/ventas/:id` - Obtener venta con detalles

### DTEs (Facturación Electrónica)
- `POST /api/dte/generar` - Generar DTE desde venta
- `POST /api/dte/firmar/:id` - Firmar DTE
- `POST /api/dte/transmitir/:id` - Enviar al MH
- `GET /api/dte/:id` - Consultar estado

## 🛠️ Comandos Útiles

### Backend

```bash
# Desarrollo con hot reload
npm run dev

# Generar cliente Prisma
npm run prisma:generate

# Crear migración
npm run prisma:migrate

# Ver base de datos
npm run prisma:studio

# Migrar datos desde Google Sheets
npm run migrate:sheets
```

### Frontend

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview de build
npm run preview
```

### Docker

```bash
# Iniciar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v
```

## 🔒 Seguridad

- Cambiar `JWT_SECRET` en producción
- Configurar CORS apropiadamente
- Usar HTTPS en producción
- Cambiar passwords de base de datos
- No subir archivos `.env` a Git

## 📝 Notas Importantes

1. **Primera vez**: Ejecutar migraciones de Prisma antes de iniciar
2. **Base de datos**: Docker debe estar corriendo para que funcione
3. **Puerto 3306**: Si tienes MySQL local, cambiar puerto en docker-compose.yml
4. **DTE**: Necesitas configurar certificado y firmador para facturación electrónica

## 🐛 Solución de Problemas

### Error: Cannot connect to database

```bash
# Verificar que Docker esté corriendo
docker-compose ps

# Reiniciar servicios
docker-compose restart mysql
```

### Error: Port 3001 already in use

```bash
# Cambiar puerto en backend/.env
PORT=3002
```

### Error: Prisma Client not generated

```bash
cd backend
npx prisma generate
```

## 📞 Soporte

Para problemas o preguntas, consultar la documentación oficial:
- Prisma: https://www.prisma.io/docs
- React: https://react.dev
- Express: https://expressjs.com

## 📄 Licencia

Proyecto privado - METRIMAQ © 2024
