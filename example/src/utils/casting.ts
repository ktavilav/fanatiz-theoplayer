import type { THEOplayer } from 'react-native-theoplayer';
import { CastEvent, CastEventType, CastState, PlayerEventType } from 'react-native-theoplayer';
import { Platform } from 'react-native';

export type CastListeners = {
  onChromecastStateChange?: (state: CastState) => void;
  onAirplayStateChange?: (state: CastState) => void;
  onChromecastError?: (error: unknown) => void;
};

// === Chromecast ===
export function startChromecast(player: THEOplayer): void {
  try {
    player.cast.chromecast?.start();
  } catch (e) {
    console.warn('[Casting] startChromecast error', e);
  }
}

export function stopChromecast(player: THEOplayer): void {
  try {
    player.cast.chromecast?.stop();
  } catch (e) {
    console.warn('[Casting] stopChromecast error', e);
  }
}

export function joinChromecast(player: THEOplayer): void {
  try {
    player.cast.chromecast?.join();
  } catch (e) {
    console.warn('[Casting] joinChromecast error', e);
  }
}

export function leaveChromecast(player: THEOplayer): void {
  try {
    player.cast.chromecast?.leave();
  } catch (e) {
    console.warn('[Casting] leaveChromecast error', e);
  }
}

// === AirPlay ===
export function startAirPlay(player: THEOplayer): void {
  try {
    player.cast.airplay?.start();
  } catch (e) {
    console.warn('[Casting] startAirPlay error', e);
  }
}

export function stopAirPlay(player: THEOplayer): void {
  try {
    player.cast.airplay?.stop();
  } catch (e) {
    console.warn('[Casting] stopAirPlay error', e);
  }
}

// === Estado/Disponibilidad ===
export function getCastStatus(player: THEOplayer) {
  const chromecastCasting = player.cast.chromecast?.casting ?? false;
  const chromecastState = player.cast.chromecast?.state ?? CastState.unavailable;
  const airplayCasting = player.cast.airplay?.casting ?? false;
  const airplayState = player.cast.airplay?.state ?? CastState.unavailable;
  return {
    chromecast: { casting: chromecastCasting, state: chromecastState },
    airplay: { casting: airplayCasting, state: airplayState },
    casting: player.cast.casting,
  };
}

export function isChromecastAvailable(player: THEOplayer) {
  return player.cast.chromecast !== undefined && player.cast.chromecast.state !== CastState.unavailable;
}

export function isAirplayAvailable(player: THEOplayer) {
  return player.cast.airplay !== undefined && player.cast.airplay.state !== CastState.unavailable;
}

// === Suscripción a eventos ===
export function subscribeCastEvents(player: THEOplayer, listeners: CastListeners) {
  const handler = (event: CastEvent) => {
    switch (event.subType) {
      case CastEventType.CHROMECAST_STATE_CHANGE:
        listeners.onChromecastStateChange?.(event.state);
        break;
      case CastEventType.AIRPLAY_STATE_CHANGE:
        listeners.onAirplayStateChange?.(event.state);
        break;
      case CastEventType.CHROMECAST_ERROR:
        listeners.onChromecastError?.((event as any).error);
        break;
    }
  };
  player.addEventListener(PlayerEventType.CAST_EVENT, handler);
  return () => player.removeEventListener(PlayerEventType.CAST_EVENT, handler);
}

// === Funciones unificadas ===
export type CastPreference = 'auto' | 'chromecast' | 'airplay';

/**
 * Inicia casting a TV según plataforma y disponibilidad.
 * - iOS: intenta AirPlay primero (si está disponible), luego Chromecast.
 * - Android: usa Chromecast.
 */
export function castToTV(player: THEOplayer, preference: CastPreference = 'auto'): void {
  try {
    if (preference === 'chromecast') {
      startChromecast(player);
      return;
    }
    if (preference === 'airplay') {
      startAirPlay(player);
      return;
    }

    // auto
    const airplayAvail = isAirplayAvailable(player);
    const chromecastAvail = isChromecastAvailable(player);

    if (Platform.OS === 'ios') {
      if (airplayAvail) {
        startAirPlay(player);
      } else if (chromecastAvail) {
        startChromecast(player);
      } else {
        // fallback: intenta AirPlay para abrir el picker
        startAirPlay(player);
      }
    } else {
      if (chromecastAvail) {
        startChromecast(player);
      } else {
        // fallback: intenta abrir el selector de Chromecast
        startChromecast(player);
      }
    }
  } catch (e) {
    console.warn('[Casting] castToTV error', e);
  }
}

/**
 * Alterna estado de casting: si está activo, detiene; si no, inicia según preferencia.
 */
export function toggleCasting(player: THEOplayer, preference: CastPreference = 'auto'): void {
  try {
    const status = getCastStatus(player);
    if (status.casting || status.chromecast.casting || status.airplay.casting) {
      // Si cualquiera está activo, intentar detener ambos (el activo se detendrá; el otro no hará nada)
      stopChromecast(player);
      stopAirPlay(player);
    } else {
      castToTV(player, preference);
    }
  } catch (e) {
    console.warn('[Casting] toggleCasting error', e);
  }
}