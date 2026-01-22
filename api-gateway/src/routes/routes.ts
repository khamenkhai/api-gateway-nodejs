import { Router } from "express";
import { authMiddleware } from "src/middleware/auth.middleware";
import { ProxyService } from "src/services/proxy.service";

export const router = Router();

router.use('/auth', ProxyService.getServiceProxy('auth'));
router.use('/products', authMiddleware, ProxyService.getServiceProxy('products'));
router.use('/users', authMiddleware, ProxyService.getServiceProxy('users'));