import { Request, Response } from 'express';
import { ReviewService } from '../services/review.service';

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
      
      res.status(201).json({
        status: 'success',
        message: 'Performance review created successfully',
        data: { review },
      });
    } catch (error: any) {
      console.error('Create review error:', error);
      
      if (error.message === 'Cannot write a review for yourself') {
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
      
      res.status(200).json({
        status: 'success',
        message: 'Reviews retrieved successfully',
        data: { reviews },
      });
    } catch (error: any) {
      console.error('Get reviews error:', error);
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Get all reviews for the authenticated user (as employee)
  async getMyEmployeeReviews(req: Request, res: Response): Promise<void> {
    try {
      const employeeId = (req as any).user.userId; // Get userId from authenticated user
      
      const reviews = await reviewService.getReviewsByEmployee(employeeId);
      
      res.status(200).json({
        status: 'success',
        message: 'Employee reviews retrieved successfully',
        data: { reviews },
      });
    } catch (error: any) {
      console.error('Get employee reviews error:', error);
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
      
      const review = await reviewService.getReviewById(id);
      
      if (!review) {
        res.status(404).json({ 
          status: 'error', 
          message: 'Review not found' 
        });
        return;
      }
      
      // Check if user is authorized to view this review
      if (review.reviewerId !== userId && review.employeeId !== userId) {
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to view this review' 
        });
        return;
      }
      
      res.status(200).json({
        status: 'success',
        message: 'Review retrieved successfully',
        data: { review },
      });
    } catch (error: any) {
      console.error('Get review error:', error);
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
      
      res.status(200).json({
        status: 'success',
        message: 'Review updated successfully',
        data: { review },
      });
    } catch (error: any) {
      console.error('Update review error:', error);
      
      if (error.message === 'Review not found') {
        res.status(404).json({ 
          status: 'error', 
          message: 'Review not found' 
        });
        return;
      }
      
      if (error.message === 'Unauthorized') {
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

  // Delete a performance review (only by the original reviewer)
  async deleteReview(req: Request, res: Response): Promise<void> {
    try {
      const reviewerId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      
      const review = await reviewService.deleteReview(id, reviewerId);
      
      res.status(200).json({
        status: 'success',
        message: 'Review deleted successfully',
        data: { review },
      });
    } catch (error: any) {
      console.error('Delete review error:', error);
      
      if (error.message === 'Review not found') {
        res.status(404).json({ 
          status: 'error', 
          message: 'Review not found' 
        });
        return;
      }
      
      if (error.message === 'Unauthorized') {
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