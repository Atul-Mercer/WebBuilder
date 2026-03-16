import express from 'express';
import { protect } from '../middlewares/auth.js';
import {
  deleteProject,
  getProjectById,
  getProjectCodePreview,
  getPublishedProjects,
  makeRevision,
  rollBackToRevision,
  saveProject,
} from '../controllers/projectController.js';

const projectsRouter = express.Router();

projectsRouter.post('/revision/:projectId', protect, makeRevision);
projectsRouter.put('/save/:projectId', protect, saveProject);
projectsRouter.get('/rollback/:projectId/:versionId', protect, rollBackToRevision);
projectsRouter.delete('/:projectId', protect, deleteProject);
projectsRouter.get('/preview/:projectId', protect, getProjectCodePreview);
projectsRouter.get('/published', getPublishedProjects);
projectsRouter.get('/published/:projectId', getProjectById);

export default projectsRouter;
