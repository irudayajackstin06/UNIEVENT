import React, { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";

// Fix leaflet marker icon issues
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface LocationPosition {
  lat: number;
  lng: number;
}

// Reverse geocode using OpenStreetMap Nominatim API (returns full address)
const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    const data = await response.json();
    
    // Return full formatted address
    if (data.display_name) {
      return data.display_name;
    }
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }
};

// Geocode (search) using OpenStreetMap Nominatim API
const geocodeAddress = async (address: string): Promise<LocationPosition | null> => {
  try {
    const searchUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`;
    console.log("🔍 Geocoding search for:", address);
    
    const response = await fetch(searchUrl);
    const data = await response.json();
    
    console.log("✅ Geocoding result:", data);
    
    if (data && data.length > 0) {
      const result = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      };
      console.log("📍 Found location:", result);
      return result;
    }
    
    console.warn("❌ No results found for:", address);
    return null;
  } catch (error) {
    console.error("🔴 Geocoding error:", error);
    return null;
  }
};

// Map interaction component
function MapClickHandler({
  onMapClick,
}: {
  onMapClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      console.log("🗺️ Map clicked at:", e.latlng.lat, e.latlng.lng);
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Map controller component
function MapController({
  center,
}: {
  center?: LocationPosition;
}) {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      console.log("🎯 Map flying to:", center);
      map.flyTo([center.lat, center.lng], 15, {
        duration: 1.5,
      });
    }
  }, [center, map]);
  
  return null;
}

export default function LocationPicker({
  value,
  onChange,
  center,
}: {
  value?: string;
  onChange?: (address: string) => void;
  center?: LocationPosition;
}) {
  const [position, setPosition] = useState<LocationPosition | null>(null);
  const [address, setAddress] = useState<string>(value ?? "");
  const [searchInput, setSearchInput] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mapRef = useRef<any>(null);

  // Get user's current location on mount
  useEffect(() => {
    console.log("🚀 LocationPicker mounted, requesting geolocation...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          console.log("📍 Current location:", newPos);
          setPosition(newPos);
          
          const fullAddress = await reverseGeocode(newPos.lat, newPos.lng);
          console.log("🏠 Full address:", fullAddress);
          setAddress(fullAddress);
          setSearchInput("");
          onChange?.(fullAddress);
        },
        (err) => {
          console.error("❌ Geolocation error:", err);
          setError("Using default location. Click map or search.");
          setPosition({ lat: 21.0278, lng: 105.8342 });
        }
      );
    }
    // Only run once on mount, don't include onChange in dependency array
  }, []);

  // Sync external value changes
  useEffect(() => {
    if (value && value !== address) {
      setAddress(value);
    }
  }, [value]);

  const handleMapClick = async (lat: number, lng: number) => {
    console.log("🗺️ Clicked map at:", lat, lng);
    const newPos = { lat, lng };
    setPosition(newPos);
    setSearchInput(""); // Clear search when clicking map
    
    const fullAddress = await reverseGeocode(lat, lng);
    console.log("🏠 Address for click:", fullAddress);
    setAddress(fullAddress);
    setError(null);
    onChange?.(fullAddress);
  };

  const handleSearch = async () => {
    const query = searchInput.trim();
    
    if (query.length < 2) {
      setError("Please enter at least 2 characters");
      return;
    }

    console.log("🔍 Searching for:", query);
    setError(null);
    
    const result = await geocodeAddress(query);
    
    if (result) {
      console.log("✅ Search result:", result);
      setPosition(result); // This triggers MapController to fly to location
      
      const fullAddress = await reverseGeocode(result.lat, result.lng);
      console.log("🏠 Address for search:", fullAddress);
      setAddress(fullAddress);
      setSearchInput(""); // Clear search input after successful search
      onChange?.(fullAddress);
    } else {
      console.log("❌ No results for:", query);
      setError("Location not found. Try another search.");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleCurrentLocation = async () => {
    console.log("📍 Getting current location...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          console.log("📍 Current location updated:", newPos);
          setPosition(newPos);
          setSearchInput(""); // Clear search
          
          const fullAddress = await reverseGeocode(newPos.lat, newPos.lng);
          console.log("🏠 Full address:", fullAddress);
          setAddress(fullAddress);
          setError(null);
          onChange?.(fullAddress);
        },
        (err) => {
          console.error("❌ Geolocation error:", err);
          setError("Unable to get location: " + err.message);
        }
      );
    } else {
      setError("Geolocation not supported");
    }
  };

  const mapCenter = position || center || { lat: 21.0278, lng: 105.8342 };

  return (
    <div style={{ display: "flex", gap: 12, flexDirection: "column" }}>
      {/* Search Bar */}
      <div style={{ display: "flex", gap: 8 }}>
        <input
          type="text"
          placeholder="🔍 Search location (e.g., Times Square, Eiffel Tower)"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{
            padding: "12px",
            borderRadius: "6px",
            border: "2px solid #ddd",
            flex: 1,
            fontSize: "14px",
            fontWeight: "500",
          }}
        />
        <Button
          type="button"
          onClick={handleSearch}
          variant="default"
          className="whitespace-nowrap"
          style={{ minWidth: "100px" }}
        >
          🔎 Search
        </Button>
        <Button
          type="button"
          onClick={handleCurrentLocation}
          variant="outline"
          className="whitespace-nowrap"
        >
          📍 Current
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div
          style={{
            padding: "10px",
            backgroundColor: "#fee2e2",
            border: "1px solid #fca5a5",
            borderRadius: "6px",
            fontSize: "13px",
            color: "#991b1b",
            fontWeight: "500",
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {/* Map */}
      <div
        style={{
          width: "100%",
          height: "350px",
          borderRadius: "8px",
          overflow: "hidden",
          border: "2px solid #e5e7eb",
          backgroundColor: "#f9fafb",
        }}
      >
        <MapContainer
          center={[mapCenter.lat, mapCenter.lng]}
          zoom={14}
          style={{ width: "100%", height: "100%" }}
          ref={mapRef}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <MapClickHandler onMapClick={handleMapClick} />
          <MapController center={position} />
          {position && (
            <Marker position={[position.lat, position.lng]}>
              <Popup>{address}</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {/* Selected Address Display */}
      {address && (
        <div
          style={{
            padding: "12px",
            backgroundColor: "#dbeafe",
            border: "2px solid #0284c7",
            borderRadius: "6px",
            fontSize: "14px",
            color: "#0c4a6e",
            fontWeight: "600",
            wordBreak: "break-word",
          }}
        >
          📍 <strong>Selected Location:</strong>
          <br />
          {address}
        </div>
      )}

      <p style={{ fontSize: "12px", color: "#666", margin: "0" }}>
        💡 Tip: Type and press Enter to search, or click the map to select a location
      </p>
    </div>
  );
}
