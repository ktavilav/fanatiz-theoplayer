import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';
import React from 'react';
import { SvgContext } from '@theoplayer/react-native-ui';

// AirPlay icon (screen + triangle) styled to match other SVGs
export const AirplaySvg = (props: SvgProps) => {
  return (
    <SvgContext.Consumer>
      {(context) => (
        <>
          <Svg viewBox={'0 -960 960 960'} {...context} {...props}>
            {/* Screen */}
            <Path d="M160-760h640v360h-80v-280H240v280h-80v-360Z" />
            {/* AirPlay triangle */}
            <Path d="M480-160 320-320h320L480-160Z" />
          </Svg>
        </>
      )}
    </SvgContext.Consumer>
  );
};