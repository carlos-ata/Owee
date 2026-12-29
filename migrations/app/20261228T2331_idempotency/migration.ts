#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/35b1c38201874f07e8ac5eaa37f5a0a4da342aafa802c7884d963da575b06415/contract';
import endContract from '../../snapshots/35b1c38201874f07e8ac5eaa37f5a0a4da342aafa802c7884d963da575b06415/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c7037df82fdd0c46df724bfb50e9c98c76b7ea98e694377e0fe83971a2865792/contract';
import startContract from '../../snapshots/c7037df82fdd0c46df724bfb50e9c98c76b7ea98e694377e0fe83971a2865792/contract.json' with { type: 'json' };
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
        table: 'idempotency',
        columns: [
          col('completed_at', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-string@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('expires_at', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('method', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('request_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('response_body', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('response_status', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('route', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('user_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'idempotency_completed_has_response_9f6e9bab',
            sql`status <> 'C' OR response_status IS NOT NULL`,
          ),
          checkExpression('idempotency_status_valid_17b59fde', sql`status IN ('P', 'C')`),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'idempotency',
        constraint: 'idempotency_user_id_key_key',
        columns: ['user_id', 'key'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'idempotency',
        index: 'idempotency_expires_at_idx_35365ada',
        columns: ['expires_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'idempotency',
        index: 'idempotency_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'idempotency',
        foreignKey: {
          name: 'idempotency_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
