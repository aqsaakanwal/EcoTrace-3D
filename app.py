
import streamlit as st
import pandas as pd
import numpy as np
import pydeck as pdk
import plotly.express as px
from pathlib import Path

# ==========================================
# ECOTRACE 3D - MAIN DASHBOARD
# ==========================================

st.set_page_config(
    page_title="EcoTrace 3D",
    page_icon="🌿",
    layout="wide"
)

DATA = Path("data/raw/pakistan_observations.csv")
CLUSTERS = Path("outputs/hotspot_clusters.csv")

# Premium dark interface
st.markdown("""
<style>
.stApp {
    background: linear-gradient(135deg,#07111f,#0b1728);
    color: #e8f2f5;
}
.block-container {
    padding-top: 1.5rem;
}
h1,h2,h3 {
    color: #e5fff5 !important;
}
.metric-card {
    background: linear-gradient(135deg,#112b36,#142437);
    border: 1px solid #245b59;
    padding: 20px;
    border-radius: 15px;
}
.metric-label {
    color: #9bb9bc;
    font-size: 13px;
}
.metric-value {
    color: #52f5b0;
    font-size: 30px;
    font-weight: 700;
}
.section-card {
    background: #101f30;
    border: 1px solid #213b4b;
    border-radius: 14px;
    padding: 18px;
}
footer {visibility: hidden;}
</style>
""", unsafe_allow_html=True)


@st.cache_data
def load_data():
    observations = pd.read_csv(DATA)
    clusters = pd.read_csv(CLUSTERS)

    observations["observed_on"] = pd.to_datetime(
        observations["observed_on"], errors="coerce"
    )

    return observations, clusters


if not DATA.exists() or not CLUSTERS.exists():
    st.error("Research dataset missing. Run data_collection.py and analysis.py first.")
    st.stop()

df, clusters = load_data()

# Sidebar
with st.sidebar:
    st.markdown("# 🌿 EcoTrace")
    st.caption("3D Nature Intelligence Platform")
    st.divider()

    page = st.radio(
        "NAVIGATION",
        [
            "Overview",
            "3D Hotspot Map",
            "Biodiversity Analysis",
            "Seasonal Patterns",
            "Research & Methods"
        ]
    )

    st.divider()
    st.caption("DATA SOURCE")
    st.markdown("iNaturalist Public API")
    st.caption("Pakistan | Research-grade observations")

# Header
st.markdown("# 🌍 EcoTrace 3D")
st.markdown(
    "### Mapping Hidden Ecotourism Hotspots Through Digital Nature Footprints"
)

st.caption("QUANTITATIVE RESEARCH • SPATIAL ANALYTICS • CITIZEN SCIENCE")
st.divider()

# Filters
df["year"] = df["observed_on"].dt.year

with st.container():
    c1, c2 = st.columns(2)

    with c1:
        years = sorted(df["year"].dropna().unique())
        selected_years = st.multiselect(
            "Observation year",
            years,
            default=years
        )

    with c2:
        groups = sorted(
            df["taxon_group"].dropna().unique().tolist()
        )
        selected_groups = st.multiselect(
            "Biodiversity group",
            groups,
            default=groups
        )

filtered = df[
    df["year"].isin(selected_years)
    & df["taxon_group"].isin(selected_groups)
].copy()

# Metric calculations
total = len(filtered)
species = filtered["species"].nunique()
observers = filtered["observer"].nunique()
cluster_count = filtered.loc[
    filtered["cluster"] if "cluster" in filtered.columns
    else filtered.index, "observation_id"
].nunique() if False else len(clusters)

# Navigation: Overview
if page == "Overview":

    st.markdown("## Research Overview")

    metrics = [
        ("OBSERVATIONS", f"{total:,}"),
        ("UNIQUE SPECIES", f"{species:,}"),
        ("OBSERVERS", f"{observers:,}"),
        ("SPATIAL CLUSTERS", f"{cluster_count:,}")
    ]

    cols = st.columns(4)

    for col, (label, value) in zip(cols, metrics):
        with col:
            st.markdown(
                f"""
                <div class="metric-card">
                    <div class="metric-label">{label}</div>
                    <div class="metric-value">{value}</div>
                </div>
                """,
                unsafe_allow_html=True
            )

    st.markdown("## 🌎 Pakistan Nature Observation Map")

    map_data = filtered.dropna(
        subset=["latitude", "longitude"]
    )

    layer = pdk.Layer(
        "HexagonLayer",
        data=map_data,
        get_position="[longitude, latitude]",
        radius=12000,
        elevation_scale=40,
        elevation_range=[0, 1000],
        extruded=True,
        pickable=True,
        coverage=0.85,
        color_range=[
            [0, 255, 120],
            [0, 220, 220],
            [50, 120, 255],
            [180, 60, 255],
            [255, 90, 50],
            [255, 200, 40]
        ]
    )

    view = pdk.ViewState(
        latitude=30.5,
        longitude=69.3,
        zoom=4.2,
        pitch=48,
        bearing=-10
    )

    deck = pdk.Deck(
        layers=[layer],
        initial_view_state=view,
        map_style=(
            "https://basemaps.cartocdn.com/"
            "gl/dark-matter-gl-style/style.json"
        ),
        tooltip={
            "text": "Observation density: {elevationValue}"
        }
    )

    st.pydeck_chart(deck, use_container_width=True)

    st.caption(
        "3D hexagon elevation represents observation density, "
        "not physical mountain elevation."
    )

    left, right = st.columns(2)

    with left:
        st.markdown("## 📊 Monthly Activity")

        monthly = (
            filtered.groupby(
                filtered["observed_on"].dt.strftime("%b")
            ).size().reset_index(name="Observations")
        )

        fig = px.bar(
            monthly,
            x="observed_on",
            y="Observations",
            color="Observations",
            color_continuous_scale="Tealgrn",
            template="plotly_dark"
        )

        fig.update_layout(
            paper_bgcolor="rgba(0,0,0,0)",
            plot_bgcolor="rgba(0,0,0,0)"
        )

        st.plotly_chart(fig, use_container_width=True)

    with right:
        st.markdown("## 🧬 Biodiversity Groups")

        group_data = (
            filtered["taxon_group"]
            .value_counts()
            .reset_index()
        )

        group_data.columns = ["Group", "Observations"]

        fig = px.pie(
            group_data,
            names="Group",
            values="Observations",
            hole=0.65,
            template="plotly_dark",
            color_discrete_sequence=px.colors.qualitative.Vivid
        )

        st.plotly_chart(fig, use_container_width=True)

    st.markdown("## 📍 Leading Spatial Clusters")

    st.dataframe(
        clusters.head(10),
        use_container_width=True,
        hide_index=True
    )

