import apiRoutes from './api-routes.js';
import { Router } from 'express';
import ejsRoutes from './ejs-routes.js';

const router = Router();

router.use('/api', apiRoutes);
router.use('/', ejsRoutes);

export default router;