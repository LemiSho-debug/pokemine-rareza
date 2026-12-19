import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Pickaxe,
  Users,
  Crown,
  Copy,
  Check,
  Search,
  Sparkles,
  Trophy,
  RotateCcw,
  Bot,
  ArrowRight,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Plus,
  LogOut,
  Flame,
  Volume2,
  VolumeX,
} from 'lucide-react';

// ==========================================
// 1. CONFIGURACIÓN DE FIREBASE
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyAPydAud4vAZXDhVx6QyCBBv-Q9lvmPp0k",
  authDomain: "pokemine-55b67.firebaseapp.com",
  projectId: "pokemine-55b67",
  storageBucket: "pokemine-55b67.firebasestorage.app",
  messagingSenderId: "668777151092",
  appId: "1:668777151092:web:e21fa85ad474f05844ef21",
  measurementId: "G-QPD8J228W9"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'pokemine-55b67';

// ==========================================
// 2. LISTAS CURADAS DE POPULARIDAD EN INTERNET
// ==========================================
const MAINSTREAM_POKEMON = new Set([
  'pikachu', 'charizard', 'greninja', 'lucario', 'mimikyu', 'eevee',
  'umbreon', 'sylveon', 'vaporeon', 'glaceon', 'espeon', 'jolteon',
  'flareon', 'leafeon', 'gengar', 'gardevoir', 'rayquaza', 'mewtwo',
  'mew', 'garchomp', 'lapras', 'snorlax', 'bulbasaur', 'squirtle',
  'charmander', 'dragonite', 'gyarados', 'arcanine', 'tyranitar',
  'scizor', 'lugia', 'giratina', 'arceus', 'darkrai', 'decidueye',
  'cinderace', 'tinkaton', 'ceruledge', 'meowscarada', 'fuecoco',
  'sprigatito', 'mudkip', 'torchic', 'treecko', 'blaziken', 'sceptile',
  'swampert', 'infernape', 'togepi', 'jigglypuff', 'meowth', 'psyduck',
  'magikarp', 'bidoof', 'wooper', 'clodsire', 'ditto', 'zorua',
  'zoroark', 'absol', 'flygon', 'salamence', 'metagross', 'hydreigon',
  'dragapult', 'zacian', 'koraidon', 'miraidon', 'chandelure',
  'corviknight', 'rowlet', 'piplup', 'chimchar', 'turtwig', 'totodile',
  'cyndaquil', 'chikorita', 'oshawott', 'tepig', 'snivy', 'venusaur',
  'blastoise', 'raichu', 'alakazam', 'machamp', 'golem', 'articuno',
  'zapdos', 'moltres', 'suicune', 'entei', 'raikou', 'ho-oh', 'celebi',
  'latias', 'latios', 'kyogre', 'groudon', 'jirachi', 'deoxys',
  'dialga', 'palkia', 'rotom', 'weavile', 'gallade', 'volcarona',
  'incineroar', 'lycanroc', 'toxtricity', 'armarouge',
  'annihilape', 'garganacl', 'gholdengo', 'slowpoke', 'cubone',
  'dragonair', 'vulpix', 'ninetales', 'growlithe', 'porygon',
  'heracross', 'ampharos', 'crobat', 'marill', 'azumarill',
  'clefairy', 'pichu', 'riolu', 'shinx', 'luxray',
  'staraptor', 'togekiss', 'gliscor', 'mamoswine', 'buneary', 'lopunny',
  'haxorus', 'excadrill', 'krookodile', 'darmanitan', 'snom'
]);

const OBSCURE_POKEMON = new Set([
  'dewgong', 'lumineon', 'finneon', 'maractus', 'cryogonal', 'qwilfish',
  'stunfisk', 'bruxish', 'eiscue', 'crabominable', 'heatmor', 'durant',
  'basculin', 'luvdisc', 'mothim', 'wormadam', 'chimecho', 'dunsparce',
  'girafarig', 'seaking', 'goldeen', 'ledian', 'ariados', 'sunflora',
  'sunkern', 'delcatty', 'volbeat', 'illumise', 'swalot', 'grumpig',
  'spinda', 'whiscash', 'huntail', 'gorebyss', 'relicanth', 'carnivine',
  'watchog', 'patrat', 'simisear', 'simipour', 'simisage', 'swoobat',
  'sawk', 'throh', 'sigilyph', 'trubbish', 'elgyem', 'beheeyem',
  'bouffalant', 'binacle', 'barbaracle', 'aromatisse', 'slurpuff',
  'dedenne', 'carbink', 'bergmite', 'avalugg', 'yungoos', 'gumshoos',
  'crabrawler', 'comfey', 'togedemaru', 'skwovet', 'greedent', 'blipbug',
  'dottler', 'chewtle', 'gossifleur', 'pincurchin', 'stonjourner',
  'squawkabilly', 'lechonk', 'bramblin', 'orthworm', 'greavard',
  'alomomola', 'burmy', 'kricketot', 'kricketune', 'cherubi', 'cherrim',
  'shellos', 'glameow', 'purugly', 'chingling', 'stunky', 'skuntank',
  'bronzor', 'chatot', 'hippopotas', 'skorupi', 'croagunk', 'tangrowth',
  'lickilicky', 'probopass', 'dusknoir', 'froslass', 'pidove', 'tranquill',
  'blitzle', 'roggenrola', 'woobat', 'drilbur', 'audino', 'timburr',
  'tympole', 'palpitoad', 'sewaddle', 'swadloon', 'venipede', 'whirlipede',
  'cottonee', 'petilil', 'dwebble', 'crustle', 'scraggy', 'tirtouga',
  'archen', 'garbodor', 'minccino', 'gothita', 'gothorita', 'solosis',
  'duosion', 'ducklett', 'swanna', 'vanillite', 'vanillish', 'deerling',
  'emolga', 'karrablast', 'escavalier', 'foongus', 'frillish', 'joltik',
  'ferroseed', 'klink', 'klang', 'tynamo', 'eelektrik', 'litwick',
  'axew', 'fraxure', 'cubchoo', 'beartic', 'shelmet', 'accelgor',
  'mienfoo', 'mienshao', 'druddigon', 'golett', 'pawniard', 'rufflet',
  'vullaby', 'deino', 'larvesta', 'spewpa', 'litleo', 'flabebe',
  'skiddo', 'pancham', 'furfrou', 'espurr', 'honedge', 'spritzee',
  'swirlix', 'inkay', 'skrelp', 'clauncher', 'helioptile',
  'goomy', 'klefki', 'phantump', 'pumpkaboo', 'noibat', 'cutiefly',
  'wishiwashi', 'morelull', 'salandit', 'bounsweet', 'oranguru',
  'passimian', 'wimpod', 'sandygast', 'pyukumuku', 'minior', 'komala',
  'turtonator', 'drampa', 'dhelmise', 'nickit', 'wooloo',
  'yamper', 'rolycoly', 'applin', 'silicobra', 'cramorant', 'arrokuda',
  'sizzlipede', 'clobbopus', 'sinistea', 'hatenna', 'impidimp', 'milcery',
  'falinks', 'frosmoth', 'indeedee', 'morpeko', 'cufant', 'tarountula',
  'nymble', 'pawmi', 'tandemaus', 'fidough', 'smoliv', 'nacli',
  'tadbulb', 'wattrel', 'maschiff', 'shroodle', 'toedscool', 'klawf',
  'capsakid', 'rellor', 'flittle', 'wiglett', 'bombirdier', 'finizen',
  'varoom', 'cyclizar', 'glimmet', 'flamigo', 'cetoddle', 'veluza',
  'dondozo', 'tatsugiri'
]);

// ==========================================
// 3. BANCO DE CONSIGNAS CON VALIDACIÓN REAL
// ==========================================
const TYPE_TRANSLATIONS = {
  ice: 'Tipo Hielo',
  fire: 'Tipo Fuego',
  water: 'Tipo Agua',
  grass: 'Tipo Planta',
  electric: 'Tipo Eléctrico',
  psychic: 'Tipo Psíquico',
  ghost: 'Tipo Fantasma',
  dragon: 'Tipo Dragón',
  steel: 'Tipo Acero',
  fairy: 'Tipo Hada',
  dark: 'Tipo Siniestro',
  bug: 'Tipo Bicho',
  rock: 'Tipo Roca',
  ground: 'Tipo Tierra',
  poison: 'Tipo Veneno',
  fighting: 'Tipo Lucha',
  flying: 'Tipo Volador',
  normal: 'Tipo Normal',
};

const GEN_MAP = {
  'generation-i': 1,
  'generation-ii': 2,
  'generation-iii': 3,
  'generation-iv': 4,
  'generation-v': 5,
  'generation-vi': 6,
  'generation-vii': 7,
  'generation-viii': 8,
  'generation-ix': 9,
};

