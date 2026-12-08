import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  ZoomControl,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./App.css";
import Globe3D from "./Globe3D";

const STATIC_STATS = { total_observations: 1000, unique_species: 424, unique_observers: 130, total_clusters: 25 };

const STATIC_CLUSTERS = [
  { cluster: 0, observations: 239, unique_species: 87, unique_observers: 5, center_latitude: 34.2009, center_longitude: 73.0670 },
  { cluster: 6, observations: 166, unique_species: 118, unique_observers: 38, center_latitude: 33.7407, center_longitude: 73.0130 },
  { cluster: 7, observations: 73, unique_species: 45, unique_observers: 24, center_latitude: 24.9159, center_longitude: 67.1055 },
  { cluster: 19, observations: 70, unique_species: 51, unique_observers: 1, center_latitude: 32.9093, center_longitude: 74.2343 },
  { cluster: 12, observations: 66, unique_species: 51, unique_observers: 10, center_latitude: 34.0075, center_longitude: 71.4273 },
  { cluster: 2, observations: 49, unique_species: 39, unique_observers: 13, center_latitude: 31.5188, center_longitude: 74.3324 },
  { cluster: 13, observations: 44, unique_species: 31, unique_observers: 1, center_latitude: 26.4512, center_longitude: 65.6795 },
  { cluster: 3, observations: 38, unique_species: 28, unique_observers: 3, center_latitude: 34.7877, center_longitude: 72.3573 },
  { cluster: 1, observations: 32, unique_species: 25, unique_observers: 2, center_latitude: 34.6616, center_longitude: 71.9609 },
  { cluster: 18, observations: 26, unique_species: 19, unique_observers: 3, center_latitude: 33.9735, center_longitude: 73.3114 },
  { cluster: 14, observations: 18, unique_species: 14, unique_observers: 1, center_latitude: 32.4763, center_longitude: 74.6440 },
  { cluster: 24, observations: 14, unique_species: 11, unique_observers: 4, center_latitude: 24.4848, center_longitude: 70.8141 },
  { cluster: 11, observations: 13, unique_species: 13, unique_observers: 1, center_latitude: 33.4485, center_longitude: 73.7788 },
  { cluster: 23, observations: 11, unique_species: 4, unique_observers: 10, center_latitude: 25.4170, center_longitude: 68.2699 },
  { cluster: 9, observations: 11, unique_species: 9, unique_observers: 3, center_latitude: 25.0238, center_longitude: 68.0650 },
  { cluster: 20, observations: 10, unique_species: 5, unique_observers: 1, center_latitude: 32.6712, center_longitude: 74.4755 },
  { cluster: 5, observations: 7, unique_species: 5, unique_observers: 1, center_latitude: 32.8098, center_longitude: 73.3008 },
  { cluster: 16, observations: 7, unique_species: 7, unique_observers: 2, center_latitude: 34.4592, center_longitude: 73.2536 },
  { cluster: 17, observations: 7, unique_species: 7, unique_observers: 2, center_latitude: 33.0135, center_longitude: 73.9511 },
  { cluster: 8, observations: 6, unique_species: 4, unique_observers: 1, center_latitude: 34.6547, center_longitude: 72.6798 },
  { cluster: 4, observations: 6, unique_species: 6, unique_observers: 1, center_latitude: 33.8619, center_longitude: 73.6733 },
  { cluster: 15, observations: 5, unique_species: 5, unique_observers: 1, center_latitude: 30.0386, center_longitude: 72.3522 },
  { cluster: 10, observations: 5, unique_species: 5, unique_observers: 2, center_latitude: 32.5587, center_longitude: 72.0272 },
  { cluster: 22, observations: 5, unique_species: 5, unique_observers: 1, center_latitude: 28.6420, center_longitude: 70.6546 },
  { cluster: 21, observations: 5, unique_species: 5, unique_observers: 1, center_latitude: 33.2149, center_longitude: 72.6004 },
];

const STATIC_MONTHLY = [
  { year: 2026, month: 9, observations: 399 },
  { year: 2026, month: 10, observations: 411 },
  { year: 2026, month: 11, observations: 182 },
  { year: 2026, month: 12, observations: 8 },
];

