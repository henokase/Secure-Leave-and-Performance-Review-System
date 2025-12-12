import { Request, Response } from 'express';
import { ReviewService } from '../services/review.service';
import logger from '../services/logger.service';

const reviewService = new ReviewService();

export class ReviewController {
  // Create a new performance review
  async createReview(req: Request, res: Response): Promise<void> {
    try {
      const reviewerId = (req as any).user.userId; // Get userId from authenticated user
      const reviewData = req.body;
      
      // Basic validation
      if (!reviewData.employeeId || reviewData.rating === undefined || !reviewData.comments) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Employee ID, rating, and comments are required' 
        });
        return;
      }
      
      // Validate rating
      if (reviewData.rating < 1 || reviewData.rating > 5) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Rating must be between 1 and 5' 
        });
        return;
      }
      
      const review = await reviewService.createReview(reviewerId, reviewData);
      
      logger.info('Performance review created', { reviewerId, reviewId: review.id });
      res.status(201).json({
        status: 'success',
        message: 'Performance review created successfully',
        data: { review },
      });
    } catch (error: any) {
      logger.error('Create review error', { error: error.message, stack: error.stack });
      
      if (error.message === 'Cannot write a review for yourself') {
        logger.warn('Attempt to write self-review', { error: error.message });
        res.status(400).json({ 
          status: 'error', 
          message: error.message 
        });
        return;
      }
      
      res.status(500).json({ 
        status: 'error', 
        message: error.message || 'Internal server error' 
      });
    }
  }

  // Get all reviews written by the authenticated user
  async getMyReviews(req: Request, res: Response): Promise<void> {
    try {
      const reviewerId = (req as any).user.userId; // Get userId from authenticated user
      
      const reviews = await reviewService.getReviewsByReviewer(reviewerId);
      
      logger.info('User reviews retrieved', { reviewerId, count: reviews.length });
      res.status(200).json({
        status: 'success',
        message: 'Reviews retrieved successfully',
        data: { reviews },
      });
    } catch (error: any) {
      logger.error('Get reviews error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Get candidate users that the authenticated reviewer can write reviews for
  async getReviewCandidates(req: Request, res: Response): Promise<void> {
    try {
      const authUser = (req as any).user;
      const reviewerId = authUser.userId as string;
      const role = authUser.role as string;
      const department = (authUser.department as string | null) ?? null;
      const search = (req.query.search as string | undefined) ?? undefined;

      const candidates = await reviewService.getReviewCandidates({
        reviewerId,
        role,
        department,
        search,
      });

      logger.info('Review candidates retrieved', {
        reviewerId,
        role,
        department,
        count: candidates.length,
      });

      res.status(200).json({
        status: 'success',
        message: 'Review candidates retrieved successfully',
        data: { users: candidates },
      });
    } catch (error: any) {
      logger.error('Get review candidates error', { error: error.message, stack: error.stack });
      res.status(500).json({
        status: 'error',
        message: 'Internal server error',
      });
    }
  }

  // Get all reviews for the authenticated user (as employee)
  async getMyEmployeeReviews(req: Request, res: Response): Promise<void> {
    try {
      const employeeId = (req as any).user.userId; // Get userId from authenticated user
      
      const reviews = await reviewService.getReviewsByEmployee(employeeId);
      
      logger.info('Employee reviews retrieved', { employeeId, count: reviews.length });
      res.status(200).json({
        status: 'success',
        message: 'Employee reviews retrieved successfully',
        data: { reviews },
      });
    } catch (error: any) {
      logger.error('Get employee reviews error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Get a specific review by ID
  async getReviewById(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      
      // Use resource attached by middleware (fetchReviewResource)
      const review = (req as any).resource;
      
      if (!review) {
        logger.warn('Review not found (resource not attached)', { userId, reviewId: id });
        res.status(404).json({ 
          status: 'error', 
          message: 'Review not found' 
        });
        return;
      }
      
      // Check if user is authorized to view this review
      if (review.reviewerId !== userId && review.employeeId !== userId) {
        logger.warn('Unauthorized access to review', { userId, reviewId: id });
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to view this review' 
        });
        return;
      }
      
      logger.info('Review retrieved', { userId, reviewId: id });
      res.status(200).json({
        status: 'success',
        message: 'Review retrieved successfully',
        data: { review },
      });
    } catch (error: any) {
      logger.error('Get review error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Update a performance review (only by the original reviewer)
  async updateReview(req: Request, res: Response): Promise<void> {
    try {
      const reviewerId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      const reviewData = req.body;
      
      // Validate rating if provided
      if (reviewData.rating !== undefined && (reviewData.rating < 1 || reviewData.rating > 5)) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Rating must be between 1 and 5' 
        });
        return;
      }
      
      const review = await reviewService.updateReview(id, reviewerId, reviewData);
      
      logger.info('Review updated', { reviewerId, reviewId: id });
      res.status(200).json({
        status: 'success',
        message: 'Review updated successfully',
        data: { review },
      });
    } catch (error: any) {
      const reviewerId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      
      logger.error('Update review error', { error: error.message, stack: error.stack });
      
      if (error.message === 'Review not found') {
        logger.warn('Review not found for update', { reviewerId, reviewId: id });
        res.status(404).json({ 
          status: 'error', 
          message: 'Review not found' 
        });
        return;
      }
      
      if (error.message === 'Unauthorized') {
        logger.warn('Unauthorized review update', { reviewerId, reviewId: id });
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to update this review' 
        });
        return;
      }
      
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Get all reviews (admin/manager/hr only)
  async getAllReviews(req: Request, res: Response): Promise<void> {
    try {
      const authUser = (req as any).user;
      const role = authUser.role as string;
      const department = (authUser.department as string | null) ?? null;

      const reviews = await reviewService.getAllReviews(role, department);
      
      logger.info('All reviews retrieved', { role, department, count: reviews.length });
      res.status(200).json({
        status: 'success',
        message: 'All reviews retrieved successfully',
        data: { reviews },
      });
    } catch (error: any) {
      logger.error('Get all reviews error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Delete a performance review (only by the original reviewer)
  async deleteReview(req: Request, res: Response): Promise<void> {
    try {
      const reviewerId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      
      const review = await reviewService.deleteReview(id, reviewerId);
      
      logger.info('Review deleted', { reviewerId, reviewId: id });
      res.status(200).json({
        status: 'success',
        message: 'Review deleted successfully',
        data: { review },
      });
    } catch (error: any) {
      const reviewerId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      
      logger.error('Delete review error', { error: error.message, stack: error.stack });
      
      if (error.message === 'Review not found') {
        logger.warn('Review not found for deletion', { reviewerId, reviewId: id });
        res.status(404).json({ 
          status: 'error', 
          message: 'Review not found' 
        });
        return;
      }
      
      if (error.message === 'Unauthorized') {
        logger.warn('Unauthorized review deletion', { reviewerId, reviewId: id });
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to delete this review' 
        });
        return;
      }
      
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
}