const PROMPTS_BANK = [
  ...Object.entries(TYPE_TRANSLATIONS).map(([type, label]) => ({
    id: `type-${type}`,
    title: 'Nombrá un Pokémon de...',
    label,
    ruleType: 'type',
    value: type,
  })),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((gen) => ({
    id: `gen-${gen}`,
    title: 'Nombrá un Pokémon de...',
    label: `${gen}.ª Generación`,
    ruleType: 'gen',
    value: gen,
  })),
  { id: 'cat-legendary', title: 'Nombrá un Pokémon...', label: 'Legendario', ruleType: 'legendary', value: true },
  { id: 'cat-mythical', title: 'Nombrá un Pokémon...', label: 'Singular (Mítico)', ruleType: 'mythical', value: true },
  { id: 'cat-baby', title: 'Nombrá un Pokémon...', label: 'Bebé', ruleType: 'baby', value: true },
  { id: 'cat-mega', title: 'Nombrá una...', label: 'Megaevolución', ruleType: 'mega', value: true },
  { id: 'reg-alola', title: 'Nombrá una forma...', label: 'Forma de Alola', ruleType: 'region', value: 'alola' },
  { id: 'reg-galar', title: 'Nombrá una forma...', label: 'Forma de Galar', ruleType: 'region', value: 'galar' },
  { id: 'reg-hisui', title: 'Nombrá una forma...', label: 'Forma de Hisui', ruleType: 'region', value: 'hisui' },
  { id: 'reg-paldea', title: 'Nombrá una forma...', label: 'Forma de Paldea', ruleType: 'region', value: 'paldea' },
  { id: 'wt-heavy', title: 'Nombrá un Pokémon que...', label: 'Pese más de 100 kg', ruleType: 'weight_gt', value: 1000 },
  { id: 'wt-superheavy', title: 'Nombrá un Pokémon que...', label: 'Pese más de 250 kg', ruleType: 'weight_gt', value: 2500 },
  { id: 'wt-light', title: 'Nombrá un Pokémon que...', label: 'Pese menos de 5 kg', ruleType: 'weight_lt', value: 50 },
  { id: 'ht-tall', title: 'Nombrá un Pokémon que...', label: 'Mida más de 2 metros', ruleType: 'height_gt', value: 20 },
  { id: 'ht-small', title: 'Nombrá un Pokémon que...', label: 'Mida menos de 0.5 metros', ruleType: 'height_lt', value: 5 },
  { id: 'dual-any', title: 'Nombrá un Pokémon que...', label: 'Tenga exactamente 2 tipos', ruleType: 'dual_type', value: true },
  { id: 'mono-any', title: 'Nombrá un Pokémon que...', label: 'Tenga un solo tipo', ruleType: 'mono_type', value: true },
  { id: 'col-blue', title: 'Nombrá un Pokémon de color...', label: 'Azul', ruleType: 'color', value: 'blue' },
  { id: 'col-red', title: 'Nombrá un Pokémon de color...', label: 'Rojo', ruleType: 'color', value: 'red' },
  { id: 'col-green', title: 'Nombrá un Pokémon de color...', label: 'Verde', ruleType: 'color', value: 'green' },
  { id: 'col-yellow', title: 'Nombrá un Pokémon de color...', label: 'Amarillo', ruleType: 'color', value: 'yellow' },
  { id: 'col-purple', title: 'Nombrá un Pokémon de color...', label: 'Morado', ruleType: 'color', value: 'purple' },
  { id: 'col-pink', title: 'Nombrá un Pokémon de color...', label: 'Rosa', ruleType: 'color', value: 'pink' },
  { id: 'col-black', title: 'Nombrá un Pokémon de color...', label: 'Negro', ruleType: 'color', value: 'black' },
  { id: 'col-white', title: 'Nombrá un Pokémon de color...', label: 'Blanco', ruleType: 'color', value: 'white' },
  { id: 'col-brown', title: 'Nombrá un Pokémon de color...', label: 'Marrón', ruleType: 'color', value: 'brown' },
  { id: 'col-gray', title: 'Nombrá un Pokémon de color...', label: 'Gris', ruleType: 'color', value: 'gray' },
    // --- Regiones completas (nativos + formas regionales asociadas) ---
  { id: 'reg-full-kanto', title: 'Nombrá un Pokémon de...', label: 'Región Kanto', ruleType: 'region_range', min: 1, max: 151, value: 'kanto' },
  { id: 'reg-full-johto', title: 'Nombrá un Pokémon de...', label: 'Región Johto', ruleType: 'region_range', min: 152, max: 251, value: 'johto' },
  { id: 'reg-full-hoenn', title: 'Nombrá un Pokémon de...', label: 'Región Hoenn', ruleType: 'region_range', min: 252, max: 386, value: 'hoenn' },
  { id: 'reg-full-sinnoh', title: 'Nombrá un Pokémon de...', label: 'Región Sinnoh', ruleType: 'region_range', min: 387, max: 493, value: 'sinnoh' },
  { id: 'reg-full-unova', title: 'Nombrá un Pokémon de...', label: 'Región Teselia (Unova)', ruleType: 'region_range', min: 494, max: 649, value: 'unova' },
  { id: 'reg-full-kalos', title: 'Nombrá un Pokémon de...', label: 'Región Kalos', ruleType: 'region_range', min: 650, max: 721, value: 'kalos' },
  { id: 'reg-full-alola', title: 'Nombrá un Pokémon de...', label: 'Región Alola', ruleType: 'region_range', min: 722, max: 809, value: 'alola' },
  { id: 'reg-full-galar', title: 'Nombrá un Pokémon de...', label: 'Región Galar', ruleType: 'region_range', min: 810, max: 898, value: 'galar' },
  { id: 'reg-full-hisui', title: 'Nombrá un Pokémon de...', label: 'Región Hisui', ruleType: 'region_range', min: 899, max: 905, value: 'hisui' },
  { id: 'reg-full-paldea', title: 'Nombrá un Pokémon de...', label: 'Región Paldea', ruleType: 'region_range', min: 906, max: 1025, value: 'paldea' },

  // --- Peso (en hectogramos: 10 = 1 kg) ---
  { id: 'wt-feather', title: 'Nombrá un Pokémon que...', label: 'Pese menos de 1 kg', ruleType: 'weight_lt', value: 10 },
  { id: 'wt-very-light', title: 'Nombrá un Pokémon que...', label: 'Pese entre 1 y 5 kg', ruleType: 'weight_between', min: 10, max: 50 },
  { id: 'wt-mid-light', title: 'Nombrá un Pokémon que...', label: 'Pese entre 5 y 20 kg', ruleType: 'weight_between', min: 50, max: 200 },
  { id: 'wt-medium', title: 'Nombrá un Pokémon que...', label: 'Pese entre 20 y 50 kg', ruleType: 'weight_between', min: 200, max: 500 },
  { id: 'wt-mid-heavy', title: 'Nombrá un Pokémon que...', label: 'Pese entre 50 y 100 kg', ruleType: 'weight_between', min: 500, max: 1000 },
  { id: 'wt-heavy-2', title: 'Nombrá un Pokémon que...', label: 'Pese entre 100 y 250 kg', ruleType: 'weight_between', min: 1000, max: 2500 },
  { id: 'wt-colossal', title: 'Nombrá un Pokémon que...', label: 'Pese más de 500 kg', ruleType: 'weight_gt', value: 5000 },

  // --- Altura (en decímetros: 10 = 1 m) ---
  { id: 'ht-tiny', title: 'Nombrá un Pokémon que...', label: 'Mida menos de 0.3 m', ruleType: 'height_lt', value: 3 },
  { id: 'ht-short', title: 'Nombrá un Pokémon que...', label: 'Mida entre 0.5 y 1 m', ruleType: 'height_between', min: 5, max: 10 },
  { id: 'ht-mid', title: 'Nombrá un Pokémon que...', label: 'Mida entre 1 y 2 m', ruleType: 'height_between', min: 10, max: 20 },
  { id: 'ht-tall-2', title: 'Nombrá un Pokémon que...', label: 'Mida entre 2 y 4 m', ruleType: 'height_between', min: 20, max: 40 },
  { id: 'ht-giant', title: 'Nombrá un Pokémon que...', label: 'Mida más de 4 metros', ruleType: 'height_gt', value: 40 },

  // --- Categorías y familias especiales ---
  { id: 'cat-starter', title: 'Nombrá un...', label: 'Pokémon Inicial', ruleType: 'starter', value: true },
  { id: 'cat-fossil', title: 'Nombrá un...', label: 'Pokémon Fósil', ruleType: 'fossil', value: true },
  { id: 'cat-eeveelution', title: 'Nombrá una...', label: 'Eeveelución', ruleType: 'eeveelution', value: true },
  { id: 'cat-pseudo', title: 'Nombrá un...', label: 'Pseudolegendario', ruleType: 'pseudo', value: true },
  { id: 'cat-paradox', title: 'Nombrá un...', label: 'Pokémon Paradoja', ruleType: 'paradox', value: true },
  { id: 'cat-ultra', title: 'Nombrá un...', label: 'Ultraente', ruleType: 'ultra_beast', value: true },

  // --- Combinaciones exactas de 2 tipos ---
  { id: 'combo-fire-flying', title: 'Nombrá un Pokémon...', label: 'Fuego / Volador', ruleType: 'exact_types', value: ['fire', 'flying'] },
  { id: 'combo-fire-fighting', title: 'Nombrá un Pokémon...', label: 'Fuego / Lucha', ruleType: 'exact_types', value: ['fire', 'fighting'] },
  { id: 'combo-water-ground', title: 'Nombrá un Pokémon...', label: 'Agua / Tierra', ruleType: 'exact_types', value: ['water', 'ground'] },
  { id: 'combo-water-flying', title: 'Nombrá un Pokémon...', label: 'Agua / Volador', ruleType: 'exact_types', value: ['water', 'flying'] },
  { id: 'combo-water-ice', title: 'Nombrá un Pokémon...', label: 'Agua / Hielo', ruleType: 'exact_types', value: ['water', 'ice'] },
  { id: 'combo-grass-poison', title: 'Nombrá un Pokémon...', label: 'Planta / Veneno', ruleType: 'exact_types', value: ['grass', 'poison'] },
  { id: 'combo-grass-fighting', title: 'Nombrá un Pokémon...', label: 'Planta / Lucha', ruleType: 'exact_types', value: ['grass', 'fighting'] },
  { id: 'combo-ghost-poison', title: 'Nombrá un Pokémon...', label: 'Fantasma / Veneno', ruleType: 'exact_types', value: ['ghost', 'poison'] },
  { id: 'combo-ghost-fire', title: 'Nombrá un Pokémon...', label: 'Fantasma / Fuego', ruleType: 'exact_types', value: ['ghost', 'fire'] },
  { id: 'combo-steel-fairy', title: 'Nombrá un Pokémon...', label: 'Acero / Hada', ruleType: 'exact_types', value: ['steel', 'fairy'] },
  { id: 'combo-steel-psychic', title: 'Nombrá un Pokémon...', label: 'Acero / Psíquico', ruleType: 'exact_types', value: ['steel', 'psychic'] },
  { id: 'combo-electric-flying', title: 'Nombrá un Pokémon...', label: 'Eléctrico / Volador', ruleType: 'exact_types', value: ['electric', 'flying'] },
  { id: 'combo-bug-flying', title: 'Nombrá un Pokémon...', label: 'Bicho / Volador', ruleType: 'exact_types', value: ['bug', 'flying'] },
  { id: 'combo-rock-ground', title: 'Nombrá un Pokémon...', label: 'Roca / Tierra', ruleType: 'exact_types', value: ['rock', 'ground'] },
  { id: 'combo-dragon-flying', title: 'Nombrá un Pokémon...', label: 'Dragón / Volador', ruleType: 'exact_types', value: ['dragon', 'flying'] },
  { id: 'combo-dark-flying', title: 'Nombrá un Pokémon...', label: 'Siniestro / Volador', ruleType: 'exact_types', value: ['dark', 'flying'] },
  { id: 'combo-normal-flying', title: 'Nombrá un Pokémon...', label: 'Normal / Volador', ruleType: 'exact_types', value: ['normal', 'flying'] },

  // --- Iniciales por letra ---
  { id: 'let-a', title: 'Nombrá un Pokémon que...', label: 'Empiece con A', ruleType: 'starts_with', value: 'a' },
  { id: 'let-b', title: 'Nombrá un Pokémon que...', label: 'Empiece con B', ruleType: 'starts_with', value: 'b' },
  { id: 'let-c', title: 'Nombrá un Pokémon que...', label: 'Empiece con C', ruleType: 'starts_with', value: 'c' },
  { id: 'let-d', title: 'Nombrá un Pokémon que...', label: 'Empiece con D', ruleType: 'starts_with', value: 'd' },
  { id: 'let-g', title: 'Nombrá un Pokémon que...', label: 'Empiece con G', ruleType: 'starts_with', value: 'g' },
  { id: 'let-l', title: 'Nombrá un Pokémon que...', label: 'Empiece con L', ruleType: 'starts_with', value: 'l' },
  { id: 'let-m', title: 'Nombrá un Pokémon que...', label: 'Empiece con M', ruleType: 'starts_with', value: 'm' },
  { id: 'let-p', title: 'Nombrá un Pokémon que...', label: 'Empiece con P', ruleType: 'starts_with', value: 'p' },
  { id: 'let-r', title: 'Nombrá un Pokémon que...', label: 'Empiece con R', ruleType: 'starts_with', value: 'r' },
  { id: 'let-s', title: 'Nombrá un Pokémon que...', label: 'Empiece con S', ruleType: 'starts_with', value: 's' },
  { id: 'let-t', title: 'Nombrá un Pokémon que...', label: 'Empiece con T', ruleType: 'starts_with', value: 't' },
  { id: 'let-z', title: 'Nombrá un Pokémon que...', label: 'Empiece con Z', ruleType: 'starts_with', value: 'z' },

];
const getPromptFamily = (ruleType) => {
  if (ruleType === 'type' || ruleType === 'exact_types' || ruleType === 'dual_type' || ruleType === 'mono_type') {
    return 'types';
  }
  if (ruleType === 'region' || ruleType === 'region_range' || ruleType === 'gen') {
    return 'regions_gens';
  }
  if (ruleType === 'weight_gt' || ruleType === 'weight_lt' || ruleType === 'weight_between') {
    return 'weight';
  }
  if (ruleType === 'height_gt' || ruleType === 'height_lt' || ruleType === 'height_between') {
    return 'height';
  }
  if (
    ruleType === 'legendary' ||
    ruleType === 'mythical' ||
    ruleType === 'baby' ||
    ruleType === 'mega' ||
    ruleType === 'starter' ||
    ruleType === 'fossil' ||
    ruleType === 'eeveelution' ||
    ruleType === 'pseudo' ||
    ruleType === 'paradox' ||
    ruleType === 'ultra_beast'
  ) {
    return 'categories';
  }
  return ruleType || 'other';
};

const pickNextPrompt = (usedIds = [], lastRuleType = null) => {
  let pool = PROMPTS_BANK.filter((p) => !usedIds.includes(p.id));
  if (pool.length === 0) pool = [...PROMPTS_BANK];

  const lastFamily = lastRuleType ? getPromptFamily(lastRuleType) : null;
  const diversePool = lastFamily
    ? pool.filter((p) => getPromptFamily(p.ruleType) !== lastFamily && p.ruleType !== lastRuleType)
    : pool;

  const fallbackPool = lastRuleType
    ? pool.filter((p) => p.ruleType !== lastRuleType)
    : pool;

  const finalPool =
    diversePool.length > 0 ? diversePool : fallbackPool.length > 0 ? fallbackPool : pool;

  return finalPool[Math.floor(Math.random() * finalPool.length)];
};
const generateRoomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

