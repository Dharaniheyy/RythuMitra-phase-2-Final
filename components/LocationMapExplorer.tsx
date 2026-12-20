import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ExternalLink,
  MapPin,
  Navigation,
  Search,
  Store,
  Tractor,
  Building2,
  X,
  Loader2,
  Route as RouteIcon,
  RefreshCw,
} from 'lucide-react';
import type {
  BuyerRequirement,
  FarmerCropListing,
  Language,
  MarketRecord,
  UserAccount,
} from '../types';
import {
  formatFullAddress,
  translateLocation,
  translateMarketName,
} from '../i18n';

import {
  buildYardMapQuery,
  getYardSourceLabel,
  normalizeDistrictName,
  normalizeYardName,
} from '../data/yardUtils';

export type LocationKind = 'yard' | 'buyer' | 'farmer';

export interface MapLocationItem {
  id: string;
  kind: LocationKind;
  name: string;
  subtitle: string;
  addressQuery: string;
  fallbackQuery?: string;
  displayAddress: string;
  metaText?: string;
  sourceLabel?: string;
}

interface ResolvedPlace {
  lat: number;
  lng: number;
  displayName: string;
  formattedAddress: string;
  googleMapsURI?: string;
}

interface RouteSummary {
  distanceKm: number;
  durationMin: number;
}

// Session-level cache keyed by normalized query (plain object avoids Map shadowing)
const RESOLVED_PLACE_CACHE: Record<string, ResolvedPlace> = {};

const DEFAULT_AP_CENTER: google.maps.LatLngLiteral = { lat: 15.9129, lng: 79.74 };

const KIND_STYLE: Record<
  LocationKind,
  { bg: string; border: string; glyph: string; labelEn: string; labelTe: string; labelHi: string }
> = {
  yard: {
    bg: '#0F3D2A',
    border: '#09271B',
    glyph: '#FCD34D',
    labelEn: 'APMC Yard',
    labelTe: 'APMC యార్డ్',
    labelHi: 'APMC मंडी',
  },
  buyer: {
    bg: '#C86D24',
    border: '#8E4912',
    glyph: '#FFFFFF',
    labelEn: 'Buyer',
    labelTe: 'కొనుగోలుదారు',
    labelHi: 'खरीदार',
  },
  farmer: {
    bg: '#1D6F57',
    border: '#114536',
    glyph: '#FFFFFF',
    labelEn: 'Farmer',
    labelTe: 'రైతు',
    labelHi: 'किसान',
  },
};

function isQuotaError(err: unknown): boolean {
  const msg = String(
    (err as { message?: string; status?: string; code?: string | number })?.message ||
      (err as { status?: string })?.status ||
      err ||
      ''
  ).toUpperCase();
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QUOTA') ||
    (err as { code?: number })?.code === 429
  );
}

