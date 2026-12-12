import express from 'express';
import {
  getThreads,
  getThreadDetails,
  createThread,
  deleteThread,
  addReply,
  getGroups,
  createGroup,
  getGroupMessages,
  sendGroupMessage,
} from '../controllers/community.controller.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// --- FORUM THREADS ---
router.route('/threads')
  .get(authMiddleware, getThreads)
  .post(authMiddleware, createThread);

router.route('/threads/:id')
  .get(authMiddleware, getThreadDetails)
  .delete(authMiddleware, deleteThread);

// --- REPLIES ---
router.route('/threads/:id/replies')
  .post(authMiddleware, addReply);

// --- GROUPS ---
router.route('/groups')
  .get(authMiddleware, getGroups)
  .post(authMiddleware, createGroup);

router.get('/groups/:id/messages', authMiddleware, getGroupMessages);
router.post('/groups/:id/messages', authMiddleware, sendGroupMessage);

export default router;
