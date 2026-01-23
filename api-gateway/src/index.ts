import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import { errorHandler } from './middleware/errorHandler';
import { router as gatewayRoutes } from './routes/routes';
import { config } from './config/config';
import { logger } from './utils/logger';

const app: Application = express();
const PORT = config.port;

// Security middleware
app.use(helmet());
app.use(cors(config.cors));
app.use(compression());
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));


const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many requests',
    message: 'You have exceeded the 50 requests per minute limit.'
  }
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});


app.use('/api', gatewayRoutes);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 API Gateway running on port ${PORT}`);
  logger.info(`📊 Environment: ${config.env}`);
});