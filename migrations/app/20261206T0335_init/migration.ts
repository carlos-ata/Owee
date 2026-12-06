#!/usr/bin/env -S node
import type { Contract as End } from "../../snapshots/c7037df82fdd0c46df724bfb50e9c98c76b7ea98e694377e0fe83971a2865792/contract";
import endContract from "../../snapshots/c7037df82fdd0c46df724bfb50e9c98c76b7ea98e694377e0fe83971a2865792/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from "@prisma/orm-postgres/migration";
import { rawSql } from "@prisma/orm-postgres/migration";

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: "public" }),
      this.createTable({
        schema: "public",
        table: "account",
        columns: [
          col("accessToken", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("accessTokenExpiresAt", "timestamptz", {
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("accountId", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("createdAt", "timestamptz", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("id", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("idToken", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("password", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("providerId", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("refreshToken", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("refreshTokenExpiresAt", "timestamptz", {
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("scope", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("updatedAt", "timestamptz", {
            notNull: true,
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("userId", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "account_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "debt",
        columns: [
          col("amount", "numeric(12,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric@1",
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col("created_at", "timestamptz", {
            notNull: true,
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("creator_id", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("creditor_id", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("debtor_id", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("description", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("is_confirmed", "bool", { codecRef: { codecId: "pg/bool@1" } }),
          col("is_settled", "bool", {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: "pg/bool@1" },
          }),
          col("reconciled_into_id", "int4", {
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("status", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("updated_at", "timestamptz", {
            notNull: true,
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          checkExpression("debt_amount_positive_2612d8b9", sql`amount > 0`),
          checkExpression(
            "debt_no_creditor_is_confirmed_3750a380",
            sql`creditor_id IS NOT NULL OR is_confirmed IS TRUE`,
          ),
          checkExpression(
            "debt_not_reconciled_into_itself_d342af4d",
            sql`reconciled_into_id <> id`,
          ),
          checkExpression(
            "debt_reconciled_is_settled_28c2d7e1",
            sql`reconciled_into_id IS NULL OR is_settled IS TRUE`,
          ),
          checkExpression(
            "debt_status_check_bd72bf78",
            sql`"status" IN ('A', 'I')`,
          ),
        ],
      }),
      this.createTable({
        schema: "public",
        table: "payment",
        columns: [
          col("amount", "numeric(12,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric@1",
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col("created_at", "timestamptz", {
            notNull: true,
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("creator_id", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("creditor_id", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("debtor_id", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("is_confirmed", "bool", { codecRef: { codecId: "pg/bool@1" } }),
          col("status", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("updated_at", "timestamptz", {
            notNull: true,
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          checkExpression("payment_amount_positive_2612d8b9", sql`amount > 0`),
          checkExpression(
            "payment_no_creditor_is_confirmed_3750a380",
            sql`creditor_id IS NOT NULL OR is_confirmed IS TRUE`,
          ),
          checkExpression(
            "payment_status_check_bd72bf78",
            sql`"status" IN ('A', 'I')`,
          ),
        ],
      }),
      this.createTable({
        schema: "public",
        table: "payment_detail",
        columns: [
          col("amount", "numeric(12,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric@1",
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col("debt_id", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("payment_id", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          checkExpression(
            "payment_detail_amount_positive_2612d8b9",
            sql`amount > 0`,
          ),
        ],
      }),
      this.createTable({
        schema: "public",
        table: "session",
        columns: [
          col("createdAt", "timestamptz", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("expiresAt", "timestamptz", {
            notNull: true,
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("id", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("ipAddress", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("token", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("updatedAt", "timestamptz", {
            notNull: true,
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("userAgent", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("userId", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "session_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "user",
        columns: [
          col("createdAt", "timestamptz", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("email", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("emailVerified", "bool", {
            notNull: true,
            codecRef: { codecId: "pg/bool@1" },
          }),
          col("id", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("image", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("lastNames", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("name", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("status", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("updatedAt", "timestamptz", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "user_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "verification",
        columns: [
          col("createdAt", "timestamptz", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("expiresAt", "timestamptz", {
            notNull: true,
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("id", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("identifier", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("updatedAt", "timestamptz", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "pg/timestamptz-string@1" },
          }),
          col("value", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "verification_pkey" })],
      }),
      this.addUnique({
        schema: "public",
        table: "payment_detail",
        constraint: "payment_detail_payment_id_debt_id_key",
        columns: ["payment_id", "debt_id"],
      }),
      this.addUnique({
        schema: "public",
        table: "session",
        constraint: "session_token_key",
        columns: ["token"],
      }),
      this.addUnique({
        schema: "public",
        table: "user",
        constraint: "user_email_key",
        columns: ["email"],
      }),
      this.createIndex({
        schema: "public",
        table: "account",
        index: "account_userId_idx",
        columns: ["userId"],
      }),
      this.createIndex({
        schema: "public",
        table: "debt",
        index: "debt_creator_id_idx_c8bab67a",
        columns: ["creator_id"],
      }),
      this.createIndex({
        schema: "public",
        table: "debt",
        index: "debt_creditor_id_idx_45952c81",
        columns: ["creditor_id"],
      }),
      this.createIndex({
        schema: "public",
        table: "debt",
        index: "debt_debtor_id_idx_246b4ab7",
        columns: ["debtor_id"],
      }),
      this.createIndex({
        schema: "public",
        table: "debt",
        index: "debt_reconciled_into_id_idx_7f990c95",
        columns: ["reconciled_into_id"],
      }),
      this.createIndex({
        schema: "public",
        table: "payment",
        index: "payment_creator_id_idx_c8bab67a",
        columns: ["creator_id"],
      }),
      this.createIndex({
        schema: "public",
        table: "payment",
        index: "payment_creditor_id_idx_45952c81",
        columns: ["creditor_id"],
      }),
      this.createIndex({
        schema: "public",
        table: "payment",
        index: "payment_debtor_id_idx_246b4ab7",
        columns: ["debtor_id"],
      }),
      this.createIndex({
        schema: "public",
        table: "payment_detail",
        index: "payment_detail_debt_id_idx_164409af",
        columns: ["debt_id"],
      }),
      this.createIndex({
        schema: "public",
        table: "payment_detail",
        index: "payment_detail_payment_id_idx_7931cf41",
        columns: ["payment_id"],
      }),
      this.createIndex({
        schema: "public",
        table: "session",
        index: "session_userId_idx",
        columns: ["userId"],
      }),
      this.createIndex({
        schema: "public",
        table: "verification",
        index: "verification_identifier_idx",
        columns: ["identifier"],
      }),
      this.addForeignKey({
        schema: "public",
        table: "account",
        foreignKey: {
          name: "account_userId_fkey",
          columns: ["userId"],
          references: { schema: "public", table: "user", columns: ["id"] },
          onDelete: "cascade",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "debt",
        foreignKey: {
          name: "debt_creator_id_fkey",
          columns: ["creator_id"],
          references: { schema: "public", table: "user", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "debt",
        foreignKey: {
          name: "debt_debtor_id_fkey",
          columns: ["debtor_id"],
          references: { schema: "public", table: "user", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "debt",
        foreignKey: {
          name: "debt_creditor_id_fkey",
          columns: ["creditor_id"],
          references: { schema: "public", table: "user", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "debt",
        foreignKey: {
          name: "debt_reconciled_into_id_fkey",
          columns: ["reconciled_into_id"],
          references: { schema: "public", table: "debt", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "payment",
        foreignKey: {
          name: "payment_creator_id_fkey",
          columns: ["creator_id"],
          references: { schema: "public", table: "user", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "payment",
        foreignKey: {
          name: "payment_debtor_id_fkey",
          columns: ["debtor_id"],
          references: { schema: "public", table: "user", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "payment",
        foreignKey: {
          name: "payment_creditor_id_fkey",
          columns: ["creditor_id"],
          references: { schema: "public", table: "user", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "payment_detail",
        foreignKey: {
          name: "payment_detail_payment_id_fkey",
          columns: ["payment_id"],
          references: { schema: "public", table: "payment", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "payment_detail",
        foreignKey: {
          name: "payment_detail_debt_id_fkey",
          columns: ["debt_id"],
          references: { schema: "public", table: "debt", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "session",
        foreignKey: {
          name: "session_userId_fkey",
          columns: ["userId"],
          references: { schema: "public", table: "user", columns: ["id"] },
          onDelete: "cascade",
        },
      }),
      rawSql({
        id: "view.v_confirmed_payment",
        label: "Crear vista v_confirmed_payment",
        operationClass: "additive",
        target: { id: "postgres" },
        precheck: [],
        execute: [
          {
            description: "crear v_confirmed_payment",
            sql: `
        CREATE OR REPLACE VIEW public.v_confirmed_payment AS
        SELECT pd.id,
               pd.id AS payment_detail_id,
               pd.debt_id,
               p.created_at,
               p.amount,
               pd.amount AS payment_detail_amount
        FROM public.payment p
        JOIN public.payment_detail pd ON p.id = pd.payment_id
        WHERE p.status = 'A' AND p.is_confirmed = true
      `,
          },
        ],
        postcheck: [],
      }),
      rawSql({
        id: "view.v_debt_balance",
        label: "Crear vista v_debt_balance",
        operationClass: "additive",
        target: { id: "postgres" },
        precheck: [],
        execute: [
          {
            description: "crear v_debt_balance",
            sql: `
        CREATE OR REPLACE VIEW public.v_debt_balance AS
        SELECT d.amount,
               d.created_at,
               d.creator_id,
               d.creditor_id,
               d.debtor_id,
               d.description,
               d.id,
               d.is_confirmed,
               d.is_settled,
               d.reconciled_into_id,
               d.status,
               d.updated_at,
               COALESCE(vcp.total_paid, 0::numeric) AS total_paid
        FROM public.debt d
        LEFT JOIN (
          SELECT debt_id, SUM(payment_detail_amount) AS total_paid
          FROM public.v_confirmed_payment
          GROUP BY debt_id
        ) vcp ON d.id = vcp.debt_id
        WHERE d.is_settled = false AND d.is_confirmed = true AND d.status = 'A'
      `,
          },
        ],
        postcheck: [],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
