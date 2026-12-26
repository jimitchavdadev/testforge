import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans


def compute_flakiness_and_readiness(records: list[dict]) -> dict:
    if not records:
        return {"flaky_tests": [], "failure_clusters": [], "avg_coverage": 0.0, "release_readiness": "READY"}

    df = pd.DataFrame(records)
    grouped = df.groupby(["test_name", "owner_team"], as_index=False).agg(
        runs=("status", "count"),
        fails=("status", lambda s: int((s == "FAIL").sum())),
        passes=("status", lambda s: int((s == "PASS").sum())),
    )

    flaky = []
    for _, row in grouped.iterrows():
        is_flaky = row["fails"] > 0 and row["passes"] > 0
        flip_rate = round(float(row["fails"]) / float(row["runs"]), 2)
        if is_flaky:
            flaky.append(
                {
                    "test_name": row["test_name"],
                    "owner_team": row["owner_team"],
                    "runs": int(row["runs"]),
                    "fails": int(row["fails"]),
                    "flip_rate": flip_rate,
                }
            )

    failed_msgs = [r["error_message"] for r in records if r["status"] == "FAIL" and r["error_message"].strip()]
    clusters = []
    if len(failed_msgs) >= 2:
        try:
            vec = TfidfVectorizer(stop_words="english")
            X = vec.fit_transform(failed_msgs)
            k = min(2, len(set(failed_msgs)))
            if k >= 1:
                km = KMeans(n_clusters=k, n_init=5, random_state=42).fit(X)
                for cid in range(k):
                    members = [m for m, lbl in zip(failed_msgs, km.labels_) if lbl == cid]
                    clusters.append({"cluster_id": cid + 1, "count": len(members), "sample_error": members[0]})
        except ValueError:
            clusters.append({"cluster_id": 1, "count": len(failed_msgs), "sample_error": failed_msgs[0]})
    elif failed_msgs:
        clusters.append({"cluster_id": 1, "count": len(failed_msgs), "sample_error": failed_msgs[0]})

    avg_cov = round(float(df["coverage_pct"].mean()), 1)
    readiness = "HOLD" if len(flaky) > 1 or avg_cov < 75.0 else "READY"
    return {
        "flaky_tests": flaky,
        "failure_clusters": clusters,
        "avg_coverage": avg_cov,
        "release_readiness": readiness,
    }
