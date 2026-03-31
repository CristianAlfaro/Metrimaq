# 🚀 GUÍA DE INSTALACIÓN RÁPIDA - METRIMAQ

## ⚡ Instalación Express (5 minutos)

### 1️⃣ Iniciar Base de Datos

```bash
# En la raíz del proyecto
docker-compose up -d

# Verificar que esté corriendo
docker-compose ps
```

**✅ Base de datos lista en:** http://localhost:8080 (phpMyAdmin)

---

### 2️⃣ Configurar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Copiar configuración
cp .env.example .env

# ⚠️ IMPORTANTE: Editar .env con tus datos
# Especialmente la configuración de DTE

# Generar cliente Prisma
npx prisma generate

# Crear base de datos
npx prisma migrate dev --name init
```

---

### 3️⃣ Configurar Frontend

```bash
cd ../frontend

# Instalar dependencias
npm install
```

---

### 4️⃣ Iniciar Aplicación

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

---

## 🎯 URLs de Acceso

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **phpMyAdmin**: http://localhost:8080
  - Usuario: `root`
  - Password: `password`

---

## 🔧 Comandos Útiles

### Ver Base de Datos (Prisma Studio)
```bash
cd backend
npx prisma studio
```
Abre en: http://localhost:5555

### Reiniciar Base de Datos
```bash
docker-compose down -v
docker-compose up -d
cd backend
npx prisma migrate dev --name init
```

---

## ❗ Problemas Comunes

### Error: "Cannot connect to database"
```bash
docker-compose restart mysql
```

### Error: "Port 3001 already in use"
Editar `backend/.env` y cambiar el puerto:
```
PORT=3002
```

### Error: "Prisma Client not generated"
```bash
cd backend
npx prisma generate
```

---

## 📚 Próximos Pasos

1. **Configurar DTE** (Facturación Electrónica):
   - Editar `backend/.env`
   - Configurar certificado
   - Configurar URL del firmador

2. **Migrar datos desde Sheets** (opcional):
   ```bash
   cd backend
   npm run migrate:sheets
   ```

3. **Explorar la aplicación**:
   - Dashboard
   - Inventario
   - Clientes
   - Ventas

---

## 🆘 Soporte

Consultar el **README.md** principal para documentación completa.
