/**
 * Mwizerwa AI — Dedicated Geometric Stroke Icon System (Section 3).
 *
 * Replaces all generic symbols/emojis with a unified, consistent-weight geometric outline icon system:
 * - Consistent 2px stroke weight
 * - Uniform bounding boxes
 * - Custom expressive mood symbols (mood-calm, mood-steady, mood-heavy)
 * - Zero external native binary requirements (renders at 60fps in Expo Go & Dev Builds)
 */

import type { FC } from 'react';
import { StyleSheet, View } from 'react-native';
import { BRAND_PALETTE } from '../theme/tokens.ts';

export type MwizerwaIconName =
  | 'home'
  | 'notebook'
  | 'waveform'
  | 'chart-line'
  | 'book-open'
  | 'wind'
  | 'user-round'
  | 'phone'
  | 'sliders'
  | 'shield-check'
  | 'bell'
  | 'search'
  | 'plus'
  | 'check'
  | 'chevron-right'
  | 'chevron-left'
  | 'lock'
  | 'trash'
  | 'edit'
  | 'share'
  | 'calendar'
  | 'globe'
  | 'play'
  | 'pause'
  | 'stop'
  | 'sparkles'
  | 'message'
  | 'mic'
  | 'speaker'
  | 'send'
  | 'users'
  | 'mood-calm'
  | 'mood-steady'
  | 'mood-heavy';

export interface AppIconProps {
  readonly name: MwizerwaIconName;
  readonly size?: number;
  readonly color?: string;
}

