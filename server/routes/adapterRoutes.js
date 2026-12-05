import express from 'express';
import { adaptWebPage, translateWebContent } from '../controllers/adapterController.js';

const router = express.Router();

router.post('/process', adaptWebPage);
router.post('/translate', translateWebContent);

export default router;
