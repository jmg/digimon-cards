import cartas from './cartas.json';

export const CARTAS = cartas;

// Metadatos de presentación por categoría. Cada entrada trae etiqueta en/es;
// el contenido de las cartas (nombres, ataques, efectos) es texto original del
// juego en inglés y no se traduce.

export const NIVELES = {
  R: { en: 'Rookie', es: 'Rookie', color: '#4ade80' },
  A: { en: 'Armor', es: 'Armor', color: '#c084fc' },
  C: { en: 'Champion', es: 'Champion', color: '#facc15' },
  U: { en: 'Ultimate', es: 'Ultimate', color: '#f87171' },
};

export const ESPECIALIDADES = {
  Fire: { en: 'Fire', es: 'Fuego', color: '#ff6b35', emoji: '🔥' },
  Ice: { en: 'Ice', es: 'Hielo', color: '#3fb6ff', emoji: '❄️' },
  Nature: { en: 'Nature', es: 'Naturaleza', color: '#5fd97a', emoji: '🌿' },
  Darkness: { en: 'Darkness', es: 'Oscuridad', color: '#a06bff', emoji: '🌑' },
  Rare: { en: 'Rare', es: 'Rara', color: '#ffd24a', emoji: '⭐' },
};

export const TIPOS = {
  Digimon: { en: 'Digimon', es: 'Digimon', color: '#38bdf8' },
  'Opción': { en: 'Option', es: 'Opción', color: '#f472b6' },
  'Digivolución': { en: 'Digivolve', es: 'Digivolución', color: '#a3e635' },
};

export const slug = (c) => String(c.id).padStart(3, '0');

// Etiqueta de una entrada de categoría en el idioma pedido (fallback a inglés).
export const catLabel = (entry, lang) => (entry ? entry[lang] || entry.en : '');
