// /src/index.ts
import { MainServer } from './server';
import { APIs } from './api';

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  console.log('🚀 Iniciando servidor de transcripción...');
  
  // Inicializar instancia de APIs
  const apisInstance = new APIs();
  
  // Inicializar servidor con la instancia de APIs
  const server = new MainServer(apisInstance);
  
  // Iniciar servidor
  await server.start(Number(PORT));
  
  console.log(`✅ Servidor corriendo en puerto ${PORT}`);
  console.log(`📊 Dashboard disponible en http://localhost:${PORT}/dashboard`);
  
  // Manejo de señales de terminación
  process.on('SIGINT', async () => {
    console.log('\n⚠️  Señal SIGINT recibida, cerrando servidor...');
    await server.stop();
    process.exit(0);
  });
  
  process.on('SIGTERM', async () => {
    console.log('\n⚠️  Señal SIGTERM recibida, cerrando servidor...');
    await server.stop();
    process.exit(0);
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  });
}

bootstrap().catch((error) => {
  console.error('❌ Error fatal al iniciar el servidor:', error);
  process.exit(1);
});