const MINER_COLORS = [
  { id: 'red', bg: 'bg-red-500', hat: '#ef4444', shirt: '#3b82f6' },
  { id: 'orange', bg: 'bg-orange-500', hat: '#f97316', shirt: '#facc15' },
  { id: 'pink', bg: 'bg-pink-500', hat: '#ec4899', shirt: '#1f2937' },
  { id: 'emerald', bg: 'bg-emerald-500', hat: '#10b981', shirt: '#0f172a' },
  { id: 'purple', bg: 'bg-purple-500', hat: '#a855f7', shirt: '#312e81' },
  { id: 'cyan', bg: 'bg-cyan-500', hat: '#06b6d4', shirt: '#1e293b' },
];
const MINE_ZONES = [
  { id: 'surface', name: 'TIERRA', minScore: 0, bg: '#6b442a', accent: '#4ea83b', vein: '#8c5a3c' },
  { id: 'stone', name: 'ROCA', minScore: 20, bg: '#5b5f66', accent: '#38bdf8', vein: '#3f434a' },
  { id: 'deep', name: 'PROFUNDO', minScore: 45, bg: '#3b3f4c', accent: '#a855f7', vein: '#262933' },
  { id: 'crystal', name: 'CRISTAL', minScore: 75, bg: '#1e293b', accent: '#22d3ee', vein: '#0f172a' },
  { id: 'core', name: 'NÚCLEO', minScore: 110, bg: '#291717', accent: '#f97316', vein: '#451a1a' },
];

function getMineZoneState(score = 0) {
  let index = 0;
  for (let i = 0; i < MINE_ZONES.length; i++) {
    if (score >= MINE_ZONES[i].minScore) index = i;
  }
  const current = MINE_ZONES[index];
  const next = MINE_ZONES[index + 1];
  const progress = next
    ? Math.max(0, Math.min(1, (score - current.minScore) / (next.minScore - current.minScore)))
    : 1;

  return { zone: current, nextZone: next || null, progress, index };
}

function getDigIntensity(points = 0) {
  if (points >= 17) return { hits: 3, shakePx: 5, glow: 'epic' };
  if (points >= 12) return { hits: 2, shakePx: 3, glow: 'rare' };
  return { hits: 1, shakePx: 2, glow: 'common' };
}

function getBlocksEquivalent(score = 0) {
  return Math.max(0, Math.round(score / 4));
}

