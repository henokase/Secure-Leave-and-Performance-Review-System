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
    return apiService.get<{ reviews: Review[] }>('/reviews/my');
  }

  // Get all reviews for the current user (as employee)
  async getMyEmployeeReviews(): Promise<ApiResponse<{ reviews: Review[] }>> {
    return apiService.get<{ reviews: Review[] }>('/reviews/my/employee');
  }

  // Get a specific review by ID
  async getReviewById(reviewId: string): Promise<ApiResponse<{ review: Review }>> {
    return apiService.get<{ review: Review }>(`/reviews/${reviewId}`);
  }

  // Create a new review
  async createReview(reviewData: CreateReviewData): Promise<ApiResponse<{ review: Review }>> {
    return apiService.post<{ review: Review }>('/reviews', reviewData);
  }

  // Update an existing review
  async updateReview(reviewId: string, reviewData: UpdateReviewData): Promise<ApiResponse<{ review: Review }>> {
    return apiService.put<{ review: Review }>(`/reviews/${reviewId}`, reviewData);
  }

  // Delete a review
  async deleteReview(reviewId: string): Promise<ApiResponse<{ review: Review }>> {
    return apiService.delete<{ review: Review }>(`/reviews/${reviewId}`);
  }

  // For admin purposes - get all reviews (this would need a separate admin endpoint)
  async getAllReviews(): Promise<ApiResponse<{ reviews: Review[] }>> {
    // This endpoint doesn't exist yet, but we'll create mock data for now
    // In a real implementation, you'd need an admin endpoint like /admin/reviews
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          status: 'success',
          data: {
            reviews: [
              {
                id: '1',
                employeeId: 'emp1',
                reviewerId: 'mgr1',
                rating: 4.2,
                comments: 'Alice has shown excellent technical skills and leadership qualities. She consistently delivers high-quality work and mentors junior developers effectively.',
                createdAt: '2024-10-15T10:00:00Z',
                updatedAt: '2024-10-15T10:00:00Z',
                employee: {
                  id: 'emp1',
                  username: 'alice.brown',
                  email: 'alice.brown@company.com',
                  department: 'Engineering'
                },
                reviewer: {
                  id: 'mgr1',
                  username: 'john.manager',
                  email: 'john.manager@company.com',
                  department: 'Engineering'
                }
              },
              {
                id: '2',
                employeeId: 'emp2',
                reviewerId: 'mgr2',
                rating: 3.8,
                comments: 'Bob has made good progress this quarter. Areas for improvement include communication and time management, but overall performance is solid.',
                createdAt: '2024-10-10T14:30:00Z',
                updatedAt: '2024-10-10T14:30:00Z',
                employee: {
                  id: 'emp2',
                  username: 'bob.smith',
                  email: 'bob.smith@company.com',
                  department: 'Marketing'
                },
                reviewer: {
                  id: 'mgr2',
                  username: 'sarah.lead',
                  email: 'sarah.lead@company.com',
                  department: 'Marketing'
                }
              },
              {
                id: '3',
                employeeId: 'emp3',
                reviewerId: 'mgr1',
                rating: 4.8,
                comments: 'Carol is an exceptional performer. Her analytical skills and attention to detail are outstanding. She has exceeded all expectations.',
                createdAt: '2024-10-08T09:15:00Z',
                updatedAt: '2024-10-08T09:15:00Z',
                employee: {
                  id: 'emp3',
                  username: 'carol.data',
                  email: 'carol.data@company.com',
                  department: 'Analytics'
                },
                reviewer: {
                  id: 'mgr1',
                  username: 'john.manager',
                  email: 'john.manager@company.com',
                  department: 'Engineering'
                }
              }
            ]
          }
        });
      }, 500);
    });
  }
}

export const reviewService = new ReviewService();