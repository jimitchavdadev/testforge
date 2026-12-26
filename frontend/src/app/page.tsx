'use client';

import { useCallback, useEffect, useState } from 'react';
import { RunsTable } from '../components/RunsTable';
import type { QualityOverview } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:14807';

export default function TestForgePage() {
  const [data, setData] = useState<QualityOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [testName, setTestName] = useState('e2e/payment.spec.ts');
  const [ownerTeam, setOwnerTeam] = useState('Payments');
  const [status, setStatus] = useState('PASS');
  const [errorMessage, setErrorMessage] = useState('');
  const [durationMs, setDurationMs] = useState('140');
  const [coveragePct, setCoveragePct] = useState('89.0');

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      const qs = params.toString();
      const res = await fetch(`${API_URL}/api/quality/overview${qs ? `?${qs}` : ''}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData(await res.json());
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load quality overview');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function ingest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');
    try {
      const res = await fetch(`${API_URL}/api/quality/results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          test_name: testName,
          owner_team: ownerTeam,
          status,
          error_message: errorMessage,
          duration_ms: Number(durationMs),
          coverage_pct: Number(coveragePct),
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(body?.detail) ? body.detail.map((d: { msg: string }) => d.msg).join(', ') : body?.detail;
        throw new Error(msg || `HTTP ${res.status}`);
      }
      setStatusMsg(`CI result ingested for ${testName} (${status}).`);
      await refresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to record CI result');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number, name: string) {
    setLoadError('');
    try {
      const res = await fetch(`${API_URL}/api/quality/results/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatusMsg(`Deleted CI run ${name}.`);
      await refresh();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to delete run');
    }
  }

  return (
    <main className="container">
      <header className="hero">
        <h1>TestForge</h1>
        <p className="muted">Flaky-Test Detection, Failure Clustering &amp; Release Readiness</p>
      </header>

      {statusMsg && <div className="alert-ok" role="status">{statusMsg}</div>}
      {loadError && <div className="alert-error" role="alert">{loadError}</div>}

      {data && (
        <>
          <section className="kpi-grid" aria-label="Quality Metrics">
            <div className="kpi-card"><span className="muted">CI Executions</span><strong>{data.metrics.total_runs}</strong></div>
            <div className="kpi-card"><span className="muted">Flaky Tests</span><strong className="text-warn">{data.metrics.flaky_count}</strong></div>
            <div className="kpi-card"><span className="muted">Avg Coverage</span><strong className="text-info">{data.metrics.avg_coverage}%</strong></div>
            <div className="kpi-card">
              <span className="muted">Release Readiness</span>
              <strong className={data.metrics.release_readiness === 'READY' ? 'text-ok' : 'text-bad'}>
                {data.metrics.release_readiness}
              </strong>
            </div>
          </section>

          <section className="grid-main">
            <div className="panel">
              <h2>Flaky Tests &amp; Failure Clusters</h2>
              {data.flaky_tests.length === 0 ? (
                <p className="muted">No flaky tests detected.</p>
              ) : (
                data.flaky_tests.map((f, i) => (
                  <div key={i} className="flaky-card">
                    <strong>{f.test_name}</strong> ({f.owner_team}) — Flip Rate: {Math.round(f.flip_rate * 100)}% ({f.fails}/{f.runs} fails)
                  </div>
                ))
              )}
              <h3 style={{ margin: '1rem 0 0.5rem', fontSize: '0.95rem' }}>KMeans Failure Clusters</h3>
              {data.failure_clusters.length === 0 ? (
                <p className="muted">No failure clusters.</p>
              ) : (
                data.failure_clusters.map((c) => (
                  <div key={c.cluster_id} className="cluster-row">
                    <strong>Cluster #{c.cluster_id} ({c.count}x):</strong> {c.sample_error}
                  </div>
                ))
              )}
            </div>

            <div className="panel">
              <h2>Ingest CI Result</h2>
              {formError && <p className="alert-error" role="alert">{formError}</p>}
              <form onSubmit={ingest} noValidate className="stack">
                <label className="field"><span>Test Name</span><input value={testName} onChange={(e) => setTestName(e.target.value)} required /></label>
                <label className="field"><span>Owner Team</span><input value={ownerTeam} onChange={(e) => setOwnerTeam(e.target.value)} required /></label>
                <label className="field">
                  <span>Run Status</span>
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="PASS">PASS</option>
                    <option value="FAIL">FAIL</option>
                  </select>
                </label>
                <label className="field"><span>Duration (ms)</span><input type="number" min="0" value={durationMs} onChange={(e) => setDurationMs(e.target.value)} /></label>
                <label className="field"><span>Coverage (%)</span><input type="number" step="0.1" min="0" max="100" value={coveragePct} onChange={(e) => setCoveragePct(e.target.value)} /></label>
                <label className="field"><span>Error Message</span><input value={errorMessage} onChange={(e) => setErrorMessage(e.target.value)} placeholder="Error (if FAIL)" /></label>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Recording...' : 'Record CI Result'}
                </button>
              </form>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Recent CI Executions</h2>
              <div className="filters">
                <input type="search" aria-label="Search CI runs" placeholder="Search test or team..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="ALL">All Statuses</option>
                  <option value="PASS">PASS</option>
                  <option value="FAIL">FAIL</option>
                </select>
              </div>
            </div>
            <RunsTable runs={data.recent_runs} loading={loading} onDelete={handleDelete} />
          </section>
        </>
      )}
    </main>
  );
}
