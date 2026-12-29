#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/c976fbed50134c9bf81ae6483729dc76c2189c76e09c91756e2c1d47627091ef/contract';
import startContract from '../../snapshots/c976fbed50134c9bf81ae6483729dc76c2189c76e09c91756e2c1d47627091ef/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/dea1cdbe07fbb5ff637d3e88adbe2c3838993f642f614587865027aa0cf3323e/contract';
import endContract from '../../snapshots/dea1cdbe07fbb5ff637d3e88adbe2c3838993f642f614587865027aa0cf3323e/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'contact',
        columns: [
          col('addressee_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('ended_at', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-string@1' } }),
          col('ended_by_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('requester_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('responded_at', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-string@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'contact_ended_at_matches_status_46365579',
            sql`(status = 'E') = (ended_at IS NOT NULL)`,
          ),
          checkExpression(
            'contact_ended_by_is_member_392a64e5',
            sql`ended_by_id IN (requester_id, addressee_id)`,
          ),
          checkExpression(
            'contact_ended_by_matches_status_91fcd577',
            sql`(status = 'E') = (ended_by_id IS NOT NULL)`,
          ),
          checkExpression('contact_not_self_9c98cb4f', sql`requester_id <> addressee_id`),
          checkExpression(
            'contact_responded_at_matches_status_7493e7f8',
            sql`(status = 'P') = (responded_at IS NULL)`,
          ),
          checkExpression(
            'contact_status_check_ae3e74c9',
            sql`"status" IN ('P', 'A', 'R', 'C', 'E')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'contact',
        index: 'contact_addressee_id_idx_f39f06f5',
        columns: ['addressee_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'contact',
        index: 'contact_ended_by_id_idx_d8ce304f',
        columns: ['ended_by_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'contact',
        index: 'contact_live_pair_e95340a8',
        expression: sql`LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id)`,
        extras: { where: sql`status IN ('P', 'A')`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'contact',
        index: 'contact_requester_id_idx_bfe3ec03',
        columns: ['requester_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'contact',
        foreignKey: {
          name: 'contact_addressee_id_fkey',
          columns: ['addressee_id'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'contact',
        foreignKey: {
          name: 'contact_ended_by_id_fkey',
          columns: ['ended_by_id'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'contact',
        foreignKey: {
          name: 'contact_requester_id_fkey',
          columns: ['requester_id'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
