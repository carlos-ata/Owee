import type { IIdempotencyRepository } from "#idempotency/domain/repositories/idempotency.repository.js";
import { error } from "#domain/errors/app-error.js";

import {
  Idempotency,
  IdempotencyStatus,
} from "#idempotency/domain/entities/idempotency.entity.js";

import type {
  IdempotencyBeginDTO,
  IdempotencyReplayDTO,
} from "#idempotency/application/dto/idempotency-begin.dto.js";

interface Deps {
  idempotencyRepository: IIdempotencyRepository;
}

export default class IdempotencyBeginUseCase {
  private readonly idempotencyRepository: IIdempotencyRepository;

  constructor(deps: Deps) {
    this.idempotencyRepository = deps.idempotencyRepository;
  }

  async execute(
    data: IdempotencyBeginDTO,
  ): Promise<IdempotencyReplayDTO | null> {
    const created = await this.idempotencyRepository.tryCreate(
      Idempotency.create(data),
    );
    if (created) return null;

    const existing = await this.idempotencyRepository.findByKey(
      data.userId,
      data.key,
    );
    if (!existing) {
      throw error.conflict("No se pudo reservar la Idempotency-Key");
    }

    if (existing.requestHash !== data.requestHash) {
      throw error.unprocessableEntity(
        "La Idempotency-Key ya fue usada con una petición distinta",
      );
    }

    if (
      existing.status === IdempotencyStatus.COMPLETED &&
      existing.responseStatus !== null
    ) {
      return {
        responseStatus: existing.responseStatus,
        responseBody: existing.responseBody,
      };
    }

    throw error.conflict(
      "Una petición con esta Idempotency-Key sigue en proceso",
    );
  }
}
