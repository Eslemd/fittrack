import Svg, { Polyline } from 'react-native-svg';
import { Kart, Yazi } from './UI';
import { COLORS } from '../constants/theme';

export default function RotaHaritasi({ route = [] }) {
  const points = route.filter(point => Number.isFinite(point?.latitude) && Number.isFinite(point?.longitude));

  if (!points.length) {
    return <Kart><Yazi>Henüz geçerli konum verisi alınmadı.</Yazi></Kart>;
  }

  const latitudes = points.map(point => point.latitude);
  const longitudes = points.map(point => point.longitude);
  const north = Math.max(...latitudes);
  const west = Math.min(...longitudes);
  const height = Math.max(north - Math.min(...latitudes), 0.000001);
  const width = Math.max(Math.max(...longitudes) - west, 0.000001);
  const segments = new Map();

  for (const point of points) {
    const segment = point.segment || 1;
    const line = segments.get(segment) || [];
    line.push(`${10 + 280 * (point.longitude - west) / width},${10 + 160 * (north - point.latitude) / height}`);
    segments.set(segment, line);
  }

  return (
    <Kart>
      <Yazi bold>GPS rotası</Yazi>
      <Svg width="100%" height={180} viewBox="0 0 300 180">
        {[...segments].map(([id, line]) => (
          <Polyline key={id} points={line.join(' ')} fill="none" stroke={COLORS.secondary} strokeWidth={4} />
        ))}
      </Svg>
    </Kart>
  );
}
