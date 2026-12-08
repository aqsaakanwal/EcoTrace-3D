import { MapContainer, TileLayer, CircleMarker, Popup, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function EcoTraceMap({ hotspots, selected, onSelect }) {
  return (
    <div style={{ width: "100%", height: "460px", borderRadius: "14px", overflow: "hidden" }}>
      <MapContainer
        center={[30.5, 69.3]}
        zoom={5}
        minZoom={4}
        maxZoom={12}
        scrollWheelZoom={true}
        zoomControl={false}
        style={{ width: "100%", height: "100%" }}
      >
        <ZoomControl position="topright" />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {hotspots.map((spot) => {
          const latitude = Number.parseFloat(spot.lat);
          const longitude = Number.parseFloat(spot.lon);
          const isSelected = selected?.id === spot.id;

          return (
            <CircleMarker
              key={spot.id}
              center={[latitude, longitude]}
              radius={isSelected ? 13 : Math.max(7, Math.sqrt(spot.obs) / 2)}
              pathOptions={{
                color: isSelected ? "#b6ffe0" : "#53e6ad",
                fillColor: isSelected ? "#b6ffe0" : "#20b981",
                fillOpacity: 0.8,
                weight: isSelected ? 3 : 1.5,
              }}
              eventHandlers={{
                click: () => onSelect(spot),
              }}
            >
              <Popup>
                <strong>{spot.name}</strong>
                <br />
                Cluster #{spot.id}
                <br />
                {spot.obs} observations · {spot.species} species
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
