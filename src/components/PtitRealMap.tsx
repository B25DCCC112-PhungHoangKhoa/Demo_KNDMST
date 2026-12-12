import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Layers, Navigation } from 'lucide-react-native';
import { ParkingZone } from '../context/ParkingContext';
import { PTIT_GEO, ZoneId } from '../data/ptitGeo';
import { COLORS, RADIUS, SHADOWS } from '../theme';

// Lazy import WebView only on native platforms so web never bundles native code
const NativeWebView: React.ComponentType<any> | null =
  Platform.OS === 'web' ? null : require('react-native-webview').WebView;

interface HeatmapMapProps {
  mode: 'heatmap';
  zones: ParkingZone[];
  selectedZoneId: ZoneId;
  onSelectZone: (id: ZoneId) => void;
  height?: number;
}

interface RouteMapProps {
  mode: 'route';
  zoneId: ZoneId;
  zoneName: string;
  spotShort: string;
  activeStepIndex?: number; // 0, 1, or 2 in turn-by-turn mode
  onLocatePress?: () => void;
  height?: number;
}

type PtitRealMapProps = HeatmapMapProps | RouteMapProps;

function getZoneColors(z: ParkingZone) {
  const ratio = z.occupied / z.capacity;
  if (ratio >= 0.9) return { bg: '#FCE8EC', text: '#C8102E', border: '#E88A9A' };
  if (ratio >= 0.75) return { bg: '#FEF3C7', text: '#9A5B04', border: '#F5C451' };
  return { bg: '#E6F6EC', text: '#15803D', border: '#6EE7B7' };
}

