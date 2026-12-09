import { Router } from 'express';
import checkId from './check-id.js';
import { getUpcomingLessons, bookLesson, cancelLesson } from '../controllers/lessons-controller.js';

const router = Router();
router.param('id', checkId('learner'));
router.param('lessonId', checkId('lesson'));

router.get('/:id/lessons/upcoming', getUpcomingLessons);
router.post('/:id/lessons', bookLesson);
router.patch('/:id/lessons/:lessonId', cancelLesson);

export default router;
