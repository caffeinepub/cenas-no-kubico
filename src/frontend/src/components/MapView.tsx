import type { Principal } from "@icp-sdk/core/principal";
import { useEffect, useRef, useState } from "react";
import type { UserProfile } from "../backend";

declare global {
  interface Window {
    L: any;
  }
}

let _leafletPromise: Promise<void> | null = null;

function loadLeaflet(): Promise<void> {
  if (window.L) return Promise.resolve();
  if (_leafletPromise) return _leafletPromise;
  _leafletPromise = new Promise((resolve) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve();
    document.body.appendChild(script);
  });
  return _leafletPromise;
}

interface Driver {
  principal: Principal;
  profile: UserProfile;
}

interface MapViewProps {
  drivers?: Driver[];
  height?: string;
}

function makeDriverIcon(L: any) {
  return L.divIcon({
    className: "",
    html: `<div style="
      width: 36px; height: 36px;
      background: oklch(72% 0.16 45);
      border: 3px solid #fff;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.5);
    ">🛵</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

export function MapView({ drivers = [], height = "400px" }: MapViewProps) {
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadLeaflet().then(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded || !containerRef.current) return;
    if (mapRef.current) return;

    const L = window.L;
    const map = L.map(containerRef.current).setView([-12.7756, 15.7353], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    L.marker([-12.7756, 15.7353], {
      icon: L.divIcon({
        className: "",
        html: `<div style="
          width: 14px; height: 14px;
          background: oklch(58% 0.22 25);
          border: 2px solid #fff;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.5);
        "></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      }),
    })
      .addTo(map)
      .bindPopup("<strong>Huambo - Centro</strong>");

    mapRef.current = { map, markers: [] as any[], L };
  }, [loaded]);

  useEffect(() => {
    if (!mapRef.current) return;
    const { map, L } = mapRef.current;

    for (const m of mapRef.current.markers) {
      map.removeLayer(m);
    }
    mapRef.current.markers = [];

    const huamboCenterLat = -12.7756;
    const huamboCenterLng = 15.7353;
    const spread = 0.02;

    for (const driver of drivers) {
      const lat = huamboCenterLat + (Math.random() - 0.5) * spread;
      const lng = huamboCenterLng + (Math.random() - 0.5) * spread;
      const icon = makeDriverIcon(L);
      const marker = L.marker([lat, lng], { icon })
        .addTo(map)
        .bindPopup(
          `<strong>${driver.profile.name}</strong><br/><small>${driver.profile.phone}</small>`,
        );
      mapRef.current.markers.push(marker);
    }
  }, [drivers]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.map.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative rounded-lg overflow-hidden border border-border">
      {!loaded && (
        <div
          className="flex items-center justify-center bg-muted text-muted-foreground text-sm"
          style={{ height }}
        >
          A carregar mapa...
        </div>
      )}
      <div
        ref={containerRef}
        style={{ height, display: loaded ? "block" : "none" }}
        className="w-full"
      />
    </div>
  );
}
