import express from 'express';
import { randomUUID } from 'node:crypto';
import { DomainError } from './errors.mjs';
import { actorFromHeaders } from './validation.mjs';

export function createApp(service, logger = console) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));
  app.use((request, response, next) => {
    const candidate = request.get('x-request-id');
    request.requestId = candidate && /^[a-zA-Z0-9_-]{8,80}$/.test(candidate) ? candidate : randomUUID();
    response.set('x-request-id', request.requestId);
    next();
  });
  app.get('/health', (_request, response) => response.json({ status: 'ok' }));
  app.get('/v1/disclosures', (_request, response) => response.json({ disclosures: service.list() }));
  app.post('/v1/disclosures', (request, response, next) => {
    try { response.status(201).json({ disclosure: service.submit(request.body, actorFromHeaders(request.headers), request.requestId) }); } catch (error) { next(error); }
  });
  for (const action of ['review', 'verify', 'authorize', 'record']) {
    app.post(`/v1/disclosures/:id/${action}`, (request, response, next) => {
      try { response.json({ disclosure: service.transition(request.params.id, action, request.body, actorFromHeaders(request.headers), request.requestId) }); } catch (error) { next(error); }
    });
  }
  app.use((error, request, response, _next) => {
    const status = error instanceof DomainError ? error.status : 500;
    const code = error instanceof DomainError ? error.code : 'internal_error';
    if (status === 500) logger.error({ requestId: request.requestId, error: error.message }, 'Unhandled request failure');
    response.status(status).json({ error: { code, message: status === 500 ? 'internal server error' : error.message, requestId: request.requestId } });
  });
  return app;
}
