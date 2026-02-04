import { createProxyMiddleware, Options } from 'http-proxy-middleware';
import { Request, Response } from 'express';
import { logger } from '../utils/logger';

export class ProxyService {

  /**
   * Creates a proxy middleware with path rewriting and user header forwarding.
   *
   * Example:
   *  Service URL: http://auth-service:3003
   *  Path Rewrite: { '^/api/auth': '' }
   *
   *  IN:  GET /api/auth/login
   *  OUT: GET http://auth-service:3003/login
   *
   * If `req.user` exists, the gateway forwards:
   *  - X-User-Id
   *  - X-User-Role
   */
  static createProxy(serviceUrl: string, pathRewrite: Record<string, string> = {}) {
    const config: Options<Request, Response> = {
      target: serviceUrl,
      changeOrigin: true,
      pathRewrite: {
        ...pathRewrite
      },
      on: {
        proxyReq: (proxyReq, req, res) => {

          console.log(`[GATEWAY IN]  Original Path: ${req.originalUrl}`);
          console.log(`[GATEWAY OUT] Rewritten Path: ${proxyReq.path}`);
          console.log(`[TARGET URL]  ${serviceUrl}${proxyReq.path}`);


          console.log("========== User Info from Token ==========");
          console.log(req.user);
          console.log("========== User Info from Token ==========");
          const user = (req as any).user;
          if (user) {
            console.log(`-------------- User Data Exist ${user.id} --------------`);
            proxyReq.setHeader('X-User-Id', user.id);
            proxyReq.setHeader('X-User-Role', user.role);
            console.log(`-------------- Header Set Success ${user.id} --------------`);
          } else {
            console.log("[GATEWAY] No user info found on request");
          }
        },
        proxyRes: (proxyRes, req, res) => {
          logger.info(`Response ${proxyRes.statusCode} from ${serviceUrl}`);
        },
        error: (err, req, res) => {
          logger.error(`Proxy error: ${err.message}`);

          if (res && 'status' in res) {
            res.status(502).json({
              error: 'Service unavailable',
              message: 'The requested service is currently unavailable'
            });
          }
        }
      }
    };

    return createProxyMiddleware(config);
  }

  /**
   * Returns a proxy for a specific service using prefix stripping.
   *
   * Pattern:
   *  /api/{service}/**  →  /**
   *
   * Examples:
   *  /api/users/profile/1   →  /profile/1
   *  /api/products/list    →  /list
   *  /api/auth/verify      →  /verify
   */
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

    return this.createProxy(serviceUrl, {
      [`^/api/${serviceName}`]: ''
    });
  }
}