function buildLeafletHtml(props: PtitRealMapProps, mapStyle: 'street' | 'satellite'): string {
  const tileUrl =
    mapStyle === 'satellite'
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

  let overlayScript = '';

  if (props.mode === 'heatmap') {
    const markersPayload = props.zones.map((z) => {
      const geo = PTIT_GEO.zones[z.id];
      const st = getZoneColors(z);
      const free = Math.max(0, z.capacity - z.occupied);
      return {
        id: z.id,
        lat: geo.coord[0],
        lng: geo.coord[1],
        label: geo.shortLabel,
        free,
        selected: z.id === props.selectedZoneId,
        bg: st.bg,
        text: st.text,
        border: st.border,
      };
    });

    overlayScript = `
      var markersData = ${JSON.stringify(markersPayload)};
      markersData.forEach(function(m) {
        var html = '<div class="ptit-pin ' + (m.selected ? 'selected' : '') + '" style="background:' + m.bg + ';color:' + m.text + ';border-color:' + (m.selected ? m.text : m.border) + ';">'
          + '<span class="pin-dot" style="background:' + m.text + ';"></span>'
          + '<span>' + m.label + '</span>'
          + '</div>';
        var icon = L.divIcon({
          className: 'ptit-div-icon',
          html: html,
          iconSize: [0, 0],
          iconAnchor: [42, 14]
        });
        var mk = L.marker([m.lat, m.lng], { icon: icon }).addTo(map);
        mk.on('click', function() {
          sendMsg({ type: 'selectZone', zoneId: m.id });
        });
      });

      var gateIcon = L.divIcon({
        className: 'ptit-div-icon',
        html: '<div class="gate-pill">Cổng chính · Trần Phú</div>',
        iconSize: [0, 0],
        iconAnchor: [66, 12]
      });
      L.marker([${PTIT_GEO.mainGate[0]}, ${PTIT_GEO.mainGate[1]}], { icon: gateIcon, interactive: false }).addTo(map);
    `;
  } else {
    const geo = PTIT_GEO.zones[props.zoneId];
    const route = geo.route;
    const stepIdx = props.activeStepIndex ?? 0;
    const walkerCoord =
      stepIdx >= 2
        ? route[route.length - 1]
        : stepIdx === 1
        ? route[Math.min(1, route.length - 1)]
        : route[0];

    overlayScript = `
      var routePts = ${JSON.stringify(route)};
      // White halo under dashed navy path for visibility on satellite & street tiles
      L.polyline(routePts, {
        color: '#FFFFFF',
        weight: 7,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      L.polyline(routePts, {
        color: '#0E2444',
        weight: 4,
        dashArray: '8, 7',
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      // Origin / current walker marker
      var walkerIcon = L.divIcon({
        className: 'ptit-div-icon',
        html: '<div class="walker-dot"><div class="walker-pulse"></div><div class="walker-core"></div></div>',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
      L.marker([${walkerCoord[0]}, ${walkerCoord[1]}], { icon: walkerIcon, interactive: false }).addTo(map);

      // Gate label
      var gateIcon = L.divIcon({
        className: 'ptit-div-icon',
        html: '<div class="gate-pill">Cổng chính</div>',
        iconSize: [0, 0],
        iconAnchor: [-8, 12]
      });
      L.marker([${PTIT_GEO.mainGate[0]}, ${PTIT_GEO.mainGate[1]}], { icon: gateIcon, interactive: false }).addTo(map);

      // Parked bike destination pill
      var dest = routePts[routePts.length - 1];
      var bikeIcon = L.divIcon({
        className: 'ptit-div-icon',
        html: '<div class="bike-pill">📍 Xe của bạn · ${props.spotShort.replace(/'/g, '')}</div>',
        iconSize: [0, 0],
        iconAnchor: [74, 34]
      });
      L.marker(dest, { icon: bikeIcon, interactive: false }).addTo(map);

      // Fit nicely around route
      map.fitBounds(L.latLngBounds(routePts).pad(0.45), { maxZoom: 18 });
    `;
  }

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; background: #E9EFF6; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .leaflet-control-attribution { font-size: 9px !important; background: rgba(255,255,255,0.75) !important; padding: 1px 5px !important; }
    .ptit-div-icon { background: transparent; border: none; }
    .ptit-pin {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 9px;
      border-radius: 10px;
      border: 1.6px solid;
      font-size: 11.5px;
      font-weight: 800;
      white-space: nowrap;
      box-shadow: 0 3px 10px rgba(14,36,68,0.2);
      cursor: pointer;
      transition: transform 0.15s ease;
    }
    .ptit-pin.selected {
      transform: scale(1.08);
      box-shadow: 0 6px 16px rgba(14,36,68,0.28);
    }
    .pin-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .gate-pill {
      display: inline-block;
      background: #FFFFFF;
      color: #0E2444;
      border: 1px solid #CBD5E1;
      padding: 4px 9px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(14,36,68,0.14);
    }
    .bike-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #0E2444;
      color: #FFFFFF;
      padding: 7px 12px;
      border-radius: 11px;
      font-size: 12px;
      font-weight: 800;
      white-space: nowrap;
      border: 2px solid #FFFFFF;
      box-shadow: 0 6px 16px rgba(14,36,68,0.34);
    }
    .walker-dot { position: relative; width: 20px; height: 20px; }
    .walker-pulse {
      position: absolute; inset: 0; border-radius: 50%;
      background: rgba(200, 16, 46, 0.28);
      animation: pulse 1.8s infinite;
    }
    .walker-core {
      position: absolute; top: 4px; left: 4px; width: 12px; height: 12px;
      border-radius: 50%; background: #0E2444; border: 2.5px solid #FFFFFF;
      box-shadow: 0 2px 6px rgba(0,0,0,0.25);
    }
    @keyframes pulse {
      0% { transform: scale(0.9); opacity: 0.9; }
      70% { transform: scale(1.8); opacity: 0; }
      100% { transform: scale(0.9); opacity: 0; }
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    function sendMsg(obj) {
      var str = JSON.stringify(obj);
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(str);
      } else if (window.parent && window.parent !== window) {
        window.parent.postMessage(str, '*');
      }
    }

    var map = L.map('map', {
      center: [${PTIT_GEO.campusCenter[0]}, ${PTIT_GEO.campusCenter[1]}],
      zoom: 17.5,
      zoomSnap: 0.5,
      zoomControl: false,
      attributionControl: true
    });

    L.tileLayer('${tileUrl}', {
      maxZoom: 19,
      attribution: '© OpenStreetMap · PTIT Hà Đông'
    }).addTo(map);

    // Subtle PTIT Hà Đông campus outline
    L.polygon(${JSON.stringify(PTIT_GEO.campusBounds)}, {
      color: '${mapStyle === 'satellite' ? '#FFFFFF' : '#0E2444'}',
      weight: 1.6,
      dashArray: '5, 5',
      fillColor: '#0E2444',
      fillOpacity: ${mapStyle === 'satellite' ? 0.08 : 0.04}
    }).addTo(map);

    ${overlayScript}
  </script>
