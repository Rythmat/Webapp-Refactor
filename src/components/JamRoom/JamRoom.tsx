// ── Jam Room ──────────────────────────────────────────────────────────────
// Main component for a live jam session. Inspired by Chrome Music Lab's
// Shared Piano: note waterfall fills the screen, piano at the bottom,
// slim toolbar underneath.

import {
  Copy,
  LogOut,
  Drum,
  WifiOff,
  MessageSquare,
  X,
  Music,
  AlertCircle,
  ArrowLeft,
  Disc3,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArcadeGameHeader } from '@/components/Games/ArcadeGameHeader';
import { Button } from '@/components/ui/button';
import { showError } from '@/components/utils/toast';
import { Env } from '@/constants/env';
import { GameRoutes, StudioRoutes } from '@/constants/routes';
import { useAuthContext } from '@/contexts/AuthContext/hooks/useAuthContext';
import {
  saveJamSession,
  type JamSessionParticipant,
} from '@/daw/jam-import/jamSession';
import { JamChat } from './JamChat';
import { JamDrumMachine } from './JamDrumMachine';
import { JamDrumModeControl, type JamParticipant } from './JamDrumModeControl';
import { JamRoomProvider, useJamRoom } from './JamRoomProvider';
import { JamSoundPicker } from './JamSoundPicker';
import { NoteWaterfall, type WaterfallHandle } from './NoteWaterfall';
import { PianoKeyboard } from './PianoKeyboard';
import { jamRecorder } from './jamRecorder';
import { useJamRoomStore } from './jamRoomStore';
import {
  initJamSynth,
  jamProgramChange,
  getLocalChannel,
  silenceJamSynth,
} from './jamSoundFont';
import {
  JAM_PIANO_START,
  JAM_PIANO_END,
  MIDI_TO_DRUM,
  type DrumSound,
} from './types';
import { useJamAudio } from './useJamAudio';
import { useJamKeyboard } from './useJamKeyboard';
import { useJamMidi } from './useJamMidi';

const PARTYKIT_HOST =
  Env.get('VITE_PARTYKIT_HOST', { nullable: true }) ?? 'localhost:1999';

