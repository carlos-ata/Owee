import { toCents, fromCents } from "#domain/shared/functions/money.js";
import { DebtBalance } from "#modules/balance/domain/entities/debt-balance.entity.js";

export interface CounterpartyBalanceDetailProps {
  outstandingAmount: string;
  concepts: DebtBalance[];
}

export class CounterpartyBalanceDetail {
  outstandingAmount: string;
  concepts: DebtBalance[];

  private constructor(props: CounterpartyBalanceDetailProps) {
    this.outstandingAmount = props.outstandingAmount;
    this.concepts = props.concepts;
  }

  static reconstitute(
    props: CounterpartyBalanceDetailProps,
  ): CounterpartyBalanceDetail {
    return new CounterpartyBalanceDetail(props);
  }

  static fromConcepts(concepts: DebtBalance[]): CounterpartyBalanceDetail {
    const outstandingCents = concepts.reduce(
      (sum, concept) => sum + toCents(concept.remainingAmount),
      0,
    );

    return new CounterpartyBalanceDetail({
      outstandingAmount: fromCents(outstandingCents),
      concepts,
    });
  }
}
