import { NotFoundException } from '@nestjs/common';
import axios from 'axios';

export function isUpstreamNotFound(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}

/**
 * A missing ESPN stat sheet is HTTP 404, or HTTP 500 with body code 2404.
 * That 500 is not an outage and must not be retried.
 */
function isMissingSheetBody(data: unknown): boolean {
  if (typeof data !== 'object' || data == null || !('code' in data)) {
    return false;
  }
  return data.code === 2404;
}

export function isUpstreamMissing(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  if (error.response?.status === 404) return true;
  return isMissingSheetBody(error.response?.data as unknown);
}

export function isRetryableUpstreamError(error: unknown): boolean {
  if (!axios.isAxiosError(error) || isUpstreamMissing(error)) return false;

  const status = error.response?.status;
  if (status === undefined) return true;
  return status === 429 || status >= 500;
}

export function rethrowAsNotFound(message: string) {
  return (error: unknown): never => {
    if (isUpstreamNotFound(error)) {
      throw new NotFoundException(message);
    }
    throw error;
  };
}
