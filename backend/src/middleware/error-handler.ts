import type { ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  next,
) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const candidate =
    typeof error === 'object' && error !== null
      ? (error as { status?: unknown; type?: unknown; message?: unknown })
      : null;
  const status =
    typeof candidate?.status === 'number' &&
    candidate.status >= 400 &&
    candidate.status <= 599
      ? candidate.status
      : 500;

  if (status === 500) {
    console.error(
      'Unhandled Express API error',
      error instanceof Error ? error.stack : error,
    );
    response.status(500).json({
      statusCode: 500,
      message: 'Internal server error',
    });
    return;
  }

  const message =
    typeof candidate?.message === 'string'
      ? candidate.message
      : 'Bad Request';
  response.status(status).json({
    statusCode: status,
    message,
    error: status === 400 ? 'Bad Request' : 'Request Error',
  });
};
