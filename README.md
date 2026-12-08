
# 🌍 EcoTrace 3D
### Digital Nature Footprint Intelligence | Mapping Citizen-Science Observation Clusters

**An interactive geospatial research prototype exploring biodiversity observation patterns across Pakistan using citizen-science data, spatial clustering, biodiversity metrics, and 3D visualization.**

<p align="center">
  <a href="https://github.com/aqsaakanwal/EcoTrace-3D">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub Repository"/>
  </a>
  <img src="https://img.shields.io/badge/Status-Research%20Prototype-00bfa6?style=for-the-badge" alt="Research Prototype"/>
  <img src="https://img.shields.io/badge/Geospatial-Biodiversity-228B22?style=for-the-badge" alt="Biodiversity"/>
</p>

---

## 🔗 Project Links

| Resource | Link |
|---|---|
| GitHub Repository | [EcoTrace 3D](https://github.com/aqsaakanwal/EcoTrace-3D) |
| Live Demo | [EcoTrace 3D][(https://ecotrace-3d-deploy.vercel.app/?utm_source=chatgpt.com)](https://ecotrace-3d-live.vercel.app/) |
| Data Source | [iNaturalist](https://www.inaturalist.org/) |
| API Documentation | [iNaturalist API](https://api.inaturalist.org/v1/docs/) |

---

## 📌 Overview

EcoTrace 3D is a geospatial research prototype designed to explore spatial patterns in citizen-science biodiversity observations across Pakistan.

The project combines biodiversity observation data, spatial clustering, exploratory statistical analysis, and interactive visualization to investigate where nature observations are concentrated and how these patterns vary geographically.

The platform transforms raw observation records into an interactive analytical experience featuring:

- Biodiversity observation statistics
- Spatial observation cluster identification
- Species and observer diversity metrics
- Interactive geospatial cluster exploration
- 3D Earth visualization
- Monthly observation distribution
- Cluster-level research insights

EcoTrace 3D demonstrates how geospatial analytics and interactive visualization can support exploratory biodiversity research and nature-observation pattern analysis.

**Important:** Observation clusters represent patterns in submitted citizen-science records. They are not verified biodiversity hotspots, actual tourist flows, or measured ecotourism activity.

---

## 🎯 Research Motivation

Citizen-science platforms generate valuable biodiversity information through observations submitted by community members, naturalists, and researchers.

However, raw observation records can be difficult to interpret without spatial analysis and visualization.

EcoTrace 3D explores the following research questions:

- Where are citizen-science biodiversity observations geographically concentrated?
- How do spatial observation clusters differ in observation volume?
- What species diversity is represented within different clusters?
- How many unique observers contribute to each cluster?
- Can interactive 3D visualization improve the exploration of spatial biodiversity data?
- What limitations arise when interpreting citizen-science observation patterns?

The project provides an exploratory analytical framework for investigating these questions.

---

## 🧬 Research Dataset

The prototype uses publicly accessible biodiversity observation records retrieved from the iNaturalist API.

### Pilot Dataset Summary

| Metric | Value |
|---|---:|
| Total Observations | 1,000 |
| Unique Species | 424 |
| Unique Observers | 130 |
| Spatial Clusters | 25 |
| Unclustered Observations | 67 |
| Study Region | Pakistan |
| Data Platform | iNaturalist |
| Data Collection Method | Public API |

### Dataset Characteristics

- Observation records include species information, geographic coordinates, observer details, observation dates, and other available metadata.
- Geographic coordinates are used for spatial analysis.
- Species and observer identifiers support cluster-level diversity summaries.
- The pilot dataset represents a limited recent-observation sample rather than a complete historical biodiversity inventory.

### Data Source

[iNaturalist Public API](https://api.inaturalist.org/v1)

---

## 🗺️ Methodology

### 1. Data Collection

Public biodiversity observation records are collected from the iNaturalist API for Pakistan.

The data collection pipeline retrieves observation records and prepares them for exploratory geospatial analysis.

### 2. Data Preparation

Observation records are processed to extract relevant analytical attributes, including:

- Observation ID
- Observation date
- Species identification
- Taxonomic information
- Quality grade
- Latitude and longitude
- Observer information
- Location description

The processed observations are stored in structured CSV files.

### 3. Spatial Clustering

The project applies the **DBSCAN (Density-Based Spatial Clustering of Applications with Noise)** algorithm to identify geographically concentrated observation patterns.

DBSCAN is configured using:

| Parameter | Value |
|---|---:|
| Distance Metric | Haversine |
| Epsilon | 15 km |
| Minimum Samples | 5 |

The clustering process identifies spatial groups of observations while classifying records that do not meet the density criteria as unclustered observations.

### 4. Cluster-Level Analysis

Each identified cluster is analyzed using descriptive metrics:

- Observation count
- Unique species count
- Unique observer count
- Geographic center latitude
- Geographic center longitude

These metrics support comparison and exploration of spatial observation patterns.

### 5. Interactive Visualization

The frontend presents analytical results through an interactive research dashboard.

Visualization components include:

- Interactive geospatial observation map
- 3D Earth visualization
- Spatial cluster markers
- Cluster exploration interface
- Observation statistics
- Species and observer metrics
- Monthly observation charts
- Searchable cluster table

---

## 📊 Pilot Analysis Results

The current pilot analysis identified 25 spatial observation clusters across Pakistan.

Examples of high-volume clusters include:

| Cluster | Observations | Unique Species | Unique Observers |
|---|---:|---:|---:|
| 0 | 239 | 87 | 5 |
| 6 | 166 | 118 | 38 |
| 7 | 73 | 45 | 24 |
| 19 | 70 | 51 | 1 |
| 12 | 66 | 51 | 10 |
| 2 | 49 | 39 | 13 |

These results demonstrate that spatial clusters can vary substantially in observation volume, species representation, and observer participation.

Clusters with low observer counts may reflect individual observer activity or sampling effort rather than broader ecological patterns.

The findings are exploratory and should not be interpreted as definitive biodiversity rankings or verified ecological hotspots.

---

## 🏗️ System Architecture

EcoTrace 3D uses a modular architecture combining data collection, analytical processing, a Flask API, and an interactive React frontend.

```mermaid
flowchart TD
    A[iNaturalist Public API] --> B[Data Collection Pipeline]
    B --> C[Raw Observation Dataset]
    C --> D[Data Preparation]
    D --> E[DBSCAN Spatial Clustering]
    E --> F[Cluster Metrics and Analysis]
    F --> G[Processed CSV Outputs]
    G --> H[Flask REST API]
    H --> I[React and Vite Frontend]
    I --> J[Interactive Geospatial Map]
    I --> K[3D Earth Visualization]
    I --> L[Cluster Analytics Dashboard]
```

### Backend

The Flask backend exposes analytical results through REST API endpoints.

| Endpoint | Description |
|---|---|
| `/api/stats` | Overall observation and cluster statistics |
| `/api/clusters` | Spatial cluster metrics and coordinates |
| `/api/monthly` | Monthly observation counts |
| `/` | API service status |

### Frontend

The frontend provides an interactive analytical interface for exploring spatial biodiversity observation patterns.

---

## 🛠️ Technology Stack

### Programming Languages
- Python
- JavaScript
- HTML5
- CSS3

### Data Science and Geospatial Analysis
- Pandas
- DBSCAN
- Haversine distance
- Exploratory data analysis

### Backend
- Flask
- Flask-CORS
- REST API

### Frontend
- React
- Vite
- React Leaflet
- Leaflet
- Three.js
- React Three Fiber
- React Three Drei

### Data and Visualization
- CSV-based analytical datasets
- Interactive geospatial mapping
- 3D Earth visualization
- Cluster-based spatial analytics

---

## 📁 Project Structure

```text
EcoTrace-3D/
│
├── analysis.py
├── api.py
├── app.py
├── data_collection.py
├── requirements.txt
│
├── data/
│   └── raw/
│       └── pakistan_observations.csv
│
├── outputs/
│   ├── hotspot_clusters.csv
│   ├── monthly_analysis.csv
│   └── observations_with_clusters.csv
│
└── frontend/
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    ├── public/
    └── src/
        ├── App.jsx
        ├── App.css
        ├── Globe3D.jsx
        ├── EcoTraceMap.jsx
        ├── main.jsx
        └── index.css
```

---

## 🚀 Installation and Local Setup

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/aqsaakanwal/EcoTrace-3D.git
cd EcoTrace-3D
```

### 2. Set Up the Python Environment

```bash
python -m venv venv
```

Activate the environment.

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

### 3. Start the Flask API

```bash
python api.py
```

The API will run locally at:

```text
http://127.0.0.1:5000
```

### 4. Set Up the Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

### 5. Start the React Development Server

```bash
npm run dev
```

Open the local Vite URL displayed in the terminal, usually:

```text
http://localhost:5173
```

Keep the Flask API and frontend development server running simultaneously.

---

## 🔬 Research Applications

EcoTrace 3D provides a foundation for exploratory work in:

- Citizen-science biodiversity analytics
- Geospatial observation pattern analysis
- Nature observation mapping
- Biodiversity data visualization
- Spatial data science
- Sustainable destination research
- Environmental and ecological decision-support prototyping

The platform may support future research investigating the relationship between citizen-science observations, ecological context, accessibility, and nature-based activity.

However, such relationships require additional validated datasets and research methods.

---

## ⚠️ Limitations and Responsible Interpretation

EcoTrace 3D is an exploratory research prototype and has several important limitations.

### Citizen-Science Sampling Bias

Observation records depend on platform participation, observer accessibility, reporting habits, and geographic coverage.

### Limited Pilot Dataset

The current analysis uses a sample of 1,000 recent observations and does not represent a complete biodiversity inventory of Pakistan.

### Temporal Sampling

The dataset was collected using a limited recent-observation retrieval process. Monthly counts should not be interpreted as complete seasonal trends.

### Observer Effort Bias

Clusters with high observation counts may reflect concentrated observer activity rather than greater ecological abundance.

### Spatial Clustering Interpretation

DBSCAN identifies geographically dense observation records. It does not independently verify ecological hotspots, tourism destinations, or biodiversity richness.

### Research Scope

The prototype visualizes citizen-science observation patterns and does not currently measure actual visitor volumes, tourism flows, or verified ecotourism behavior.

---

## 🔭 Future Work

Potential future enhancements include:

- Integration of larger historical biodiversity datasets
- Temporal analysis using complete observation periods
- Species-level spatial distribution analysis
- Observer-effort normalization
- Ecological diversity and richness indices
- Integration of protected-area and land-cover datasets
- Improved spatial validation and uncertainty analysis
- Enhanced interactive 3D geographic visualization
- Integration of tourism, accessibility, and environmental datasets
- Cloud deployment of the frontend and backend
- Development of research-oriented spatial decision-support tools

---

## 👩‍💻 Project Development

Developed as an interdisciplinary geospatial research prototype combining biodiversity data, spatial analytics, visualization, and software engineering.

**Research interests:**
- Geospatial Data Science
- Biodiversity Informatics
- Citizen Science
- Environmental Analytics
- Spatial Visualization
- Sustainable Nature-Based Destination Research

---

## 📚 Data and References

- [iNaturalist](https://www.inaturalist.org/) — Citizen-science biodiversity observation platform
- [iNaturalist API Documentation](https://api.inaturalist.org/v1/docs/) — Public API reference
- [DBSCAN: A Density-Based Algorithm for Discovering Clusters in Large Spatial Databases with Noise](https://www.aaai.org/Papers/KDD/1996/KDD96-037.pdf) — Foundational clustering research

---

## 📄 License

A license has not yet been specified for this repository.

---

##
