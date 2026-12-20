import type { db } from "./db.js";

type RuntimeScope = Pick<ReturnType<typeof db.runtime>, "query" | "execute">;

// Lo que un repositorio necesita de la base de datos. Lo cumplen tanto `db`
// como el cliente que arma la UoW a partir del `tx` de una transacción.
export type DbClient = Pick<typeof db, "orm" | "raw"> & {
  runtime(): RuntimeScope;
};
