import type { Request, Response, NextFunction } from "express";

import config from "#config/config.js";
import { container } from "#infrastructure/container/container.js";
import { error } from "#domain/errors/app-error.js";

import type { User } from "#auth/domain/entities/user.entity.js";

import { idempotencyBeginToDomainMapper } from "#idempotency/infrastructure/http/mappers/idempotency-begin-to-domain.mapper.js";
import { idempotencyCompleteToDomainMapper } from "#idempotency/infrastructure/http/mappers/idempotency-complete-to-domain.mapper.js";

export const idempotency = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const key = req.header("idempotency-key");
  if (!key) return next();

  try {
    if (key.length > config.idempotency.keyMaxLength) {
      throw error.badRequest("La Idempotency-Key es demasiado larga");
    }

    const user: User = res.locals.user;
    const replay = await container.resolve("idempotencyBeginUseCase").execute(
      idempotencyBeginToDomainMapper({
        userId: user.id,
        key,
        method: req.method,
        route: `${req.baseUrl}${req.route.path}`,
        body: req.body,
        ttlMs: config.idempotency.processingTtlMs,
      }),
    );

    if (replay) {
      res.setHeader("Idempotent-Replayed", "true");
      return res.status(replay.responseStatus).json(replay.responseBody);
    }

    const send = res.json.bind(res);
    res.json = (body?: unknown) => {
      container
        .resolve("idempotencyCompleteUseCase")
        .execute(
          idempotencyCompleteToDomainMapper({
            userId: user.id,
            key,
            statusCode: res.statusCode,
            body,
            ttlMs: config.idempotency.completedTtlMs,
          }),
        )
        .catch(console.error)
        .then(() => send(body));
      return res;
    };

    next();
  } catch (err) {
    next(err);
  }
};
