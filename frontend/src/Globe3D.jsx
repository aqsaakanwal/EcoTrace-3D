
import { useMemo, useState, Suspense, useEffect } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import { OrbitControls, Stars, Html, Line } from "@react-three/drei";
import * as THREE from "three";

const EARTH_TEXTURE =
  "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg";

// Static cluster data for Vercel deployment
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
          Math.min(0.07, Number(cluster.observations) / 4000)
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
            <mesh>
              <sphereGeometry args={[size, 20, 20]} />
              <meshBasicMaterial
                color={isSelected ? "#ffffff" : "#00ffd5"}
              />
            </mesh>

            <mesh>
              <sphereGeometry args={[size * 2.5, 16, 16]} />
              <meshBasicMaterial
                color={isSelected ? "#ffffff" : "#00ffd5"}
                transparent
                opacity={0.22}
              />
            </mesh>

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

// Main component - static data, no localhost API
export default function Globe3D() {
  const [selected, setSelected] = useState(STATIC_CLUSTERS[0]);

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
            clusters={STATIC_CLUSTERS}
            selected={selected}
            onSelect={setSelected}
          />
        </Canvas>

        <div className="globe3d-label">
          <span>● RESEARCH DATA VISUALIZATION</span>
          <h3>Digital Nature Footprints</h3>
          <p>{STATIC_CLUSTERS.length} Spatial Observation Clusters</p>
        </div>
      </div>

      {selected && (
        <div className="globe-cluster-card">
          <div className="globe-card-label">
            SELECTED OBSERVATION CLUSTER
          </div>

          <h3>Cluster #{selected.cluster}</h3>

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
            Latitude: {Number(selected.center_latitude).toFixed(4)}
            {" | "}
            Longitude: {Number(selected.center_longitude).toFixed(4)}
          </div>
        </div>
      )}
    </div>
  );
}
