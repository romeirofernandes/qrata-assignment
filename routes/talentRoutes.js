import express from 'express';
import { createTalent, updateTalent, getTalent } from '../controllers/talentController.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

router.post('/', upload.single('resume'), createTalent);
router.put('/:id', upload.single('resume'), updateTalent);
router.get('/:id', getTalent);

export default router;