
import requests
import pandas as pd
import time
from pathlib import Path

# ==========================================
# ECOTRACE 3D - DATA COLLECTION MODULE
# Source: iNaturalist Public API
# ==========================================

BASE_URL = "https://api.inaturalist.org/v1"

OUTPUT_DIR = Path("data/raw")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = OUTPUT_DIR / "pakistan_observations.csv"

HEADERS = {
    "User-Agent": "EcoTrace3D/1.0 (research prototype)"
}

PER_PAGE = 200
MAX_PAGES = 5  # Initial test: maximum 1000 records


def get_pakistan_place_id():
    """Find Pakistan's iNaturalist place ID."""

    print("\nSearching for Pakistan on iNaturalist...")

    url = f"{BASE_URL}/places/autocomplete"

    response = requests.get(
        url,
        params={"q": "Pakistan"},
        headers=HEADERS,
        timeout=30
    )

    response.raise_for_status()
    places = response.json().get("results", [])

    matches = [
        place for place in places
        if place.get("name", "").strip().lower() == "pakistan"
    ]

    if not matches:
        raise ValueError(
            "Pakistan place not found. Check iNaturalist API results."
        )

    # Prefer the country-level result when available.
    place = matches[0]

    print(f"Country found: {place.get('name')}")
    print(f"Place ID: {place['id']}")

    return place["id"]


def fetch_observations(place_id):
    """Fetch research-grade, georeferenced observations."""

    all_records = []

    print("\nFetching biodiversity observations...")

    for page in range(1, MAX_PAGES + 1):

        print(f"Downloading page {page}/{MAX_PAGES}...")

        url = f"{BASE_URL}/observations"

        params = {
            "place_id": place_id,
            "quality_grade": "research",
            "geo": "true",
            "per_page": PER_PAGE,
            "page": page,
            "order_by": "observed_on",
            "order": "desc"
        }

        response = requests.get(
            url,
            params=params,
            headers=HEADERS,
            timeout=60
        )

        response.raise_for_status()

        results = response.json().get("results", [])

        if not results:
            print("No more observations available.")
            break

        for obs in results:

            coordinates = obs.get("geojson", {}).get("coordinates")

            if not coordinates:
                continue

            longitude, latitude = coordinates

            taxon = obs.get("taxon") or {}

            all_records.append({
                "observation_id": obs.get("id"),
                "observed_on": obs.get("observed_on"),
                "time_observed_at": obs.get("time_observed_at"),
                "species": taxon.get("name"),
                "common_name": taxon.get("preferred_common_name"),
                "taxon_group": taxon.get("iconic_taxon_name"),
                "quality_grade": obs.get("quality_grade"),
                "latitude": latitude,
                "longitude": longitude,
                "observer": (obs.get("user") or {}).get("login"),
                "place_guess": obs.get("place_guess"),
                "observation_url": obs.get("uri")
            })

        print(f"Records collected: {len(all_records)}")

        if len(results) < PER_PAGE:
            break

        time.sleep(1)

    return all_records


def clean_and_save(records):

    if not records:
        print("\nNo georeferenced records collected.")
        return

    df = pd.DataFrame(records)

    # Remove duplicate observations.
    df = df.drop_duplicates(subset="observation_id")

    # Remove incomplete geographic and date records.
    df = df.dropna(
        subset=["latitude", "longitude", "observed_on"]
    )

    # Basic Pakistan bounding-box validation.
    # This is only a preliminary geographic filter.
    df = df[
        df["latitude"].between(23.5, 37.2)
        & df["longitude"].between(60.8, 77.9)
    ].copy()

    df["observed_on"] = pd.to_datetime(
        df["observed_on"],
        errors="coerce"
    )

    df = df.dropna(subset=["observed_on"])

    df["year"] = df["observed_on"].dt.year
    df["month"] = df["observed_on"].dt.month

    df.to_csv(OUTPUT_FILE, index=False)

    print("\n" + "=" * 45)
    print("ECOTRACE 3D DATA COLLECTION COMPLETE")
    print("=" * 45)

    print(f"Total records: {len(df):,}")
    print(f"Unique species: {df['species'].nunique():,}")
    print(f"Unique observers: {df['observer'].nunique():,}")
    print(f"Date range: {df['observed_on'].min().date()} to "
          f"{df['observed_on'].max().date()}")

    print(f"\nSaved dataset: {OUTPUT_FILE}")


def main():

    try:
        place_id = get_pakistan_place_id()

        records = fetch_observations(place_id)

        clean_and_save(records)

    except requests.RequestException as error:
        print(f"\nAPI connection error: {error}")

    except Exception as error:
        print(f"\nError: {error}")


if __name__ == "__main__":
    main()