const MONTH_NAMES = {
  1: "JAN",
  2: "FEB",
  3: "MAR",
  4: "APR",
  5: "MAY",
  6: "JUN",
  7: "JUL",
  8: "AUG",
  9: "SEP",
  10: "OCT",
  11: "NOV",
  12: "DEC",
};

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function App() {
  const [stats] = useState(STATIC_STATS);
  const [clusters] = useState(STATIC_CLUSTERS);
  const [monthly] = useState(STATIC_MONTHLY);
  const [selectedCluster, setSelectedCluster] = useState(STATIC_CLUSTERS[0]);
  const [search, setSearch] = useState("");
  const loading = false;
  const error = "";

  const filteredClusters = clusters.filter((cluster) =>
    String(cluster.cluster).includes(search.trim())
  );

  const maxMonthly = Math.max(
    ...monthly.map((item) => Number(item.observations)),
    1
  );

  const maxClusterObs = Math.max(
    ...clusters.map((item) => Number(item.observations)),
    1
  );

  const topClusters = [...clusters].sort(
    (a, b) => Number(b.observations) - Number(a.observations)
  );

  return (
    <div className="eco-app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">🌿</div>
          <div>
            <h2>
              EcoTrace <span>3D</span>
            </h2>
            <p>Digital Nature Footprint Intelligence</p>
          </div>
        </div>

        <nav className="nav-links">
          <a href="#overview">Overview</a>
          <a href="#globe">3D Globe</a>
          <a href="#explorer">Spatial Explorer</a>
          <a href="#biodiversity">Biodiversity</a>
          <a href="#research">Research</a>
        </nav>

        <div className="live-status">
          <span className="status-dot"></span>
          STATIC RESEARCH DATA
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero" id="overview">
          <div className="hero-content">
            <div className="eyebrow">
              <span>●</span> CITIZEN SCIENCE · SPATIAL ANALYTICS
            </div>

            <h1>
              Mapping Hidden
              <br />
              <span>Nature Observation</span>
              <br />
              Clusters
            </h1>

            <p className="hero-description">
              Exploring biodiversity patterns across Pakistan through
              geospatial analysis of citizen-science observations.
            </p>

            <div className="hero-buttons">
              <a href="#globe" className="primary-button">
                Explore 3D Globe ↗
              </a>
              <a href="#research" className="secondary-button">
                Research Methodology
              </a>
            </div>

            <div className="hero-note">
              Research prototype · iNaturalist observation sample
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
            <div className="orbit orbit-three"></div>
            <div className="planet">🌍</div>
            <div className="orbit-label label-one">BIODIVERSITY</div>
            <div className="orbit-label label-two">GEOANALYTICS</div>
            <div className="orbit-label label-three">NATURE DATA</div>
          </div>
        </section>

        {/* LOADING AND ERROR */}
        {loading && (
          <div className="notice">
            Loading live research data from Flask API...
          </div>
        )}

        {error && <div className="error-notice">{error}</div>}

        {/* LIVE DATA METRICS */}
        <section className="stats-grid">
          <StatCard
            icon="◉"
            label="Nature Observations"
            value={stats ? formatNumber(stats.total_observations) : "—"}
            detail="Records in research sample"
          />

          <StatCard
            icon="✳"
            label="Unique Species"
            value={stats ? formatNumber(stats.unique_species) : "—"}
            detail="Species represented"
          />

          <StatCard
            icon="◎"
            label="Citizen Observers"
            value={stats ? formatNumber(stats.unique_observers) : "—"}
            detail="Contributing accounts"
          />

          <StatCard
            icon="⌖"
            label="Spatial Clusters"
            value={stats ? formatNumber(stats.total_clusters) : "—"}
            detail="DBSCAN cluster groups"
          />
        </section>

        {/* 3D GLOBE */}
        <section className="section" id="globe">
          <div className="section-heading">
            <div>
              <div className="eyebrow">3D GEOSPATIAL VISUALIZATION</div>
              <h2>Explore Digital Nature Footprints</h2>
              <p>
                Interactive 3D visualization of citizen-science observation
                clusters across Pakistan.
              </p>
            </div>

            <div className="data-badge">
              <span className="status-dot"></span>
              STATIC RESEARCH DATA
            </div>
          </div>

          <Globe3D />

          <p className="chart-footnote">
            Glowing points represent spatial cluster centers, not verified
            ecotourism hotspots or tourist volumes.
          </p>
        </section>

        {/* SPATIAL EXPLORER */}
        <section className="section" id="explorer">
          <div className="section-heading">
            <div>
              <div className="eyebrow">GEOSPATIAL INTELLIGENCE</div>
              <h2>Nature Observation Explorer</h2>
              <p>
                Explore spatial clusters derived from geographic observation
                records.
              </p>
            </div>

            <div className="data-badge">
              <span className="status-dot"></span>
              STATIC DATASET
            </div>
          </div>

          <div className="explorer-grid">
            {/* LEAFLET MAP */}
            <div className="map-card">
              <div className="card-heading">
                <div>
                  <h3>Pakistan Spatial Map</h3>
                  <p>Observation cluster coordinates</p>
                </div>

                <span className="map-tag">OSM · LEAFLET</span>
              </div>

              <div className="map-wrapper">
                <MapContainer
                  center={[30.3753, 69.3451]}
                  zoom={5}
                  scrollWheelZoom={true}
                  zoomControl={false}
                  style={{ height: "520px", width: "100%" }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <ZoomControl position="bottomright" />

                  {clusters.map((cluster) => (
                    <CircleMarker
                      key={cluster.cluster}
                      center={[
                        Number(cluster.center_latitude),
                        Number(cluster.center_longitude),
                      ]}
                      radius={Math.max(
                        6,
                        Math.min(22, Number(cluster.observations) / 12)
                      )}
                      pathOptions={{
                        color: "#45e6b1",
                        fillColor: "#20c997",
                        fillOpacity: 0.65,
                        weight: 2,
                      }}
                      eventHandlers={{
                        click: () => setSelectedCluster(cluster),
                      }}
                    >
                      <Popup>
                        <strong>Observation Cluster {cluster.cluster}</strong>
                        <br />
                        Observations: {cluster.observations}
                        <br />
                        Species: {cluster.unique_species}
                        <br />
                        Observers: {cluster.unique_observers}
                      </Popup>
                    </CircleMarker>
                  ))}
                </MapContainer>
              </div>

              <div className="map-legend">
                <span className="legend-dot"></span>
                Observation cluster
                <span className="legend-note">
                  Marker size represents observation volume
                </span>
              </div>
            </div>

            {/* SELECTED CLUSTER AND TOP CLUSTERS */}
            <div className="side-panel">
              <div className="panel-card selected-card">
                <div className="eyebrow">SELECTED CLUSTER</div>
                                {selectedCluster ? (
                  <>
                    <h3>Cluster {selectedCluster.cluster}</h3>

                    <div className="selected-number">
                      {formatNumber(selectedCluster.observations)}
                    </div>

                    <p className="muted">Observation records</p>

                    <div className="detail-row">
                      <span>Unique species</span>
                      <strong>{selectedCluster.unique_species}</strong>
                    </div>

                    <div className="detail-row">
                      <span>Observers</span>
                      <strong>{selectedCluster.unique_observers}</strong>
                    </div>

                    <div className="detail-row">
                      <span>Latitude</span>
                      <strong>
                        {Number(selectedCluster.center_latitude).toFixed(4)}
                      </strong>
                    </div>

                    <div className="detail-row">
                      <span>Longitude</span>
                      <strong>
                        {Number(selectedCluster.center_longitude).toFixed(4)}
                      </strong>
                    </div>
                  </>
                ) : (
                  <p>Select a map marker to view cluster details.</p>
                )}
              </div>

              <div className="panel-card">
                <div className="eyebrow">CLUSTER DISTRIBUTION</div>
                <h3>Highest observation volumes</h3>

                {topClusters.slice(0, 5).map((cluster) => (
                  <div
                    className="volume-item"
                    key={cluster.cluster}
                    onClick={() => setSelectedCluster(cluster)}
                  >
                    <div className="volume-label">
                      <span>Cluster {cluster.cluster}</span>
                      <strong>{cluster.observations}</strong>
                    </div>

                    <div className="volume-track">
                      <div
                        className="volume-fill"
                        style={{
                          width: `${
                            (Number(cluster.observations) / maxClusterObs) *
                            100
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* MONTHLY DATA */}
        <section className="section" id="biodiversity">
          <div className="section-heading">
            <div>
              <div className="eyebrow">TEMPORAL DATA</div>
              <h2>Observation Timeline</h2>
              <p>
                Monthly counts within the collected observation sample.
              </p>
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <h3>Monthly Observation Records</h3>
              <span className="map-tag">2026 SAMPLE</span>
            </div>

            <div className="bar-chart">
              {monthly.map((item) => (
                <div
                  className="bar-column"
                  key={`${item.year}-${item.month}`}
                >
                  <div className="bar-value">
                    {formatNumber(item.observations)}
                  </div>

                  <div className="bar-area">
                    <div
                      className="bar"
                      style={{
                        height: `${
                          (Number(item.observations) / maxMonthly) * 100
                        }%`,
                      }}
                    ></div>
                  </div>

                  <div className="bar-month">
                    {MONTH_NAMES[item.month] || item.month}
                  </div>
                </div>
              ))}
            </div>

            <p className="chart-footnote">
              This is a recent descending-date sample, not a complete monthly
              dataset. Counts should not be interpreted as seasonal trends or
              tourism volumes.
            </p>
          </div>
        </section>

        {/* CLUSTER TABLE */}
        <section className="section">
          <div className="section-heading">
            <div>
              <div className="eyebrow">SPATIAL DATASET</div>
              <h2>Cluster Intelligence Table</h2>
              <p>
                Search and inspect cluster-level biodiversity and observer
                metrics.
              </p>
            </div>
          </div>

          <div className="table-card">
            <div className="table-toolbar">
              <h3>Detected Spatial Clusters</h3>

              <input
                type="text"
                placeholder="Search cluster ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="search-input"
              />
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Cluster ID</th>
                    <th>Observations</th>
                    <th>Unique Species</th>
                    <th>Observers</th>
                    <th>Latitude</th>
                    <th>Longitude</th>
                    <th>Explore</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredClusters.map((cluster) => (
                    <tr key={cluster.cluster}>
                      <td>
                        <span className="cluster-pill">
                          #{cluster.cluster}
                        </span>
                      </td>

                      <td>{formatNumber(cluster.observations)}</td>
                      <td>{cluster.unique_species}</td>
                      <td>{cluster.unique_observers}</td>

                      <td>
                        {Number(cluster.center_latitude).toFixed(4)}
                      </td>

                      <td>
                        {Number(cluster.center_longitude).toFixed(4)}
                      </td>

                      <td>
                        <button
                          className="view-button"
                          onClick={() => setSelectedCluster(cluster)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredClusters.length === 0 && (
                    <tr>
                      <td colSpan="7">No matching clusters found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* RESEARCH METHODOLOGY */}
        <section className="section research-section" id="research">
          <div className="section-heading">
            <div>
              <div className="eyebrow">RESEARCH FRAMEWORK</div>
              <h2>From Digital Nature Footprints to Spatial Patterns</h2>
              <p>
                A geospatial citizen-science research prototype supporting
                exploratory biodiversity analysis.
              </p>
            </div>
          </div>

          <div className="research-grid">
            <ResearchCard
              number="01"
              title="Data Collection"
              text="Public iNaturalist observations are collected through the API and organized into a research sample."
            />

            <ResearchCard
              number="02"
              title="Spatial Processing"
              text="Geographic coordinates are processed using DBSCAN with Haversine distance, 15 km epsilon and minimum 5 records."
            />

            <ResearchCard
              number="03"
              title="Cluster Analysis"
              text="Clusters are summarized by observation count, unique species and contributing observer accounts."
            />

            <ResearchCard
              number="04"
              title="Interactive Exploration"
              text="A web dashboard visualizes cluster locations and provides exploratory spatial summaries."
            />
          </div>

          <div className="limitations-card">
            <div className="eyebrow">SCIENTIFIC INTERPRETATION</div>
            <h3>Research limitations</h3>

            <ul>
              <li>
                iNaturalist observation density is not a direct measure of
                tourist numbers or actual ecotourism flow.
              </li>

              <li>
                Spatial clusters represent citizen-science observation
                patterns, not verified tourism hotspots.
              </li>

              <li>
                Observer participation and geographic sampling effort may
                influence cluster density.
              </li>

              <li>
                This pilot dataset covers a recent collection window and
                should not be used to infer seasonality.
              </li>
            </ul>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="footer">
          <div className="brand">
            <div className="brand-icon">🌿</div>
            <div>
              <h2>
                EcoTrace <span>3D</span>
              </h2>
              <p>Digital Nature Footprint Research Prototype</p>
            </div>
          </div>

          <p>Built for exploratory geospatial biodiversity research.</p>
        </footer>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, detail }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <div className="stat-icon">{icon}</div>
        <span className="stat-label">{label}</span>
      </div>

      <div className="stat-value">{value}</div>
      <div className="stat-detail">{detail}</div>
    </div>
  );
}

function ResearchCard({ number, title, text }) {
  return (
    <div className="research-card">
      <div className="research-number">{number}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
export default App;