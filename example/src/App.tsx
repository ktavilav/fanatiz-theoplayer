import * as React from 'react';
import { useCallback, useMemo, useState, useEffect } from 'react';
import {
  AutoFocusGuide,
  CenteredControlBar,
  CenteredDelayedActivityIndicator,
  ControlBar,
  DEFAULT_THEOPLAYER_THEME,
  FullscreenButton,
  LanguageMenuButton,
  MuteButton,
  PipButton,
  PlaybackRateSubMenu,
  PlayButton,
  QualitySubMenu,
  SeekBar,
  SettingsMenuButton,
  SkipButton,
  Spacer,
  TimeLabel,
  UiContainer,
} from '@theoplayer/react-native-ui';
import {
  PlayerConfiguration,
  PlayerEventType,
  PresentationMode,
  sdkVersions,
  TheoAdsEvent,
  TheoAdsEventType,
  THEOplayer,
  THEOplayerView,
} from 'react-native-theoplayer';
import { Platform, StatusBar, StyleSheet, useColorScheme, View, Text, TouchableOpacity } from 'react-native';

import { SourceMenuButton, SOURCES } from './custom/SourceMenuButton';
import { BackgroundAudioSubMenu } from './custom/BackgroundAudioSubMenu';
import { PiPSubMenu } from './custom/PipSubMenu';
import { MediaCacheDownloadButton } from './custom/MediaCacheDownloadButton';
import { MediaCacheMenuButton } from './custom/MediaCacheMenuButton';
import { MediaCachingTaskListSubMenu } from './custom/MediaCachingTaskListSubMenu';
import { RenderingTargetSubMenu } from './custom/RenderingTargetSubMenu';
 import { AutoPlaySubMenu } from './custom/AutoPlaySubMenu';
 import { SafeAreaProvider, SafeAreaView, Edges } from 'react-native-safe-area-context';
 import { usePresentationMode } from './hooks/usePresentationMode';
 import { CastButton } from './custom/CastButton';

const playerConfig: PlayerConfiguration = {
  // Get your THEOplayer license from https://portal.theoplayer.com/
  // Without a license, only demo sources hosted on '*.theoplayer.com' domains can be played.
  license: undefined,
  hlsDateRange: true,
  libraryLocation: 'theoplayer',
  cast: {
    chromecast: {
      appID: 'CC1AD845',
    },
    strategy: 'auto',
  },
  ui: {
    language: 'en',
  },
  mediaControl: {
    mediaSessionEnabled: true,
    skipForwardInterval: 30,
    skipBackwardInterval: 10,
    convertSkipToSeek: true,
  },
  ads: {
    theoads: true,
  },
};

