'use client';

import type { TestRun } from '../app/types';

export function RunsTable({
  runs,
  loading,
  onDelete,
}: {
  runs: TestRun[];
  loading: boolean;
  onDelete: (id: number, name: string) => void;
}) {
  if (loading) return <p className="muted">Loading CI runs...</p>;
  if (runs.length === 0) return <p className="muted">No CI runs match the current filter.</p>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Test Name</th><th>Team</th><th>Status</th><th>Duration</th><th>Coverage</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r) => (
            <tr key={r.id}>
              <td>
                <strong>{r.test_name}</strong>
                {r.error_message && <div className="muted">{r.error_message}</div>}
              </td>
              <td>{r.owner_team}</td>
              <td className={r.status === 'PASS' ? 'text-ok' : 'text-bad'}><strong>{r.status}</strong></td>
              <td>{r.duration_ms}ms</td>
              <td>{r.coverage_pct}%</td>
              <td>
                <button type="button" className="btn-danger" onClick={() => onDelete(r.id, r.test_name)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
