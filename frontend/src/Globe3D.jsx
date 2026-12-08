
import { useEffect, useMemo, useState, Suspense } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import {
  OrbitControls,
  Stars,
  Html,
  Line,
} from "@react-three/drei";
import * as THREE from "three";

const API = "http://127.0.0.1:5000/api";

const EARTH_TEXTURE =
  "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg";

// Convert latitude and longitude to 3D globe position
function getPosition(lat, lon, radius = 2.025) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  return [
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

// Earth texture
function EarthTexture() {
  const texture = useLoader(THREE.TextureLoader, EARTH_TEXTURE);
  texture.colorSpace = THREE.SRGBColorSpace;

  return (
    <mesh>
      <sphereGeometry args={[2, 96, 96]} />
      <meshStandardMaterial
        map={texture}
        roughness={1}
        metalness={0}
      />
    </mesh>
  );
}

// Pakistan GeoJSON glowing outline
function PakistanOutline() {
  const [geoData, setGeoData] = useState(null);

  useEffect(() => {
    fetch("/pakistan.geojson")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Pakistan boundary file not found");
        }
        return response.json();
      })
      .then(setGeoData)
      .catch((error) => {
        console.error("Pakistan boundary error:", error);
      });
  }, []);

  const lines = useMemo(() => {
    if (!geoData) return [];

    const result = [];

    function convertRing(ring) {
      return ring.map(([lon, lat]) =>
        getPosition(Number(lat), Number(lon), 2.025)
      );
    }

    geoData.features.forEach((feature) => {
      const geometry = feature.geometry;

      if (!geometry) return;

      if (geometry.type === "Polygon") {
        geometry.coordinates.forEach((ring) => {
          result.push(convertRing(ring));
        });
      }

      if (geometry.type === "MultiPolygon") {
        geometry.coordinates.forEach((polygon) => {
          polygon.forEach((ring) => {
            result.push(convertRing(ring));
          });
        });
      }
    });

    return result;
  }, [geoData]);

  return (
    <>
      {lines.map((points, index) => (
        <Line
          key={index}
          points={points}
          color="#00ffd5"
          lineWidth={2}
        />
      ))}
    </>
  );
}

// Observation cluster markers
function ClusterPoints({ clusters, selected, onSelect }) {
  return (
    <>
      {clusters.map((cluster) => {
        const position = getPosition(
          Number(cluster.center_latitude),
          Number(cluster.center_longitude)
        );

        const size = Math.max(
          0.025,
          Math.min(
            0.07,
            Number(cluster.observations) / 4000
          )
        );

        const isSelected =
          selected?.cluster === cluster.cluster;

        return (
          <group
            key={cluster.cluster}
            position={position}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(cluster);
            }}
          >
            {/* Main marker */}
            <mesh>
              <sphereGeometry args={[size, 20, 20]} />
              <meshBasicMaterial
                color={isSelected ? "#ffffff" : "#00ffd5"}
              />
            </mesh>

            {/* Glow layer */}
            <mesh>
              <sphereGeometry args={[size * 2.5, 16, 16]} />
              <meshBasicMaterial
                color={isSelected ? "#ffffff" : "#00ffd5"}
                transparent
                opacity={0.22}
              />
            </mesh>

            {/* Larger invisible clickable area */}
            <mesh>
              <sphereGeometry args={[size * 4, 12, 12]} />
              <meshBasicMaterial
                transparent
                opacity={0}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

// Blue atmosphere around Earth
function Atmosphere() {
  return (
    <mesh>
      <sphereGeometry args={[2.045, 64, 64]} />
      <meshBasicMaterial
        color="#159dff"
        transparent
        opacity={0.10}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

// Complete globe scene
function EarthScene({ clusters, selected, onSelect }) {
  return (
    <>
      <ambientLight intensity={1.5} />

      <directionalLight
        position={[5, 3, 5]}
        intensity={2.2}
      />

      <Suspense
        fallback={
          <Html center>
            <div style={{ color: "#00ffd5" }}>
              Loading Earth texture...
            </div>
          </Html>
        }
      >
        <EarthTexture />
      </Suspense>

      <Atmosphere />

      <PakistanOutline />

      <ClusterPoints
        clusters={clusters}
        selected={selected}
        onSelect={onSelect}
      />

      <Stars
        radius={80}
        depth={50}
        count={1800}
        factor={4}
        fade
      />

      <OrbitControls
        enableZoom
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.35}
        minDistance={3}
        maxDistance={9}
      />
    </>
  );
}

// Main component
export default function Globe3D() {
  const [clusters, setClusters] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/clusters`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("API request failed");
        }

        return response.json();
      })
      .then((data) => {
        setClusters(data);

        if (data.length > 0) {
          setSelected(data[0]);
        }
      })
      .catch((err) => {
        console.error(err);
        setError("Unable to load cluster data");
      });
  }, []);

  return (
    <div>
      <div className="globe3d-container">
        <Canvas
          camera={{
            position: [0, 0, 5.5],
            fov: 45,
          }}
          dpr={[1, 2]}
        >
          <EarthScene
            clusters={clusters}
            selected={selected}
            onSelect={setSelected}
          />
        </Canvas>

        <div className="globe3d-label">
          <span>● RESEARCH DATA VISUALIZATION</span>

          <h3>Digital Nature Footprints</h3>

          <p>
            {clusters.length} Spatial Observation Clusters
          </p>
        </div>

        {error && (
          <div className="globe-error">
            {error}
          </div>
        )}
      </div>

      {/* Selected cluster details */}
      {selected && (
        <div className="globe-cluster-card">
          <div className="globe-card-label">
            SELECTED OBSERVATION CLUSTER
          </div>

          <h3>
            Cluster #{selected.cluster}
          </h3>

          <div className="globe-card-stats">
            <div>
              <span>Observations</span>
              <strong>{selected.observations}</strong>
            </div>

            <div>
              <span>Unique Species</span>
              <strong>{selected.unique_species}</strong>
            </div>

            <div>
              <span>Observers</span>
              <strong>{selected.unique_observers}</strong>
            </div>
          </div>

          <div className="globe-coordinates">
            Latitude:{" "}
            {Number(selected.center_latitude).toFixed(4)}
            {" | "}
            Longitude:{" "}
            {Number(selected.center_longitude).toFixed(4)}
          </div>
        </div>
      )}
    </div>
  );
}
