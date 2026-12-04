const express = require('express');
const { authenticate } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  uploadAttachment,
  deleteAttachment,
  getRecentActivity,
} = require('../controllers/taskController');

const router = express.Router();

router.use(authenticate);

router.get('/activity/recent', getRecentActivity);
router.get('/', getTasks);
router.post('/', createTask);
router.get('/:id', getTaskById);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);
router.post('/:id/attachments', upload.single('file'), uploadAttachment);
router.delete('/:id/attachments/:attachmentId', deleteAttachment);

module.exports = router;