/** Check if a PartyKit jam room has an active host. */
async function checkRoomExists(roomId: string): Promise<boolean> {
  try {
    const protocol = PARTYKIT_HOST.startsWith('localhost') ? 'http' : 'https';
    const res = await fetch(
      `${protocol}://${PARTYKIT_HOST}/parties/main/jam-${roomId}`,
      { signal: AbortSignal.timeout(3000) },
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { active?: boolean };
    return data.active === true;
  } catch {
    return false;
  }
}

const DRUM_GLOW_INTENSITY: Record<DrumSound, number> = {
  kick: 0.8,
  snare: 0.8,
  rim: 0.45,
  hihat: 0,
};

// ── Inner component (needs JamRoomProvider context) ─────────────────────

function JamRoomInner() {
  const navigate = useNavigate();
  const location = useLocation();
  const { roomId: paramRoomId } = useParams<{ roomId: string }>();
  const {
    isConnected,
    roomId,
    roomCode,
    roomError,
    joinRoomByCode,
    joinRoom,
    leaveRoom,
    localColor,
    setLocalInstrument,
    remotePlayers,
    onNoteMessage,
    latencyMs,
    isHost,
    sendStudioInvite,
  } = useJamRoom();
  const { appUser, userId } = useAuthContext();
  const localInstrument = useJamRoomStore((s) => s.localInstrument);
  const localGmProgram = useJamRoomStore((s) => s.localGmProgram);
  const studioInvite = useJamRoomStore((s) => s.studioInvite);

  const localPlayer = useMemo(
    () => ({
      avatarUrl: appUser?.avatarUrl ?? '',
      color: localColor,
      userName: appUser?.nickname ?? appUser?.fullName ?? 'You',
    }),
    [appUser, localColor],
  );

  // Everyone in the room (local + remote) — for the "Designate Drummer" picker.
  const participants = useMemo<JamParticipant[]>(
    () => [
      { userId: userId ?? '', userName: localPlayer.userName, isLocal: true },
      ...remotePlayers.map((p) => ({
        userId: p.userId,
        userName: p.userName,
        isLocal: false,
      })),
    ],
    [userId, localPlayer.userName, remotePlayers],
  );

  const waterfallRef = useRef<WaterfallHandle>(null);
  const [showChat, setShowChat] = useState(false);
  const [copied, setCopied] = useState(false);
  const [roomNotFound, setRoomNotFound] = useState(false);
  const [validating, setValidating] = useState(false);
  // Host-only: confirm how to leave for the Studio (invite the room, or solo).
  const [showBringModal, setShowBringModal] = useState(false);

  // Navigate back to lobby on room error (room doesn't exist / host left)
  useEffect(() => {
    if (roomError) {
      leaveRoom();
      navigate(GameRoutes.jamLobby(), {
        state: { error: roomError },
      });
    }
  }, [roomError, leaveRoom, navigate]);

  // Initialize SoundFont engine + join room on mount
  useEffect(() => {
    initJamSynth()
      .then(() => {
        // A previously played game (e.g. Constellations) may have left the
        // shared synth's local channel on its own program. Reset it to the
        // instrument shown in the picker so the sound matches the label.
        jamProgramChange(
          getLocalChannel(),
          useJamRoomStore.getState().localGmProgram,
        );
      })
      .catch((err) => console.warn('[JamRoom] SoundFont init failed:', err));
    return () => {
      silenceJamSynth();
    };
  }, []);

  // Validate room existence before connecting.
  // Only the "Create Jam Room" button sets `created: true` in navigation state,
  // which allows creating a new room. All other access must join an existing room.
  useEffect(() => {
    if (!paramRoomId || roomId) return;

    const state = location.state as { role?: string; created?: boolean } | null;

    if (state?.role === 'owner' && state?.created) {
      // Creator — connect as owner (registers as host in PartyKit)
      // Clear the state so a page refresh doesn't re-create
      window.history.replaceState({}, '');
      joinRoom(paramRoomId, 'owner');
      return;
    }

    // Everyone else — validate that the room exists first
    let cancelled = false;
    setValidating(true);
    checkRoomExists(paramRoomId).then((exists) => {
      if (cancelled) return;
      setValidating(false);
      if (exists) {
        joinRoomByCode(paramRoomId);
      } else {
        setRoomNotFound(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [paramRoomId, roomId, location.state, joinRoom, joinRoomByCode]);

  // Audio engine for remote notes
  useJamAudio();

  // ── Waterfall feed ──────────────────────────────────────────────────

  // Local note callback — feeds both keyboard/mouse/MIDI input to the waterfall
  const onLocalNote = useCallback(
    (midi: number, action: 'on' | 'off') => {
      if (action === 'on') waterfallRef.current?.noteOn(midi, localColor);
      else waterfallRef.current?.noteOff(midi);
    },
    [localColor],
  );

  // ── Drum effects on waterfall ───────────────────────────────────────
  const flashTimer = useRef<number>();

  const triggerDrumEffect = useCallback((sound: DrumSound) => {
    if (sound === 'hihat') {
      waterfallRef.current?.spawnParticles();
    } else if (sound === 'snare') {
      waterfallRef.current?.spawnShatter();
    } else {
      clearTimeout(flashTimer.current);
      waterfallRef.current?.setDrumFlash(DRUM_GLOW_INTENSITY[sound]);
      flashTimer.current = window.setTimeout(() => {
        waterfallRef.current?.setDrumFlash(0);
      }, 200);
    }
  }, []);

  // Local drum hit → waterfall glow or particles
  const onLocalDrumHit = useCallback(
    (sound: DrumSound) => {
      triggerDrumEffect(sound);
    },
    [triggerDrumEffect],
  );

  // Sync waterfall gradient speed to sequencer BPM, and remember the tempo so
  // a recorded jam maps onto the studio timeline correctly.
  const onBpmChange = useCallback((bpm: number) => {
    waterfallRef.current?.setBpm(bpm);
    useJamRoomStore.getState().setLocalBpm(bpm);
  }, []);

  // Remote notes → waterfall + drum effects
  useEffect(() => {
    return onNoteMessage((msg) => {
      if (msg.instrument === 'drums') {
        // Skip local user's echoed drum messages (already handled by onLocalDrumHit)
        if (msg.userId === userId) return;
        if (msg.action === 'on') {
          const sound = MIDI_TO_DRUM[msg.midi];
          if (sound) triggerDrumEffect(sound);
        }
        return;
      }
      if (msg.instrument !== 'piano') return;
      if (msg.action === 'on')
        waterfallRef.current?.noteOn(msg.midi, msg.color);
      else waterfallRef.current?.noteOff(msg.midi);
    });
  }, [onNoteMessage, triggerDrumEffect, userId]);

  // Keyboard + MIDI input (pass onLocalNote for waterfall)
  useJamKeyboard(localInstrument, isConnected, onLocalNote);
  useJamMidi(localInstrument, isConnected, onLocalNote);

  // ── Actions ─────────────────────────────────────────────────────────

  const handleLeave = () => {
    leaveRoom();
    navigate(GameRoutes.jamLobby());
  };

  // Snapshot the local jam recording to localStorage so the studio can import
  // it on arrival (one MIDI track per participant, via ?jam=1).
  const saveRecording = useCallback(() => {
    const participants: JamSessionParticipant[] = [
      {
        userId: userId ?? '',
        userName: localPlayer.userName,
        color: localColor,
      },
      ...remotePlayers.map((p) => ({
        userId: p.userId,
        userName: p.userName,
        color: p.color,
      })),
    ];
    const session = jamRecorder.finalize({
      roomId,
      bpm: useJamRoomStore.getState().localBpm,
      localUserId: userId ?? '',
      participants,
    });
    saveJamSession(session);
  }, [userId, localPlayer.userName, localColor, remotePlayers, roomId]);

  // "Bring to Studio": the host is offered a choice (invite the room or go
  // solo); everyone else just takes their own recording to a solo studio.
  const handleBringToStudio = () => {
    if (!jamRecorder.hasRecording()) {
      showError('Play some notes first, then bring the jam into the studio.');
      return;
    }
    if (isHost) {
      setShowBringModal(true);
      return;
    }
    saveRecording();
    navigate(`${StudioRoutes.editor.definition}?jam=1`);
  };

  // Host → "Go Solo": local studio with the jam imported. Leaving closes the
  // room, kicking the other players back to the lobby as usual.
  const handleGoSolo = () => {
    saveRecording();
    navigate(`${StudioRoutes.editor.definition}?jam=1`);
  };

  // Host → "Invite Users": create a collaborative studio session, tell the room
  // its code, then open the studio as the room owner with the jam imported.
  const handleInviteUsers = () => {
    const studioCode = crypto.randomUUID().slice(0, 8);
    sendStudioInvite(studioCode);
    saveRecording();
    navigate(
      `${StudioRoutes.editor.definition}?jam=1&collab=${studioCode}&host=1`,
    );
  };

  // Invited player → "Join Studio": join the host's collaborative session.
  const handleJoinStudio = () => {
    if (!studioInvite) return;
    const code = studioInvite.roomCode;
    leaveRoom();
    navigate(`${StudioRoutes.editor.definition}?collab=${code}`);
  };

  // Invited player → "Don't Join": leave the (now-closed) room for the lobby.
  const handleDeclineStudio = () => {
    leaveRoom();
    navigate(GameRoutes.jamLobby());
  };

  const shareCode = roomCode ?? paramRoomId ?? '';

  const copyRoomCode = () => {
    if (shareCode) {
      navigator.clipboard.writeText(shareCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleSoundChange = (program: number) => {
    useJamRoomStore.getState().setLocalGmProgram(program);
    jamProgramChange(getLocalChannel(), program);
    // Switch to melodic mode when selecting a sound
    if (localInstrument === 'drums') {
      setLocalInstrument('piano');
    }
  };

  // ── Render ──────────────────────────────────────────────────────────

  // Room not found screen
  // Every screen wears the arcade's shared bar, with "Back to Arcade" where
  // every other game has it (leaving unmounts the provider, which closes the
  // room as Leave does).
  if (roomNotFound) {
    return (
      <div
        className="flex flex-col h-full overflow-hidden"
        style={{ backgroundColor: '#0a0a0c' }}
      >
        <ArcadeGameHeader title="Jam Room" />
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <AlertCircle size={48} className="text-red-400" />
            <h2 className="text-2xl font-semibold text-white">
              Room not found
            </h2>
            <p className="text-sm text-zinc-500 max-w-xs">
              This room doesn't exist or has been closed. Rooms are only
              available while the host is connected.
            </p>
          </div>
          <Button
            onClick={() => navigate(GameRoutes.jamLobby())}
            variant="outline"
            className="gap-2"
          >
            <ArrowLeft size={14} />
            Back to Lobby
          </Button>
        </div>
      </div>
    );
  }

  // Validating room screen
  if (validating) {
    return (
      <div
        className="flex flex-col h-full overflow-hidden"
        style={{ backgroundColor: '#0a0a0c' }}
      >
        <ArcadeGameHeader title="Jam Room" />
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center gap-3">
          <div className="w-5 h-5 border-2 border-zinc-600 border-t-purple-400 rounded-full animate-spin" />
          <span className="text-sm text-zinc-500">Checking room...</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex flex-col h-full overflow-hidden"
      style={{ backgroundColor: '#0a0a0c' }}
    >
      <ArcadeGameHeader title="Jam Room" />

      {/* Host: choose how to leave for the Studio */}
      {showBringModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div
            className="relative w-full max-w-sm rounded-xl border border-zinc-800 p-5 shadow-2xl"
            style={{ backgroundColor: '#141416' }}
          >
            <button
              onClick={() => setShowBringModal(false)}
              className="absolute top-3 right-3 text-zinc-500 hover:text-white transition-colors"
              title="Cancel"
            >
              <X size={16} />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <Disc3 size={18} className="text-purple-400" />
              <h2 className="text-sm font-semibold text-white">
                Bring the Jam to the Studio
              </h2>
            </div>
            <p className="text-[13px] leading-relaxed text-zinc-400 mb-5">
              Leaving this Jam Room session will close the room for all other
              users. Would you like to invite them to the Studio, or go to the
              Studio solo?
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={handleInviteUsers}
                className="flex-1 px-3 py-2 rounded-lg text-[12px] font-medium text-white bg-purple-600 hover:bg-purple-500 transition-colors"
              >
                Invite Users
              </button>
              <button
                onClick={handleGoSolo}
                className="flex-1 px-3 py-2 rounded-lg text-[12px] font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 transition-colors"
              >
                Go Solo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invited player: the host moved the jam into the Studio */}
      {studioInvite && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div
            className="w-full max-w-sm rounded-xl border border-zinc-800 p-5 shadow-2xl"
            style={{ backgroundColor: '#141416' }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Disc3 size={18} className="text-purple-400" />
              <h2 className="text-sm font-semibold text-white">
                Jam moved to the Studio
              </h2>
            </div>
            <p className="text-[13px] leading-relaxed text-zinc-400 mb-3">
              The host brought the Jam into the Studio. Would you like to join?
            </p>
            <div className="flex items-center justify-center gap-2 mb-5">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
                Room code
              </span>
              <span className="px-2 py-0.5 rounded bg-zinc-800 text-[12px] tracking-wider text-zinc-200">
                {studioInvite.roomCode}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleJoinStudio}
                className="flex-1 px-3 py-2 rounded-lg text-[12px] font-medium text-white bg-purple-600 hover:bg-purple-500 transition-colors"
              >
                Join Studio
              </button>
              <button
                onClick={handleDeclineStudio}
                className="flex-1 px-3 py-2 rounded-lg text-[12px] font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 transition-colors"
              >
                Don't Join
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Waterfall — fills all remaining space */}
      <div className="flex-1 relative min-h-0">
        <NoteWaterfall
          ref={waterfallRef}
          startMidi={JAM_PIANO_START}
          endMidi={JAM_PIANO_END}
        />

        {/* Chat drawer (right side, toggled) */}
        {showChat && (
          <div
            className="absolute top-0 right-0 bottom-0 w-72 z-10 border-l border-zinc-800"
            style={{
              backgroundColor: '#0f0f11ee',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">
                Chat
              </span>
              <button
                onClick={() => setShowChat(false)}
                className="text-zinc-500 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            </div>
            <div className="h-[calc(100%-36px)]">
              <JamChat />
            </div>
          </div>
        )}
      </div>

      {/* Piano keyboard — full width */}
      <div style={{ backgroundColor: '#111113' }}>
        <PianoKeyboard
          isLocalInstrument={localInstrument === 'piano'}
          onLocalNote={onLocalNote}
          remotePlayers={remotePlayers}
          localPlayer={localPlayer}
        />
      </div>

      {/* Drum machine — always visible below piano */}
      <div
        className="shrink-0 border-t border-zinc-800"
        style={{ backgroundColor: '#0d0d0f' }}
      >
        <JamDrumMachine
          isLocalInstrument={localInstrument === 'drums'}
          onLocalDrumHit={onLocalDrumHit}
          onBpmChange={onBpmChange}
        />
      </div>

      {/* Slim bottom toolbar */}
      <div
        className="flex items-center justify-between px-4 shrink-0"
        style={{
          height: 44,
          backgroundColor: '#111113',
          borderTop: '1px solid #1e1e22',
        }}
      >
        {/* Left: status + room code */}
        <div className="flex items-center gap-3">
          {/* Connection badge — pill style */}
          {isConnected ? (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-emerald-900/50 text-emerald-400 border border-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live
            </span>
          ) : (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-red-900/50 text-red-400 border border-red-800">
              <WifiOff size={10} />
              Offline
            </span>
          )}

          {/* Player avatar row */}
          <div className="flex items-center -space-x-1">
            {/* Local player */}
            <div
              className="w-5 h-5 rounded-full border-2 overflow-hidden flex items-center justify-center shrink-0"
              style={{ borderColor: localColor, backgroundColor: '#222' }}
              title={localPlayer.userName}
            >
              {localPlayer.avatarUrl ? (
                <img
                  src={localPlayer.avatarUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <span
                  className="text-[8px] font-bold"
                  style={{ color: localColor }}
                >
                  {localPlayer.userName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            {/* Remote players */}
            {remotePlayers.map((p) => (
              <div
                key={p.userId}
                className="w-5 h-5 rounded-full border-2 overflow-hidden flex items-center justify-center shrink-0"
                style={{ borderColor: p.color, backgroundColor: '#222' }}
                title={p.userName}
              >
                {p.avatarUrl ? (
                  <img
                    src={p.avatarUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span
                    className="text-[8px] font-bold"
                    style={{ color: p.color }}
                  >
                    {p.userName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Latency */}
          {latencyMs > 0 && (
            <span className="inline-block min-w-[5.5ch] text-right text-[10px] text-zinc-600 tabular-nums">
              {latencyMs}ms
            </span>
          )}

          {/* Room code + copy */}
          <button
            onClick={copyRoomCode}
            className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] tracking-wider text-zinc-500 hover:text-zinc-300 bg-zinc-800/50 hover:bg-zinc-800 transition-colors"
          >
            <Copy size={8} />
            {copied ? 'Copied!' : shareCode}
          </button>
        </div>

        {/* Center: instrument selector */}
        <div className="flex items-center gap-1.5">
          {/* Sound picker (melodic instruments) */}
          <button
            onClick={() => {
              setLocalInstrument('piano');
            }}
            className={`flex items-center gap-1 p-1.5 rounded transition-colors ${
              localInstrument === 'piano'
                ? 'text-white bg-zinc-700'
                : 'text-zinc-500 hover:text-white'
            }`}
            title="Melodic mode"
          >
            <Music size={12} />
          </button>

          <JamSoundPicker
            currentProgram={localGmProgram}
            onSelect={handleSoundChange}
          />

          <button
            onClick={() => {
              setLocalInstrument('drums');
            }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
              localInstrument === 'drums'
                ? 'bg-white text-black'
                : 'text-zinc-500 hover:text-white bg-zinc-800/50'
            }`}
          >
            <Drum size={11} />
            Drums
          </button>

          {/* Shared drum pattern: host controls who can edit; others see status */}
          <JamDrumModeControl participants={participants} />
        </div>

        {/* Right: toggles + leave */}
        <div className="flex items-center gap-2">
          {/* Chat toggle */}
          <button
            onClick={() => setShowChat((v) => !v)}
            className={`p-1.5 rounded transition-colors ${
              showChat
                ? 'text-white bg-zinc-700'
                : 'text-zinc-500 hover:text-white'
            }`}
            title="Toggle chat"
          >
            <MessageSquare size={14} />
          </button>

          {/* Bring the recorded jam into the studio */}
          <button
            onClick={handleBringToStudio}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium text-purple-300 hover:text-white bg-purple-900/40 hover:bg-purple-800/60 transition-colors"
            title="Save this jam and open it in the studio as MIDI tracks"
          >
            <Disc3 size={12} />
            Bring to Studio
          </button>

          {/* Leave */}
          <button
            onClick={handleLeave}
            className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <LogOut size={12} />
            Leave
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Wrapper with Provider ──────────────────────────────────────────────

export default function JamRoom() {
  return (
    <JamRoomProvider>
      <JamRoomInner />
    </JamRoomProvider>
  );
}
