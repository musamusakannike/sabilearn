import { Request, Response, NextFunction } from 'express';

export interface ApiError extends Error {
  statusCode?: number;
  errors?: any[];
}

export const errorHandler = (
  err: ApiError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Log error details
  console.error(`[Error Log] ${req.method} ${req.originalUrl} -> Status: ${statusCode}, Message: ${message}`);
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    console.error(err.stack);
  }

  // A streaming reply has already started: report the failure in the stream.
  if (res.headersSent) {
    if (String(res.getHeader('Content-Type')).includes('text/event-stream')) {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    }
    res.end();
    return;
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors && { errors: err.errors }),
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};
