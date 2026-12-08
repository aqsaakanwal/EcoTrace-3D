
from flask import Flask, jsonify
from flask_cors import CORS
from pathlib import Path
import pandas as pd

app = Flask(__name__)
CORS(app)

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "outputs"

@app.route("/api/stats")
def stats():
    observations = pd.read_csv(OUTPUT_DIR / "observations_with_clusters.csv")
    clusters = pd.read_csv(OUTPUT_DIR / "hotspot_clusters.csv")

    return jsonify({
        "total_observations": int(len(observations)),
        "unique_species": int(observations["species"].nunique()),
        "unique_observers": int(observations["observer"].nunique()),
        "total_clusters": int(clusters["cluster"].nunique())
    })

@app.route("/api/clusters")
def get_clusters():
    df = pd.read_csv(OUTPUT_DIR / "hotspot_clusters.csv")
    return jsonify(df.to_dict(orient="records"))

@app.route("/api/monthly")
def get_monthly():
    df = pd.read_csv(OUTPUT_DIR / "monthly_analysis.csv")
    return jsonify(df.to_dict(orient="records"))

@app.route("/")
def home():
    return "EcoTrace 3D API is running!"

if __name__ == "__main__":
    app.run(debug=True, port=5000)
