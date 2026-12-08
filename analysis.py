
import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.cluster import DBSCAN

# ==========================================
# ECOTRACE 3D - SPATIAL ANALYSIS
# ==========================================

INPUT_FILE = Path("data/raw/pakistan_observations.csv")
OUTPUT_DIR = Path("outputs")
OUTPUT_DIR.mkdir(exist_ok=True)

def run_analysis():

    print("\nLoading EcoTrace dataset...")

    if not INPUT_FILE.exists():
        print("Dataset not found. Run data_collection.py first.")
        return

    df = pd.read_csv(INPUT_FILE)

    df = df.dropna(
        subset=["latitude", "longitude", "species"]
    ).copy()

    print(f"Valid observations: {len(df):,}")

    # 1. Monthly analysis
    df["observed_on"] = pd.to_datetime(
        df["observed_on"], errors="coerce"
    )

    df["month"] = df["observed_on"].dt.month
    df["year"] = df["observed_on"].dt.year

    monthly = (
        df.groupby(["year", "month"])
        .size()
        .reset_index(name="observations")
    )

    monthly.to_csv(
        OUTPUT_DIR / "monthly_analysis.csv",
        index=False
    )

    # 2. DBSCAN spatial clustering
    print("\nRunning DBSCAN hotspot detection...")

    coordinates = np.radians(
        df[["latitude", "longitude"]].values
    )

    earth_radius_km = 6371.0088
    radius_km = 15

    model = DBSCAN(
        eps=radius_km / earth_radius_km,
        min_samples=5,
        metric="haversine",
        algorithm="ball_tree"
    )

    df["cluster"] = model.fit_predict(coordinates)

    # 3. Cluster-level statistics
    hotspots = (
        df[df["cluster"] != -1]
        .groupby("cluster")
        .agg(
            observations=("observation_id", "count"),
            unique_species=("species", "nunique"),
            unique_observers=("observer", "nunique"),
            center_latitude=("latitude", "mean"),
            center_longitude=("longitude", "mean")
        )
        .reset_index()
    )

    hotspots = hotspots.sort_values(
        "observations", ascending=False
    )

    # 4. Export results
    df.to_csv(
        OUTPUT_DIR / "observations_with_clusters.csv",
        index=False
    )

    hotspots.to_csv(
        OUTPUT_DIR / "hotspot_clusters.csv",
        index=False
    )

    # 5. Summary
    total_clusters = len(hotspots)
    noise_points = int((df["cluster"] == -1).sum())

    print("\n" + "=" * 45)
    print("ECOTRACE 3D - ANALYSIS REPORT")
    print("=" * 45)

    print(f"Total observations: {len(df):,}")
    print(f"Unique species: {df['species'].nunique():,}")
    print(f"Spatial clusters: {total_clusters}")
    print(f"Unclustered observations: {noise_points}")

    print("\nTop 10 spatial clusters:")

    if not hotspots.empty:
        print(
            hotspots.head(10).to_string(index=False)
        )
    else:
        print("No clusters found with current parameters.")

    print("\nMonthly observations:")
    print(monthly.to_string(index=False))

    print("\nFiles saved:")
    print("- outputs/monthly_analysis.csv")
    print("- outputs/hotspot_clusters.csv")
    print("- outputs/observations_with_clusters.csv")


if __name__ == "__main__":
    run_analysis()
