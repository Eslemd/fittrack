import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react';

import { AppState, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';

import {
  haversine,
  yerelTarih,
} from '../utils/calculations';

export function useWorkout() {
  const [status, setStatus] = useState('ready');
  const [seconds, setSeconds] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);
  const [route, setRoute] = useState([]);
  const [gpsReady, setGpsReady] = useState(false);
  const [hasGPS, setHasGPS] = useState(false);
  const [stepSensor, setStepSensor] = useState(false);
  const [hasStepSensor, setHasStepSensor] = useState(false);
  const [starting, setStarting] = useState(false);
  const [date, setDate] = useState(yerelTarih);

  const resources = useRef({
    gps: null,
    pedometer: null,
    timer: null,
  });

  const tracking = useRef({
    active: false,
    pending: false,
    elapsed: 0,
    startTime: 0,
    distance: 0,
    steps: 0,
    route: [],
    lastPoint: null,
    segment: 0,
    generation: 0,
  });

  const stopResources = useCallback(() => {
    resources.current.gps?.remove();
    resources.current.pedometer?.remove();

    if (resources.current.timer) {
      clearInterval(resources.current.timer);
    }

    resources.current = {
      gps: null,
      pedometer: null,
      timer: null,
    };
  }, []);

  const stopTracking = useCallback(() => {
    const t = tracking.current;

    t.generation += 1;
    t.pending = false;

    if (t.active) {
      t.elapsed += Date.now() - t.startTime;
    }

    t.active = false;
    t.lastPoint = null;

    stopResources();
  }, [stopResources]);

  const pause = useCallback(() => {
    stopTracking();

    setSeconds(Math.floor(tracking.current.elapsed / 1000));
    setStarting(false);
    setGpsReady(false);
    setStepSensor(false);

    setStatus(old =>
      old === 'running' ? 'paused' : old
    );
  }, [stopTracking]);

  const reset = useCallback(() => {
    pause();

    tracking.current = {
      active: false,
      pending: false,
      elapsed: 0,
      startTime: 0,
      distance: 0,
      steps: 0,
      route: [],
      lastPoint: null,
      segment: 0,
      generation: tracking.current.generation + 1,
    };

    setStatus('ready');
    setSeconds(0);
    setSteps(0);
    setDistance(0);
    setRoute([]);
    setGpsReady(false);
    setHasGPS(false);
    setStepSensor(false);
    setHasStepSensor(false);
    setDate(yerelTarih());
  }, [pause]);

  async function start(type) {
    const t = tracking.current;

    if (
      t.pending ||
      t.active ||
      (status !== 'ready' && status !== 'paused')
    ) return;

    t.pending = true;
    setStarting(true);

    const generation = ++t.generation;

    const cancelled = () =>
      tracking.current.generation !== generation;

    let locationAllowed = false;
    let stepAllowed = false;

    // Ön planda konum izni
    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      locationAllowed =
        permission.granted &&
        await Location.hasServicesEnabledAsync();

    } catch {
      // Konum izni ve GPS olmasa da kronometre kullanılabilir.
    }

    if (cancelled()) return;

    // Android Expo Go, adım sayar için gereken izni içermez.
    const canUsePedometer = Platform.OS === 'ios' ||
      (Platform.OS === 'android' && !Constants.expoGoConfig);

    if (type !== 'Bisiklet' && canUsePedometer) {
      try {
        const available =
          await Pedometer.isAvailableAsync();

        if (available && !cancelled()) {
          const permission =
            await Pedometer.requestPermissionsAsync();

          stepAllowed = permission.granted;
        }
      } catch {
        // Adım sayar kullanılamadığında manuel giriş yapılabilir.
      }
    }

    if (cancelled()) return;

    if (status === 'ready') {
      setDate(yerelTarih());
    }

    t.segment += 1;
    t.lastPoint = null;
    t.active = true;
    t.pending = false;
    t.startTime = Date.now();

    setStatus('running');
    setStarting(false);

    resources.current.timer = setInterval(() => {
      if (cancelled() || !t.active) return;

      setSeconds(
        Math.floor(
          (t.elapsed + Date.now() - t.startTime) / 1000
        )
      );
    }, 500);

    // Adım sensörü dinleyicisi
    if (stepAllowed) {
      try {
        const previousSteps = t.steps;

        const sub = Pedometer.watchStepCount(result => {
          if (!t.active || cancelled()) return;

          if (!Number.isInteger(result.steps) || result.steps < 0) return;

          t.steps = Math.max(t.steps, previousSteps + result.steps);

          setSteps(t.steps);
        });

        resources.current.pedometer = sub;

        setStepSensor(true);
        setHasStepSensor(true);

      } catch {
        setStepSensor(false);
      }
    }

    // GPS dinleyicisi
    if (locationAllowed) {
      try {
        let gpsFailed = false;
        const earliestTimestamp = t.startTime - (t.segment === 1 ? 5000 : 0);
        const sub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval: 5,
            timeInterval: 2000,
          },
          location => {
            if (!t.active || cancelled()) return;

            const c = location.coords;

            if (
              !Number.isFinite(c.accuracy) ||
              c.accuracy > 25 ||
              c.accuracy < 0 ||
              !Number.isFinite(c.latitude) ||
              !Number.isFinite(c.longitude) ||
              Math.abs(c.latitude) > 90 ||
              Math.abs(c.longitude) > 180 ||
              !Number.isFinite(location.timestamp) ||
              location.timestamp < earliestTimestamp
            ) {
              return;
            }

            gpsFailed = false;
            setGpsReady(true);

            const point = {
              latitude: c.latitude,
              longitude: c.longitude,
              segment: t.segment,
              timestamp: location.timestamp,
            };

            const last = t.lastPoint;

            if (last) {
              const meters = haversine(last, point);

              const dt =
                (point.timestamp - last.timestamp) / 1000;

              if (dt <= 0) return;

              // Çok küçük GPS oynamalarını filtrele.
              if (meters < 3) return;

              const maxSpeed =
                type === 'Bisiklet' ? 25 :
                type === 'Koşu' ? 12 : 5;

              // Örnek sıçrama / hız filtresi
              if (meters / dt > maxSpeed) return;

              t.distance += meters;

              setDistance(t.distance / 1000);
            }

            t.lastPoint = point;

            t.route.push({
              latitude: point.latitude,
              longitude: point.longitude,
              segment: point.segment,
            });

            setHasGPS(true);

            // Görüntülenen rota örneklerini sınırla.
            if (t.route.length > 3000) {
              t.route = t.route.filter(
                (_, i, all) =>
                  i % 2 === 0 || i === all.length - 1
              );
            }

            setRoute([...t.route]);
          },
          () => {
            gpsFailed = true;
            if (!cancelled() && t.active) setGpsReady(false);
          }
        );

        if (cancelled() || !t.active) {
          sub.remove();
        } else {
          resources.current.gps = sub;
          setGpsReady(!gpsFailed);
        }

      } catch {
        if (!cancelled()) setGpsReady(false);
      }
    }

  }

  function finish() {
    pause();
    setStatus('finished');
  }

  function manual() {
    reset();
    setStatus('manual');
  }

  // Arka plana geçince aktivite duraklatılır.
  useEffect(() => {
    const listener = AppState.addEventListener(
      'change',
      state => {
        if (state === 'background') {
          pause();
        }
      }
    );

    return () => listener.remove();
  }, [pause]);

  useEffect(() => stopTracking, [stopTracking]);

  return {
    status,
    seconds,
    steps,
    distance,
    route,
    gpsReady,
    hasGPS,
    stepSensor,
    hasStepSensor,
    starting,
    date,

    start,
    pause,
    finish,
    reset,
    manual,
  };
}
