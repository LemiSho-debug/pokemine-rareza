import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Pickaxe,
  Volume2,
  VolumeX,
  Users,
  Play,
  RotateCcw,
  Trophy,
  Clock,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Bot,
  Send
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN Y CONSTANTES DEL JUEGO
// ============================================================================

const AVATAR_COLORS = [
  { id: 'red', hex: '#ef4444', label: 'Rojo' },
  { id: 'orange', hex: '#f97316', label: 'Naranja' },
  { id: 'pink', hex: '#ec4899', label: 'Rosa' },
  { id: 'emerald', hex: '#10b981', label: 'Verde' },
  { id: 'purple', hex: '#a855f7', label: 'Morado' },
  { id: 'cyan', hex: '#06b6d4', label: 'Cian' }
];

const PROMPTS = [
  { id: 'paldea', text: 'Un Pokémon de la región de Paldea', spoilerTokens: ['paldea', 'paldean'] },
  { id: 'alola', text: 'Un Pokémon de la región de Alola', spoilerTokens: ['alola', 'alolan'] },
  { id: 'galar', text: 'Un Pokémon de la región de Galar', spoilerTokens: ['galar', 'galarian'] },
  { id: 'hisui', text: 'Un Pokémon de la región de Hisui', spoilerTokens: ['hisui', 'hisuian'] },
  { id: 'mega', text: 'Un Pokémon con Megaevolución', spoilerTokens: ['mega'] },
  { id: 'fire', text: 'Un Pokémon de tipo Fuego', spoilerTokens: ['fire', 'fuego'] },
  { id: 'water', text: 'Un Pokémon de tipo Agua', spoilerTokens: ['water', 'agua'] },
  { id: 'ghost', text: 'Un Pokémon de tipo Fantasma', spoilerTokens: ['ghost', 'fantasma'] },
  { id: 'dragon', text: 'Un Pokémon de tipo Dragón', spoilerTokens: ['dragon'] },
  { id: 'bug', text: 'Un Pokémon de tipo Bicho', spoilerTokens: ['bug', 'bicho'] },
  { id: 'kanto', text: 'Un Pokémon clásico de Kanto', spoilerTokens: ['kanto'] },
  { id: 'starter', text: 'Un Pokémon inicial de cualquier región', spoilerTokens: [] },
  { id: 'fossil', text: 'Un Pokémon fósil o prehistórico', spoilerTokens: [] },
  { id: 'shiny', text: 'Un Pokémon que sea famoso por su color oscuro o negro', spoilerTokens: [] }
];

// Capas geológicas según la profundidad (bloques totales cavados)
const GEOLOGY_LAYERS = [
  { min: 0, name: 'TIERRA', bg: 'from-amber-900 via-amber-800 to-stone-800', border: 'border-amber-700', badge: 'bg-amber-900/90 text-amber-200' },
  { min: 15, name: 'ROCA', bg: 'from-stone-700 via-stone-600 to-stone-800', border: 'border-stone-500', badge: 'bg-stone-800/90 text-stone-200' },
  { min: 35, name: 'PIZARRA', bg: 'from-slate-800 via-slate-700 to-slate-900', border: 'border-slate-500', badge: 'bg-slate-900/90 text-slate-200' },
  { min: 60, name: 'OBSIDIANA', bg: 'from-purple-950 via-indigo-950 to-stone-950', border: 'border-purple-700', badge: 'bg-purple-950/90 text-purple-200' },
  { min: 90, name: 'MAGMA', bg: 'from-red-950 via-orange-950 to-stone-950', border: 'border-orange-600', badge: 'bg-red-950/90 text-orange-200' }
];

function getLayerByDepth(depth) {
  let current = GEOLOGY_LAYERS[0];
  for (const layer of GEOLOGY_LAYERS) {
    if (depth >= layer.min) current = layer;
  }
  return current;
}

// ============================================================================
// UTILIDADES: NORMALIZACIÓN, LEVENSHTEIN Y RAREZA
// ============================================================================

