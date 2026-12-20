'use client';

import { useEffect, useState } from 'react';

const API_URL = 'http://127.0.0.1:14807';

interface Overview {
  metrics: { total_runs: number; flaky_count: number; avg_coverage: number; release_readiness: string };
  flaky_tests: Array<{ test_name: string; owner_team: string; runs: number; fails: number; flip_rate: number }>;
  failure_clusters: Array<{ cluster_id: number; count: number; sample_error: string }>;
}

export default function TestForgePage() {
  const [data, setData] = useState<Overview | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [testName, setTestName] = useState('e2e/payment.spec.ts');
  const [ownerTeam, setOwnerTeam] = useState('Payments');
  const [status, setStatus] = useState('PASS');
  const [errorMessage, setErrorMessage] = useState('');

  async function refresh() {
    const res = await fetch(`${API_URL}/api/quality/overview`);
    setData(await res.json());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function ingest(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/quality/results`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ test_name: testName, owner_team: ownerTeam, status, error_message: errorMessage, coverage_pct: 89.0 }),
    });
    if (res.ok) {
      setStatusMsg(`CI result ingested for ${testName} (${status}).`);
      await refresh();
    }
  }

  return (
    <main style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#38bdf8', fontSize: 28 }}>TestForge</h1>
        <p style={{ margin: '4px 0 0', color: '#94a3b8' }}>Flaky-Test Detection, Failure Clustering &amp; Release Readiness</p>
      </header>

      {statusMsg && <div style={{ padding: 12, background: '#1e293b', borderLeft: '4px solid #38bdf8', borderRadius: 6, marginBottom: 16 }}>{statusMsg}</div>}

      {data && (
        <>
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>CI Executions</div>
              <div style={{ fontSize: 26, fontWeight: 700 }}>{data.metrics.total_runs}</div>
            </div>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Flaky Tests</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#fbbf24' }}>{data.metrics.flaky_count}</div>
            </div>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Avg Coverage</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#38bdf8' }}>{data.metrics.avg_coverage}%</div>
            </div>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Release Readiness</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: data.metrics.release_readiness === 'READY' ? '#34d399' : '#f87171' }}>
                {data.metrics.release_readiness}
              </div>
            </div>
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1.7fr 1fr', gap: 20 }}>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Flaky Tests &amp; Failure Clusters</h2>
              {data.flaky_tests.map((f, i) => (
                <div key={i} style={{ background: '#1e293b', padding: 10, borderRadius: 8, marginBottom: 8 }}>
                  <strong>{f.test_name}</strong> ({f.owner_team}) — Flip Rate: {Math.round(f.flip_rate * 100)}% ({f.fails}/{f.runs} fails)
                </div>
              ))}
              <h3 style={{ margin: '16px 0 8px', fontSize: 15 }}>KMeans Failure Clusters</h3>
              {data.failure_clusters.map((c) => (
                <div key={c.cluster_id} style={{ padding: '6px 0', borderBottom: '1px solid #1e293b', fontSize: 13 }}>
                  <strong>Cluster #{c.cluster_id} ({c.count}x):</strong> {c.sample_error}
                </div>
              ))}
            </div>

            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Ingest CI Result</h2>
              <form onSubmit={ingest} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input value={testName} onChange={(e) => setTestName(e.target.value)} placeholder="Test Name" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
                <input value={ownerTeam} onChange={(e) => setOwnerTeam(e.target.value)} placeholder="Owner Team" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
                <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }}>
                  <option value="PASS">PASS</option>
                  <option value="FAIL">FAIL</option>
                </select>
                <input value={errorMessage} onChange={(e) => setErrorMessage(e.target.value)} placeholder="Error (if FAIL)" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
                <button type="submit" style={{ padding: 10, borderRadius: 8, border: 'none', background: '#38bdf8', color: '#0f172a', fontWeight: 700, cursor: 'pointer' }}>
                  Record CI Result
                </button>
              </form>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
