export interface TestRun {
  id: number;
  test_name: string;
  owner_team: string;
  status: 'PASS' | 'FAIL';
  error_message: string;
  duration_ms: number;
  coverage_pct: number;
}

export interface QualityOverview {
  metrics: {
    total_runs: number;
    flaky_count: number;
    avg_coverage: number;
    release_readiness: string;
  };
  flaky_tests: Array<{
    test_name: string;
    owner_team: string;
    runs: number;
    fails: number;
    flip_rate: number;
  }>;
  failure_clusters: Array<{
    cluster_id: number;
    count: number;
    sample_error: string;
  }>;
  recent_runs: TestRun[];
}