function getMapsApiKey(): string {
  return (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';
}

function buildDirectionsUrl(originQuery: string, destQuery: string): string {
  const params = new URLSearchParams({
    api: '1',
    destination: destQuery,
    travelmode: 'driving',
  });
  if (originQuery.trim()) {
    params.set('origin', originQuery.trim());
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

interface InnerMapProps {
  target: MapLocationItem;
  originAddressQuery: string;
  showRoute: boolean;
  lang: Language;
  onResolved: (place: ResolvedPlace | null, errorMsg: string | null) => void;
  onRouteSummary: (summary: RouteSummary | null, errorMsg: string | null) => void;
}

const InnerLocationMap: React.FC<InnerMapProps> = ({
  target,
  originAddressQuery,
  showRoute,
  lang,
  onResolved,
  onRouteSummary,
}) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [originMarkerRef, originMarker] = useAdvancedMarkerRef();

  const [resolvedTarget, setResolvedTarget] = useState<ResolvedPlace | null>(null);
  const [resolvedOrigin, setResolvedOrigin] = useState<ResolvedPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [originInfoOpen, setOriginInfoOpen] = useState(false);

  const onResolvedRef = useRef(onResolved);
  const onRouteSummaryRef = useRef(onRouteSummary);
  useEffect(() => {
    onResolvedRef.current = onResolved;
    onRouteSummaryRef.current = onRouteSummary;
  });

  const lastTargetKeyRef = useRef<string | null>(null);
  const targetInFlightRef = useRef<{
    key: string;
    promise: Promise<ResolvedPlace | null>;
  } | null>(null);

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastRouteKeyRef = useRef<string | null>(null);
  const routeInFlightRef = useRef<{
    key: string;
    promise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;
  } | null>(null);

  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  const targetQueryKey = target.addressQuery.trim();
  const originQueryKey = originAddressQuery.trim();

  // Resolve target place via Places API (New) — cached & deduplicated across StrictMode
  useEffect(() => {
    if (!targetQueryKey || !placesLib) return;

    const cached = RESOLVED_PLACE_CACHE[targetQueryKey];
    if (cached) {
      lastTargetKeyRef.current = targetQueryKey;
      setResolvedTarget(cached);
      setInfoOpen(true);
      onResolvedRef.current(cached, null);
      if (map && !showRoute) {
        map.panTo({ lat: cached.lat, lng: cached.lng });
        map.setZoom(14);
      }
      return;
    }

    if (lastTargetKeyRef.current === targetQueryKey) return;

    let cancelled = false;
    let activePromise: Promise<ResolvedPlace | null>;
    if (targetInFlightRef.current?.key === targetQueryKey) {
      activePromise = targetInFlightRef.current.promise;
    } else {
      const runTextSearch = (query: string) =>
        placesLib.Place.searchByText({
          textQuery: query,
          fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'],
          maxResultCount: 1,
          region: 'IN',
          language: lang === 'te' ? 'te' : lang === 'hi' ? 'hi' : 'en',
        }).then(({ places }) => {
          const place = places?.[0];
          const loc = place?.location;
          if (!place || !loc) return null;
          return {
            lat: loc.lat(),
            lng: loc.lng(),
            displayName: place.displayName || target.name,
            formattedAddress: place.formattedAddress || target.displayAddress,
            googleMapsURI: place.googleMapsURI || undefined,
          };
        });

      const fbQuery = target.fallbackQuery?.trim();
      activePromise = runTextSearch(targetQueryKey).then((res) => {
        if (res || !fbQuery || fbQuery === targetQueryKey) return res;
        return runTextSearch(fbQuery);
      });
      targetInFlightRef.current = { key: targetQueryKey, promise: activePromise };
    }

    activePromise
      .then((found) => {
        if (cancelled) return;
        if (targetInFlightRef.current?.key === targetQueryKey) {
          targetInFlightRef.current = null;
        }
        lastTargetKeyRef.current = targetQueryKey;
        if (!found) {
          setResolvedTarget(null);
          onResolvedRef.current(
            null,
            tr(
              'Could not pinpoint this address on Google Maps. Use "Open Directions" to search directly.',
              'Google Maps లో ఈ చిరునామా కనుగొనబడలేదు. దిశలను తెరవండి బటన్ ఉపయోగించండి.',
              'Google Maps पर यह पता नहीं मिला। सीधे खोजने के लिए "दिशा-निर्देश खोलें" चुनें।'
            )
          );
          return;
        }
        RESOLVED_PLACE_CACHE[targetQueryKey] = found;
        setResolvedTarget(found);
        setInfoOpen(true);
        onResolvedRef.current(found, null);
        if (map && !showRoute) {
          map.panTo({ lat: found.lat, lng: found.lng });
          map.setZoom(14);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (targetInFlightRef.current?.key === targetQueryKey) {
          targetInFlightRef.current = null;
        }
        lastTargetKeyRef.current = targetQueryKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setResolvedTarget(null);
        onResolvedRef.current(
          null,
          tr(
            'Unable to load this location right now. You can still open directions in Google Maps.',
            'ఈ స్థానాన్ని లోడ్ చేయడం సాధ్యపడలేదు. మీరు Google Maps లో దిశలను తెరవవచ్చు.',
            'अभी यह स्थान लोड नहीं हो सका। आप फिर भी Google Maps में दिशा-निर्देश खोल सकते हैं।'
          )
        );
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placesLib, map, targetQueryKey, lang]);

  // Compute driving route only when explicitly toggled ON by user (saves quota)
  useEffect(() => {
    if (!showRoute || !originQueryKey || !resolvedTarget) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastRouteKeyRef.current = null;
      setResolvedOrigin(null);
      if (!showRoute) {
        onRouteSummaryRef.current(null, null);
      }
      return;
    }

    if (!routesLib || !map) return;

    const routeKey = `${originQueryKey}->${resolvedTarget.lat},${resolvedTarget.lng}`;
    if (lastRouteKeyRef.current === routeKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    let activePromise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;

    if (routeInFlightRef.current?.key === routeKey) {
      activePromise = routeInFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastRouteKeyRef.current = null;

      activePromise = routesLib.Route.computeRoutes({
        origin: originQueryKey,
        destination: { lat: resolvedTarget.lat, lng: resolvedTarget.lng },
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      });
      routeInFlightRef.current = { key: routeKey, promise: activePromise };
    }

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (routeInFlightRef.current?.key === routeKey) {
          routeInFlightRef.current = null;
        }
        lastRouteKeyRef.current = routeKey;
        const primary = routes?.[0];
        if (!primary) {
          onRouteSummaryRef.current(
            null,
            tr(
              'No driving route found between these locations.',
              'ఈ స్థానాల మధ్య డ్రైవింగ్ మార్గం కనుగొనబడలేదు.',
              'इन स्थानों के बीच कोई ड्राइविंग मार्ग नहीं मिला।'
            )
          );
          return;
        }

        const newPolylines = primary.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#0F3D2A',
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        const firstLegStart = primary.legs?.[0]?.startLocation;
        if (firstLegStart) {
          setResolvedOrigin({
            lat: Number(firstLegStart.lat),
            lng: Number(firstLegStart.lng),
            displayName: tr('Your Location', 'మీ స్థానం', 'आपका स्थान'),
            formattedAddress: originQueryKey,
          });
        }

        if (primary.viewport) {
          map.fitBounds(primary.viewport, 48);
        }

        onRouteSummaryRef.current(
          {
            distanceKm: +(((primary.distanceMeters ?? 0) / 1000)).toFixed(1),
            durationMin: Math.max(1, Math.round((primary.durationMillis ?? 0) / 60000)),
          },
          null
        );
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (routeInFlightRef.current?.key === routeKey) {
          routeInFlightRef.current = null;
        }
        lastRouteKeyRef.current = routeKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteSummaryRef.current(
          null,
          tr(
            'Unable to compute driving route right now. Use "Open Directions" for Google Maps navigation.',
            'డ్రైవింగ్ మార్గాన్ని చూపలేకపోయాము. Google Maps దిశలను తెరవండి.',
            'अभी ड्राइविंग मार्ग लोड नहीं हो सका। Google Maps में दिशा-निर्देश खोलें।'
          )
        );
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showRoute, originQueryKey, resolvedTarget, routesLib, map, lang]);

  // Clean up polylines on unmount
  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  const kindMeta = KIND_STYLE[target.kind];

  return (
    <>
      {resolvedTarget && (
        <>
          <AdvancedMarker
            ref={markerRef}
            position={{ lat: resolvedTarget.lat, lng: resolvedTarget.lng }}
            title={target.name}
            onClick={() => setInfoOpen(true)}
          >
            <Pin
              background={kindMeta.bg}
              borderColor={kindMeta.border}
              glyphColor={kindMeta.glyph}
              scale={1.15}
            />
          </AdvancedMarker>
          {infoOpen && marker && (
            <InfoWindow
              anchor={marker}
              maxWidth={260}
              onCloseClick={() => setInfoOpen(false)}
            >
              <div className="p-1 text-xs text-[#17231C] space-y-1">
                <div className="font-bold text-[#0F3D2A]">
                  {lang === 'te'
                    ? kindMeta.labelTe
                    : lang === 'hi'
                    ? kindMeta.labelHi
                    : kindMeta.labelEn}
                </div>
                <div className="font-bold text-sm leading-snug">{target.name}</div>
                <div className="text-[#4A584F] leading-snug">
                  {resolvedTarget.formattedAddress || target.displayAddress}
                </div>
                {target.metaText && (
                  <div className="text-[11px] font-semibold text-[#C86D24]">
                    {target.metaText}
                  </div>
                )}
              </div>
            </InfoWindow>
          )}
        </>
      )}

      {showRoute && resolvedOrigin && (
        <>
          <AdvancedMarker
            ref={originMarkerRef}
            position={{ lat: resolvedOrigin.lat, lng: resolvedOrigin.lng }}
            title={resolvedOrigin.displayName}
            onClick={() => setOriginInfoOpen(true)}
          >
            <Pin background="#1E3A8A" borderColor="#172554" glyphColor="#FFFFFF" />
          </AdvancedMarker>
          {originInfoOpen && originMarker && (
            <InfoWindow
              anchor={originMarker}
              maxWidth={220}
              onCloseClick={() => setOriginInfoOpen(false)}
            >
              <div className="p-1 text-xs text-[#17231C] space-y-0.5">
                <div className="font-bold text-[#1E3A8A]">{resolvedOrigin.displayName}</div>
                <div className="text-[#4A584F]">{resolvedOrigin.formattedAddress}</div>
              </div>
            </InfoWindow>
          )}
        </>
      )}
    </>
  );
};

interface MapLoadingGuardProps {
  lang: Language;
  children: React.ReactNode;
}

const MapLoadingGuard: React.FC<MapLoadingGuardProps> = ({ lang, children }) => {
  const status = useApiLoadingStatus();
  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[360px] w-full flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F3] rounded-xl border border-[#E4DEC9]">
        <MapPin className="w-7 h-7 text-[#C86D24] mb-2" aria-hidden="true" />
        <p className="text-sm font-bold text-[#17231C]">
          {tr(
            'Unable to load Google Maps right now',
            'ప్రస్తుతం Google Maps లోడ్ కాలేదు',
            'अभी Google Maps लोड नहीं हो सका'
          )}
        </p>
        <p className="text-xs text-[#5A675E] mt-1 max-w-sm">
          {tr(
            'Use the "Open Directions" button below to view the exact place directly in Google Maps.',
            'సరైన స్థలాన్ని Google Maps లో చూడటానికి క్రింది "దిశలను తెరవండి" బటన్ ఉపయోగించండి.',
            'सटीक स्थान सीधे Google Maps में देखने के लिए नीचे "दिशा-निर्देश खोलें" बटन का उपयोग करें।'
          )}
        </p>
      </div>
    );
  }

  if (status !== APILoadingStatus.LOADED) {
    return (
      <div className="h-[360px] w-full flex flex-col items-center justify-center bg-[#FAF8F3] rounded-xl border border-[#E4DEC9] gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-[#0F3D2A]" aria-hidden="true" />
        <span className="text-xs font-semibold text-[#4A584F]">
          {tr('Loading Google Maps...', 'Google Maps లోడ్ అవుతోంది...', 'Google Maps लोड हो रहा है...')}
        </span>
      </div>
    );
  }

  return <>{children}</>;
};

export interface LocationMapPanelProps {
  target: MapLocationItem;
  currentUser: UserAccount;
  lang: Language;
  heightClass?: string;
}

export const LocationMapPanel: React.FC<LocationMapPanelProps> = ({
  target,
  currentUser,
  lang,
  heightClass = 'h-[360px] sm:h-[420px]',
}) => {
  const apiKey = getMapsApiKey();
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlace | null>(null);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [showRoute, setShowRoute] = useState(false);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  const originQuery = `${currentUser.address.villageOrTown}, ${currentUser.address.city}, ${currentUser.address.district}, ${currentUser.address.state} ${currentUser.address.pinCode}, India`;

  useEffect(() => {
    setShowRoute(false);
    setRouteSummary(null);
    setRouteError(null);
    setResolveError(null);
    setResolvedPlace(null);
  }, [target.id]);

  const kindMeta = KIND_STYLE[target.kind];
  const directionsUrl = buildDirectionsUrl(originQuery, target.addressQuery);
  const placeExternalUrl = resolvedPlace?.googleMapsURI || directionsUrl;

  return (
    <div className="space-y-3">
      {/* Header details */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold text-white"
              style={{ backgroundColor: kindMeta.bg }}
            >
              {target.kind === 'yard' ? (
                <Store className="w-3 h-3" aria-hidden="true" />
              ) : target.kind === 'buyer' ? (
                <Building2 className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Tractor className="w-3 h-3" aria-hidden="true" />
              )}
              <span>
                {lang === 'te'
                  ? kindMeta.labelTe
                  : lang === 'hi'
                  ? kindMeta.labelHi
                  : kindMeta.labelEn}
              </span>
            </span>
            {target.sourceLabel && (
              <span
                className={`px-2 py-0.5 rounded-md font-semibold text-[11px] border ${
                  target.sourceLabel.includes('LIVE')
                    ? 'bg-[#EEF6F1] text-[#0F3D2A] border-[#B7D3C0]'
                    : 'bg-[#FAF8F3] text-[#4A584F] border-[#DFD7C2]'
                }`}
              >
                {target.sourceLabel}
              </span>
            )}
            {target.metaText && (
              <span className="font-semibold text-[#C86D24]">{target.metaText}</span>
            )}
          </div>
          <h3 className="text-base font-bold text-[#17231C] font-display leading-snug">
            {target.name}
          </h3>
          <p className="text-xs text-[#4A584F] leading-relaxed">
            {resolvedPlace?.formattedAddress || target.displayAddress}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setRouteError(null);
              setShowRoute((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              showRoute
                ? 'bg-[#0F3D2A] text-white border-[#0F3D2A]'
                : 'bg-white text-[#0F3D2A] border-[#0F3D2A]/30 hover:bg-[#EEF6F1]'
            }`}
          >
            <RouteIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {showRoute
                ? tr('Hide Route', 'మార్గం దాచు', 'मार्ग छिपाएँ')
                : tr('Show Route', 'మార్గం చూపు', 'मार्ग दिखाएँ')}
            </span>
          </button>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-semibold text-white bg-[#C86D24] hover:bg-[#b05d1c] rounded-lg transition-colors"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tr('Directions', 'దిశలు', 'दिशा-निर्देश')}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Route summary bar */}
      {showRoute && routeSummary && (
        <div className="flex flex-wrap items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#EEF6F1] border border-[#B7D3C0] text-xs text-[#0F3D2A] font-semibold">
          <span>
            {tr('Driving Distance:', 'డ్రైవింగ్ దూరం:', 'ड्राइविंग दूरी:')}{' '}
            <strong className="font-mono">{routeSummary.distanceKm} km</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {tr('Est. Travel Time:', 'అంచనా ప్రయాణ సమయం:', 'अनुमानित समय:')}{' '}
            <strong className="font-mono">{routeSummary.durationMin} min</strong>
          </span>
          <span className="text-[#4A584F] font-normal">
            ({tr('from', 'నుండి', 'से')} {translateLocation(currentUser.address.city, lang)})
          </span>
        </div>
      )}

      {(resolveError || routeError) && (
        <div
          role="alert"
          className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"
        >
          {resolveError || routeError}
        </div>
      )}

      {/* Map Canvas (explicit height prevents CF2 0x0 collapse) */}
      {!apiKey ? (
        <div className="h-[320px] w-full flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F3] rounded-xl border border-[#E4DEC9] space-y-2">
          <MapPin className="w-7 h-7 text-[#0F3D2A]" aria-hidden="true" />
          <p className="text-sm font-bold text-[#17231C]">
            {tr(
              'Interactive map key is not configured yet',
              'ఇంటరాక్టివ్ మ్యాప్ కీ ఇంకా సెట్ చేయబడలేదు',
              'इंटरैक्टिव मैप कुंजी अभी कॉन्फ़िगर नहीं है'
            )}
          </p>
          <a
            href={placeExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F3D2A] rounded-lg"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tr('Open in Google Maps', 'Google Maps లో తెరవండి', 'Google Maps में खोलें')}</span>
          </a>
        </div>
      ) : (
        <APIProvider
          apiKey={apiKey}
          libraries={['places', 'marker', 'routes']}
          language={lang === 'te' ? 'te' : lang === 'hi' ? 'hi' : 'en'}
          region="IN"
        >
          <MapLoadingGuard lang={lang}>
            <div className={`w-full ${heightClass} rounded-xl overflow-hidden border border-[#DFD7C2] shadow-xs`}>
              <GoogleMap
                mapId="DEMO_MAP_ID"
                defaultCenter={DEFAULT_AP_CENTER}
                defaultZoom={7}
                gestureHandling="greedy"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              >
                <InnerLocationMap
                  target={target}
                  originAddressQuery={originQuery}
                  showRoute={showRoute}
                  lang={lang}
                  onResolved={(place, err) => {
                    setResolvedPlace(place);
                    setResolveError(err);
                  }}
                  onRouteSummary={(summary, err) => {
                    setRouteSummary(summary);
                    setRouteError(err);
                  }}
                />
              </GoogleMap>
            </div>
          </MapLoadingGuard>
        </APIProvider>
      )}
    </div>
  );
};

interface LocationMapModalProps {
  target: MapLocationItem | null;
  currentUser: UserAccount;
  lang: Language;
  onClose: () => void;
}

export const LocationMapModal: React.FC<LocationMapModalProps> = ({
  target,
  currentUser,
  lang,
  onClose,
}) => {
  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${target.name} location map`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-[#DFD7C2] shadow-2xl p-4 sm:p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E4DEC9]">
          <div className="flex items-center gap-2 text-[#0F3D2A]">
            <MapPin className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold font-display">
              {lang === 'te'
                ? 'స్థానం & మార్గం (Google Maps)'
                : lang === 'hi'
                ? 'स्थान और मार्ग (Google Maps)'
                : 'Location & Directions (Google Maps)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'te' ? 'మూసివేయండి' : lang === 'hi' ? 'बंद करें' : 'Close map'}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-[#E4DEC9] bg-[#FAF8F3] hover:bg-[#F1EDE2] text-[#36443B] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <LocationMapPanel
          target={target}
          currentUser={currentUser}
          lang={lang}
          heightClass="h-[340px] sm:h-[420px]"
        />
      </div>
    </div>
  );
};

interface LocationsMapViewProps {
  lang: Language;
  currentUser: UserAccount;
  markets: MarketRecord[];
  buyerRequirements: BuyerRequirement[];
  farmerCrops: FarmerCropListing[];
  onSyncDataGov?: () => void;
  syncingDataGov?: boolean;
  dataGovStatus?: { source: 'live-data-gov' | 'snapshot-data-gov'; message: string } | null;
}

export const LocationsMapView: React.FC<LocationsMapViewProps> = ({
  lang,
  currentUser,
  markets,
  buyerRequirements,
  farmerCrops,
  onSyncDataGov,
  syncingDataGov,
  dataGovStatus,
}) => {
  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  const allowedTabs: LocationKind[] =
    currentUser.role === 'farmer'
      ? ['buyer', 'yard']
      : currentUser.role === 'buyer'
      ? ['farmer', 'yard']
      : ['yard', 'buyer', 'farmer'];

  const [activeTab, setActiveTab] = useState<LocationKind>(allowedTabs[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const allItems = useMemo<MapLocationItem[]>(() => {
    const yardItems: MapLocationItem[] = markets.map((m) => {
      const cleanName = normalizeYardName(m.marketName);
      const cleanDistrict = normalizeDistrictName(m.district);
      const q = buildYardMapQuery({
        marketId: m.id,
        marketName: m.marketName,
        marketLocation: m.marketLocation,
        city: m.city,
        district: m.district,
        state: m.state,
        pinCode: m.pinCode,
      });
      return {
        id: `yard-${m.id}`,
        kind: 'yard',
        name: translateMarketName(cleanName, lang),
        subtitle: `${translateLocation(m.city, lang)}, ${translateLocation(cleanDistrict, lang)}`,
        addressQuery: q.addressQuery,
        fallbackQuery: q.fallbackQuery,
        displayAddress: `${translateLocation(m.marketLocation, lang)}, ${translateLocation(m.city, lang)}, ${translateLocation(cleanDistrict, lang)}, ${m.state}${m.pinCode ? ` (${m.pinCode})` : ''}`,
        metaText: `${m.crops.length} ${tr('crops', 'పంటలు', 'फसलें')}`,
        sourceLabel: getYardSourceLabel(m),
      };
    });

    const seenBuyers: Record<string, boolean> = {};
    const buyerItems: MapLocationItem[] = [];
    for (const r of buyerRequirements) {
      if (seenBuyers[r.buyerId]) continue;
      seenBuyers[r.buyerId] = true;
      buyerItems.push({
        id: `buyer-${r.buyerId}`,
        kind: 'buyer',
        name: translateLocation(r.buyerOrganization, lang),
        subtitle: `${translateLocation(r.city, lang)}, ${translateLocation(r.district, lang)}`,
        addressQuery: `${r.buyerOrganization}, ${r.buyerAddress.streetName}, ${r.buyerAddress.villageOrTown}, ${r.buyerAddress.city}, ${r.buyerAddress.district}, ${r.buyerAddress.state} ${r.buyerAddress.pinCode}, India`,
        displayAddress: formatFullAddress(r.buyerAddress, lang),
        metaText: r.buyerVerified
          ? tr('Verified Buyer', 'ధృవీకరించబడిన కొనుగోలుదారు', 'सत्यापित खरीदार')
          : tr('Verification Pending', 'ధృవీకరణ పెండింగ్', 'सत्यापन लंबित'),
      });
    }

    const seenFarmers: Record<string, boolean> = {};
    const farmerItems: MapLocationItem[] = [];
    for (const f of farmerCrops) {
      if (seenFarmers[f.farmerId]) continue;
      seenFarmers[f.farmerId] = true;
      farmerItems.push({
        id: `farmer-${f.farmerId}`,
        kind: 'farmer',
        name: translateLocation(f.farmerName, lang),
        subtitle: `${translateLocation(f.city, lang)}, ${translateLocation(f.district, lang)}`,
        addressQuery: `${f.farmerAddress.villageOrTown}, ${f.farmerAddress.city}, ${f.farmerAddress.district}, ${f.farmerAddress.state} ${f.farmerAddress.pinCode}, India`,
        displayAddress: formatFullAddress(f.farmerAddress, lang),
        metaText: `${f.cropName} · ${f.quality}`,
      });
    }

    return [...yardItems, ...buyerItems, ...farmerItems];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markets, buyerRequirements, farmerCrops, lang]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems
      .filter((item) => item.kind === activeTab)
      .filter((item) =>
        q
          ? item.name.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q) ||
            item.displayAddress.toLowerCase().includes(q)
          : true
      )
      .slice(0, 60);
  }, [allItems, activeTab, searchQuery]);

  const [selectedId, setSelectedId] = useState<string>('');
  const selectedItem =
    filteredItems.find((i) => i.id === selectedId) || filteredItems[0] || null;

  return (
    <div className="space-y-5">
      <div className="rm-card rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#17231C] font-display flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#0F3D2A]" aria-hidden="true" />
              <span>
                {currentUser.role === 'farmer'
                  ? tr(
                      'Buyer & APMC Yard Locations',
                      'కొనుగోలుదారు & APMC యార్డు స్థానాలు',
                      'खरीदार और APMC मंडी स्थान'
                    )
                  : currentUser.role === 'buyer'
                  ? tr(
                      'Farmer & APMC Yard Locations',
                      'రైతు & APMC యార్డు స్థానాలు',
                      'किसान और APMC मंडी स्थान'
                    )
                  : tr(
                      'Market Yards, Buyers & Farmers Map',
                      'యార్డులు, కొనుగోలుదారులు & రైతుల మ్యాప్',
                      'मंडी, खरीदार और किसान मानचित्र'
                    )}
              </span>
            </h2>
            <p className="text-xs text-[#5A675E] mt-1">
              {tr(
                'Select any place from the list to view its exact pin on Google Maps, calculate driving route from your address, or open turn-by-turn directions.',
                'ఏదైనా స్థలాన్ని ఎంచుకుని Google Maps లో పిన్, మీ చిరునామా నుండి డ్రైవింగ్ మార్గం మరియు దిశలను చూడండి.',
                'Google Maps पर पिन, अपने पते से ड्राइविंग मार्ग और दिशा-निर्देश देखने के लिए सूची से कोई भी स्थान चुनें।'
              )}{' '}
              <span className="text-[#4A584F]">
                ({tr('Official AP AMC directory:', 'అధికారిక AP AMC జాబితా:', 'आधिकारिक AP AMC सूची:')}{' '}
                <a
                  href="https://agmarknet.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-[#0F3D2A] hover:text-[#155239]"
                >
                  agmarknet.gov.in
                </a>
                {' · '}
                <a
                  href="https://www.enam.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-[#0F3D2A] hover:text-[#155239]"
                >
                  enam.gov.in
                </a>
                )
              </span>
            </p>
          </div>

          <div className="inline-flex p-1 bg-[#F1EDE2] border border-[#DFD7C2] rounded-xl self-start">
            {allowedTabs.map((tab) => {
              const meta = KIND_STYLE[tab];
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setSelectedId('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F3D2A] text-white shadow-xs'
                      : 'text-[#4A584F] hover:text-[#17231C]'
                  }`}
                >
                  {tab === 'yard' ? (
                    <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : tab === 'buyer' ? (
                    <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Tractor className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {lang === 'te'
                      ? meta.labelTe
                      : lang === 'hi'
                      ? meta.labelHi
                      : meta.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {onSyncDataGov && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E4DEC9]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A584F]">
              <span
                className={`px-2 py-0.5 rounded-md font-semibold border ${
                  dataGovStatus?.source === 'live-data-gov'
                    ? 'bg-[#EEF6F1] text-[#0F3D2A] border-[#B7D3C0]'
                    : 'bg-[#FAF8F3] text-[#4A584F] border-[#DFD7C2]'
                }`}
              >
                {dataGovStatus?.source === 'live-data-gov'
                  ? 'data.gov.in · LIVE'
                  : tr(
                      `data.gov.in / Agmarknet · ${markets.length} Yards`,
                      `data.gov.in / Agmarknet · ${markets.length} యార్డులు`,
                      `data.gov.in / Agmarknet · ${markets.length} मंडियाँ`
                    )}
              </span>
              {dataGovStatus?.message && (
                <span className="text-[11px] text-[#5A675E]">{dataGovStatus.message}</span>
              )}
            </div>
            <button
              type="button"
              onClick={onSyncDataGov}
              disabled={syncingDataGov}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 text-xs font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#B7D3C0] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncingDataGov ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {syncingDataGov
                  ? tr('Syncing...', 'సింక్ అవుతోంది...', 'सिंक हो रहा है...')
                  : tr('Sync Live data.gov.in', 'data.gov.in లైవ్ సింక్', 'data.gov.in लाइव सिंक')}
              </span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 rm-card rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#6C776F] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('Search name or city...', 'పేరు లేదా నగరం వెతకండి...', 'नाम या शहर खोजें...')}
              className="w-full h-10 pl-9 pr-3 text-xs rm-input rounded-lg"
            />
          </div>

          <div className="max-h-[430px] overflow-y-auto divide-y divide-[#E4DEC9] -mx-1 px-1">
            {filteredItems.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#5A675E]">
                {tr('No matching locations found.', 'స్థానాలు కనుగొనబడలేదు.', 'कोई स्थान नहीं मिला।')}
              </p>
            ) : (
              filteredItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left py-3 px-2.5 rounded-lg transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EEF6F1] border-l-4 border-[#0F3D2A]'
                        : 'hover:bg-[#FAF8F3]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[#17231C] leading-snug">
                        {item.name}
                      </span>
                      <MapPin
                        className="w-3.5 h-3.5 shrink-0 mt-0.5"
                        style={{ color: KIND_STYLE[item.kind].bg }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="text-[11px] text-[#5A675E] mt-0.5">{item.subtitle}</div>
                    {item.metaText && (
                      <div className="text-[10px] font-semibold text-[#C86D24] mt-0.5">
                        {item.metaText}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Interactive Map */}
        <div className="lg:col-span-8 rm-card rounded-2xl p-4 sm:p-5">
          {selectedItem ? (
            <LocationMapPanel
              target={selectedItem}
              currentUser={currentUser}
              lang={lang}
              heightClass="h-[380px] sm:h-[460px]"
            />
          ) : (
            <div className="h-[380px] flex items-center justify-center text-xs text-[#5A675E]">
              {tr('Select a location from the list to inspect it on the map.', 'జాబితా నుండి ఒక స్థానాన్ని ఎంచుకోండి.', 'मानचित्र पर देखने के लिए कोई स्थान चुनें।')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
