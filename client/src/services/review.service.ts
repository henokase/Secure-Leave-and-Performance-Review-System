import { apiService, type ApiResponse } from './api';

export interface Review {
  id: string;
  employeeId: string;
  reviewerId: string;
  rating: number;
  comments: string;
  createdAt: string;
  updatedAt: string;
  employee?: {
    id: string;
    username: string;
    email: string;
    department?: string;
  };
  reviewer?: {
    id: string;
    username: string;
    email: string;
    department?: string;
  };
}

export interface CreateReviewData {
  employeeId: string;
  rating: number;
  comments: string;
}

export interface UpdateReviewData {
  rating?: number;
  comments?: string;
}

export class ReviewService {
  // Get all reviews written by the current user
  async getMyReviews(): Promise<ApiResponse<{ reviews: Review[] }>> {
    return apiService.get<{ reviews: Review[] }>('/review/my');
  }

  // Get all reviews for the current user (as employee)
  async getMyEmployeeReviews(): Promise<ApiResponse<{ reviews: Review[] }>> {
    return apiService.get<{ reviews: Review[] }>('/review/my/employee');
  }

  // Get a specific review by ID
  async getReviewById(reviewId: string): Promise<ApiResponse<{ review: Review }>> {
    return apiService.get<{ review: Review }>(`/review/${reviewId}`);
  }

  // Create a new review
  async createReview(reviewData: CreateReviewData): Promise<ApiResponse<{ review: Review }>> {
    return apiService.post<{ review: Review }>('/review', reviewData);
  }

  // Update an existing review
  async updateReview(reviewId: string, reviewData: UpdateReviewData): Promise<ApiResponse<{ review: Review }>> {
    return apiService.put<{ review: Review }>(`/review/${reviewId}`, reviewData);
  }

  // Delete a review
  async deleteReview(reviewId: string): Promise<ApiResponse<{ review: Review }>> {
    return apiService.delete<{ review: Review }>(`/review/${reviewId}`);
  }

  // For admin purposes - get all reviews
  async getAllReviews(): Promise<ApiResponse<{ reviews: Review[] }>> {
    return apiService.get<{ reviews: Review[] }>('/review/all');
  }
}

export const reviewService = new ReviewService();