import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';
import React from 'react';
import { SvgContext } from '@theoplayer/react-native-ui';

export const CastSvg = (props: SvgProps) => {
  return (
    <SvgContext.Consumer>
      {(context) => (
        <>
          <Svg viewBox={'0 -960 960 960'} {...context} {...props}>
            {/* Material-style Cast icon path tuned for RN viewBox 0 -960 960 960 */}
            <Path d="M40-120h880v520h-80v-440H120v80H40v-160ZM40-400h80q173 0 296 123t123 296h-80q0-137-101-238T120-280H40v-120Zm0-200h80q103 0 176 73.5T370-460h-80q0-70-49.5-119.5T120-600H40v-100Zm0-180v-60h80q40 0 70 30t30 70H40Z" />
          </Svg>
        </>
      )}
    </SvgContext.Consumer>
  );
};