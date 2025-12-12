import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller';
import { authenticate } from '../middleware/auth.middleware';
import { fetchReviewResource } from '../middleware/resource.middleware';
import { checkAccess } from '../middleware/accessControl.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { requireClearance } from '../middleware/mac.middleware';

const router = Router();
const reviewController = new ReviewController();

// Apply authentication middleware to all routes
router.use(authenticate);

// Only Managers and HR can create reviews (INTERNAL clearance)
router.post('/', requireRole('MANAGER', 'HR'), requireClearance('INTERNAL'), (req, res) => reviewController.createReview(req, res));

// Managers and HR can fetch all reviews (INTERNAL clearance)
router.get('/all', requireRole('MANAGER', 'HR'), requireClearance('INTERNAL'), (req, res) => reviewController.getAllReviews(req, res));

// Managers and HR can fetch candidate users to review (INTERNAL clearance)
router.get('/candidates', requireRole('MANAGER', 'HR'), requireClearance('INTERNAL'), (req, res) => reviewController.getReviewCandidates(req, res));

// All users can view their own reviews (PUBLIC clearance)
router.get('/my', requireClearance('PUBLIC'), (req, res) => reviewController.getMyReviews(req, res));

// Only employees can view reviews about themselves (PUBLIC clearance)
router.get('/my/employee', requireClearance('PUBLIC'), (req, res) => reviewController.getMyEmployeeReviews(req, res));

// Access to specific review requires appropriate clearance
router.get('/:id', requireClearance('PUBLIC'), fetchReviewResource, checkAccess('view'), (req, res) => reviewController.getReviewById(req, res));
router.patch('/:id', requireClearance('PUBLIC'), fetchReviewResource, checkAccess('edit'), (req, res) => reviewController.updateReview(req, res));
router.delete('/:id', requireClearance('PUBLIC'), fetchReviewResource, checkAccess('delete'), (req, res) => reviewController.deleteReview(req, res));

export default router;