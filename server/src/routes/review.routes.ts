import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const reviewController = new ReviewController();

// Apply authentication middleware to all routes
router.use(authenticate);

router.post('/', (req, res) => reviewController.createReview(req, res));
router.get('/my', (req, res) => reviewController.getMyReviews(req, res));
router.get('/my/employee', (req, res) => reviewController.getMyEmployeeReviews(req, res));
router.get('/:id', (req, res) => reviewController.getReviewById(req, res));
router.patch('/:id', (req, res) => reviewController.updateReview(req, res));
router.delete('/:id', (req, res) => reviewController.deleteReview(req, res));

export default router;