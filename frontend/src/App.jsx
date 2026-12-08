import React from "react";
import "./App.css";

const stats = [
  { label: "Observations", value: "1,000", note: "Citizen-science records" },
  { label: "Unique species", value: "424", note: "Species represented" },
  { label: "Unique observers", value: "130", note: "Contributing users" },
  { label: "DBSCAN clusters", value: "25", note: "Spatial observation clusters" },
];

const monthly = [
  { month: "Sep", count: 399 },
  { month: "Oct", count: 411 },
  { month: "Nov", count: 182 },
  { month: "Dec", count: 8 },
];

const maxMonth = Math.max(...monthly.map((item) => item.count));

export default function App() {
  return (
    <div className="eco-app">
      <header className="eco-header">
        <div className="brand">
          <div className="brand-icon">🌿</div>
          <div>
            <p className="eyebrow">GEOSPATIAL RESEARCH PROTOTYPE</p>
            <h1>EcoTrace <span>3D</span></h1>
          </div>
        </div>
        <div className="status-pill"><span /> STATIC DATA DEMO</div>
      </header>

      <main className="eco-main">
        <section className="hero">
          <div>
            <p className="eyebrow green">DIGITAL NATURE FOOTPRINT INTELLIGENCE</p>
            <h2>Explore biodiversity<br /><em>observation patterns.</em></h2>
            <p className="hero-copy">
              An interactive research dashboard exploring citizen-science biodiversity
              observations across Pakistan through spatial clustering and data visualization.
            </p>
            <div className="hero-tags">
              <span>Pakistan dataset</span>
              <span>DBSCAN clustering</span>
              <span>iNaturalist observations</span>
            </div>
          </div>
          <div className="hero-art" aria-label="Nature data illustration">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="globe">🌎</div>
            <div className="art-label label-top">SPATIAL PATTERNS</div>
            <div className="art-label label-bottom">NATURE × DATA</div>
          </div>
        </section>

        <section className="stats-grid">
          {stats.map((item) => (
            <article className="stat-card" key={item.label}>
              <p>{item.label}</p>
              <strong>{item.value}</strong>
              <span>{item.note}</span>
            </article>
          ))}
        </section>

        <section className="content-grid">
          <article className="panel map-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">GEOGRAPHIC OVERVIEW</p>
                <h3>Observation clustering</h3>
              </div>
              <span className="panel-badge">Pakistan</span>
            </div>

            <div className="map-visual">
              <div className="map-grid" />
              <div className="map-shape">
                <div className="map-dot dot-a" />
                <div className="map-dot dot-b" />
                <div className="map-dot dot-c" />
                <div className="map-dot dot-d" />
                <div className="map-dot dot-e" />
                <div className="map-dot dot-f" />
                <span className="map-caption">PAKISTAN</span>
              </div>
              <div className="map-legend">
                <span className="legend-dot" />
                Observation data overview
              </div>
            </div>

            <p className="map-note">
              Map illustration only. Exact cluster coordinates and boundaries are not embedded
              in this static deployment.
            </p>
          </article>

          <article className="panel monthly-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">TEMPORAL OVERVIEW</p>
                <h3>Records by month</h3>
              </div>
              <span className="panel-badge">Sample</span>
            </div>

            <div className="chart">
              {monthly.map((item) => (
                <div className="bar-group" key={item.month}>
                  <div className="bar-value">{item.count}</div>
                  <div className="bar-track">
                    <div
                      className="bar"
                      style={{
                        height: `${(item.count / maxMonth) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="bar-month">{item.month}</span>
                </div>
              ))}
            </div>

            <p className="chart-note">
              Counts shown for the available 1,000-record sample (Sep–Dec 2026).
            </p>
          </article>
        </section>

        <section className="panel methodology">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">RESEARCH PIPELINE</p>
              <h3>From observations to spatial patterns</h3>
            </div>
          </div>

          <div className="pipeline">
            <div>
              <span>01</span>
              <strong>Data collection</strong>
              <p>Citizen-science observation records</p>
            </div>
            <div className="pipeline-arrow">→</div>
            <div>
              <span>02</span>
              <strong>Data preparation</strong>
              <p>Location and species attributes</p>
            </div>
            <div className="pipeline-arrow">→</div>
            <div>
              <span>03</span>
              <strong>DBSCAN clustering</strong>
              <p>Haversine distance, 15 km eps, min. 5 records</p>
            </div>
            <div className="pipeline-arrow">→</div>
            <div>
              <span>04</span>
              <strong>Dashboard insights</strong>
              <p>Spatial and monthly summaries</p>
            </div>
          </div>
        </section>

        <section className="notice">
          <span className="notice-icon">ⓘ</span>
          <div>
            <strong>Research interpretation</strong>
            <p>
              These clusters represent concentrations of citizen-science observations—not
              verified biodiversity hotspots, tourism flows, or visitor volumes. The dataset
              is a sample, so monthly counts should not be interpreted as complete seasonal trends.
            </p>
          </div>
        </section>
      </main>

      <footer className="eco-footer">
        <span>EcoTrace 3D · Digital Nature Footprint Intelligence</span>
        <span>Research prototype · Static frontend demo</span>
      </footer>
    </div>
  );
}