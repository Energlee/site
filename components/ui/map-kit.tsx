"use client";

import { useEffect, useRef, useState } from "react";
// import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

// --- Types ---

interface MapKitCoordinate {
    latitude: number;
    longitude: number;
}

interface MapKitCoordinateSpan {
    latitudeDelta: number;
    longitudeDelta: number;
}

interface MapKitCoordinateRegion {
    center: MapKitCoordinate;
    span: MapKitCoordinateSpan;
}

interface MapKitAnnotation {
    coordinate: MapKitCoordinate;
    title?: string;
    subtitle?: string;
    color?: string;
    glyphText?: string;
    data?: Record<string, unknown>;
}

interface MapKitMap {
    center: MapKitCoordinate;
    region: MapKitCoordinateRegion;
    addAnnotation: (annotation: MapKitAnnotation) => void;
    addAnnotations: (annotations: MapKitAnnotation[]) => void;
    removeAnnotations: (annotations: MapKitAnnotation[]) => void;
    annotations: MapKitAnnotation[];
    destroy: () => void;
}

interface MapKitInitOptions {
    authorizationCallback: (done: (token: string) => void) => void;
}

declare global {
    interface Window {
        mapkit: {
            init: (config: MapKitInitOptions) => void;
            Map: {
                new(
                    element: HTMLElement,
                    options?: {
                        center?: MapKitCoordinate;
                        region?: MapKitCoordinateRegion;
                        mapType?: string;
                        colorScheme?: string;
                        showsMapTypeControl?: boolean;
                        showsZoomControl?: boolean;
                        showsUserLocationControl?: boolean;
                        showsCompass?: string;
                    }
                ): MapKitMap;
                ColorSchemes: {
                    Dark: string;
                    Light: string;
                };
            };
            Coordinate: new (latitude: number, longitude: number) => MapKitCoordinate;
            CoordinateRegion: new (
                center: MapKitCoordinate,
                span: MapKitCoordinateSpan
            ) => MapKitCoordinateRegion;
            CoordinateSpan: new (
                latitudeDelta: number,
                longitudeDelta: number
            ) => MapKitCoordinateSpan;
            MarkerAnnotation: new (
                coordinate: MapKitCoordinate,
                options?: {
                    title?: string;
                    subtitle?: string;
                    color?: string;
                    glyphText?: string;
                }
            ) => MapKitAnnotation;
            FeatureVisibility: {
                Hidden: string;
                Visible: string;
                Adaptive: string;
            };
        };
    }
}

// --- Singleton Loader Pattern ---

let mapkitLoaded = false;
let mapkitLoadPromise: Promise<void> | null = null;

function loadMapKit(): Promise<void> {
    if (mapkitLoaded) {
        return Promise.resolve();
    }

    if (mapkitLoadPromise) {
        return mapkitLoadPromise;
    }

    mapkitLoadPromise = new Promise((resolve, reject) => {
        // Check if script already exists to avoid duplicates
        if (document.querySelector('script[src*="mapkit.js"]')) {
            if (window.mapkit) {
                mapkitLoaded = true;
                resolve();
                return;
            }
            // If exists but not loaded, we still wait or assume it handles itself.
        }

        // Check window.mapkit directly first
        if (window.mapkit && window.mapkit.Map) {
            mapkitLoaded = true;
            resolve();
            return;
        }

        const script = document.createElement("script");
        script.src = "https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.js";
        script.crossOrigin = "anonymous";
        script.onload = () => {
            if (window.mapkit?.init) {
                window.mapkit.init({
                    authorizationCallback: (done: (token: string) => void) => {
                        const token = process.env.NEXT_PUBLIC_MAPKIT_API_KEY!;
                        if (!token) {
                            console.error("MapKit API Key missing from env");
                        }
                        done(token);
                    },
                });
                mapkitLoaded = true;
                resolve();
            } else {
                reject(new Error("MapKit loaded but init function not available"));
            }
        };
        script.onerror = (e) => {
            console.error("MapKit script load error", e);
            reject(new Error("Failed to load MapKit JS"));
        };
        document.head.appendChild(script);
    });

    return mapkitLoadPromise;
}

// --- Props ---

interface Annotation {
    id: string;
    coordinate: { latitude: number; longitude: number };
    title?: string;
    subtitle?: string;
    color?: string;
    glyphText?: string;
}

interface MapViewProps {
    token?: string; // Kept for API compatibility, though we use env vars primarily now
    annotations?: Annotation[];
    className?: string;
}

export function MapView({ annotations = [], className }: MapViewProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<MapKitMap | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const initializeMap = async () => {
            try {
                await loadMapKit();

                if (!isMounted) return;

                if (!window.mapkit || !mapRef.current) {
                    console.error("MapKit not available or ref lost");
                    return;
                }

                if (mapInstanceRef.current) {
                    mapInstanceRef.current.destroy();
                    mapInstanceRef.current = null;
                }

                // Default region (approximate center of US or provided annotations center)
                let region;
                if (annotations.length > 0) {
                    const centerLat = annotations.reduce((sum, a) => sum + a.coordinate.latitude, 0) / annotations.length;
                    const centerLng = annotations.reduce((sum, a) => sum + a.coordinate.longitude, 0) / annotations.length;
                    const center = new window.mapkit.Coordinate(centerLat, centerLng);
                    const span = new window.mapkit.CoordinateSpan(10, 10); // Large overview
                    region = new window.mapkit.CoordinateRegion(center, span);
                }

                const map = new window.mapkit.Map(mapRef.current, {
                    region: region,
                    showsMapTypeControl: false,
                    showsZoomControl: true,
                    showsUserLocationControl: false,
                    showsCompass: window.mapkit.FeatureVisibility.Hidden,
                    colorScheme: "dark",
                });

                mapInstanceRef.current = map;
                setIsLoaded(true);

                // Add initial annotations
                updateAnnotations(map, annotations);

            } catch (error) {
                console.error("Error initializing MapKit:", error);
            }
        };

        initializeMap();

        return () => {
            isMounted = false;
            if (mapInstanceRef.current) {
                mapInstanceRef.current.destroy();
                mapInstanceRef.current = null;
            }
        };
        // Expecting to run only once on mount. Annotations updates handled in separate effect.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Effect to Handle Annotations Updates separately
    useEffect(() => {
        if (!mapInstanceRef.current || !window.mapkit) return;

        updateAnnotations(mapInstanceRef.current, annotations);

    }, [annotations]);

    const updateAnnotations = (map: MapKitMap, currentAnnotations: Annotation[]) => {
        // Clear existing
        if (map.annotations && map.annotations.length > 0) {
            map.removeAnnotations(map.annotations);
        }

        // Add new
        const mapKitAnnotations = currentAnnotations.map(a => {
            const coordinate = new window.mapkit.Coordinate(a.coordinate.latitude, a.coordinate.longitude);
            const annotation = new window.mapkit.MarkerAnnotation(coordinate, {
                title: a.title,
                subtitle: a.subtitle,
                color: a.color || "#16a34a",
                glyphText: a.glyphText || "⚡",
            });
            return annotation;
        });

        map.addAnnotations(mapKitAnnotations);
    };

    return (
        <div className={cn("relative w-full h-full bg-muted overflow-hidden rounded-xl", className)}>
            {!isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground bg-muted animate-pulse">
                    Map loading...
                </div>
            )}
            <div ref={mapRef} className="w-full h-full" />
        </div>
    );
}
