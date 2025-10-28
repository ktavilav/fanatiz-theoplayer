import React, { useCallback, useContext } from 'react';
import { TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { PlayerContext } from '@theoplayer/react-native-ui';
import { THEOplayer } from 'react-native-theoplayer';
import { castToTV } from '../utils/casting';
import { CastSvg } from '../res/CastSvg';
import { AirplaySvg } from '../res/AirplaySvg';

export const CastButton = () => {
  const { player } = useContext(PlayerContext);
  const Icon = Platform.OS === 'ios' ? AirplaySvg : CastSvg;

  const onPress = useCallback(() => {
    if (!player) return;
    castToTV(player as THEOplayer);
  }, [player]);

  return (
    <TouchableOpacity accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Icon width={24} height={24} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
});