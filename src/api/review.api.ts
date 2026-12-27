import { BookReviewItem, BookReviewItemWrite } from '@/models/book.model';
import { requestHandler } from './http';

export const fetchBookReview = async (
  bookId: string
): Promise<BookReviewItem[]> => {
  return await requestHandler<BookReviewItem[]>('get', `/reviews/${bookId}`);
};

interface AddBookReviewResponse {
  message: string;
}

export const addBookReview = async (
  bookId: string,
  data: BookReviewItemWrite
): Promise<AddBookReviewResponse> => {
  return await requestHandler<AddBookReviewResponse>(
    'post',
    `/reviews/${bookId}`
  );
};

export const fetchReviewAll = async (): Promise<BookReviewItem[]> => {
  return await requestHandler<BookReviewItem[]>('get', `/reviews`);
};
