import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/environment';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
import { limiter } from './middleware/rateLimiter';

const app = express();

// Middlewares de segurança
app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use('/api', limiter);

// Rotas
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler (deve ser o último middleware)
app.use(errorHandler);

// Iniciar servidor
app.listen(config.port, () => {
  console.log('🚀 WorkBox Backend iniciado!');
  console.log(`📡 Servidor rodando em http://localhost:${config.port}`);
  console.log(`🌍 Ambiente: ${config.nodeEnv}`);
  console.log(`🔐 CORS habilitado para: ${config.corsOrigin}`);
});

export default app;