import dotenv from 'dotenv';
dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000'),

  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || '*',
    credentials: true
  },

  services: {
    auth: {
      url: process.env.AUTH_SERVICE_URL || 'http://localhost:3003'
    },
    users: {
      url: process.env.USER_SERVICE_URL || 'http://localhost:3001'
    },
    products: {
      url: process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002'
    },
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: '24h'
  },

  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: 100
  }
};