export const AppIcon: FC<AppIconProps> = ({
  name,
  size = 20,
  color = BRAND_PALETTE.deepNavy,
}) => {
  const stroke = 2;
  const half = Math.round(size / 2);

  switch (name) {
    case 'home':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.62),
              height: Math.round(size * 0.62),
              borderTopWidth: stroke,
              borderLeftWidth: stroke,
              borderColor: color,
              transform: [{ rotate: '45deg' }],
              position: 'absolute',
              top: Math.round(size * 0.14),
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.68),
              height: Math.round(size * 0.52),
              borderWidth: stroke,
              borderTopWidth: 0,
              borderColor: color,
              borderBottomLeftRadius: 3,
              borderBottomRightRadius: 3,
              position: 'absolute',
              bottom: Math.round(size * 0.1),
            }}
          />
        </View>
      );

    case 'notebook':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.72),
              height: Math.round(size * 0.84),
              borderWidth: stroke,
              borderColor: color,
              borderRadius: 4,
              justifyContent: 'space-evenly',
              alignItems: 'center',
              paddingVertical: 3,
            }}
          >
            <View style={{ width: '58%', height: stroke, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: '58%', height: stroke, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: '38%', height: stroke, backgroundColor: color, borderRadius: 1, alignSelf: 'flex-start', marginLeft: '21%' }} />
          </View>
        </View>
      );

    case 'waveform':
      return (
        <View style={[styles.box, styles.rowCenter, { width: size, height: size, gap: 2.5 }]}>
          <View style={{ width: stroke, height: Math.round(size * 0.36), backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: stroke, height: Math.round(size * 0.72), backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: stroke, height: Math.round(size * 0.92), backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: stroke, height: Math.round(size * 0.58), backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: stroke, height: Math.round(size * 0.32), backgroundColor: color, borderRadius: 2 }} />
        </View>
      );

    case 'chart-line':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.82),
              height: Math.round(size * 0.76),
              borderLeftWidth: stroke,
              borderBottomWidth: stroke,
              borderColor: color,
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-evenly',
              paddingBottom: 2,
              paddingLeft: 2,
            }}
          >
            <View style={{ width: stroke + 1, height: '38%', backgroundColor: color, borderRadius: 2 }} />
            <View style={{ width: stroke + 1, height: '65%', backgroundColor: color, borderRadius: 2 }} />
            <View style={{ width: stroke + 1, height: '50%', backgroundColor: color, borderRadius: 2 }} />
            <View style={{ width: stroke + 1, height: '88%', backgroundColor: color, borderRadius: 2 }} />
          </View>
        </View>
      );

    case 'book-open':
      return (
        <View style={[styles.box, styles.rowCenter, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.42),
              height: Math.round(size * 0.72),
              borderWidth: stroke,
              borderColor: color,
              borderTopLeftRadius: 3,
              borderBottomLeftRadius: 3,
              borderTopRightRadius: 4,
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.42),
              height: Math.round(size * 0.72),
              borderWidth: stroke,
              borderLeftWidth: 0,
              borderColor: color,
              borderTopRightRadius: 3,
              borderBottomRightRadius: 3,
              borderTopLeftRadius: 4,
            }}
          />
        </View>
      );

    case 'wind':
      return (
        <View style={[styles.box, { width: size, height: size, gap: 3 }]}>
          <View style={{ width: Math.round(size * 0.75), height: stroke, backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: Math.round(size * 0.88), height: stroke, backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: Math.round(size * 0.56), height: stroke, backgroundColor: color, borderRadius: 2 }} />
        </View>
      );

    case 'user-round':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.38),
              height: Math.round(size * 0.38),
              borderRadius: size,
              borderWidth: stroke,
              borderColor: color,
              marginBottom: 2,
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.72),
              height: Math.round(size * 0.32),
              borderTopLeftRadius: size,
              borderTopRightRadius: size,
              borderWidth: stroke,
              borderBottomWidth: 0,
              borderColor: color,
            }}
          />
        </View>
      );

    case 'phone':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.56),
              height: Math.round(size * 0.82),
              borderWidth: stroke,
              borderColor: color,
              borderRadius: 4,
              justifyContent: 'flex-end',
              alignItems: 'center',
              paddingBottom: 2,
            }}
          >
            <View style={{ width: 4, height: 2, backgroundColor: color, borderRadius: 1 }} />
          </View>
        </View>
      );

    case 'sliders':
      return (
        <View style={[styles.box, { width: size, height: size, gap: 4 }]}>
          <View style={[styles.rowCenter, { width: Math.round(size * 0.82) }]}>
            <View style={{ flex: 1, height: stroke, backgroundColor: color }} />
            <View style={{ width: 5, height: 5, borderRadius: 3, borderWidth: stroke, borderColor: color }} />
          </View>
          <View style={[styles.rowCenter, { width: Math.round(size * 0.82) }]}>
            <View style={{ width: 5, height: 5, borderRadius: 3, borderWidth: stroke, borderColor: color }} />
            <View style={{ flex: 1, height: stroke, backgroundColor: color }} />
          </View>
          <View style={[styles.rowCenter, { width: Math.round(size * 0.82) }]}>
            <View style={{ flex: 1, height: stroke, backgroundColor: color }} />
            <View style={{ width: 5, height: 5, borderRadius: 3, borderWidth: stroke, borderColor: color }} />
          </View>
        </View>
      );

    case 'shield-check':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.74),
              height: Math.round(size * 0.82),
              borderWidth: stroke,
              borderColor: color,
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
              borderBottomLeftRadius: half,
              borderBottomRightRadius: half,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: Math.round(size * 0.28),
                height: Math.round(size * 0.16),
                borderLeftWidth: stroke,
                borderBottomWidth: stroke,
                borderColor: color,
                transform: [{ rotate: '-45deg' }],
              }}
            />
          </View>
        </View>
      );

    case 'bell':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.64),
              height: Math.round(size * 0.64),
              borderWidth: stroke,
              borderColor: color,
              borderTopLeftRadius: half,
              borderTopRightRadius: half,
              borderBottomLeftRadius: 2,
              borderBottomRightRadius: 2,
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.24),
              height: stroke,
              backgroundColor: color,
              marginTop: 2,
              borderRadius: 1,
            }}
          />
        </View>
      );

    case 'search':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.58),
              height: Math.round(size * 0.58),
              borderRadius: size,
              borderWidth: stroke,
              borderColor: color,
              position: 'absolute',
              top: Math.round(size * 0.12),
              left: Math.round(size * 0.12),
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.3),
              height: stroke,
              backgroundColor: color,
              transform: [{ rotate: '45deg' }],
              position: 'absolute',
              bottom: Math.round(size * 0.18),
              right: Math.round(size * 0.12),
            }}
          />
        </View>
      );

    case 'plus':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View style={{ width: Math.round(size * 0.68), height: stroke, backgroundColor: color, position: 'absolute', borderRadius: 1 }} />
          <View style={{ width: stroke, height: Math.round(size * 0.68), backgroundColor: color, position: 'absolute', borderRadius: 1 }} />
        </View>
      );

    case 'check':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.56),
              height: Math.round(size * 0.3),
              borderLeftWidth: stroke,
              borderBottomWidth: stroke,
              borderColor: color,
              transform: [{ rotate: '-45deg' }],
              marginTop: -2,
            }}
          />
        </View>
      );

    case 'chevron-right':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.38),
              height: Math.round(size * 0.38),
              borderRightWidth: stroke,
              borderTopWidth: stroke,
              borderColor: color,
              transform: [{ rotate: '45deg' }],
            }}
          />
        </View>
      );

    case 'chevron-left':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.38),
              height: Math.round(size * 0.38),
              borderLeftWidth: stroke,
              borderBottomWidth: stroke,
              borderColor: color,
              transform: [{ rotate: '45deg' }],
            }}
          />
        </View>
      );

    case 'lock':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.44),
              height: Math.round(size * 0.32),
              borderWidth: stroke,
              borderBottomWidth: 0,
              borderColor: color,
              borderTopLeftRadius: half,
              borderTopRightRadius: half,
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.68),
              height: Math.round(size * 0.48),
              borderWidth: stroke,
              borderColor: color,
              borderRadius: 3,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: color }} />
          </View>
        </View>
      );

    case 'trash':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View style={{ width: Math.round(size * 0.72), height: stroke, backgroundColor: color, marginBottom: 2 }} />
          <View
            style={{
              width: Math.round(size * 0.58),
              height: Math.round(size * 0.64),
              borderWidth: stroke,
              borderTopWidth: 0,
              borderColor: color,
              borderBottomLeftRadius: 3,
              borderBottomRightRadius: 3,
            }}
          />
        </View>
      );

    case 'edit':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.68),
              height: Math.round(size * 0.24),
              borderWidth: stroke,
              borderColor: color,
              borderRadius: 2,
              transform: [{ rotate: '-45deg' }],
            }}
          />
        </View>
      );

    case 'share':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.34),
              height: Math.round(size * 0.34),
              borderTopWidth: stroke,
              borderRightWidth: stroke,
              borderColor: color,
              transform: [{ rotate: '-45deg' }],
              marginBottom: -2,
            }}
          />
          <View style={{ width: stroke, height: Math.round(size * 0.45), backgroundColor: color }} />
          <View
            style={{
              width: Math.round(size * 0.68),
              height: Math.round(size * 0.32),
              borderWidth: stroke,
              borderTopWidth: 0,
              borderColor: color,
              borderBottomLeftRadius: 3,
              borderBottomRightRadius: 3,
            }}
          />
        </View>
      );

    case 'calendar':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.78),
              height: Math.round(size * 0.74),
              borderWidth: stroke,
              borderColor: color,
              borderRadius: 4,
              paddingTop: 3,
              alignItems: 'center',
            }}
          >
            <View style={{ width: '100%', height: stroke, backgroundColor: color }} />
          </View>
        </View>
      );

    case 'globe':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.78),
              height: Math.round(size * 0.78),
              borderRadius: size,
              borderWidth: stroke,
              borderColor: color,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View style={{ width: '100%', height: stroke, backgroundColor: color, position: 'absolute' }} />
            <View
              style={{
                width: Math.round(size * 0.38),
                height: '100%',
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size,
              }}
            />
          </View>
        </View>
      );

    case 'play':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.46),
              height: Math.round(size * 0.46),
              borderTopWidth: stroke,
              borderRightWidth: stroke,
              borderColor: color,
              transform: [{ rotate: '45deg' }],
              marginLeft: -3,
            }}
          />
        </View>
      );

    case 'pause':
      return (
        <View style={[styles.box, styles.rowCenter, { width: size, height: size, gap: 4 }]}>
          <View style={{ width: stroke + 1, height: Math.round(size * 0.58), backgroundColor: color, borderRadius: 1 }} />
          <View style={{ width: stroke + 1, height: Math.round(size * 0.58), backgroundColor: color, borderRadius: 1 }} />
        </View>
      );

    case 'stop':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.52),
              height: Math.round(size * 0.52),
              backgroundColor: color,
              borderRadius: 3,
            }}
          />
        </View>
      );

    case 'sparkles':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.54),
              height: Math.round(size * 0.54),
              borderWidth: stroke,
              borderColor: color,
              transform: [{ rotate: '45deg' }],
              borderRadius: 2,
            }}
          />
        </View>
      );

    case 'mood-calm':
      return (
        <View
          style={[
            styles.box,
            {
              width: size,
              height: size,
              borderRadius: size,
              borderWidth: stroke,
              borderColor: color,
            },
          ]}
        >
          <View
            style={{
              width: Math.round(size * 0.44),
              height: Math.round(size * 0.22),
              borderBottomWidth: stroke,
              borderLeftWidth: stroke,
              borderRightWidth: stroke,
              borderColor: color,
              borderBottomLeftRadius: size,
              borderBottomRightRadius: size,
              marginTop: 3,
            }}
          />
        </View>
      );

    case 'mood-steady':
      return (
        <View
          style={[
            styles.box,
            {
              width: size,
              height: size,
              borderRadius: size,
              borderWidth: stroke,
              borderColor: color,
            },
          ]}
        >
          <View
            style={{
              width: Math.round(size * 0.42),
              height: stroke,
              backgroundColor: color,
              borderRadius: 1,
              marginTop: 2,
            }}
          />
        </View>
      );

    case 'mood-heavy':
      return (
        <View
          style={[
            styles.box,
            {
              width: size,
              height: size,
              borderRadius: size,
              borderWidth: stroke,
              borderColor: color,
            },
          ]}
        >
          <View
            style={{
              width: Math.round(size * 0.44),
              height: Math.round(size * 0.2),
              borderTopWidth: stroke,
              borderLeftWidth: stroke,
              borderRightWidth: stroke,
              borderColor: color,
              borderTopLeftRadius: size,
              borderTopRightRadius: size,
              marginTop: 4,
            }}
          />
        </View>
      );

    case 'message':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.78),
              height: Math.round(size * 0.56),
              borderWidth: stroke,
              borderColor: color,
              borderRadius: 5,
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.22),
              height: Math.round(size * 0.22),
              borderLeftWidth: stroke,
              borderBottomWidth: stroke,
              borderColor: color,
              position: 'absolute',
              bottom: Math.round(size * 0.08),
              left: Math.round(size * 0.22),
              transform: [{ rotate: '-40deg' }],
            }}
          />
        </View>
      );

    case 'mic':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.32),
              height: Math.round(size * 0.48),
              borderWidth: stroke,
              borderColor: color,
              borderRadius: 8,
              marginBottom: 2,
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.5),
              height: Math.round(size * 0.22),
              borderWidth: stroke,
              borderTopWidth: 0,
              borderColor: color,
              borderBottomLeftRadius: 10,
              borderBottomRightRadius: 10,
            }}
          />
          <View
            style={{
              width: stroke,
              height: Math.round(size * 0.12),
              backgroundColor: color,
              marginTop: 1,
            }}
          />
        </View>
      );

    case 'speaker':
      return (
        <View style={[styles.box, { width: size, height: size, flexDirection: 'row', gap: 2 }]}>
          <View
            style={{
              width: Math.round(size * 0.28),
              height: Math.round(size * 0.28),
              backgroundColor: color,
              borderRadius: 2,
            }}
          />
          <View
            style={{
              width: 0,
              height: 0,
              borderTopWidth: Math.round(size * 0.22),
              borderBottomWidth: Math.round(size * 0.22),
              borderRightWidth: Math.round(size * 0.26),
              borderTopColor: 'transparent',
              borderBottomColor: 'transparent',
              borderRightColor: color,
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.18),
              height: Math.round(size * 0.18),
              borderRightWidth: stroke,
              borderColor: color,
              borderRadius: 8,
            }}
          />
        </View>
      );

    case 'send':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.62),
              height: stroke,
              backgroundColor: color,
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.28),
              height: Math.round(size * 0.28),
              borderTopWidth: stroke,
              borderRightWidth: stroke,
              borderColor: color,
              position: 'absolute',
              right: Math.round(size * 0.16),
              transform: [{ rotate: '45deg' }],
            }}
          />
        </View>
      );

    case 'users':
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.34),
              height: Math.round(size * 0.34),
              borderRadius: size,
              borderWidth: stroke,
              borderColor: color,
              position: 'absolute',
              top: Math.round(size * 0.08),
              left: Math.round(size * 0.14),
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.28),
              height: Math.round(size * 0.28),
              borderRadius: size,
              borderWidth: stroke,
              borderColor: color,
              position: 'absolute',
              top: Math.round(size * 0.14),
              right: Math.round(size * 0.1),
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.5),
              height: Math.round(size * 0.28),
              borderWidth: stroke,
              borderBottomWidth: 0,
              borderColor: color,
              borderTopLeftRadius: 10,
              borderTopRightRadius: 10,
              position: 'absolute',
              bottom: Math.round(size * 0.08),
              left: Math.round(size * 0.08),
            }}
          />
        </View>
      );
  }
};

const styles = StyleSheet.create({
  box: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