# Navigation: 3D Map
elif page == "3D Hotspot Map":

    st.markdown("## 🌎 Interactive Geographic Explorer")

    map_data = filtered.dropna(
        subset=["latitude", "longitude"]
    )

    st.pydeck_chart(
        pdk.Deck(
            layers=[
                pdk.Layer(
                    "ScatterplotLayer",
                    data=map_data,
                    get_position="[longitude, latitude]",
                    get_radius=4500,
                    get_fill_color=[0, 245, 160, 190],
                    pickable=True,
                    radius_min_pixels=3,
                    radius_max_pixels=12
                ),
                pdk.Layer(
                    "HexagonLayer",
                    data=map_data,
                    get_position="[longitude, latitude]",
                    radius=12000,
                    elevation_scale=40,
                    extruded=True,
                    pickable=True,
                    color_range=[
                        [0, 255, 120],
                        [0, 220, 220],
                        [50, 120, 255],
                        [180, 60, 255],
                        [255, 90, 50],
                        [255, 200, 40]
                    ]
                )
            ],
            initial_view_state=pdk.ViewState(
                latitude=30.5,
                longitude=69.3,
                zoom=4.2,
                pitch=55
            ),
            map_style=(
                "https://basemaps.cartocdn.com/"
                "gl/dark-matter-gl-style/style.json"
            )
        ),
        use_container_width=True
    )

    st.caption(
        "Points represent observations; hexagons aggregate "
        "their spatial density."
    )

# Biodiversity analysis
elif page == "Biodiversity Analysis":

    st.markdown("## 🧬 Species Intelligence")

    species_data = (
        filtered.groupby("species")
        .size()
        .reset_index(name="Observations")
        .sort_values("Observations", ascending=False)
        .head(20)
    )

    fig = px.bar(
        species_data,
        x="Observations",
        y="species",
        orientation="h",
        color="Observations",
        color_continuous_scale="Viridis",
        template="plotly_dark"
    )

    st.plotly_chart(fig, use_container_width=True)

    st.markdown("### Taxonomic Distribution")

    st.dataframe(
        filtered["taxon_group"].value_counts().rename_axis(
            "Taxonomic group"
        ).reset_index(name="Observations"),
        use_container_width=True,
        hide_index=True
    )

# Seasonal analysis
elif page == "Seasonal Patterns":

    st.markdown("## 📅 Observation Timeline")

    monthly = (
        filtered.groupby(
            filtered["observed_on"].dt.strftime("%Y-%m")
        )
        .size()
        .reset_index(name="Observations")
    )

    fig = px.line(
        monthly,
        x="observed_on",
        y="Observations",
        markers=True,
        template="plotly_dark"
    )

    fig.update_traces(
        line=dict(color="#38e8b5", width=3)
    )

    st.plotly_chart(fig, use_container_width=True)

    st.info(
        "Current dataset is a recent-observation pilot sample. "
        "It is not sufficient for annual or seasonal conclusions."
    )

# Research methods
elif page == "Research & Methods":

    st.markdown("## 🔬 Research Methodology")

    st.markdown("""
    **Data source:** iNaturalist Public API

    **Data selection:**
    - Pakistan country-level observations
    - Research-grade records
    - Georeferenced observations

    **Spatial analysis:**
    - DBSCAN clustering
    - Haversine geographic distance
    - 15 km neighborhood radius
    - Minimum 5 observations per cluster

    **Research limitations:**
    - Citizen-science observations are not tourist arrivals.
    - Sampling is influenced by observer activity.
    - Current sample covers a limited recent date range.
    - Geographic clusters are exploratory observation hotspots.
    """)

    st.markdown("### Dataset Preview")

    st.dataframe(
        filtered.head(100),
        use_container_width=True
    )

st.divider()

st.caption(
    "ECOTRACE 3D | Quantitative Research Prototype | "
    "Data source: iNaturalist"
)
