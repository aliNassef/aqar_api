import type { ResponseStatus } from '../enums/response-status.enum.js';

export interface ApiResponse<T> {
  status: ResponseStatus;
  message: string;
  data: T | null;
}
