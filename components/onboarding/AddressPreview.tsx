"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type MapKitGlobal = {
  init: (options: {
    authorizationCallback: (done: (token: string) => void) => void;
  }) => void;
  Coordinate: new (latitude: number, longitude: number) => {
    latitude: number;
    longitude: number;
  };
  CoordinateSpan: new (latitudeDelta: number, longitudeDelta: number) => unknown;
  CoordinateRegion: new (
    center: { latitude: number; longitude: number },
    span: unknown
  ) => unknown;
  Map: new (element: HTMLElement) => {
    center: { latitude: number; longitude: number };
    region: unknown;
    showsMapTypeControl?: boolean;
    showsZoomControl?: boolean;
    colorScheme?: "light" | "dark";
    addAnnotation?: (annotation: unknown) => void;
    removeAnnotation?: (annotation: unknown) => void;
  };
  MarkerAnnotation: new (
    coordinate: { latitude: number; longitude: number }
  ) => unknown;
  Search: new () => {
    search: (
      query: string,
      callback: (
        error: unknown,
        data: { places?: Array<Record<string, unknown>> }
      ) => void
    ) => void;
  };
};

type AddressPreviewProps = {
  address: string;
  zip: string;
  coordinates: { lat: number | null; lng: number | null };
  onResolved: (coords: { lat: number; lng: number }) => void;
  onAutofill?: (values: { address?: string; zip?: string }) => void;
};

const MAPKIT_SCRIPT_ID = "mapkit-js";

function loadMapKitScript() {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }

  if ((window as { mapkit?: MapKitGlobal }).mapkit) {
    return Promise.resolve();
  }

  if (document.getElementById(MAPKIT_SCRIPT_ID)) {
    return new Promise<void>((resolve) => {
      const check = () => {
        if ((window as { mapkit?: MapKitGlobal }).mapkit) {
          resolve();
        } else {
          requestAnimationFrame(check);
        }
      };
      check();
    });
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = MAPKIT_SCRIPT_ID;
    script.async = true;
    script.src = "https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load MapKit"));
    document.body.appendChild(script);
  });
}