const MinerSprite = ({ colorId = 'red', isDigging = false, intensity = null }) => {
  const palette =
    MINER_COLORS.find((c) => c.id === colorId) || {
      hat: '#ef4444',
      shirt: '#3b82f6',
    };

  const hitCount = intensity?.hits ?? 2;
  const durationMs = intensity?.glow === 'epic' ? 210 : 260;

  return (
    <div
      className="relative inline-flex items-center justify-center pixelated"
      style={{
        '--hit-count': hitCount,
        '--hit-duration': `${durationMs}ms`,
      }}
    >
      <svg
        width="56"
        height="56"
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-label="Minero pixelado"
      >
        <rect x="4" y="15" width="8" height="1" fill="rgba(0,0,0,0.45)" />
        <rect x="5" y="1" width="6" height="2" fill={palette.hat} />
        <rect x="4" y="3" width="8" height="1" fill={palette.hat} />
        <rect x="11" y="3" width="2" height="1" fill="#1e293b" />
        <rect x="5" y="4" width="6" height="4" fill="#f5cfa0" />
        <rect x="6" y="5" width="1" height="2" fill="#0f172a" />
        <rect x="9" y="5" width="1" height="2" fill="#0f172a" />
        <rect x="4" y="8" width="8" height="4" fill={palette.shirt} />
        <rect x="6" y="9" width="4" height="2" fill="rgba(255,255,255,0.18)" />
        <rect x="5" y="12" width="2" height="3" fill="#1e293b" />
        <rect x="9" y="12" width="2" height="3" fill="#1e293b" />
        <g className={isDigging ? 'pickaxe-swing' : ''}>
          <rect x="12" y="6" width="1" height="7" fill="#78350f" />
          <rect x="10" y="5" width="5" height="1" fill="#cbd5e1" />
          <rect x="14" y="6" width="1" height="2" fill="#94a3b8" />
        </g>
      </svg>
    </div>
  );
};
const MinerLane = ({
  player,
  score = 0,
  lastPoints = 0,
  isDigging = false,
  resultStatus = null,
  rarityTier = null,
  revealed = false,
  spriteUrl = null,
  zoneChanged = false,
}) => {
  const { zone, nextZone, progress } = getMineZoneState(score);
  const intensity = getDigIntensity(lastPoints || score);
  const blocks = getBlocksEquivalent(score);

  const tunnelHeight = Math.min(148, 24 + blocks * 14);
  const zoneShift = Math.round(progress * 32);
  const slotCount = 6;
  const filledSlots = Math.min(slotCount, blocks);

  const laneClass = [
    'mine-shaft rounded-lg border-2 border-slate-800 p-2.5 flex flex-col justify-between min-h-[250px]',
    resultStatus === 'fail' ? 'card-hit' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={laneClass}
      style={{
        '--zone-bg': zone.bg,
        '--zone-accent': zone.accent,
        '--zone-vein': zone.vein,
        '--zone-progress': progress,
        '--zone-shift': `${zoneShift}px`,
        '--tunnel-height': `${tunnelHeight}px`,
        '--shake-px': `${intensity.shakePx}px`,
      }}
    >
      <div className="relative z-10 flex items-center justify-between gap-1.5">
        <span className="pixel-font text-[10px] px-1.5 py-0.5 rounded bg-slate-950/75 text-white truncate">
          {player?.name || 'Minero'}
        </span>
        <span
          className={`pixel-font text-[9px] px-1.5 py-0.5 rounded bg-slate-950/80 text-amber-200 border border-white/15 ${
            zoneChanged ? 'zone-badge-pulse' : ''
          }`}
        >
          {zone.name}
          </span>
              {revealed && rarityTier && (
        <span
          className={`pixel-font text-[9px] px-1.5 py-0.5 rounded border uppercase shrink-0 ${
            rarityTier === 'legendary'
              ? 'bg-amber-950/90 text-amber-300 border-amber-400'
              : rarityTier === 'epic'
                ? 'bg-purple-950/90 text-purple-300 border-purple-400'
                : rarityTier === 'rare'
                  ? 'bg-sky-950/90 text-sky-300 border-sky-400'
                  : 'bg-emerald-950/90 text-emerald-300 border-emerald-400'
          }`}
        >
          {rarityTier === 'legendary'
            ? 'LEGENDARIO'
            : rarityTier === 'epic'
              ? 'ÉPICO'
              : rarityTier === 'rare'
                ? 'RARO'
                : 'COMÚN'}
        </span>
      )}
      </div>

      <div className="mine-tunnel" aria-hidden="true" />

      <div className="relative z-10 flex flex-col items-center justify-center my-2 gap-1.5">
        <div className="w-14 h-14 rounded border-2 border-slate-900 bg-slate-950/80 flex items-center justify-center shadow-inner overflow-hidden">
          {revealed && spriteUrl ? (
            <img
              src={spriteUrl}
              alt={player?.name || 'Pokémon'}
              className="w-12 h-12 pixelated object-contain"
            />
          ) : (
            <span className="pixel-font text-base text-amber-300">?</span>
          )}
        </div>

        <MinerSprite
          colorId={player?.colorId || 'red'}
          isDigging={isDigging}
          intensity={intensity}
        />
      </div>

      <div className="relative z-10 space-y-1.5">
        <div className="grid grid-cols-6 gap-1" aria-label="Bloques excavados">
          {Array.from({ length: slotCount }).map((_, idx) => {
            const active = idx < filledSlots;
            const slotColor =
              active && rarityTier === 'epic'
                ? 'bg-amber-400 border-amber-200'
                : active && rarityTier === 'rare'
                  ? 'bg-cyan-400 border-cyan-200'
                  : active
                    ? 'bg-emerald-400 border-emerald-200'
                    : 'bg-slate-950/65 border-slate-700/80';

            return (
              <div
                key={idx}
                className={`h-2.5 rounded-[2px] border transition-colors ${slotColor}`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[10px] bg-slate-950/75 px-2 py-1 rounded border border-white/10">
  <span className="pixel-font text-slate-300 uppercase">Puntaje</span>
  <span className="pixel-font text-emerald-300 font-bold">{score} pts</span>
</div>


        {nextZone && (
          <div className="text-[9px] text-slate-200/90 text-right truncate">
            Sig: {nextZone.name} ({nextZone.minScore} pts)
          </div>
        )}
      </div>
    </div>
  );
};

const BOT_NAMES = ['BrockBot', 'MistyBot', 'CynthiaBot', 'NBot', 'RedBot'];

const normalizeText = (str) =>
  (str || '')
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');

const formatPokemonName = (slug) =>
  (slug || '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

// ==========================================
// 3.5 TOLERANCIA A ERRORES TIPOGRÁFICOS (LEVENSHTEIN)
// ==========================================
function levenshtein(a, b) {
  const s = a || '';
  const t = b || '';
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;
  const dp = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(0));
  for (let i = 0; i <= s.length; i++) dp[i][0] = i;
  for (let j = 0; j <= t.length; j++) dp[0][j] = j;
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      // Transposición adyacente (ej. charmnader -> charmander)
      if (i > 1 && j > 1 && s[i - 1] === t[j - 2] && s[i - 2] === t[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[s.length][t.length];
}

function findClosestPokemon(slug, indexList) {
  if (!slug || !indexList?.length) return null;
  const exact = indexList.find((p) => p.name === slug);
  if (exact) return exact.name;

  let best = null;
  let bestDist = Infinity;
  for (const item of indexList) {
    if (Math.abs(item.name.length - slug.length) > 2) continue;
    const d = levenshtein(slug, item.name);
    if (d < bestDist) {
      bestDist = d;
      best = item.name;
    }
  }
  const maxAllowed = slug.length <= 4 ? 1 : slug.length <= 8 ? 2 : 3;
  return bestDist <= maxAllowed ? best : null;
}

// Capas geológicas según profundidad (score)
function getGeologicalLayer(score = 0) {
  if (score >= 80) return { name: 'MAGMA', className: 'shaft-magma', border: 'border-orange-500' };
  if (score >= 56) return { name: 'OBSIDIANA', className: 'shaft-obsidian', border: 'border-purple-500' };
  if (score >= 36) return { name: 'PIZARRA', className: 'shaft-deepslate', border: 'border-slate-500' };
  if (score >= 16) return { name: 'ROCA', className: 'shaft-stone', border: 'border-stone-500' };
  return { name: 'TIERRA', className: 'shaft-dirt', border: 'border-amber-800' };
}

// Caché global en memoria
const pokemonDetailsCache = new Map();

async function fetchPokemonDetails(nameOrSlug) {
  const key = normalizeText(nameOrSlug);
  if (!key) return null;
  if (pokemonDetailsCache.has(key)) {
    return pokemonDetailsCache.get(key);
  }

  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(key)}`);
    if (!res.ok) return null;
    const data = await res.json();

    let speciesData = {
      is_legendary: false,
      is_mythical: false,
      is_baby: false,
      capture_rate: 45,
      color: { name: 'unknown' },
      generation: { name: 'generation-i' },
    };

    try {
      if (data.species?.url) {
        const spRes = await fetch(data.species.url);
        if (spRes.ok) {
          speciesData = await spRes.json();
        }
      }
    } catch (_) {
      // Fallback silencioso
    }

    const sprite =
      data.sprites?.front_default ||
      data.sprites?.other?.['official-artwork']?.front_default ||
      '';
    const varieties = (speciesData.varieties || []).map((v) => v.pokemon?.name || '');

    const details = {
      id: data.id,
      name: data.name,
      displayName: formatPokemonName(data.name),
      types: (data.types || []).map((t) => t.type.name),
      weight: data.weight || 0,
      height: data.height || 0,
      color: speciesData.color?.name || 'unknown',
      sprite,
      generation: GEN_MAP[speciesData.generation?.name] || 1,
      captureRate: speciesData.capture_rate ?? 45,
      isLegendary: !!speciesData.is_legendary,
      isMythical: !!speciesData.is_mythical,
      isBaby: !!speciesData.is_baby,
      varieties,
    };

    pokemonDetailsCache.set(key, details);
    pokemonDetailsCache.set(data.name, details);
    return details;
  } catch (err) {
    console.error('Error al consultar PokéAPI:', err);
    return null;
  }
}
const STARTER_FAMILY = new Set([
  'bulbasaur', 'ivysaur', 'venusaur', 'charmander', 'charmeleon', 'charizard', 'squirtle', 'wartortle', 'blastoise',
  'chikorita', 'bayleef', 'meganium', 'cyndaquil', 'quilava', 'typhlosion', 'totodile', 'croconaw', 'feraligatr',
  'treecko', 'grovyle', 'sceptile', 'torchic', 'combusken', 'blaziken', 'mudkip', 'marshtomp', 'swampert',
  'turtwig', 'grotle', 'torterra', 'chimchar', 'monferno', 'infernape', 'piplup', 'prinplup', 'empoleon',
  'snivy', 'servine', 'serperior', 'tepig', 'pignite', 'emboar', 'oshawott', 'dewott', 'samurott',
  'chespin', 'quilladin', 'chesnaught', 'fennekin', 'braixen', 'delphox', 'froakie', 'frogadier', 'greninja',
  'rowlet', 'dartrix', 'decidueye', 'litten', 'torracat', 'incineroar', 'popplio', 'brionne', 'primarina',
  'grookey', 'thwackey', 'rillaboom', 'scorbunny', 'raboot', 'cinderace', 'sobble', 'drizzile', 'inteleon',
  'sprigatito', 'floragato', 'meowscarada', 'fuecoco', 'crocalor', 'skeledirge', 'quaxly', 'quaxwell', 'quaquaval',
]);

const FOSSIL_POKEMON = new Set([
  'omanyte', 'omastar', 'kabuto', 'kabutops', 'aerodactyl',
  'lileep', 'cradily', 'anorith', 'armaldo',
  'cranidos', 'rampardos', 'shieldon', 'bastiodon',
  'tirtouga', 'carracosta', 'archen', 'archeops',
  'tyrunt', 'tyrantrum', 'amaura', 'aurorus',
  'dracozolt', 'arctozolt', 'dracovish', 'arctovish',
]);

function validateAgainstPrompt(details, prompt) {
  if (!details || !prompt) return false;
  if (prompt.ruleType === 'custom') return true;
  if (prompt.ruleType === 'type') return details.types.includes(prompt.value);
  if (prompt.ruleType === 'gen') return details.generation === prompt.value;
  if (prompt.ruleType === 'legendary') return details.isLegendary;
  if (prompt.ruleType === 'mythical') return details.isMythical;
  if (prompt.ruleType === 'baby') return details.isBaby;
    if (prompt.ruleType === 'mega') {
    return (
      details.name.includes('-mega') ||
      (details.varieties || []).some((v) => v.includes('-mega'))
    );
  }
  if (prompt.ruleType === 'region') {
    const suffix = `-${prompt.value}`;
    return (
      details.name.includes(suffix) ||
      (details.varieties || []).some((v) => v.includes(suffix))
    );
  }
  if (prompt.ruleType === 'weight_gt') return details.weight > prompt.value;
  if (prompt.ruleType === 'weight_lt') return details.weight < prompt.value;
  if (prompt.ruleType === 'height_gt') return details.height > prompt.value;
  if (prompt.ruleType === 'height_lt') return details.height < prompt.value;
  if (prompt.ruleType === 'dual_type') return details.types.length === 2;
  if (prompt.ruleType === 'mono_type') return details.types.length === 1;
  if (prompt.ruleType === 'color') return details.color === prompt.value;
    if (prompt.ruleType === 'region_range') {
    const inRange = details.id >= prompt.min && details.id <= prompt.max;
    const hasForm = (details.varieties || []).some((v) => v.includes(`-${prompt.value}`));
    return inRange || hasForm;
  }
  if (prompt.ruleType === 'weight_between') {
    return details.weight >= prompt.min && details.weight <= prompt.max;
  }
  if (prompt.ruleType === 'height_between') {
    return details.height >= prompt.min && details.height <= prompt.max;
  }
  if (prompt.ruleType === 'exact_types') {
    const target = prompt.value || [];
    return details.types.length === target.length && target.every((t) => details.types.includes(t));
  }
  if (prompt.ruleType === 'starts_with') {
    return details.name.startsWith(prompt.value);
  }
  if (prompt.ruleType === 'starter') {
    return STARTER_FAMILY.has(details.name.split('-')[0]);
  }
  if (prompt.ruleType === 'fossil') {
    return FOSSIL_POKEMON.has(details.name.split('-')[0]);
  }
  if (prompt.ruleType === 'eeveelution') {
    return ['vaporeon', 'jolteon', 'flareon', 'espeon', 'umbreon', 'leafeon', 'glaceon', 'sylveon'].includes(details.name);
  }
  if (prompt.ruleType === 'pseudo') {
    return ['dragonite', 'tyranitar', 'metagross', 'salamence', 'garchomp', 'hydreigon', 'goodra', 'kommo-o', 'dragapult', 'baxcalibur'].includes(details.name);
  }
  if (prompt.ruleType === 'paradox') {
    return [
      'great-tusk', 'scream-tail', 'brute-bonnet', 'flutter-mane', 'slither-wing', 'sandy-shocks', 'roaring-moon',
      'walking-wake', 'gouging-fire', 'raging-bolt', 'iron-treads', 'iron-bundle', 'iron-hands', 'iron-jugulis',
      'iron-moth', 'iron-thorns', 'iron-valiant', 'iron-leaves', 'iron-boulder', 'iron-crown',
    ].includes(details.name);
  }
  if (prompt.ruleType === 'ultra_beast') {
    return ['nihilego', 'buzzwole', 'pheromosa', 'xurkitree', 'celesteela', 'kartana', 'guzzlord', 'poipole', 'naganadel', 'stakataka', 'blacephalon'].includes(details.name);
  }

  return true;
}

function calculateRarityScore(details, duplicateCount) {
  if (!details) {
    return { tier: 'COMÚN', baseBlocks: 0, finalBlocks: 0, penalized: false };
  }

  const baseName = details.name.split('-')[0];
  let score = 0;

  if (MAINSTREAM_POKEMON.has(details.name) || MAINSTREAM_POKEMON.has(baseName)) {
    score = 15;
  } else if (OBSCURE_POKEMON.has(details.name) || OBSCURE_POKEMON.has(baseName)) {
    score = 88;
  } else {
    score = 48;
    if (details.generation <= 2) score -= 18;
    else if (details.generation <= 4) score -= 8;
    else if (details.generation >= 5 && details.generation <= 7) score += 14;
    else score += 18;

    if (details.isLegendary || details.isMythical) score -= 18;
    if (details.isBaby) score += 10;

    if (
      details.name.includes('-alola') ||
      details.name.includes('-galar') ||
      details.name.includes('-hisui') ||
      details.name.includes('-paldea')
    ) {
      score += 18;
    }

    if (details.captureRate <= 45) score -= 8;
    else if (details.captureRate >= 190) score += 10;
  }

  let tierIndex = 0;
  if (score >= 78) tierIndex = 3;
  else if (score >= 58) tierIndex = 2;
  else if (score >= 34) tierIndex = 1;
  else tierIndex = 0;

  let penalized = false;
  if (duplicateCount > 1) {
    tierIndex = Math.max(0, tierIndex - 1);
    penalized = true;
  }

  const TIERS = [
    { tier: 'COMÚN', blocks: 8 },
    { tier: 'RARO', blocks: 12 },
    { tier: 'ÉPICO', blocks: 16 },
    { tier: 'LEGENDARIO', blocks: 20 },
  ];

  const chosen = TIERS[tierIndex];
  const finalBlocks = penalized ? Math.max(4, chosen.blocks - 4) : chosen.blocks;

  return {
    tier: chosen.tier,
    baseBlocks: chosen.blocks,
    finalBlocks,
    penalized,
  };
}

// ==========================================
// 5. SUBCOMPONENTES DE UI PIXEL-ART
// ==========================================


const RarityBadge = ({ tier, isValid }) => {
  if (isValid === false) {
    return (
      <span className="inline-block px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase border-2 border-red-900 bg-red-600 text-white shadow-[0_2px_0_#000]">
        INVÁLIDO
      </span>
    );
  }
  const styles = {
    COMÚN: 'bg-emerald-600 border-emerald-950 text-emerald-50',
    RARO: 'bg-sky-600 border-sky-950 text-sky-50',
    ÉPICO: 'bg-purple-600 border-purple-950 text-purple-50',
    LEGENDARIO: 'bg-amber-500 border-amber-950 text-amber-950',
  };
  return (
    <span
      className={`inline-block px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase border-2 shadow-[0_2px_0_#000] ${
        styles[tier] || styles.COMÚN
      }`}
    >
      {tier || 'COMÚN'}
    </span>
  );
};

// ==========================================
// 6. COMPONENTE PRINCIPAL
// ==========================================
export default function App() {
  // Autenticación y sala
  const [user, setUser] = useState(null);
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [selectedColor, setSelectedColor] = useState(MINER_COLORS[0].id);
  const [activeRoomCode, setActiveRoomCode] = useState(null);
  const [roomData, setRoomData] = useState(null);
  const [isLocalBotMode, setIsLocalBotMode] = useState(false);
  const [botCount, setBotCount] = useState(2);

  // PokéAPI Index
  const [pokemonIndex, setPokemonIndex] = useState([]);
  const [isLoadingIndex, setIsLoadingIndex] = useState(true);

  // Estados de juego e interfaz
  const [guessInput, setGuessInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [validationError, setValidationError] = useState('');
  const [shakeInput, setShakeInput] = useState(false);
  const [customTimerInput, setCustomTimerInput] = useState('25');
  const [timeLeft, setTimeLeft] = useState(null);

  // Estados de música (/musica.mp3 con respaldo 8-bit Web Audio API)
  const [musicOn, setMusicOn] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const audioRef = useRef(null);
  const synthCtxRef = useRef(null);
  const synthTimerRef = useRef(null);
  const synthGainRef = useRef(null);
  const usingSynthRef = useRef(false);

  const searchRef = useRef(null);
  const autoRevealTriggeredRef = useRef(false);

const PLAYLIST = ['/evening-route.mp3', '/evening-route-alt.mp3'];
const trackIndexRef = useRef(0);
const musicOnRef = useRef(false);

useEffect(() => {
  musicOnRef.current = musicOn;
}, [musicOn]);

// Inicializar playlist MP3 en bucle alternado
useEffect(() => {
  const audio = new Audio(PLAYLIST[0]);
  audio.loop = false;
  audio.volume = volume;
  audioRef.current = audio;

  const handleEnded = () => {
    trackIndexRef.current = (trackIndexRef.current + 1) % PLAYLIST.length;
    audio.src = PLAYLIST[trackIndexRef.current];
    audio.load();
    if (musicOnRef.current) {
      audio.play().catch(() => {});
    }
  };
    audio.addEventListener('ended', handleEnded);

  return () => {
    audio.removeEventListener('ended', handleEnded);
    audio.pause();
    audio.src = '';
    if (synthTimerRef.current) clearInterval(synthTimerRef.current);
    if (synthCtxRef.current) synthCtxRef.current.close().catch(() => {});
  };
}, []);


  // Sincronizar volumen
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
    if (synthGainRef.current && synthCtxRef.current) {
      synthGainRef.current.gain.setValueAtTime(volume * 0.25, synthCtxRef.current.currentTime);
    }
  }, [volume]);

  const stopSynth = useCallback(() => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    usingSynthRef.current = false;
  }, []);

  const startSynth = useCallback(() => {
    stopSynth();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!synthCtxRef.current) {
      synthCtxRef.current = new AudioCtx();
    }
    const ctx = synthCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume * 0.25, ctx.currentTime);
    masterGain.connect(ctx.destination);
    synthGainRef.current = masterGain;

    // Melodía 8-bit retro estilo aventura/mina
    const melody = [
      330, 392, 494, 392, 523, 494, 392, 330,
      294, 349, 440, 349, 494, 440, 349, 294,
    ];
    let step = 0;
    usingSynthRef.current = true;
    synthTimerRef.current = setInterval(() => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(melody[step % melody.length], ctx.currentTime);
      noteGain.gain.setValueAtTime(0.35, ctx.currentTime);
      noteGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.24);
      step++;
    }, 260);
  }, [stopSynth, volume]);

  const toggleMusic = async () => {
    if (musicOn) {
      if (audioRef.current) audioRef.current.pause();
      stopSynth();
      setMusicOn(false);
    } else {
      try {
        if (audioRef.current) {
          audioRef.current.volume = volume;
          await audioRef.current.play();
          setMusicOn(true);
        } else {
          startSynth();
          setMusicOn(true);
        }
      } catch (_) {
        // Respaldo 8-bit si no existe /musica.mp3
        startSynth();
        setMusicOn(true);
      }
    }
  };

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  }, []);

  const triggerInputError = useCallback((msg) => {
    setValidationError(msg);
    setShakeInput(true);
    setTimeout(() => setShakeInput(false), 450);
  }, []);

  const getValidationFailureReason = useCallback((details, prompt) => {
    if (!details || !prompt) return 'No se pudo validar el Pokémon.';
    if (prompt.ruleType === 'type') {
      const actualTypes = details.types
        .map((t) => TYPE_TRANSLATIONS[t] || t)
        .join(' / ');
      return `${details.displayName} es ${actualTypes || 'de otro tipo'}, no ${prompt.label}.`;
    }
    if (prompt.ruleType === 'gen') {
      return `${details.displayName} es de la ${details.generation}.ª Generación, no de la ${prompt.value}.ª.`;
    }
    if (prompt.ruleType === 'legendary') return `${details.displayName} no es un Pokémon Legendario.`;
    if (prompt.ruleType === 'mythical') return `${details.displayName} no es un Pokémon Singular (Mítico).`;
    if (prompt.ruleType === 'baby') return `${details.displayName} no es un Pokémon Bebé.`;
    if (prompt.ruleType === 'mega') return `${details.displayName} no es una Megaevolución.`;
    if (prompt.ruleType === 'region') return `${details.displayName} no es una ${prompt.label}.`;
    if (prompt.ruleType === 'weight_gt') {
      return `${details.displayName} pesa ${(details.weight / 10).toFixed(1)} kg (necesita más de ${prompt.value / 10} kg).`;
    }
    if (prompt.ruleType === 'weight_lt') {
      return `${details.displayName} pesa ${(details.weight / 10).toFixed(1)} kg (necesita menos de ${prompt.value / 10} kg).`;
    }
    if (prompt.ruleType === 'height_gt') {
      return `${details.displayName} mide ${(details.height / 10).toFixed(1)} m (necesita más de ${prompt.value / 10} m).`;
    }
    if (prompt.ruleType === 'height_lt') {
      return `${details.displayName} mide ${(details.height / 10).toFixed(1)} m (necesita menos de ${prompt.value / 10} m).`;
    }
    if (prompt.ruleType === 'dual_type') return `${details.displayName} tiene solo 1 tipo (necesita 2 tipos).`;
    if (prompt.ruleType === 'mono_type') return `${details.displayName} tiene ${details.types.length} tipos (necesita solo 1 tipo).`;
    if (prompt.ruleType === 'color') return `${details.displayName} no está registrado como color ${prompt.label} en la Pokédex.`;
      if (prompt.ruleType === 'region_range') {
    return `${details.displayName} no pertenece a ${prompt.label}.`;
  }
  if (prompt.ruleType === 'weight_between') {
    return `${details.displayName} pesa ${(details.weight / 10).toFixed(1)} kg (necesita ${prompt.label.toLowerCase()}).`;
  }
  if (prompt.ruleType === 'height_between') {
    return `${details.displayName} mide ${(details.height / 10).toFixed(1)} m (necesita ${prompt.label.toLowerCase()}).`;
  }
  if (prompt.ruleType === 'exact_types') {
    const actualTypes = details.types
      .map((t) => TYPE_TRANSLATIONS[t] || t)
      .join(' / ');
    return `${details.displayName} tiene ${actualTypes || 'otros tipos'}, no exactamente ${prompt.label}.`;
  }
  if (prompt.ruleType === 'starts_with') {
    return `${details.displayName} no empieza con la letra ${String(prompt.value || '').toUpperCase()}.`;
  }
  if (prompt.ruleType === 'starter') {
    return `${details.displayName} no pertenece a una línea de Pokémon Inicial.`;
  }
  if (prompt.ruleType === 'fossil') {
    return `${details.displayName} no es un Pokémon Fósil.`;
  }
  if (prompt.ruleType === 'eeveelution') {
    return `${details.displayName} no es una Eeveelución.`;
  }
  if (prompt.ruleType === 'pseudo') {
    return `${details.displayName} no es un Pseudolegendario.`;
  }
  if (prompt.ruleType === 'paradox') {
    return `${details.displayName} no es un Pokémon Paradoja.`;
  }
  if (prompt.ruleType === 'ultra_beast') {
    return `${details.displayName} no es un Ultraente.`;
  }
    return `${details.displayName} no cumple con la categoría indicada.`;
  }, []);

  // Auth FIRST
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error de autenticación:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // Cargar índice completo de PokéAPI al inicio
  useEffect(() => {
    let active = true;
    const loadIndex = async () => {
      try {
        const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1500');
        const data = await res.json();
        if (active && data?.results) {
          setPokemonIndex(
            data.results.map((p) => ({
              name: p.name,
              display: formatPokemonName(p.name),
            }))
          );
        }
      } catch (err) {
        console.error('Error cargando índice PokéAPI:', err);
      } finally {
        if (active) setIsLoadingIndex(false);
      }
    };
    loadIndex();
    return () => {
      active = false;
    };
  }, []);

  // Escuchar cambios de sala en Firestore
  useEffect(() => {
    if (!user || !db || !activeRoomCode || isLocalBotMode) return;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'pokemine_rooms', activeRoomCode);
    const unsub = onSnapshot(
      roomRef,
      (snap) => {
        if (snap.exists()) {
          setRoomData(snap.data());
        } else {
          showToast('La sala ya no existe.');
          setActiveRoomCode(null);
          setRoomData(null);
        }
      },
      (err) => {
        console.error('Error leyendo sala:', err);
        showToast('Error de conexión con la sala.');
      }
    );
    return () => unsub();
  }, [user, activeRoomCode, isLocalBotMode, showToast]);

  const myId = isLocalBotMode ? 'local-host' : user?.uid;
  const isHost = roomData?.hostId === myId;
  const currentPrompt = roomData?.currentPrompt || PROMPTS_BANK[0];
  const myPlayer = myId ? roomData?.players?.[myId] : null;

  const playersList = useMemo(() => {
    if (!roomData?.players) return [];
    return Object.values(roomData.players).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
  }, [roomData?.players]);

  const allPlayersReady = useMemo(() => {
    return playersList.length > 0 && playersList.every((p) => p.ready);
  }, [playersList]);

  const timerDuration = roomData?.settings?.timerSec || 0;
  const isTimeUp = timerDuration > 0 && timeLeft === 0 && roomData?.status === 'playing';
  const canReveal = allPlayersReady || isTimeUp;

  // Temporizador sincronizado
  useEffect(() => {
    if (!roomData || roomData.status !== 'playing' || !timerDuration) {
      setTimeLeft(null);
      autoRevealTriggeredRef.current = false;
      return;
    }
    if (allPlayersReady) return;

    const computeRemaining = () => {
      const startedAt = roomData.roundStartedAt || Date.now();
      const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
      return Math.max(0, timerDuration - elapsedSec);
    };

    setTimeLeft(computeRemaining());
    const interval = setInterval(() => {
      setTimeLeft(computeRemaining());
    }, 250);

    return () => clearInterval(interval);
  }, [roomData?.status, roomData?.currentRound, roomData?.roundStartedAt, timerDuration, allPlayersReady]);

  // Bots responden en tiempos aleatorios
  useEffect(() => {
    if (!isLocalBotMode || !roomData || roomData.status !== 'playing') return;
    const unreadyBots = Object.values(roomData.players || {}).filter((p) => p.isBot && !p.ready);
    if (unreadyBots.length === 0) return;

    const maxDelayMs = timerDuration > 0 ? Math.max(2000, (timerDuration - 2) * 1000) : 5000;
    const timers = unreadyBots.map((bot) => {
      const delay = 1500 + Math.floor(Math.random() * Math.max(1000, maxDelayMs - 1500));
      return setTimeout(async () => {
        const pick = await pickBotGuessForPrompt(roomData.currentPrompt);
        setRoomData((prev) => {
          if (!prev || prev.status !== 'playing' || prev.currentRound !== roomData.currentRound) {
            return prev;
          }
          if (prev.players?.[bot.id]?.ready) return prev;
          return {
            ...prev,
            players: {
              ...prev.players,
              [bot.id]: {
                ...prev.players[bot.id],
                guess: pick,
                ready: true,
              },
            },
          };
        });
      }, delay);
    });

    return () => timers.forEach(clearTimeout);
  }, [isLocalBotMode, roomData?.status, roomData?.currentRound, timerDuration]);

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sugerencias con filtro anti-spoilers (ej. si piden Paldea o Mega, no regala la respuesta)
  const suggestions = useMemo(() => {
    const q = normalizeText(guessInput);
    if (!q || pokemonIndex.length === 0) return [];

    const spoilerTag =
      currentPrompt?.ruleType === 'region'
        ? `-${currentPrompt.value}`
        : currentPrompt?.ruleType === 'mega'
        ? '-mega'
        : null;

    const starts = [];
    const includes = [];
    for (const item of pokemonIndex) {
      if (spoilerTag && item.name.includes(spoilerTag)) continue;
      if (item.name.startsWith(q)) starts.push(item);
      else if (item.name.includes(q)) includes.push(item);
      if (starts.length >= 6) break;
    }
    return [...starts, ...includes].slice(0, 6);
  }, [guessInput, pokemonIndex, currentPrompt]);

  const persistRoomUpdate = async (updater) => {
    if (isLocalBotMode) {
      setRoomData((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        return { ...next };
      });
      return;
    }
    if (!db || !activeRoomCode || !user) return;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'pokemine_rooms', activeRoomCode);
    const next = typeof updater === 'function' ? updater(roomData) : updater;
    await setDoc(roomRef, next);
  };

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      showToast('Escribe tu nombre de entrenador.');
      return;
    }
    if (!user || !db) {
      showToast('Esperando conexión con el servidor...');
      return;
    }
    const code = generateRoomCode();
    const initialRoom = {
      code,
      hostId: user.uid,
      status: 'lobby',
      currentRound: 1,
      roundStartedAt: null,
      settings: {
        totalRounds: 7,
        timerSec: 30,
        antiRepeat: true,
        strictValidation: true,
        autoReveal: false,
      },
      usedPokemon: [],
      currentPrompt: PROMPTS_BANK[0],
      players: {
        [user.uid]: {
          id: user.uid,
          name: playerName.trim(),
          color: selectedColor,
          isBot: false,
          score: 0,
          joinedAt: Date.now(),
          guess: null,
          ready: false,
          roundResult: null,
        },
      },
      history: [],
    };
    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'pokemine_rooms', code);
      await setDoc(roomRef, initialRoom);
      setIsLocalBotMode(false);
      setActiveRoomCode(code);
    } catch (err) {
      console.error(err);
      showToast('No se pudo crear la sala.');
    }
  };

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      showToast('Escribe tu nombre de entrenador.');
      return;
    }
    const code = roomCodeInput.trim().toUpperCase();
    if (!code) {
      showToast('Ingresa un código de sala.');
      return;
    }
    if (!user || !db) {
      showToast('Esperando conexión...');
      return;
    }
    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'pokemine_rooms', code);
      const snap = await getDoc(roomRef);
      if (!snap.exists()) {
        showToast('No se encontró una sala con ese código.');
        return;
      }
      const data = snap.data();
      const count = Object.keys(data.players || {}).length;
      if (count >= 6 && !data.players?.[user.uid]) {
        showToast('Sala llena (6/6 jugadores).');
        return;
      }
      await updateDoc(roomRef, {
        [`players.${user.uid}`]: {
          id: user.uid,
          name: playerName.trim(),
          color: selectedColor,
          isBot: false,
          score: data.players?.[user.uid]?.score || 0,
          joinedAt: Date.now(),
          guess: null,
          ready: false,
          roundResult: null,
        },
      });
      setIsLocalBotMode(false);
      setActiveRoomCode(code);
    } catch (err) {
      console.error(err);
      showToast('Error al unirse a la sala.');
    }
  };

  const handleStartBotMode = () => {
    const name = playerName.trim() || 'Entrenador';
    const players = {
      'local-host': {
        id: 'local-host',
        name,
        color: selectedColor,
        isBot: false,
        score: 0,
        joinedAt: Date.now(),
        guess: null,
        ready: false,
        roundResult: null,
      },
    };
    for (let i = 0; i < botCount; i++) {
      const bid = `bot-${i + 1}`;
      players[bid] = {
        id: bid,
        name: BOT_NAMES[i % BOT_NAMES.length],
        color: MINER_COLORS[(i + 1) % MINER_COLORS.length].id,
        isBot: true,
        score: 0,
        joinedAt: Date.now() + i + 1,
        guess: null,
        ready: false,
        roundResult: null,
      };
    }

    setIsLocalBotMode(true);
    setActiveRoomCode('BOTS');
    setRoomData({
      code: 'BOTS',
      hostId: 'local-host',
      status: 'lobby',
      currentRound: 1,
      roundStartedAt: null,
      settings: {
        totalRounds: 7,
        timerSec: 30,
        antiRepeat: true,
        strictValidation: true,
        autoReveal: false,
      },
      usedPokemon: [],
      currentPrompt: PROMPTS_BANK[0],
      players,
      history: [],
    });
  };

  const pickBotGuessForPrompt = async (prompt) => {
    const typeSamples = {
      ice: ['dewgong', 'lapras', 'snom', 'glaceon', 'cryogonal', 'eiscue', 'bergmite', 'articuno', 'beartic'],
      fire: ['charizard', 'heatmor', 'arcanine', 'cinderace', 'torkoal', 'slugma', 'litwick', 'magmar'],
      water: ['gyarados', 'lumineon', 'luvdisc', 'mudkip', 'finneon', 'quagsire', 'basculin', 'seaking'],
      grass: ['bulbasaur', 'maractus', 'sunflora', 'sunkern', 'gossifleur', 'cherrim', 'sceptile'],
      electric: ['pikachu', 'dedenne', 'pincurchin', 'emolga', 'togedemaru', 'luxray', 'raichu'],
      bug: ['snom', 'volcarona', 'mothim', 'kricketune', 'durant', 'scizor', 'ledian', 'ariados'],
    };
    const pool = typeSamples[prompt?.value] || [
      'pikachu', 'lapras', 'dewgong', 'snom', 'maractus', 'cryogonal',
      'dunsparce', 'qwilfish', 'gengar', 'lucario', 'stunfisk', 'eiscue',
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const handleStartGame = async () => {
    const prompt = pickNextPrompt([], null);
const nextPlayers = Object.fromEntries(
  Object.entries(roomData.players || {}).map(([id, p]) => [id, { ...p }])
);
    for (const p of Object.values(nextPlayers)) {
      p.score = 0;
      p.guess = null;
      p.ready = false;
      p.roundResult = null;
    }
    autoRevealTriggeredRef.current = false;
    setValidationError('');
    await persistRoomUpdate({
      ...roomData,
      status: 'playing',
      currentRound: 1,
      roundStartedAt: Date.now(),
      usedPokemon: [],
      usedPromptIds: [prompt.id],
      history: [],
      currentPrompt: prompt,
      players: nextPlayers,
    });
    setGuessInput('');
  };

  const handleReturnToLobby = async () => {
    if (!isHost) return;
const nextPlayers = Object.fromEntries(
  Object.entries(roomData.players || {}).map(([id, p]) => [id, { ...p }])
);
    for (const p of Object.values(nextPlayers)) {
      p.guess = null;
      p.ready = false;
      p.roundResult = null;
    }
    setValidationError('');
    setGuessInput('');
    await persistRoomUpdate({
      ...roomData,
      status: 'lobby',
      players: nextPlayers,
    });
  };

  const handleLockGuess = async (overrideName) => {
    if (isTimeUp) {
      triggerInputError('¡Se acabó el tiempo! Ya no puedes enviar respuesta.');
      return;
    }
    const raw = (overrideName ?? guessInput).trim();
    if (!raw) {
      triggerInputError('Escribe el nombre de un Pokémon.');
      return;
    }
    const rawSlug = normalizeText(raw);
    setIsSubmitting(true);
    setShowSuggestions(false);
    setValidationError('');

    let resolvedSlug = rawSlug;
    let details = await fetchPokemonDetails(rawSlug);
    if (!details) {
      const closest = findClosestPokemon(rawSlug, pokemonIndex);
      if (closest) {
        resolvedSlug = closest;
        details = await fetchPokemonDetails(closest);
      }
    }

    if (!details) {
      triggerInputError(`No se encontró "${raw}" en PokéAPI.`);
      setIsSubmitting(false);
      return;
    }

    if (
      roomData.settings?.antiRepeat &&
      (roomData.usedPokemon || []).includes(details.name)
    ) {
      triggerInputError(`¡${details.displayName} ya se usó en una ronda anterior!`);
      setIsSubmitting(false);
      return;
    }

    const strictOn = roomData.settings?.strictValidation !== false;
    const isValid = validateAgainstPrompt(details, roomData.currentPrompt);
    if (strictOn && !isValid) {
      const reason = getValidationFailureReason(details, roomData.currentPrompt);
      triggerInputError(`¡No cumple la categoría! ${reason}`);
      setIsSubmitting(false);
      return;
    }

    if (isLocalBotMode) {
      setRoomData((prev) => ({
        ...prev,
        players: {
          ...prev.players,
          [myId]: {
            ...prev.players[myId],
            guess: details.name,
            ready: true,
          },
        },
      }));
    } else {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'pokemine_rooms', activeRoomCode);
      await updateDoc(roomRef, {
        [`players.${myId}.guess`]: details.name,
        [`players.${myId}.ready`]: true,
      });
    }
    setGuessInput(details.displayName);
    setIsSubmitting(false);
    showToast(
      resolvedSlug !== rawSlug
        ? `¡Corregido a ${details.displayName} y bloqueado!`
        : `¡${details.displayName} bloqueado!`
    );
  };

  const handleRevealRound = async () => {
    if (!isHost || !canReveal) return;
    setIsRevealing(true);
    setValidationError('');
const nextPlayers = Object.fromEntries(
  Object.entries(roomData.players || {}).map(([id, p]) => [id, { ...p }])
);
    const counts = {};
    const detailsMap = {};

    for (const p of Object.values(nextPlayers)) {
      if (!p.guess) continue;
      const d = await fetchPokemonDetails(p.guess);
      if (d) {
        detailsMap[p.id] = d;
        counts[d.name] = (counts[d.name] || 0) + 1;
      }
    }

    const newlyUsed = [...(roomData.usedPokemon || [])];
    const roundRecords = [];

    for (const p of Object.values(nextPlayers)) {
      const d = detailsMap[p.id];
      if (!d) {
        p.roundResult = {
          pokemonName: p.guess ? formatPokemonName(p.guess) : 'Sin respuesta',
          sprite: '',
          tier: 'COMÚN',
          blocksEarned: 0,
          isValid: false,
          penalized: false,
          overridden: false,
        };
        continue;
      }

      if (!newlyUsed.includes(d.name)) newlyUsed.push(d.name);
      const isValid = validateAgainstPrompt(d, roomData.currentPrompt);
      const rarity = calculateRarityScore(d, counts[d.name] || 1);
      const earned = isValid ? rarity.finalBlocks : 0;
const minFloor = isValid
  ? String(rarity?.tier || '').toUpperCase().includes('LEGEND') ? 35
    : String(rarity?.tier || '').toUpperCase().includes('ÉPIC') || String(rarity?.tier || '').toUpperCase().includes('EPIC') ? 20
    : String(rarity?.tier || '').toUpperCase().includes('RARO') || String(rarity?.tier || '').toUpperCase().includes('RARE') ? 12
    : 5
  : 0;
const finalEarned = isValid ? Math.max(earned, minFloor) : 0;

      p.roundResult = {
        pokemonSlug: d.name,
        pokemonName: d.displayName,
        sprite: d.sprite,
        tier: rarity.tier,
        baseBlocks: rarity.baseBlocks,
        blocksEarned: finalEarned,
        isValid,
        penalized: rarity.penalized,
        overridden: false,
      };
      p.score = (p.score || 0) + finalEarned;

      roundRecords.push({
        playerName: p.name,
        pokemonName: d.displayName,
        tier: rarity.tier,
        blocks: finalEarned,
        isValid,
      });
    }

      await persistRoomUpdate((latest) => ({
    ...latest,
    status: 'revealed',
    usedPokemon: newlyUsed,
    players: nextPlayers,
    history: [...(latest?.history || []), ...roundRecords],
  }));


    setTimeout(() => setIsRevealing(false), 700);
  };

  useEffect(() => {
    if (
      isHost &&
      roomData?.status === 'playing' &&
      roomData?.settings?.autoReveal &&
      isTimeUp &&
      !autoRevealTriggeredRef.current
    ) {
      autoRevealTriggeredRef.current = true;
      handleRevealRound();
    }
  }, [isHost, roomData?.status, roomData?.settings?.autoReveal, isTimeUp]);

  const handleHostOverride = async (playerId, forceValid) => {
    if (!isHost || roomData.status !== 'revealed') return;
    const nextPlayers = Object.fromEntries(
  Object.entries(roomData.players || {}).map(([id, p]) => [id, { ...p }])
);

    const p = nextPlayers[playerId];
    if (!p?.roundResult) return;

    const prevEarned = p.roundResult.blocksEarned || 0;
    const newEarned = forceValid ? p.roundResult.baseBlocks || 8 : 0;
    const diff = newEarned - prevEarned;

    p.score = Math.max(0, (p.score || 0) + diff);
    p.roundResult = {
      ...p.roundResult,
      isValid: forceValid,
      blocksEarned: newEarned,
      overridden: true,
    };

    await persistRoomUpdate((latest) => ({
  ...latest,
  players: nextPlayers,
}));
  };

  const handleNextRound = async () => {
    if (!isHost) return;
    const total = roomData.settings?.totalRounds || 7;
    if (roomData.currentRound >= total) {
      await persistRoomUpdate((latest) => ({
  ...latest,
  status: 'finished',
}));
      return;
    }

    const nextRound = roomData.currentRound + 1;
    const usedIds = roomData.usedPromptIds || [];
    const nextPrompt = pickNextPrompt(usedIds, roomData.currentPrompt?.ruleType);
const nextPlayers = Object.fromEntries(
  Object.entries(roomData.players || {}).map(([id, p]) => [id, { ...p }])
);

    for (const p of Object.values(nextPlayers)) {
      p.guess = null;
      p.ready = false;
      p.roundResult = null;
    }

    autoRevealTriggeredRef.current = false;
    setValidationError('');
    await persistRoomUpdate((latest) => ({
  ...latest,
  status: 'playing',
  currentRound: nextRound,
  roundStartedAt: Date.now(),
  usedPromptIds: [...usedIds, nextPrompt.id],
  currentPrompt: nextPrompt,
  players: nextPlayers,
}));


  const handleCopyCode = () => {
    if (!activeRoomCode) return;
    navigator.clipboard?.writeText(activeRoomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleLeaveRoom = () => {
    setActiveRoomCode(null);
    setRoomData(null);
    setIsLocalBotMode(false);
    setGuessInput('');
  };

  const getGridColsClass = (count) => {
    if (count <= 1) return 'grid-cols-1 max-w-md mx-auto';
    if (count === 2) return 'grid-cols-2 max-w-3xl mx-auto';
    if (count === 3) return 'grid-cols-1 sm:grid-cols-3 max-w-5xl mx-auto';
    if (count === 4) return 'grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto';
    if (count === 5) return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 max-w-7xl mx-auto';
    return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 max-w-7xl mx-auto';
  };

  const finalStats = useMemo(() => {
    if (!roomData?.history?.length) return { rarest: null, commonest: null };
    const valid = roomData.history.filter((h) => h.isValid && h.blocks > 0);
    if (!valid.length) return { rarest: null, commonest: null };
    const sorted = [...valid].sort((a, b) => b.blocks - a.blocks);
    return {
      rarest: sorted[0],
      commonest: sorted[sorted.length - 1],
    };
  }, [roomData?.history]);

  return (
    <div className="min-h-screen w-full text-slate-100 font-sans relative overflow-x-hidden mine-bg">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap');
        .font-pixel { font-family: 'Press Start 2P', monospace; }
        .font-retro { font-family: 'VT323', monospace; }
        .mine-bg {
          background-color: #1c1917;
          background-image:
            linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.55)),
            repeating-linear-gradient(0deg, #292524 0px, #292524 16px, #231f1e 16px, #231f1e 32px),
            repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 16px, transparent 16px, transparent 32px);
        }
        .shaft-dirt {
          background-color: #5c3a21;
          background-image:
            radial-gradient(#4a2e19 20%, transparent 21%),
            radial-gradient(#71482b 16%, transparent 17%);
          background-size: 24px 24px;
          background-position: 0 0, 12px 12px;
        }
        .shaft-stone {
          background-color: #374151;
          background-image:
            radial-gradient(#4b5563 18%, transparent 19%),
            radial-gradient(#1f2937 18%, transparent 19%),
            radial-gradient(#fbbf24 10%, transparent 12%),
            radial-gradient(#38bdf8 8%, transparent 10%);
          background-size: 28px 28px, 28px 28px, 74px 74px, 92px 92px;
          background-position: 0 0, 14px 14px, 12px 24px, 48px 10px;
        }
        .shaft-deepslate {
          background-color: #1e293b;
          background-image:
            radial-gradient(#334155 18%, transparent 19%),
            radial-gradient(#0f172a 20%, transparent 21%),
            radial-gradient(#22d3ee 8%, transparent 10%);
          background-size: 24px 24px, 24px 24px, 80px 80px;
          background-position: 0 0, 12px 12px, 24px 18px;
        }
        .shaft-obsidian {
          background-color: #170f2b;
          background-image:
            radial-gradient(#2e1065 20%, transparent 21%),
            radial-gradient(#a855f7 8%, transparent 10%);
          background-size: 26px 26px, 76px 76px;
          background-position: 0 0, 16px 20px;
        }
        .shaft-magma {
          background-color: #450a0a;
          background-image:
            radial-gradient(#ea580c 14%, transparent 16%),
            radial-gradient(#facc15 6%, transparent 8%);
          background-size: 32px 32px, 64px 64px;
          background-position: 0 0, 18px 14px;
        }
        @keyframes digBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }
        .animate-dig-bounce { animation: digBounce 0.35s ease-in-out infinite; }
        @keyframes pickaxeSwing {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(35deg); }
        }
        .animate-pickaxe-swing { animation: pickaxeSwing 0.35s ease-in-out infinite; }
        @keyframes shakeX {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .animate-shake { animation: shakeX 0.35s ease-in-out; }
      `}</style>

      {/* Control flotante de Música (MP3 + respaldo 8-bit) */}
      <div className="fixed top-3 right-3 z-50 flex items-center gap-2 bg-stone-950/90 border-2 border-amber-500 px-2.5 py-1.5 shadow-[0_3px_0_#000]">
        <button
          onClick={toggleMusic}
          title={musicOn ? 'Silenciar música' : 'Activar música'}
          className="text-amber-400 hover:text-amber-300 flex items-center gap-1"
        >
          {musicOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-stone-400" />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="w-16 sm:w-20 accent-amber-400 cursor-pointer"
        />
      </div>

      {/* Toast flotante */}
      {toastMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-amber-400 text-stone-950 font-pixel text-[10px] sm:text-xs border-2 border-black shadow-[0_4px_0_#000] rounded-sm">
          {toastMsg}
        </div>
      )}

      {/* ==========================================
          PANTALLA 1: INICIO / CREAR O UNIRSE
         ========================================== */}
      {!roomData && (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-xl bg-stone-900/95 border-4 border-stone-600 p-6 sm:p-8 shadow-[0_8px_0_#000]">
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-900/80 border-2 border-purple-400 text-purple-200 font-pixel text-[10px] mb-3">
                <Pickaxe className="w-3.5 h-3.5" />
                POKÉAPI LIVE • 1–6 JUGADORES
              </div>
              <h1 className="font-pixel text-xl sm:text-2xl text-amber-400 drop-shadow-[0_3px_0_#000] leading-snug">
                PokéMine Rareza
              </h1>
              <p className="text-stone-300 text-sm mt-2">
                Nombra el Pokémon más raro según la consigna. Cuanto menos popular en internet, ¡más bloques cavas!
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block font-pixel text-[10px] text-stone-300 mb-2">
                  Tu Nombre de Minero
                </label>
                <input
                  type="text"
                  maxLength={16}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Ej. AshKetchum"
                  className="w-full px-3 py-2.5 bg-stone-950 border-2 border-stone-500 text-white focus:border-amber-400 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block font-pixel text-[10px] text-stone-300 mb-2">
                  Color de Avatar
                </label>
                <div className="flex flex-wrap gap-2">
                  {MINER_COLORS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedColor(c.id)}
                      className={`p-1.5 border-2 transition-transform ${
                        selectedColor === c.id
                          ? 'border-amber-400 bg-stone-800 scale-105'
                          : 'border-stone-700 bg-stone-950'
                      }`}
                    >
                      <div className={`w-6 h-6 ${c.bg} border border-black`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handleCreateRoom}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 active:translate-y-0.5 text-white font-pixel text-[11px] border-2 border-black shadow-[0_4px_0_#064e3b] flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  CREAR SALA
                </button>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={5}
                    value={roomCodeInput}
                    onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                    placeholder="CÓDIGO"
                    className="w-24 flex-1 px-2 py-2 bg-stone-950 border-2 border-stone-500 text-center font-pixel text-xs uppercase text-amber-300 focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    onClick={handleJoinRoom}
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-500 active:translate-y-0.5 text-white font-pixel text-[10px] border-2 border-black shadow-[0_4px_0_#0c4a6e]"
                  >
                    UNIRSE
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t-2 border-stone-700">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-stone-950/70 p-3 border-2 border-stone-700">
                  <div className="flex items-center gap-2 text-xs text-stone-300">
                    <Bot className="w-4 h-4 text-purple-400" />
                    <span>Probar con Bots:</span>
                    <select
                      value={botCount}
                      onChange={(e) => setBotCount(Number(e.target.value))}
                      className="bg-stone-800 border border-stone-500 px-2 py-1 text-white text-xs"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'bot' : 'bots'} ({n + 1} cols)
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={handleStartBotMode}
                    className="w-full sm:w-auto px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-pixel text-[10px] border-2 border-black shadow-[0_3px_0_#3b0764]"
                  >
                    JUGAR CON BOTS
                  </button>
                </div>
              </div>

              <div className="text-center text-[11px] text-stone-400 flex items-center justify-center gap-2">
                {isLoadingIndex ? (
                  <span>Cargando Pokédex completa...</span>
                ) : (
                  <span>✓ {pokemonIndex.length} Pokémon listos desde PokéAPI</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          PANTALLA 2: LOBBY DE SALA
         ========================================== */}
      {roomData && roomData.status === 'lobby' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-stone-900/95 border-4 border-stone-600 p-5 sm:p-8 shadow-[0_8px_0_#000]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-stone-700 pb-4 mb-5">
              <div>
                <p className="text-stone-400 uppercase font-pixel text-[9px]">
                  {isLocalBotMode ? 'Modo Prueba Local' : 'Código de Sala'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-pixel text-xl text-amber-400 tracking-widest">
                    {roomData.code}
                  </span>
                  {!isLocalBotMode && (
                    <button
                      onClick={handleCopyCode}
                      className="p-1.5 bg-stone-800 hover:bg-stone-700 border border-stone-500 text-stone-200"
                      title="Copiar código"
                    >
                      {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-950 border border-stone-600 font-pixel text-[10px]">
                  <Users className="w-3.5 h-3.5 text-sky-400" />
                  {playersList.length}/6
                </div>
                <button
                  onClick={handleLeaveRoom}
                  className="p-2 bg-red-900/70 hover:bg-red-800 border border-red-600 text-red-100 text-xs flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" /> Salir
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {playersList.map((p) => {
                const c = MINER_COLORS.find((x) => x.id === p.color) || MINER_COLORS[0];
                return (
                  <div
                    key={p.id}
                    className="bg-stone-950 border-2 border-stone-700 p-3 flex flex-col items-center text-center"
                  >
                    <MinerSprite colorCfg={c} isDigging={false} />
                    <div className="flex items-center gap-1 mt-1">
                      {p.id === roomData.hostId && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                      <span className="font-bold text-sm truncate max-w-[120px]">{p.name}</span>
                    </div>
                    {p.isBot && (
                      <span className="text-[10px] text-purple-300 font-pixel mt-0.5">BOT</span>
                    )}
                  </div>
                );
              })}
            </div>

            {isHost ? (
              <div className="bg-stone-950/80 border-2 border-stone-700 p-4 mb-6 space-y-3">
                <p className="font-pixel text-[10px] text-amber-400">Opciones de Partida</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="flex flex-col gap-1">
                    <span className="text-stone-400">Rondas</span>
                    <select
                      value={roomData.settings?.totalRounds || 7}
                      onChange={(e) =>
                        persistRoomUpdate({
                          ...roomData,
                          settings: { ...roomData.settings, totalRounds: Number(e.target.value) },
                        })
                      }
                      className="bg-stone-800 border border-stone-600 px-2 py-1.5 text-white"
                    >
                      {[3, 5, 7, 10].map((r) => (
                        <option key={r} value={r}>
                          {r} rondas
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex flex-col gap-1">
                    <span className="text-stone-400">Temporizador por ronda</span>
                    <div className="flex gap-2">
                      <select
                        value={
                          [0, 15, 20, 30, 45, 60].includes(roomData.settings?.timerSec ?? 30)
                            ? roomData.settings?.timerSec ?? 30
                            : 'custom'
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'custom') {
                            const parsed = Math.max(5, Math.min(300, Number(customTimerInput) || 25));
                            persistRoomUpdate({
                              ...roomData,
                              settings: { ...roomData.settings, timerSec: parsed },
                            });
                          } else {
                            persistRoomUpdate({
                              ...roomData,
                              settings: { ...roomData.settings, timerSec: Number(val) },
                            });
                          }
                        }}
                        className="flex-1 bg-stone-800 border border-stone-600 px-2 py-1.5 text-white"
                      >
                        <option value={0}>Sin límite</option>
                        <option value={15}>15 segundos</option>
                        <option value={20}>20 segundos</option>
                        <option value={30}>30 segundos</option>
                        <option value={45}>45 segundos</option>
                        <option value={60}>60 segundos</option>
                        <option value="custom">Personalizado...</option>
                      </select>
                      {![0, 15, 20, 30, 45, 60].includes(roomData.settings?.timerSec ?? 30) && (
                        <input
                          type="number"
                          min={5}
                          max={300}
                          value={customTimerInput}
                          onChange={(e) => {
                            setCustomTimerInput(e.target.value);
                            const n = Number(e.target.value);
                            if (n >= 5 && n <= 300) {
                              persistRoomUpdate({
                                ...roomData,
                                settings: { ...roomData.settings, timerSec: n },
                              });
                            }
                          }}
                          placeholder="seg"
                          className="w-16 bg-stone-900 border border-amber-400 px-2 py-1 text-center text-amber-300"
                        />
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={roomData.settings?.strictValidation !== false}
                      onChange={(e) =>
                        persistRoomUpdate({
                          ...roomData,
                          settings: { ...roomData.settings, strictValidation: e.target.checked },
                        })
                      }
                      className="w-4 h-4 accent-emerald-400"
                    />
                    <span className="text-stone-200">Validación estricta</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!roomData.settings?.antiRepeat}
                      onChange={(e) =>
                        persistRoomUpdate({
                          ...roomData,
                          settings: { ...roomData.settings, antiRepeat: e.target.checked },
                        })
                      }
                      className="w-4 h-4 accent-amber-400"
                    />
                    <span className="text-stone-200">Anti-repetición</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!roomData.settings?.autoReveal}
                      onChange={(e) =>
                        persistRoomUpdate({
                          ...roomData,
                          settings: { ...roomData.settings, autoReveal: e.target.checked },
                        })
                      }
                      className="w-4 h-4 accent-purple-400"
                    />
                    <span className="text-stone-200">Auto-revelar al terminar</span>
                  </label>
                </div>
              </div>
            ) : (
              <p className="text-center text-stone-400 text-sm mb-6">
                Esperando a que el anfitrión inicie la partida...
              </p>
            )}

            {isHost && (
              <button
                onClick={handleStartGame}
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-pixel text-xs border-2 border-black shadow-[0_4px_0_#78350f] flex items-center justify-center gap-2"
              >
                <Pickaxe className="w-4 h-4" />
                INICIAR PARTIDA
              </button>
            )}
          </div>
        </div>
      )}

      {/* ==========================================
          PANTALLA 3: JUEGO (COLUMNAS DINÁMICAS 1-6)
         ========================================== */}
      {roomData && (roomData.status === 'playing' || roomData.status === 'revealed') && (
        <div className="min-h-screen flex flex-col">
          <header className="w-full bg-stone-950/90 border-b-4 border-stone-700 p-3 sm:p-4 sticky top-0 z-30">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pr-28 sm:pr-36">
                <div className="flex items-center gap-3">
                  <span className="font-pixel text-[10px] sm:text-xs text-amber-400">
                    Pregunta {roomData.currentRound} de {roomData.settings?.totalRounds || 7}
                  </span>
                  {timeLeft !== null && roomData.status === 'playing' && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-pixel text-[11px] border-2 border-black shadow-[0_2px_0_#000] ${
                        timeLeft <= 5
                          ? 'bg-red-600 text-white animate-pulse'
                          : timeLeft <= Math.ceil(timerDuration * 0.4)
                          ? 'bg-amber-500 text-stone-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {allPlayersReady ? 'LISTO' : timeLeft === 0 ? '¡TIEMPO!' : `${timeLeft}s`}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-pixel text-stone-400 hidden sm:inline">
                    SALA: {roomData.code}
                  </span>
                  <button
                    onClick={handleLeaveRoom}
                    className="px-2 py-1 bg-stone-800 hover:bg-stone-700 border border-stone-600 text-[10px] font-pixel text-stone-200"
                  >
                    Salir
                  </button>
                </div>
              </div>

              <div className="w-full bg-gradient-to-r from-[#2e1065] via-[#3b0764] to-[#2e1065] border-4 border-[#a78bfa] px-4 py-2.5 shadow-[0_4px_0_#000]">
                <p className="text-purple-200 text-xs sm:text-sm font-retro tracking-wide">
                  {currentPrompt?.title}
                </p>
                <h2 className="font-pixel text-sm sm:text-lg text-white drop-shadow-[0_2px_0_#000] mt-0.5">
                  {currentPrompt?.label}
                </h2>
                {timeLeft !== null && timerDuration > 0 && roomData.status === 'playing' && (
                  <div className="w-full h-2.5 bg-stone-950 border-2 border-black mt-2 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        timeLeft <= 5
                          ? 'bg-red-500 animate-pulse'
                          : timeLeft <= Math.ceil(timerDuration * 0.4)
                          ? 'bg-amber-400'
                          : 'bg-emerald-500'
                      }`}
                      style={{
                        width: `${Math.max(0, Math.min(100, (timeLeft / timerDuration) * 100))}%`,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 p-3 sm:p-5">
            <div className={`grid gap-3 sm:gap-4 ${getGridColsClass(playersList.length)}`}>
              {playersList.map((p) => {
                const c = MINER_COLORS.find((x) => x.id === p.color) || MINER_COLORS[0];
                const isMe = p.id === myId;
                const result = p.roundResult;
                const layer = getGeologicalLayer(p.score || 0);
                const depthPx = Math.min(280, 90 + (p.score || 0) * 2.2);

        const lastPts = result?.points ?? result?.blocksEarned ?? 0;
        const isRevealed = roomData.status === 'revealed' || Boolean(result?.pokemonName);
        const spriteUrl = result?.sprite || result?.image || null;
        const resultStatus =
          roomData.status === 'revealed'
            ? result?.isValid
              ? 'success'
              : 'fail'
            : null;
               const rawRarity = String(
          result?.rarity || result?.tier || result?.rarityTier || result?.rarity_tier || ''
        )
          .trim()
          .toLowerCase();

        const rarityTier = rawRarity
          ? rawRarity.includes('legend')
            ? 'legendary'
            : rawRarity.includes('epic') || rawRarity.includes('épic')
              ? 'epic'
              : rawRarity.includes('rare') || rawRarity.includes('rar')
                ? 'rare'
                : 'common'
          : lastPts >= 17
            ? 'epic'
            : lastPts >= 12
              ? 'rare'
              : lastPts > 0
                ? 'common'
                : null;


        return (
          <div key={p.id} className="flex flex-col gap-1.5">
            <MinerLane
              player={{
                ...p,
                name: `${p.name}${p.id === roomData.hostId ? ' ★' : ''}${isMe ? ' (tú)' : ''}`,
                colorId: p.color || c?.id || 'red',
              }}
              score={p.score || 0}
              lastPoints={lastPts}
              isDigging={roomData.status === 'revealed' && (result?.blocksEarned || 0) > 0}
              resultStatus={resultStatus}
              rarityTier={rarityTier}
              revealed={isRevealed}
              spriteUrl={spriteUrl}
              zoneChanged={false}
            />

            {isHost && roomData.status === 'revealed' && (
              <div className="flex justify-center gap-1">
                <button
                  onClick={() => handleHostOverride(p.id, true)}
                  title="Aceptar respuesta"
                  className="p-1 bg-emerald-700 hover:bg-emerald-600 border border-black text-white rounded"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleHostOverride(p.id, false)}
                  title="Anular (0 bloques)"
                  className="p-1 bg-red-700 hover:bg-red-600 border border-black text-white rounded"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        );
      })}

            </div>
          </main>

          <footer className="sticky bottom-0 z-30 bg-stone-950/95 border-t-4 border-stone-700 p-3 sm:p-4">
            <div className="max-w-4xl mx-auto">
              {validationError && roomData.status === 'playing' && (
                <div className="mb-2 px-3 py-1.5 bg-red-900/95 border-2 border-red-400 text-red-100 text-xs font-bold flex items-center gap-2 shadow-[0_2px_0_#000]">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-amber-300" />
                  <span>{validationError}</span>
                </div>
              )}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {roomData.status === 'playing' && (
                  <>
                    <div className={`relative flex-1 ${shakeInput ? 'animate-shake' : ''}`} ref={searchRef}>
                      <div
                        className={`flex items-center bg-stone-900 border-2 ${
                          validationError
                            ? 'border-red-500'
                            : isTimeUp
                            ? 'border-stone-700 opacity-60'
                            : 'border-stone-500 focus-within:border-amber-400'
                        }`}
                      >
                        <Search className="w-4 h-4 text-stone-400 ml-3 shrink-0" />
                        <input
                          type="text"
                          disabled={isTimeUp}
                          value={guessInput}
                          onChange={(e) => {
                            setGuessInput(e.target.value);
                            setValidationError('');
                            setShowSuggestions(true);
                          }}
                          onFocus={() => setShowSuggestions(true)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleLockGuess();
                          }}
                          placeholder={
                            isTimeUp
                              ? 'Tiempo agotado (Sin respuesta)'
                              : myPlayer?.ready
                              ? 'Respuesta bloqueada (puedes cambiarla)'
                              : 'Escribe un Pokémon (ej. Dewgong, Snom)...'
                          }
                          className="w-full px-3 py-2.5 bg-transparent text-white text-sm focus:outline-none disabled:cursor-not-allowed"
                        />
                      </div>

                      {showSuggestions && !isTimeUp && suggestions.length > 0 && (
                        <ul className="absolute bottom-full left-0 right-0 mb-1 bg-stone-900 border-2 border-amber-400 shadow-[0_-4px_0_#000] max-h-52 overflow-y-auto z-40">
                          {suggestions.map((s) => (
                            <li key={s.name}>
                              <button
                                type="button"
                                onClick={() => {
                                  setGuessInput(s.display);
                                  setShowSuggestions(false);
                                  handleLockGuess(s.name);
                                }}
                                className="w-full text-left px-3 py-2 text-sm hover:bg-amber-500 hover:text-stone-950 font-medium flex justify-between"
                              >
                                <span>{s.display}</span>
                                <span className="text-[10px] opacity-60">{s.name}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <button
                      onClick={() => handleLockGuess()}
                      disabled={isSubmitting || isTimeUp}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-pixel text-[10px] border-2 border-black shadow-[0_3px_0_#064e3b]"
                    >
                      {isTimeUp ? 'BLOQUEADO' : isSubmitting ? 'VALIDANDO...' : 'BLOQUEAR'}
                    </button>

                    {isHost && (
                      <button
                        onClick={handleRevealRound}
                        disabled={!canReveal}
                        title={
                          canReveal
                            ? 'Revelar resultados y cavar'
                            : 'Espera a que todos respondan o termine el tiempo'
                        }
                        className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-stone-950 font-pixel text-[10px] border-2 border-black shadow-[0_3px_0_#78350f] flex items-center justify-center gap-1.5"
                      >
                        <Pickaxe className="w-3.5 h-3.5" />
                        REVELAR Y CAVAR
                      </button>
                    )}
                  </>
                )}

                {roomData.status === 'revealed' && isHost && (
                  <button
                    onClick={handleNextRound}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-pixel text-xs border-2 border-black shadow-[0_4px_0_#3b0764] flex items-center justify-center gap-2"
                  >
                    {roomData.currentRound >= (roomData.settings?.totalRounds || 7)
                      ? 'VER PODIO FINAL'
                      : 'SIGUIENTE PREGUNTA'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {roomData.status === 'revealed' && !isHost && (
                  <p className="w-full text-center text-stone-300 font-pixel text-[10px]">
                    Esperando al anfitrión para la siguiente pregunta...
                  </p>
                )}
              </div>
            </div>
          </footer>
        </div>
      )}

      {/* ==========================================
          PANTALLA 4: PODIO FINAL
         ========================================== */}
      {roomData && roomData.status === 'finished' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-stone-900/95 border-4 border-amber-500 p-6 sm:p-8 shadow-[0_8px_0_#000]">
            <div className="text-center mb-6">
              <Trophy className="w-12 h-12 text-amber-400 mx-auto mb-2" />
              <h2 className="font-pixel text-xl text-amber-400">PODIO FINAL</h2>
            </div>

            <div className="space-y-2.5 mb-6">
              {[...playersList]
                .sort((a, b) => (b.score || 0) - (a.score || 0))
                .map((p, idx) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between p-3 border-2 ${
                      idx === 0
                        ? 'bg-amber-950/60 border-amber-400'
                        : 'bg-stone-950 border-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-pixel text-sm text-amber-400 w-7">#{idx + 1}</span>
                      <span className="font-bold text-sm">{p.name}</span>
                    </div>
                    <span className="font-pixel text-xs text-emerald-400">
                      {p.score || 0} bloques
                    </span>
                  </div>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-xs">
              <div className="bg-stone-950 border-2 border-purple-700 p-3">
                <p className="font-pixel text-[9px] text-purple-300 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> MÁS RARO
                </p>
                <p className="font-bold text-white">
                  {finalStats.rarest ? `${finalStats.rarest.pokemonName} (+${finalStats.rarest.blocks})` : '—'}
                </p>
                <p className="text-stone-400 text-[11px]">{finalStats.rarest?.playerName || ''}</p>
              </div>
              <div className="bg-stone-950 border-2 border-emerald-700 p-3">
                <p className="font-pixel text-[9px] text-emerald-300 mb-1 flex items-center gap-1">
                  <Flame className="w-3 h-3" /> MÁS MAINSTREAM
                </p>
                <p className="font-bold text-white">
                  {finalStats.commonest ? `${finalStats.commonest.pokemonName} (+${finalStats.commonest.blocks})` : '—'}
                </p>
                <p className="text-stone-400 text-[11px]">{finalStats.commonest?.playerName || ''}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {isHost && (
                <>
                  <button
                    onClick={handleStartGame}
                    className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-pixel text-xs border-2 border-black shadow-[0_4px_0_#78350f] flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    REVANCHA
                  </button>
                  <button
                    onClick={handleReturnToLobby}
                    className="flex-1 py-3 bg-sky-600 hover:bg-sky-500 text-white font-pixel text-xs border-2 border-black shadow-[0_4px_0_#0c4a6e]"
                  >
                    SALA DE ESPERA
                  </button>
                </>
              )}
              <button
                onClick={handleLeaveRoom}
                className="flex-1 py-3 bg-stone-700 hover:bg-stone-600 text-white font-pixel text-xs border-2 border-black shadow-[0_4px_0_#000]"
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
