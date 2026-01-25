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
    sizeToFit?: () => void;
    addAnnotation?: (annotation: unknown) => void;
    removeAnnotation?: (annotation: unknown) => void;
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
  userLocation,
}: {
  projects: ProjectRow[];
  centerLat?: number | null;
  centerLng?: number | null;
  userLocation?: { lat?: number | null; lng?: number | null; label?: string | null };
}) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<InstanceType<MapKitGlobal["Map"]> | null>(null);
  const mapkitRef = useRef<MapKitGlobal | null>(null);
  const initializedRef = useRef(false);
  const userAnnotationRef = useRef<unknown | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setStatus("Loading map...");
        await loadScript();
        const mapkit =
          mapkitRef.current ?? (window as Window & { mapkit?: MapKitGlobal }).mapkit;
        if (!mapkit) {
          setStatus("MapKit unavailable");
          return;
        }
        mapkitRef.current = mapkit;

        const token = process.env.NEXT_PUBLIC_MAPKIT_API_KEY;
        if (!token) {
          setStatus("MapKit token missing");
          return;
        }

        if (!initializedRef.current) {
          mapkit.init({
            authorizationCallback: (done: (token: string) => void) => done(token),
          });
          initializedRef.current = true;
        }

        if (!mapRef.current) {
          setStatus("Map container missing");
          return;
        }

        const map = mapInstance.current ?? new mapkit.Map(mapRef.current);
        const prefersDark =
          window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
        map.showsMapTypeControl = true;
        map.showsZoomControl = true;
        map.colorScheme = prefersDark ? "dark" : "light";
        mapInstance.current = map;
        setStatus(null);
        setMapReady(true);
      } catch {
        setStatus("Unable to reach MapKit");
      }
    })();
  }, []);

  useEffect(() => {
    if (!mapInstance.current || !mapReady) return;
    const mapkit =
      mapkitRef.current ?? (window as Window & { mapkit?: MapKitGlobal }).mapkit;
    const map = mapInstance.current;
    if (!mapkit || !map) return;
    const center =
      (initial[0]?.serviceLat && initial[0]?.serviceLng
        ? new mapkit.Coordinate(initial[0].serviceLat, initial[0].serviceLng)
        : centerLat && centerLng
        ? new mapkit.Coordinate(centerLat, centerLng)
        : null) ??
      new mapkit.Coordinate(37.3349, -122.009);

    const setCenter = (coord: { latitude: number; longitude: number }) => {
      map.center = coord;
      map.region = new mapkit.CoordinateRegion(
        coord,
        new mapkit.CoordinateSpan(0.3, 0.3)
      );
      map.sizeToFit?.();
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

    if (userLocation?.lat && userLocation?.lng) {
      if (userAnnotationRef.current && map.removeAnnotation) {
        map.removeAnnotation(userAnnotationRef.current);
      }
      const userCoord = new mapkit.Coordinate(userLocation.lat, userLocation.lng);
      const userPin = new mapkit.MarkerAnnotation(userCoord, {
        title: "You",
        subtitle: userLocation.label ?? "Your address",
      });
      userAnnotationRef.current = userPin;
      map.addAnnotation?.(userPin);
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
  }, [initial, centerLat, centerLng, mapReady, userLocation?.lat, userLocation?.lng, userLocation?.label]);

  useEffect(() => {
    if (!mapReady || !mapRef.current || !mapInstance.current) return;
    if (typeof ResizeObserver === "undefined") return;
    const map = mapInstance.current;
    const observer = new ResizeObserver(() => {
      map.sizeToFit?.();
    });
    observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, [mapReady]);

  return (
    <div className="info-card">
      <h2 className="card-title">Projects map</h2>
      {status ? <p className="helper-text">{status}</p> : null}
      {userLocation?.label ? (
        <p className="helper-text">Your address: {userLocation.label}</p>
      ) : null}
      <div
        ref={mapRef}
        className="map-canvas"
        style={{ minHeight: 320, height: 320 }}
      />
    </div>
  );
}