export default function AddressPreview({
  address,
  zip,
  coordinates,
  onResolved,
  onAutofill,
}: AddressPreviewProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<InstanceType<MapKitGlobal["Map"]> | null>(null);
  const annotationRef = useRef<unknown | null>(null);
  const mapkitRef = useRef<MapKitGlobal | null>(null);
  const initializedRef = useRef(false);
  const onResolvedRef = useRef(onResolved);
  const lastQueryRef = useRef("");
  const [status, setStatus] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Array<Record<string, unknown>>>([]);

  const query = useMemo(
    () => [address, zip].filter(Boolean).join(" ").trim(),
    [address, zip]
  );
  const normalizedZip = useMemo(() => {
    const match = zip.match(/\d{5}/);
    return match ? match[0] : "";
  }, [zip]);
  const zipOnly = useMemo(
    () => !address.trim() && Boolean(normalizedZip),
    [address, normalizedZip]
  );
  const searchQuery = useMemo(() => {
    if (!query) return "";
    if (zipOnly) return `${normalizedZip} United States`;
    return query;
  }, [query, zipOnly, normalizedZip]);

  useEffect(() => {
    onResolvedRef.current = onResolved;
  }, [onResolved]);

  useEffect(() => {
    if (!coordinates.lat || !coordinates.lng || !mapRef.current) {
      return;
    }

    const mapkit = mapkitRef.current ?? (window as { mapkit?: MapKitGlobal }).mapkit ?? null;
    if (!mapkit) {
      return;
    }

    mapkitRef.current = mapkit;
    if (!mapInstance.current) {
      mapInstance.current = new mapkit.Map(mapRef.current);
      const isDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
      mapInstance.current.showsMapTypeControl = true;
      mapInstance.current.showsZoomControl = true;
      mapInstance.current.colorScheme = isDark ? "dark" : "light";
    } else {
      mapInstance.current.center = new mapkit.Coordinate(
        coordinates.lat,
        coordinates.lng
      );
    }

    const center = new mapkit.Coordinate(coordinates.lat, coordinates.lng);
    mapInstance.current.center = center;
    mapInstance.current.region = new mapkit.CoordinateRegion(
      center,
      new mapkit.CoordinateSpan(0.05, 0.05)
    );

    if (mapInstance.current) {
      if (annotationRef.current && mapInstance.current.removeAnnotation) {
        mapInstance.current.removeAnnotation(annotationRef.current);
      }
      const marker = new mapkit.MarkerAnnotation(
        new mapkit.Coordinate(coordinates.lat, coordinates.lng)
      );
      annotationRef.current = marker;
      mapInstance.current.addAnnotation?.(marker);
    }
  }, [coordinates.lat, coordinates.lng]);

  const resolveQuery = useCallback(async () => {
    if (!searchQuery) {
      setStatus("Enter an address or ZIP code first.");
      setSuggestions([]);
      return;
    }

    if (searchQuery.length < 3 || searchQuery === lastQueryRef.current) {
      return;
    }

    lastQueryRef.current = searchQuery;

    const token = process.env.NEXT_PUBLIC_MAPKIT_API_KEY;
    if (!token) {
      setStatus("MapKit token is missing.");
      setSuggestions([]);
      return;
    }

    try {
      setStatus("Looking up location...");
      await loadMapKitScript();
      const mapkit =
        mapkitRef.current ?? (window as { mapkit?: MapKitGlobal }).mapkit ?? null;

      if (!mapkit) {
        setStatus("MapKit failed to initialize.");
        setSuggestions([]);
        return;
      }

      mapkitRef.current = mapkit;
      if (!initializedRef.current) {
        mapkit.init({
          authorizationCallback: (done) => done(token),
        });
        initializedRef.current = true;
      }

      const search = new mapkit.Search();
      search.search(searchQuery, (error, data) => {
        if (error || !data.places || data.places.length === 0) {
          setStatus("No results found. Try a more specific address.");
          setSuggestions([]);
          return;
        }

        const filtered = data.places.filter((place) => {
          if (!zipOnly) return true;
          const placeAddress = place.address as
            | { postalCode?: string; countryCode?: string }
            | undefined;
          if (!placeAddress?.postalCode) return false;
          if (placeAddress.countryCode && placeAddress.countryCode !== "US") {
            return false;
          }
          return placeAddress.postalCode.startsWith(normalizedZip);
        });

        const topResults = (filtered.length ? filtered : data.places).slice(0, 5);
        setSuggestions(topResults);
        const first = topResults[0] as Record<string, unknown>;
        const coordinate = first.coordinate as
          | { latitude: number; longitude: number }
          | undefined;
        if (coordinate) {
          onResolvedRef.current({
            lat: coordinate.latitude,
            lng: coordinate.longitude,
          });
        }
        setStatus("Location confirmed.");
      });
    } catch {
      setStatus("Unable to reach MapKit right now.");
      setSuggestions([]);
    }
  }, [searchQuery, zipOnly, normalizedZip]);

  useEffect(() => {
    if (!query) {
      setStatus(null);
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      resolveQuery();
    }, 500);

    return () => clearTimeout(timer);
  }, [query, resolveQuery]);

  const handleSuggestionSelect = (place: Record<string, unknown>) => {
    const coordinate = place.coordinate as
      | { latitude: number; longitude: number }
      | undefined;
    const addressLabel =
      (place.formattedAddress as string | undefined) ??
      (place.name as string | undefined) ??
      "";
    const postalCode =
      (place.address as { postalCode?: string } | undefined)?.postalCode ?? "";

    if (coordinate) {
      onResolved({ lat: coordinate.latitude, lng: coordinate.longitude });
      if (mapkitRef.current && mapInstance.current) {
        const center = new mapkitRef.current.Coordinate(
          coordinate.latitude,
          coordinate.longitude
        );
        mapInstance.current.center = center;
        mapInstance.current.region = new mapkitRef.current.CoordinateRegion(
          center,
          new mapkitRef.current.CoordinateSpan(0.05, 0.05)
        );

        if (annotationRef.current && mapInstance.current.removeAnnotation) {
          mapInstance.current.removeAnnotation(annotationRef.current);
        }
        const marker = new mapkitRef.current.MarkerAnnotation(
          new mapkitRef.current.Coordinate(
            coordinate.latitude,
            coordinate.longitude
          )
        );
        annotationRef.current = marker;
        mapInstance.current.addAnnotation?.(marker);
      }
    }

    if (onAutofill) {
      onAutofill({
        address: addressLabel || undefined,
        zip: postalCode || undefined,
      });
    }
  };

  return (
    <div className="map-preview">
      {status ? <p className="helper-text">{status}</p> : null}
      {suggestions.length > 0 ? (
        <div className="suggestions">
          {suggestions.map((place) => {
            const label =
              (place.formattedAddress as string | undefined) ??
              (place.name as string | undefined) ??
              "Selected location";
            return (
              <button
                key={label}
                type="button"
                className="suggestion-pill"
                onClick={() => handleSuggestionSelect(place)}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : null}
      <div className="map-canvas" ref={mapRef}>
        {!coordinates.lat || !coordinates.lng ? (
          <div className="map-placeholder">Map preview will appear here.</div>
        ) : null}
      </div>
    </div>
  );
}
