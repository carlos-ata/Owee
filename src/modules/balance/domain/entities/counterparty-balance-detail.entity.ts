import { toCents, fromCents } from "#domain/shared/functions/money.js";
import { DebtBalance } from "#modules/balance/domain/entities/debt-balance.entity.js";
import { DebtType } from "#debt/domain/entities/debt.entity.js";

export interface CounterpartyBalanceDetailProps {
  outstandingAmount: string;
  userId: string;
  concepts: DebtBalance[];
}

export class CounterpartyBalanceDetail {
  outstandingAmount: string;
  userId: string;
  concepts: DebtBalance[];

  private constructor(props: CounterpartyBalanceDetailProps) {
    this.outstandingAmount = props.outstandingAmount;
    this.concepts = props.concepts;
    this.userId = props.userId;
  }

  static reconstitute(
    props: CounterpartyBalanceDetailProps,
  ): CounterpartyBalanceDetail {
    return new CounterpartyBalanceDetail(props);
  }

  static fromConcepts(
    userId: string,
    concepts: DebtBalance[],
  ): CounterpartyBalanceDetail {
    const outstandingCents = concepts.reduce((sum, concept) => {
      const cents = toCents(concept.remainingAmount);
      return concept.type === DebtType.PAYABLE ? sum + cents : sum - cents;
    }, 0);

    return new CounterpartyBalanceDetail({
      userId,
      // outstandingAmount: fromCents(Math.abs(outstandingCents)),
      outstandingAmount: fromCents(outstandingCents),
      concepts,
    });
  }
}
