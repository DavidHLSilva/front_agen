import { useEffect, useMemo } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import 'leaflet/dist/leaflet.css'

const locationIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

function MapPosition({ position }) {
  const map = useMap()

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      map.invalidateSize({ pan: false })
      map.setView(position, map.getZoom(), { animate: false })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [map, position])

  return null
}

function MapInteraction({ onPositionChange }) {
  useMapEvents({
    click(event) {
      onPositionChange([event.latlng.lat, event.latlng.lng])
    },
  })
  return null
}

export default function EventLocationMap({ position, onPositionChange }) {
  const stablePosition = useMemo(() => position, [position])

  return (
    <div className="event-map" aria-label="Mapa para seleccionar la ubicación del evento">
      <MapContainer
        center={stablePosition}
        minZoom={4}
        scrollWheelZoom={false}
        zoom={12}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapPosition position={stablePosition} />
        <MapInteraction onPositionChange={onPositionChange} />
        <Marker
          draggable
          eventHandlers={{
            dragend(event) {
              const marker = event.target
              const { lat, lng } = marker.getLatLng()
              onPositionChange([lat, lng])
            },
          }}
          icon={locationIcon}
          position={stablePosition}
        />
      </MapContainer>
      <p className="field-hint">
        Haz clic en el mapa o arrastra el marcador para ajustar la ubicación.
      </p>
    </div>
  )
}
