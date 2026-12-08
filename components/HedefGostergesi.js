import { View, StyleSheet } from 'react-native';

import Svg, { Circle } from 'react-native-svg';

import { COLORS } from '../constants/theme';

import {
  sayiFormatla,
} from '../utils/calculations';

import { Yazi } from './UI';

export default function HedefGostergesi({
  steps = 0,
  goal = 8000,
}) {
  const size = 220;
  const radius = 90;

  const circumference =
    2 * Math.PI * radius;

  const ratio = steps / Math.max(goal, 1);

  const progress =
    Math.max(0, Math.min(ratio, 1));

  return (
    <View style={styles.container}>

      <Svg width={size} height={size}>

        <Circle
          cx={110}
          cy={110}
          r={radius}
          stroke={COLORS.white}
          strokeWidth={15}
          fill="none"
        />

        <Circle
          cx={110}
          cy={110}
          r={radius}
          stroke={COLORS.accent}
          strokeWidth={15}
          strokeLinecap="round"
          strokeDasharray={[
            circumference,
            circumference,
          ]}
          strokeDashoffset={
            circumference * (1 - progress)
          }
          transform="rotate(-90 110 110)"
          fill="none"
        />

      </Svg>

      <View style={styles.center}>

        <Yazi>Bugünkü adımlar</Yazi>

        <Yazi bold style={{ fontSize: 34 }}>
          {sayiFormatla(steps)}
        </Yazi>

        <Yazi>
          / {sayiFormatla(goal)}
        </Yazi>

        <Yazi bold>
          %{Math.round(ratio * 100)}
        </Yazi>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
  },
});
