// src/services/proxy.service.ts
import { createProxyMiddleware } from 'http-proxy-middleware';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

interface ServiceConfig {
    target: string;
    changeOrigin: boolean;
    pathRewrite: Record<string, string>;
    onProxyReq?: (proxyReq: any, req: Request, res: Response) => void;
    onProxyRes?: (proxyRes: any, req: Request, res: Response) => void;
    onError?: (err: Error, req: Request, res: Response) => void;
}

export class ProxyService {
  static createProxy(serviceUrl: string, pathRewrite: Record<string, string> = {}) {
    const config: ServiceConfig = {
      target: serviceUrl,
      changeOrigin: true,
      pathRewrite: {
        // This is the key fix - handle all routes properly
        [`^/api/[^/]+`]: '', // Remove /api/servicename prefix
        ...pathRewrite
      },
      onProxyReq: (proxyReq, req, res) => {
        logger.info(`Proxying ${req.method} ${req.originalUrl} -> ${serviceUrl}${req.path}`);
        
        if (req.user) {
          proxyReq.setHeader('X-User-Id', req.user.id);
          proxyReq.setHeader('X-User-Role', req.user.role);
        }
      },
      onProxyRes: (proxyRes, req, res) => {
        logger.info(`Response ${proxyRes.statusCode} from ${serviceUrl}`);
      },
      onError: (err, req, res) => {
        logger.error(`Proxy error: ${err.message}`);
        res.status(502).json({
          error: 'Service unavailable',
          message: 'The requested service is currently unavailable'
        });
      }
    };
    
    return createProxyMiddleware(config);
  }
  
  static getServiceProxy(serviceName: string) {
    const services: Record<string, string> = {
      'users': process.env.USER_SERVICE_URL || 'http://localhost:3001',
      'products': process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002',
      'auth': process.env.AUTH_SERVICE_URL || 'http://localhost:3003'
    };
    
    const serviceUrl = services[serviceName];
    if (!serviceUrl) {
      throw new Error(`Service ${serviceName} not configured`);
    }
    
    // No custom pathRewrite needed - the base one handles it
    return this.createProxy(serviceUrl);
  }
}