function normalizeText(str = '') {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim();
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function findClosestPokemon(input, pokemonList) {
  const norm = normalizeText(input);
  if (!norm || !pokemonList.length) return null;

  // Coincidencia exacta
  const exact = pokemonList.find((p) => normalizeText(p.name) === norm);
  if (exact) return exact;

  // Búsqueda por distancia de Levenshtein (tolerancia a errores tipográficos)
  let best = null;
  let bestDist = Infinity;
  for (const p of pokemonList) {
    const pNorm = normalizeText(p.name);
    const dist = levenshtein(norm, pNorm);
    const maxAllowed = pNorm.length <= 5 ? 1 : pNorm.length <= 8 ? 2 : 3;
    if (dist <= maxAllowed && dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  return best;
}

// Calcula cuántos bloques se cavan según el nombre (determinístico y equilibrado)
function computeDigBlocks(pokemonName) {
  if (!pokemonName) return 0;
  const popular = ['pikachu', 'charizard', 'charmander', 'bulbasaur', 'squirtle', 'eevee', 'mewtwo', 'lucario', 'gengar', 'greninja'];
  const norm = normalizeText(pokemonName);
  if (popular.includes(norm)) return 3 + (norm.length % 3); // Pokémon muy famosos cavan menos

  let hash = 0;
  for (let i = 0; i < norm.length; i++) {
    hash = (hash * 31 + norm.charCodeAt(i)) % 97;
  }
  return 6 + (hash % 15); // Entre 6 y 20 bloques para Pokémon más raros
}

function formatDisplayName(name) {
  if (!name) return '';
  return name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export default function App() {
  // ---- Estado de Audio (/musica.mp3) ----
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.35);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio('/musica.mp3');
    audio.loop = true;
    audio.volume = musicVolume;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = musicVolume;
    }
  }, [musicVolume]);

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (musicEnabled) {
      audio.pause();
      setMusicEnabled(false);
    } else {
      try {
        await audio.play();
        setMusicEnabled(true);
      } catch (err) {
        console.warn('No se pudo reproducir /musica.mp3:', err);
      }
    }
  };

  // ---- Estado de Datos PokéAPI ----
  const [pokemonList, setPokemonList] = useState([]);
  const [loadingApi, setLoadingApi] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('https://pokeapi.co/api/v2/pokemon?limit=1351')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const list = (data.results || []).map((item, idx) => ({
          id: idx + 1,
          name: item.name
        }));
        setPokemonList(list);
        setLoadingApi(false);
      })
      .catch(() => {
        if (!active) return;
        setPokemonList([
          { id: 1, name: 'bulbasaur' },
          { id: 4, name: 'charmander' },
          { id: 7, name: 'squirtle' },
          { id: 25, name: 'pikachu' },
          { id: 94, name: 'gengar' },
          { id: 133, name: 'eevee' },
          { id: 150, name: 'mewtwo' },
          { id: 448, name: 'lucario' },
          { id: 658, name: 'greninja' },
          { id: 906, name: 'sprigatito' }
        ]);
        setLoadingApi(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // ---- Estado de Navegación y Sala ----
  const [screen, setScreen] = useState('home'); // 'home' | 'lobby' | 'playing' | 'revealing' | 'results'
  const [playerName, setPlayerName] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0].hex);
  const [joinCode, setJoinCode] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [botCount, setBotCount] = useState(1);
  const [totalRounds, setTotalRounds] = useState(5);
  const [roundDuration, setRoundDuration] = useState(30);
  const [customLobbyPrompt, setCustomLobbyPrompt] = useState('');
  const [isHost, setIsHost] = useState(true);

  // ---- Estado de Partida ----
  const [players, setPlayers] = useState([]);
  const [round, setRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(30);
  const [usedPromptIds, setUsedPromptIds] = useState([]);
  const [currentPrompt, setCurrentPrompt] = useState(PROMPTS[0]);
  const [answerInput, setAnswerInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [digAnimationKey, setDigAnimationKey] = useState(0);

  const searchRef = useRef(null);
  const myPlayer = players.find((p) => !p.isBot) || players[0];

  // Sugerencias inteligentes sin spoilers de la consigna
  const suggestions = useMemo(() => {
    const q = normalizeText(answerInput);
    if (!q || q.length < 2 || !pokemonList.length) return [];

    const spoilerTokens = (currentPrompt?.spoilerTokens || []).map(normalizeText);
    return pokemonList
      .filter((p) => {
        const pNorm = normalizeText(p.name);
        if (!pNorm.includes(q)) return false;
        // Evita recomendar Pokémon cuyo nombre contiene la pista directa (ej. "-paldea")
        const hasSpoiler = spoilerTokens.some((token) => token && pNorm.includes(token));
        if (hasSpoiler) return false;
        return true;
      })
      .slice(0, 6);
  }, [answerInput, pokemonList, currentPrompt]);

  // Cierra el menú de sugerencias al hacer clic afuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Temporizador de ronda
  useEffect(() => {
    if (screen !== 'playing') return;
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [screen, timeLeft]);

  // Los bots responden automáticamente durante la ronda
  useEffect(() => {
    if (screen !== 'playing' || !pokemonList.length) return;
    const pendingBots = players.filter((p) => p.isBot && !p.lockedAnswer);
    if (!pendingBots.length) return;

    const timers = pendingBots.map((bot) => {
      const delay = 1500 + Math.random() * 5000;
      return setTimeout(() => {
        setPlayers((prev) =>
          prev.map((p) => {
            if (p.id !== bot.id || p.lockedAnswer) return p;
            const pick = pokemonList[Math.floor(Math.random() * Math.min(pokemonList.length, 600))];
            return {
              ...p,
              lockedAnswer: pick.name,
              matchedDisplay: formatDisplayName(pick.name)
            };
          })
        );
      }, delay);
    });

    return () => timers.forEach(clearTimeout);
  }, [screen, round, pokemonList]);

  // ---- Acciones de Sala ----
  const createRoom = (withBots = false) => {
    const name = playerName.trim() || 'Minero';
    const code = generateRoomCode();
    const human = {
      id: 'me',
      name,
      color: selectedColor,
      isBot: false,
      depth: 0,
      lastGain: 0,
      lockedAnswer: '',
      matchedDisplay: ''
    };

    const bots = [];
    const numBots = withBots ? botCount : 0;
    const botNames = ['BrockBot', 'MistyBot', 'CinthiaBot', 'RedBot', 'NBot'];
    for (let i = 0; i < numBots; i++) {
      bots.push({
        id: `bot-${i + 1}`,
        name: botNames[i % botNames.length],
        color: AVATAR_COLORS[(i + 2) % AVATAR_COLORS.length].hex,
        isBot: true,
        depth: 0,
        lastGain: 0,
        lockedAnswer: '',
        matchedDisplay: ''
      });
    }

    setRoomCode(code);
    setIsHost(true);
    setPlayers([human, ...bots]);
    setRound(1);
    setUsedPromptIds([]);
    if (withBots) {
      startRound(1, [], [human, ...bots]);
    } else {
      setScreen('lobby');
    }
  };

  const handleJoinRoom = () => {
    if (!joinCode.trim()) {
      setFeedback('Ingresa un código de sala válido.');
      return;
    }
    setFeedback('');
    const name = playerName.trim() || 'Invitado';
    setRoomCode(joinCode.trim().toUpperCase());
    setIsHost(true);
    setPlayers([
      {
        id: 'me',
        name,
        color: selectedColor,
        isBot: false,
        depth: 0,
        lastGain: 0,
        lockedAnswer: '',
        matchedDisplay: ''
      }
    ]);
    setScreen('lobby');
  };

  const pickPrompt = (usedIds) => {
    if (customLobbyPrompt.trim()) {
      return { id: 'custom-lobby', text: customLobbyPrompt.trim(), spoilerTokens: [] };
    }
    const available = PROMPTS.filter((p) => !usedIds.includes(p.id));
    const pool = available.length ? available : PROMPTS;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const startRound = (nextRound, usedIds, currentPlayers = players) => {
    const prompt = pickPrompt(usedIds);
    setCurrentPrompt(prompt);
    setUsedPromptIds([...usedIds, prompt.id]);
    setRound(nextRound);
    setTimeLeft(roundDuration);
    setAnswerInput('');
    setShowSuggestions(false);
    setFeedback('');
    setPlayers(
      currentPlayers.map((p) => ({
        ...p,
        lockedAnswer: '',
        matchedDisplay: '',
        lastGain: 0
      }))
    );
    setScreen('playing');
  };

  const handleLockAnswer = () => {
    if (!myPlayer || myPlayer.lockedAnswer) return;
    const raw = answerInput.trim();
    if (!raw) {
      setFeedback('Escribe el nombre de un Pokémon primero.');
      return;
    }

    const match = findClosestPokemon(raw, pokemonList);
    if (!match) {
      setFeedback(`No reconocimos "${raw}". Revisa la ortografía.`);
      return;
    }

    const display = formatDisplayName(match.name);
    const wasTypo = normalizeText(raw) !== normalizeText(match.name);

    setFeedback(
      wasTypo
        ? `¡Aceptado por parecido! "${raw}" → ${display}`
        : `¡Respuesta bloqueada: ${display}!`
    );
    setShowSuggestions(false);

    setPlayers((prev) =>
      prev.map((p) =>
        p.id === myPlayer.id
          ? { ...p, lockedAnswer: match.name, matchedDisplay: display }
          : p
      )
    );
  };

  const allAnswered = players.length > 0 && players.every((p) => Boolean(p.lockedAnswer));
  const canReveal = allAnswered || timeLeft <= 0;

  const handleRevealAndDig = () => {
    if (!canReveal) return;
    setDigAnimationKey((k) => k + 1);
    setPlayers((prev) =>
      prev.map((p) => {
        const gain = p.lockedAnswer ? computeDigBlocks(p.lockedAnswer) : 0;
        return {
          ...p,
          lastGain: gain,
          depth: p.depth + gain
        };
      })
    );
    setScreen('revealing');
  };

  const handleNextStep = () => {
    if (round >= totalRounds) {
      setScreen('results');
    } else {
      startRound(round + 1, usedPromptIds);
    }
  };

  const handleReturnToLobby = () => {
    setRound(1);
    setUsedPromptIds([]);
    setAnswerInput('');
    setFeedback('');
    setPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        depth: 0,
        lastGain: 0,
        lockedAnswer: '',
        matchedDisplay: ''
      }))
    );
    setScreen('lobby');
  };

  const sortedPlayers = [...players].sort((a, b) => b.depth - a.depth);
  const maxDepth = Math.max(10, ...players.map((p) => p.depth));

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative overflow-x-hidden">
      {/* Control flotante de música (/musica.mp3) */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2.5 rounded-xl border border-stone-700 bg-stone-900/90 px-3 py-2 shadow-lg backdrop-blur">
        <button
          onClick={toggleMusic}
          title={musicEnabled ? 'Silenciar música' : 'Activar música'}
          className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-400 transition-colors cursor-pointer"
        >
          {musicEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline">{musicEnabled ? 'ON' : 'OFF'}</span>
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={musicVolume}
          onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
          aria-label="Volumen de la música"
          className="w-20 accent-amber-500 cursor-pointer"
        />
        <span className="w-8 text-right text-[11px] text-stone-400">
          {Math.round(musicVolume * 100)}%
        </span>
      </div>

      {/* ================================================================= */}
      {/* PANTALLA DE INICIO                                                */}
      {/* ================================================================= */}
      {screen === 'home' && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-stone-700 bg-stone-900/95 p-6 shadow-2xl space-y-5">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-900/60 border border-purple-500/40 px-3 py-1 text-[11px] font-bold tracking-wider text-purple-200 uppercase">
                <Pickaxe className="w-3.5 h-3.5" />
                PokéAPI Live • 1–6 Jugadores
              </div>
              <h1 className="text-3xl font-extrabold text-amber-400 tracking-tight">
                PokéMine Rareza
              </h1>
              <p className="text-xs text-stone-400">
                Nombra el Pokémon más raro según la consigna. Cuanto menos popular, ¡más bloques cavas!
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-300">
                Tu Nombre de Minero
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Ej. AshKetchum"
                className="w-full rounded-lg border border-stone-700 bg-stone-950 px-3 py-2.5 text-sm text-white placeholder-stone-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-300">
                Color de Avatar
              </label>
              <div className="flex gap-2">
                {AVATAR_COLORS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedColor(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-9 h-9 rounded-lg border-2 transition-transform cursor-pointer ${
                      selectedColor === c.hex
                        ? 'border-white scale-110 shadow-md'
                        : 'border-stone-800 opacity-75 hover:opacity-100'
                    }`}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            <button
              onClick={() => createRoom(false)}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-sm font-extrabold text-white tracking-wide shadow-lg transition-colors cursor-pointer"
            >
              + CREAR SALA
            </button>

            <div className="flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="CÓDIGO"
                maxLength={6}
                className="flex-1 rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 text-center text-sm font-bold tracking-widest text-amber-300 placeholder-stone-600 focus:border-sky-500 focus:outline-none"
              />
              <button
                onClick={handleJoinRoom}
                className="rounded-lg bg-sky-600 hover:bg-sky-500 px-5 py-2 text-xs font-extrabold text-white transition-colors cursor-pointer"
              >
                UNIRSE
              </button>
            </div>

            {feedback && (
              <p className="text-center text-xs text-red-400 font-medium">{feedback}</p>
            )}

            <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-3 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-stone-300">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Bot className="w-4 h-4 text-purple-400" />
                  Probar con Bots
                </span>
                <select
                  value={botCount}
                  onChange={(e) => setBotCount(Number(e.target.value))}
                  className="rounded bg-stone-900 border border-stone-700 px-2 py-1 text-xs text-stone-200"
                >
                  <option value={1}>1 bot (2 jugadores)</option>
                  <option value={2}>2 bots (3 jugadores)</option>
                  <option value={3}>3 bots (4 jugadores)</option>
                </select>
              </div>
              <button
                onClick={() => createRoom(true)}
                className="w-full rounded-lg bg-purple-600 hover:bg-purple-500 py-2.5 text-xs font-extrabold text-white transition-colors cursor-pointer"
              >
                JUGAR CON BOTS
              </button>
            </div>

            <p className="text-center text-[11px] text-emerald-400">
              {loadingApi
                ? 'Cargando PokéAPI...'
                : `✓ ${pokemonList.length} Pokémon listos desde PokéAPI`}
            </p>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SALA DE ESPERA (LOBBY)                                            */}
      {/* ================================================================= */}
      {screen === 'lobby' && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl border-2 border-stone-700 bg-stone-900 p-6 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-amber-400 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Sala de Espera
                </h2>
                <p className="text-xs text-stone-400">
                  Prepara las rondas antes de comenzar a cavar.
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-center">
                <p className="text-[10px] uppercase tracking-widest text-amber-300">Código</p>
                <p className="text-lg font-extrabold tracking-widest text-amber-400">{roomCode}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Jugadores ({players.length})
                </h3>
                <div className="space-y-2">
                  {players.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 rounded-xl border border-stone-800 bg-stone-950 px-3 py-2"
                    >
                      <span
                        className="w-4 h-4 rounded-sm border border-white/40"
                        style={{ backgroundColor: p.color }}
                      />
                      <span className="text-sm font-bold flex-1">{p.name}</span>
                      {p.isBot && (
                        <span className="rounded bg-purple-900/60 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                          BOT
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Configuración
                </h3>
                <div className="space-y-2 text-xs">
                  <label className="flex items-center justify-between gap-2">
                    <span className="text-stone-300">Rondas:</span>
                    <select
                      value={totalRounds}
                      onChange={(e) => setTotalRounds(Number(e.target.value))}
                      className="rounded border border-stone-700 bg-stone-950 px-2 py-1 text-white"
                    >
                      <option value={3}>3 rondas</option>
                      <option value={5}>5 rondas</option>
                      <option value={7}>7 rondas</option>
                    </select>
                  </label>
                  <label className="flex items-center justify-between gap-2">
                    <span className="text-stone-300">Tiempo por ronda:</span>
                    <select
                      value={roundDuration}
                      onChange={(e) => setRoundDuration(Number(e.target.value))}
                      className="rounded border border-stone-700 bg-stone-950 px-2 py-1 text-white"
                    >
                      <option value={20}>20 seg</option>
                      <option value={30}>30 seg</option>
                      <option value={45}>45 seg</option>
                      <option value={60}>60 seg</option>
                    </select>
                  </label>
                  <div className="space-y-1 pt-1">
                    <label className="block text-stone-300">
                      Consigna personalizada (solo en sala de espera):
                    </label>
                    <input
                      type="text"
                      value={customLobbyPrompt}
                      onChange={(e) => setCustomLobbyPrompt(e.target.value)}
                      placeholder="Opcional: deja vacío para aleatorias"
                      className="w-full rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs text-white placeholder-stone-500 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {isHost && (
                <button
                  onClick={() => startRound(1, [])}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-sm font-extrabold text-white cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  INICIAR PARTIDA
                </button>
              )}
              <button
                onClick={() => setScreen('home')}
                className="flex items-center justify-center gap-2 rounded-xl bg-stone-700 hover:bg-stone-600 px-5 py-3 text-sm font-bold text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                SALIR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* EN PARTIDA Y REVELACIÓN / EXCAVACIÓN                              */}
      {/* ================================================================= */}
      {(screen === 'playing' || screen === 'revealing') && (
        <div className="max-w-5xl mx-auto p-4 pt-16 sm:pt-6 space-y-5">
          {/* Encabezado de ronda */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-900/90 p-4">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-amber-500/20 border border-amber-500/40 px-3 py-1 text-xs font-extrabold text-amber-300">
                Ronda {round} / {totalRounds}
              </span>
              <span className="flex items-center gap-1.5 text-sm font-bold text-stone-200">
                <Clock className={`w-4 h-4 ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-sky-400'}`} />
                {timeLeft}s
              </span>
            </div>
            <div className="text-xs text-stone-400">
              Sala: <strong className="text-stone-200">{roomCode}</strong>
            </div>
          </div>

          {/* Consigna actual (no editable en partida) */}
          <div className="rounded-2xl border-2 border-amber-500/50 bg-stone-900 p-5 text-center space-y-1 shadow-lg">
            <p className="text-[11px] uppercase tracking-widest text-amber-400 font-bold flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Consigna de la Ronda
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              {currentPrompt?.text}
            </h2>
          </div>

          {/* Buscador y respuesta (solo en fase playing) */}
          {screen === 'playing' && myPlayer && (
            <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4 space-y-3">
              <div className="relative" ref={searchRef}>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={answerInput}
                    disabled={Boolean(myPlayer.lockedAnswer)}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(e) => {
                      setAnswerInput(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleLockAnswer();
                    }}
                    placeholder={
                      myPlayer.lockedAnswer
                        ? `Respuesta enviada: ${myPlayer.matchedDisplay}`
                        : 'Escribe el nombre del Pokémon...'
                    }
                    className="flex-1 rounded-xl border border-stone-700 bg-stone-950 px-4 py-3 text-sm text-white placeholder-stone-500 focus:border-amber-500 focus:outline-none disabled:opacity-60"
                  />
                  <button
                    onClick={handleLockAnswer}
                    disabled={Boolean(myPlayer.lockedAnswer)}
                    className="flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-stone-700 disabled:text-stone-400 px-5 py-3 text-xs font-extrabold text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    ENVIAR
                  </button>
                </div>

                {/* Desplegable de sugerencias sin spoilers */}
                {showSuggestions && !myPlayer.lockedAnswer && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1 z-30 rounded-xl border border-stone-700 bg-stone-950 shadow-2xl overflow-hidden">
                    {suggestions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setAnswerInput(formatDisplayName(s.name));
                          setShowSuggestions(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                      >
                        {formatDisplayName(s.name)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {feedback && (
                <p className="text-xs font-medium text-amber-300">{feedback}</p>
              )}

              {/* Botón REVELAR Y CAVAR (bloqueado hasta que todos respondan o termine el tiempo) */}
              <div className="flex items-center justify-between pt-2 border-t border-stone-800">
                <p className="text-xs text-stone-400">
                  Listos: {players.filter((p) => p.lockedAnswer).length} / {players.length}
                </p>
                <button
                  onClick={handleRevealAndDig}
                  disabled={!canReveal}
                  className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold tracking-wide transition-colors ${
                    canReveal
                      ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 cursor-pointer'
                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  {canReveal ? <Pickaxe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  {canReveal ? 'REVELAR Y CAVAR' : 'ESPERANDO RESPUESTAS...'}
                </button>
              </div>
            </div>
          )}

          {/* Pozos de excavación con capas geológicas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {players.map((p) => {
              const layer = getLayerByDepth(p.depth);
              const pct = Math.min(100, Math.round((p.depth / maxDepth) * 85));
              return (
                <div
                  key={`${p.id}-${digAnimationKey}`}
                  className={`relative rounded-2xl border-2 ${layer.border} bg-gradient-to-b ${layer.bg} p-4 h-56 flex flex-col justify-between overflow-hidden shadow-xl transition-all duration-700`}
                >
                  <div className="flex items-center justify-between z-10">
                    <span className="text-sm font-extrabold text-white drop-shadow">
                      {p.name}
                    </span>
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${layer.badge}`}>
                      {layer.name}
                    </span>
                  </div>

                  {/* Minero descendiendo */}
                  <div
                    className="relative flex-1 my-2"
                  >
                    <div
                      className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center transition-all duration-700 ease-out"
                      style={{ top: `${pct}%` }}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg border-2 border-white shadow-lg flex items-center justify-center ${
                          screen === 'revealing' && p.lastGain > 0 ? 'animate-bounce' : ''
                        }`}
                        style={{ backgroundColor: p.color }}
                      >
                        <Pickaxe className="w-4 h-4 text-white" />
                      </div>
                      {screen === 'revealing' && (
                        <span className="mt-1 rounded bg-black/75 px-2 py-0.5 text-[11px] font-extrabold text-amber-300 whitespace-nowrap">
                          +{p.lastGain} bloques
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs z-10 bg-black/40 rounded-lg px-2.5 py-1.5">
                    <span className="font-bold text-stone-200 flex items-center gap-1">
                      {screen === 'revealing'
                        ? p.matchedDisplay || 'Sin respuesta'
                        : p.lockedAnswer
                        ? <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Listo</>
                        : 'Pensando...'}
                    </span>
                    <span className="font-extrabold text-amber-300">{p.depth}m</span>
                  </div>
                </div>
              );
            })}
          </div>

          {screen === 'revealing' && (
            <div className="flex justify-center pt-2">
              <button
                onClick={handleNextStep}
                className="flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 px-8 py-3 text-sm font-extrabold text-stone-950 shadow-lg cursor-pointer"
              >
                <Pickaxe className="w-4 h-4" />
                {round >= totalRounds ? 'VER PODIO FINAL' : 'SIGUIENTE RONDA'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* PODIO FINAL                                                       */}
      {/* ================================================================= */}
      {screen === 'results' && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border-2 border-amber-500/60 bg-stone-900 p-6 shadow-2xl space-y-5 text-center">
            <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
            <div>
              <h2 className="text-2xl font-extrabold text-amber-400">¡Partida Terminada!</h2>
              <p className="text-xs text-stone-400">Clasificación final por profundidad</p>
            </div>

            <div className="space-y-2 text-left">
              {sortedPlayers.map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-stone-800 bg-stone-950 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-amber-400 w-6">
                      #{idx + 1}
                    </span>
                    <span
                      className="w-4 h-4 rounded-sm border border-white/50"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="text-sm font-bold">{p.name}</span>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-400">
                    {p.depth} bloques
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {isHost && (
                <button
                  onClick={handleReturnToLobby}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 py-3 text-xs font-extrabold text-stone-950 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  SALA DE ESPERA
                </button>
              )}
              <button
                onClick={() => setScreen('home')}
                className="flex-1 rounded-xl bg-stone-700 hover:bg-stone-600 py-3 text-xs font-extrabold text-white cursor-pointer"
              >
                VOLVER AL INICIO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
