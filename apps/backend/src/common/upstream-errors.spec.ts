import { NotFoundException } from '@nestjs/common';
import { AxiosError, AxiosHeaders } from 'axios';
import {
  isRetryableUpstreamError,
  isUpstreamMissing,
  isUpstreamNotFound,
  rethrowAsNotFound,
} from './upstream-errors';

function axiosErrorWithStatus(
  status: number,
  data: unknown = null,
): AxiosError {
  const error = new AxiosError('upstream failed');
  error.response = {
    status,
    statusText: '',
    data,
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
  };
  return error;
}

describe('upstream error mapping', () => {
  it('recognises upstream 404s only', () => {
    expect(isUpstreamNotFound(axiosErrorWithStatus(404))).toBe(true);
    expect(isUpstreamNotFound(axiosErrorWithStatus(503))).toBe(false);
    expect(isUpstreamNotFound(new Error('boom'))).toBe(false);
  });

  it('converts an upstream 404 into a NotFoundException', () => {
    expect(() =>
      rethrowAsNotFound('Team 999 not found')(axiosErrorWithStatus(404)),
    ).toThrow(new NotFoundException('Team 999 not found'));
  });

  it('rethrows every other failure untouched', () => {
    const error = axiosErrorWithStatus(500);
    expect(() => rethrowAsNotFound('Team 999 not found')(error)).toThrow(error);
  });

  it('treats an ESPN 2404 payload as a missing sheet and does not retry it', () => {
    const missing = axiosErrorWithStatus(500, {
      code: 2404,
      detail: 'http error: not found',
    });
    expect(isUpstreamMissing(missing)).toBe(true);
    expect(isUpstreamMissing(axiosErrorWithStatus(404))).toBe(true);
    expect(isRetryableUpstreamError(missing)).toBe(false);
    expect(isUpstreamNotFound(missing)).toBe(false);
    expect(isRetryableUpstreamError(axiosErrorWithStatus(500))).toBe(true);
  });
});