</body>
</html>`;
}

export function PtitRealMap(props: PtitRealMapProps) {
  const height = props.height ?? 248;
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite'>('street');
  const [resetKey, setResetKey] = useState(0);
  const iframeRef = useRef<any>(null);

  const html = useMemo(
    () => buildLeafletHtml(props, mapStyle),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      props.mode,
      props.mode === 'heatmap' ? props.selectedZoneId : props.zoneId,
      props.mode === 'heatmap'
        ? props.zones.map((z) => z.occupied).join(',')
        : `${props.spotShort}-${props.activeStepIndex ?? 0}`,
      mapStyle,
      resetKey,
    ]
  );

  // Listen for iframe postMessage on Web
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handler = (event: MessageEvent) => {
      if (typeof event.data !== 'string') return;
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'selectZone' && props.mode === 'heatmap') {
          props.onSelectZone(msg.zoneId as ZoneId);
        }
      } catch {
        // Ignore unrelated window messages
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [props]);

  return (
    <View style={[styles.container, { height }]}>
      {Platform.OS === 'web' ? (
        // @ts-ignore - iframe is valid on react-native-web
        <iframe
          ref={iframeRef}
          key={`${mapStyle}-${resetKey}`}
          title="Bản đồ PTIT Hà Đông"
          srcDoc={html}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block',
          }}
        />
      ) : NativeWebView ? (
        <NativeWebView
          key={`${mapStyle}-${resetKey}`}
          originWhitelist={['*']}
          source={{ html }}
          style={styles.webview}
          scrollEnabled={false}
          javaScriptEnabled
          domStorageEnabled
          onMessage={(event: { nativeEvent: { data: string } }) => {
            try {
              const msg = JSON.parse(event.nativeEvent.data);
              if (msg.type === 'selectZone' && props.mode === 'heatmap') {
                props.onSelectZone(msg.zoneId as ZoneId);
              }
            } catch {
              // Ignore malformed messages
            }
          }}
        />
      ) : null}

      {/* Top-left PTIT real GPS badge */}
      <View style={styles.gpsBadge} pointerEvents="none">
        <Text style={styles.gpsBadgeText}>
          {props.mode === 'route' ? `${props.zoneName} · PTIT Hà Đông` : 'Km10 Trần Phú · PTIT Hà Đông'}
        </Text>
      </View>

      {/* Top-right Street / Satellite switcher */}
      <Pressable
        onPress={() => setMapStyle((s) => (s === 'street' ? 'satellite' : 'street'))}
        style={({ pressed }) => [styles.layerBtn, pressed && { opacity: 0.85 }]}
        accessibilityLabel="Đổi chế độ bản đồ vệ tinh"
      >
        <Layers size={14} color={COLORS.navy} strokeWidth={2.3} />
        <Text style={styles.layerBtnText}>{mapStyle === 'street' ? 'Vệ tinh' : 'Bản đồ'}</Text>
      </Pressable>

      {/* Bottom-right recenter / open navigation button */}
      <Pressable
        onPress={() => {
          if (props.mode === 'route' && props.onLocatePress) {
            props.onLocatePress();
          } else {
            setResetKey((k) => k + 1);
          }
        }}
        style={({ pressed }) => [styles.locateBtn, pressed && { opacity: 0.8 }]}
        accessibilityLabel="Định vị lại khuôn viên PTIT"
      >
        <Navigation size={16} color={COLORS.navy} strokeWidth={2.3} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#E9EFF6',
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: '#E9EFF6',
  },
  gpsBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  gpsBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.navy,
  },
  layerBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  layerBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.navy,
  },
  locateBtn: {
    position: 'absolute',
    bottom: 24,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
});
