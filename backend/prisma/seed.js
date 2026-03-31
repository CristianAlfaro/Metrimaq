// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de base de datos...\n');

  // 1. Crear Categorías
  console.log('📁 Creando categorías...');
  const categorias = await Promise.all([
    prisma.categoria.create({ data: { nombre: 'Electrónica' } }),
    prisma.categoria.create({ data: { nombre: 'Ferretería' } }),
    prisma.categoria.create({ data: { nombre: 'Oficina' } })
  ]);
  console.log(`✅ ${categorias.length} categorías creadas\n`);

  // 2. Crear Proveedores
  console.log('📦 Creando proveedores...');
  const proveedores = await Promise.all([
    prisma.proveedor.create({
      data: {
        id: 'PROV0001',
        nombre: 'Distribuidora Central',
        contacto: 'Juan Pérez',
        telefono: '2222-3333',
        email: 'contacto@distribuidora.com'
      }
    }),
    prisma.proveedor.create({
      data: {
        id: 'PROV0002',
        nombre: 'Importadora Global',
        contacto: 'María López',
        telefono: '2222-4444',
        email: 'ventas@importadora.com'
      }
    })
  ]);
  console.log(`✅ ${proveedores.length} proveedores creados\n`);

  // 3. Crear Productos
  console.log('🛍️ Creando productos...');
  const productos = await Promise.all([
    prisma.producto.create({
      data: {
        id: 'PROD0001',
        nombre: 'Laptop HP 15"',
        descripcion: 'Laptop HP Core i5, 8GB RAM, 256GB SSD',
        categoriaId: categorias[0].id,
        proveedorId: proveedores[0].id,
        stock: 10,
        stockMinimo: 3,
        precioCompra: 450.00,
        precioVenta: 650.00,
        margen: 44.44
      }
    }),
    prisma.producto.create({
      data: {
        id: 'PROD0002',
        nombre: 'Mouse Logitech',
        descripcion: 'Mouse inalámbrico Logitech M185',
        categoriaId: categorias[0].id,
        proveedorId: proveedores[0].id,
        stock: 25,
        stockMinimo: 5,
        precioCompra: 8.00,
        precioVenta: 15.00,
        margen: 87.50
      }
    }),
    prisma.producto.create({
      data: {
        id: 'PROD0003',
        nombre: 'Taladro Dewalt',
        descripcion: 'Taladro percutor Dewalt 20V',
        categoriaId: categorias[1].id,
        proveedorId: proveedores[1].id,
        stock: 5,
        stockMinimo: 2,
        precioCompra: 120.00,
        precioVenta: 180.00,
        margen: 50.00
      }
    }),
    prisma.producto.create({
      data: {
        id: 'PROD0004',
        nombre: 'Resma Papel Carta',
        descripcion: 'Resma papel bond carta 75g',
        categoriaId: categorias[2].id,
        proveedorId: proveedores[0].id,
        stock: 50,
        stockMinimo: 10,
        precioCompra: 3.50,
        precioVenta: 5.50,
        margen: 57.14
      }
    })
  ]);
  console.log(`✅ ${productos.length} productos creados\n`);

  // 4. Crear Clientes
  console.log('👥 Creando clientes...');
  const clientes = await Promise.all([
    prisma.cliente.create({
      data: {
        id: 'CLI0001',
        nombre: 'Empresa Ejemplo S.A. de C.V.',
        tipoDoc: 'NIT',
        numDoc: '0614-123456-123-4',
        nrc: '123456-7',
        email: 'info@empresa.com',
        telefono: '2222-5555',
        direccion: 'San Salvador, El Salvador',
        departamento: '06',
        municipio: '14'
      }
    }),
    prisma.cliente.create({
      data: {
        id: 'CLI0002',
        nombre: 'Carlos Martínez',
        tipoDoc: 'DUI',
        numDoc: '01234567-8',
        email: 'carlos@email.com',
        telefono: '7777-8888',
        direccion: 'Santa Ana'
      }
    })
  ]);
  console.log(`✅ ${clientes.length} clientes creados\n`);

  // 5. Configuración DTE
  console.log('⚙️ Creando configuración DTE...');
  const configs = await Promise.all([
    prisma.configuracion.create({ data: { clave: 'DTE_NIT', valor: '0614-123456-123-4' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_NRC', valor: '123456-7' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_NOMBRE_EMPRESA', valor: 'METRIMAQ' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_ACTIVIDAD_CODIGO', valor: '46900' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_ACTIVIDAD_DESC', valor: 'Venta al por mayor de otros productos' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_TIPO_ESTABLECIMIENTO', valor: '01' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_DEPARTAMENTO', valor: '06' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_MUNICIPIO', valor: '14' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_DIRECCION', valor: 'San Salvador, El Salvador' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_TELEFONO', valor: '2222-2222' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_EMAIL', valor: 'info@metrimaq.com' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_CODIGO_ESTABLECIMIENTO', valor: '00000001' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_AMBIENTE', valor: '01' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_URL_FIRMADOR', valor: 'https://tu-firmador.railway.app/firmardocumento/' } }),
    prisma.configuracion.create({ data: { clave: 'DTE_URL_MH', valor: 'https://apitest.dtes.mh.gob.sv/fesv/recepciondte' } })
  ]);
  console.log(`✅ ${configs.length} configuraciones creadas\n`);

  console.log('✅ Seed completado exitosamente!');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
