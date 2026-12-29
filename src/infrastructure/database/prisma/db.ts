import config from "#config/config.js";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract.d.js";
import contractJson from "./contract.json" with { type: "json" };

const contract = contractFromJson<Contract>(contractJson);

export const db = postgres<Contract>({
  contract,
  url: config.dataBaseUrl.owee,
});
