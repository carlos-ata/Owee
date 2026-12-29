import type { IIdempotencyRepository } from "#idempotency/domain/repositories/idempotency.repository.js";

import { Idempotency } from "#idempotency/domain/entities/idempotency.entity.js";

import type { IdempotencyCompleteDTO } from "#idempotency/application/dto/idempotency-complete.dto.js";

interface Deps {
  idempotencyRepository: IIdempotencyRepository;
}

export default class IdempotencyCompleteUseCase {
  private readonly idempotencyRepository: IIdempotencyRepository;

  constructor(deps: Deps) {
    this.idempotencyRepository = deps.idempotencyRepository;
  }

  async execute(data: IdempotencyCompleteDTO): Promise<void> {
    const succeeded = data.responseStatus >= 200 && data.responseStatus < 300;

    if (!succeeded) {
      await this.idempotencyRepository.release(data.userId, data.key);
      return;
    }

    await this.idempotencyRepository.complete(Idempotency.complete(data));
  }
}
