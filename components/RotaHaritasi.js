import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import MapView, {
  Marker,
  Polyline,
} from 'react-native-maps';

import { Kart, Yazi } from './UI';
import { COLORS } from '../constants/theme';

export default function RotaHaritasi({ route = [] }) {
  const points = useMemo(() => (Array.isArray(route) ? route : []).filter(
    point => Number.isFinite(point?.latitude) &&
      Number.isFinite(point?.longitude) &&
      Math.abs(point.latitude) <= 90 &&
      Math.abs(point.longitude) <= 180
  ), [route]);

  if (!points.length) {
    return (
      <Kart style={{
        backgroundColor: COLORS.blue,
      }}>
        <Yazi bold>GPS rotası</Yazi>
        <Yazi>
          Henüz geçerli konum verisi alınmadı.
          Açık alanda tekrar deneyiniz.
        </Yazi>
      </Kart>
    );
  }

  return <Harita route={points} />;
}

function Harita({ route }) {
  const map = useRef(null);
  const [ready, setReady] = useState(false);
  const [hasLayout, setHasLayout] = useState(false);

  useEffect(() => {
    if (!ready || !hasLayout || route.length < 2) return;

    const first = route[0];
    if (route.every(point => (
      point.latitude === first.latitude && point.longitude === first.longitude
    ))) return;

    map.current?.fitToCoordinates(route, {
      edgePadding: { top: 35, bottom: 35, left: 35, right: 35 },
      animated: false,
    });
  }, [ready, hasLayout, route]);

  const groups = {};

  route.forEach(point => {
    const key = point.segment || 1;

    if (!groups[key]) groups[key] = [];

    groups[key].push(point);
  });

  return (
    <MapView
      ref={map}
      style={styles.map}
      onMapReady={() => setReady(true)}
      onLayout={({ nativeEvent }) => {
        const { width, height } = nativeEvent.layout;
        setHasLayout(width > 0 && height > 0);
      }}
      initialRegion={{
        latitude: route[0].latitude,
        longitude: route[0].longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      }}
    >
      {Object.entries(groups).filter(([, points]) => points.length > 1).map(([id, points]) => (
        <Polyline
          key={id}
          coordinates={points}
          strokeColor={COLORS.secondary}
          strokeWidth={5}
        />
      ))}

      <Marker
        coordinate={route[0]}
        title="Başlangıç"
        pinColor={COLORS.secondary}
      />

      {route.length > 1 && (
        <Marker
          coordinate={route[route.length - 1]}
          title="Son konum"
          pinColor={COLORS.accent}
        />
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    height: 250,
    borderRadius: 18,
  },
});
