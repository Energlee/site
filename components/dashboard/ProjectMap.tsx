"use client";

import { useEffect, useRef, useState } from "react";

import type { InferSelectModel } from "drizzle-orm";
import { projects } from "@/lib/db/schema";

const MAPKIT_SCRIPT_ID = "mapkit-js";

type ProjectRow = InferSelectModel<typeof projects>;

type MapKitGlobal = {
  init: (options: { authorizationCallback: (done: (token: string) => void) => void }) => void;
  Map: new (element: HTMLElement) => {
    center: { latitude: number; longitude: number };
    region: unknown;
    showsMapTypeControl?: boolean;
    showsZoomControl?: boolean;
    colorScheme?: "light" | "dark";
    addAnnotation?: (annotation: unknown) => void;
    addOverlay?: (overlay: unknown) => void;
  };
  Coordinate: new (lat: number, lng: number) => { latitude: number; longitude: number };
  CoordinateRegion: new (center: { latitude: number; longitude: number }, span: unknown) => unknown;
  CoordinateSpan: new (lat: number, lng: number) => unknown;
  MarkerAnnotation: new (coord: { latitude: number; longitude: number }, opts?: Record<string, unknown>) => unknown;
  Style?: new (options: Record<string, unknown>) => unknown;
  CircleOverlay?: new (coord: { latitude: number; longitude: number }, radius: number, opts?: Record<string, unknown>) => unknown;
};

function loadScript() {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as Window & { mapkit?: MapKitGlobal }).mapkit) return Promise.resolve();
  if (document.getElementById(MAPKIT_SCRIPT_ID)) {
    return new Promise<void>((resolve) => {
      const check = () => {
        if ((window as Window & { mapkit?: MapKitGlobal }).mapkit) resolve();
        else requestAnimationFrame(check);
      };
      check();
    });
  }
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.id = MAPKIT_SCRIPT_ID;
    s.async = true;
    s.src = "https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("mapkit load failed"));
    document.body.appendChild(s);
  });
}

export default function ProjectMap({
  projects: initial,
  centerLat,
  centerLng,
}: {
  projects: ProjectRow[];
  centerLat?: number | null;
  centerLng?: number | null;
}) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<InstanceType<MapKitGlobal["Map"]> | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setStatus("Loading map...");
        await loadScript();
        const mapkit = (window as Window & { mapkit?: MapKitGlobal }).mapkit;
        if (!mapkit) {
          setStatus("MapKit unavailable");
          return;
        }
        mapkit.init({
          authorizationCallback: (done: (token: string) => void) => {
            const token = process.env.NEXT_PUBLIC_MAPKIT_API_KEY;
            if (!token) return setStatus("MapKit token missing");
            done(token);
          },
        });
        const map = new mapkit.Map(mapRef.current!);
        const prefersDark =
          window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
        map.showsMapTypeControl = true;
        map.showsZoomControl = true;
        map.colorScheme = prefersDark ? "dark" : "light";
        mapInstance.current = map;
        setStatus(null);
      } catch {
        setStatus("Unable to reach MapKit");
      }
    })();
  }, []);

  useEffect(() => {
    if (!mapInstance.current) return;
    const mapkit = (window as Window & { mapkit?: MapKitGlobal }).mapkit;
    const map = mapInstance.current;
    if (!mapkit || !map) return;
    const center =
      (initial[0]?.serviceLat && initial[0]?.serviceLng
        ? new mapkit.Coordinate(initial[0].serviceLat, initial[0].serviceLng)
        : centerLat && centerLng
        ? new mapkit.Coordinate(centerLat, centerLng)
        : null) ?? null;

    const setCenter = (coord: { latitude: number; longitude: number }) => {
      map.center = coord;
      map.region = new mapkit.CoordinateRegion(
        coord,
        new mapkit.CoordinateSpan(0.3, 0.3)
      );
    };

    if (center) {
      setCenter(center);
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const coord = new mapkit.Coordinate(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setCenter(coord);
      });
    }

    initial.forEach((p) => {
      if (p.serviceLat && p.serviceLng) {
        const coord = new mapkit.Coordinate(p.serviceLat, p.serviceLng);
        const pin = new mapkit.MarkerAnnotation(coord, {
          title: p.name,
          subtitle: p.status,
        });
        map.addAnnotation?.(pin);
        if (p.serviceRadiusKm) {
          const radiusMeters = p.serviceRadiusKm * 1000;
          if (mapkit.CircleOverlay) {
            const style =
              mapkit.Style &&
              new mapkit.Style({
                fillColor: "rgba(243,91,46,0.15)",
                strokeColor: "rgba(243,91,46,0.6)",
                lineWidth: 2,
              });
            const circle = new mapkit.CircleOverlay(coord, radiusMeters, {
              style: style ?? undefined,
            });
            map.addOverlay?.(circle);
          }
        }
      }
    });
  }, [initial, centerLat, centerLng]);

  return (
    <div className="info-card">
      <h2 className="card-title">Projects map</h2>
      {status ? <p className="helper-text">{status}</p> : null}
      <div ref={mapRef} className="map-canvas" style={{ minHeight: 320 }} />
    </div>
  );
}