// Pantalla de bienvenida antes del video
function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <View style={styles.welcomeContainer}>
      <Text style={styles.logo}>Fanatiz</Text>
      <View style={{ flex: 1 }} />
      <Text style={styles.headline}>Mira en vivo el deporte{"\n"}que amas</Text>
      <Text style={styles.subhead}>
        Donde vivas o viajes. Relatos en idioma original. 100% legal y seguro.
      </Text>
      <TouchableOpacity accessibilityRole="button" style={styles.ctaButton} onPress={onStart}>
        <Text style={styles.ctaText}>Comienza ahora</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  const [player, setPlayer] = useState<THEOplayer | undefined>(undefined);
  const [welcomeVisible, setWelcomeVisible] = useState(true);

  const presentationMode = usePresentationMode(player);
  const isDarkMode = useColorScheme() === 'dark';

  // In PiP presentation mode on NewArch Android, there is an issue where SafeAreayView does not update the edges in time,
  // so explicitly disable them here.
  const edges: Edges = useMemo(() => (presentationMode === PresentationMode.pip ? [] : ['left', 'top', 'right', 'bottom']), [presentationMode]);

  const onTheoAdsEvent = (event: TheoAdsEvent) => {
    console.log(event);
    if (event.subType === TheoAdsEventType.ADD_INTERSTITIAL) {
      event.interstitial.adTagParameters['CustomKey'] = 'CustomValue';
    }
  };

  const forcePip = useCallback(() => {
    if (player) {
      try {
        player.presentationMode = PresentationMode.pip;
        console.log('[PiP] forcing PresentationMode.pip');
      } catch (e) {
        console.warn('[PiP] force error', e);
      }
    }
  }, [player]);

  const onPlayerReady = useCallback((player: THEOplayer) => {
    setPlayer(player);
    // optional debug logs
    player.addEventListener(PlayerEventType.SOURCE_CHANGE, console.log);
    player.addEventListener(PlayerEventType.LOADED_DATA, console.log);
    player.addEventListener(PlayerEventType.LOADED_METADATA, console.log);
    player.addEventListener(PlayerEventType.READYSTATE_CHANGE, console.log);
    player.addEventListener(PlayerEventType.PLAY, console.log);
    player.addEventListener(PlayerEventType.PLAYING, console.log);
    player.addEventListener(PlayerEventType.WAITING, console.log);
    player.addEventListener(PlayerEventType.PAUSE, console.log);
    player.addEventListener(PlayerEventType.SEEKING, console.log);
    player.addEventListener(PlayerEventType.SEEKED, console.log);
    player.addEventListener(PlayerEventType.ENDED, console.log);
    player.addEventListener(PlayerEventType.ERROR, console.log);
    player.addEventListener(PlayerEventType.THEOLIVE_EVENT, console.log);
    player.addEventListener(PlayerEventType.ERROR, console.log);
    player.addEventListener(PlayerEventType.THEOADS_EVENT, onTheoAdsEvent);

    // Asegurar reproducción en iOS antes de activar PiP
    player.addEventListener(PlayerEventType.LOADED_METADATA, () => {
      try {
        if (player.paused) {
          player.play();
        }
      } catch {}
    });

    // Enable Picture-in-Picture defaults
    // eslint-disable-next-line react-hooks/immutability
    player.pipConfiguration = {
      ...player.pipConfiguration,
      startsAutomatically: true,
      retainPipOnSourceChange: true,
    };

    // Log presentation mode changes (inline, fullscreen, pip)
    player.addEventListener(PlayerEventType.PRESENTATIONMODE_CHANGE, (event) => {
      try {
        console.log(
          '[PiP] presentationMode:',
          event.presentationMode,
          'previous:',
          event.previousPresentationMode,
          'context:',
          event.context?.pip,
        );
      } catch {}
    });


    // Info de versiones del SDK
    sdkVersions().then((versions) => console.log(`[theoplayer] ${JSON.stringify(versions, null, 4)}`));

    // Configuración de autoplay y fuente de ejemplo
    player.autoplay = true;
    player.source = SOURCES.find((s) => s.name === 'HLS - VOD/Thumbnails - Clear - Big Buck Bunny')?.source ?? SOURCES[0].source;

    // Audio en background y recuperación tras interrupciones
    player.backgroundAudioConfiguration = {
      enabled: true,
      shouldResumeAfterInterruption: true,
    };

    console.log('THEOplayer is ready');
  }, []);



  return (
    /**
     * The SafeAreaProvider component is a View from where insets provided by consumers are relative to.
     * This means that if this view overlaps with any system elements (status bar, notches, etc.) these values will be provided to
     * descendent consumers such as SafeAreaView.
     * {@link https://appandflow.github.io/react-native-safe-area-context/api/safe-area-provider}
     */
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: 'black' }}>
        <View style={styles.container}>
          {welcomeVisible ? (
            <WelcomeScreen onStart={() => setWelcomeVisible(false)} />
          ) : (
            <THEOplayerView config={playerConfig} onPlayerReady={onPlayerReady}>
              {/* Mantener la UI del reproductor tal como está */}
              {player !== undefined && (
                <UiContainer
                  theme={{ ...DEFAULT_THEOPLAYER_THEME }}
                  player={player}
                  behind={<CenteredDelayedActivityIndicator size={50} />}
                  top={
                    <AutoFocusGuide>
                      <ControlBar>
                        <Spacer />
                        <MediaCacheMenuButton>
                          <MediaCacheDownloadButton />
                          <MediaCachingTaskListSubMenu />
                        </MediaCacheMenuButton>
                        {/*This is a custom menu for source selection.*/}
                        <SourceMenuButton />
                        <LanguageMenuButton />
                        <SettingsMenuButton>
                          {/*Note: quality selection is not available on iOS */}
                          <QualitySubMenu />
                          <PlaybackRateSubMenu />
                          <BackgroundAudioSubMenu />
                          <PiPSubMenu />
                          <AutoPlaySubMenu />
                          {Platform.OS === 'android' && <RenderingTargetSubMenu />}
                        </SettingsMenuButton>
                      </ControlBar>
                    </AutoFocusGuide>
                  }
                  center={
                    <AutoFocusGuide>
                      <CenteredControlBar left={<SkipButton skip={-10} />} middle={<PlayButton />} right={<SkipButton skip={30} />} />
                    </AutoFocusGuide>
                  }
                  bottom={
                    <AutoFocusGuide>
                      {
                        /*Note: RNSlider is not available on tvOS */
                        !(Platform.isTV && Platform.OS === 'ios') && (
                          <ControlBar>
                            <SeekBar />
                          </ControlBar>
                        )
                      }
                      <ControlBar>
                        <MuteButton />
                        <TimeLabel showDuration={true} />
                        <Spacer />
                        <CastButton />
                        <PipButton />
                        <TouchableOpacity accessibilityRole="button" onPress={forcePip} style={styles.forceButton}>
                          <Text style={styles.forceText}>Forzar PiP</Text>
                        </TouchableOpacity>
                        <FullscreenButton />
                      </ControlBar>
                    </AutoFocusGuide>
                  }
                  adCenter={
                    <AutoFocusGuide>
                      <CenteredControlBar middle={<PlayButton />} />
                    </AutoFocusGuide>
                  }
                />
              )}
            </THEOplayerView>
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  welcomeContainer: {
    flex: 1,
    backgroundColor: 'black',
    padding: 24,
    alignItems: 'center',
  },
  logo: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '600',
  },
  headline: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 16,
  },
  subhead: {
    color: '#bfbfbf',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
  },
  ctaButton: {
    backgroundColor: '#ffc50f',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginBottom: 16,
  },
  ctaText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  forceButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#333',
    marginLeft: 8,
  },
  forceText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
