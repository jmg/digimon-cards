import cartas from './cartas.json';

export const CARTAS = cartas;

// Metadatos de presentación por categoría --------------------------------

export const NIVELES = {
  R: { label: 'Rookie', color: '#4ade80' },
  A: { label: 'Armor', color: '#c084fc' },
  C: { label: 'Champion', color: '#facc15' },
  U: { label: 'Ultimate', color: '#f87171' },
};

export const ESPECIALIDADES = {
  Fire: { label: 'Fuego', color: '#ff6b35', emoji: '🔥' },
  Ice: { label: 'Hielo', color: '#3fb6ff', emoji: '❄️' },
  Nature: { label: 'Naturaleza', color: '#5fd97a', emoji: '🌿' },
  Darkness: { label: 'Oscuridad', color: '#a06bff', emoji: '🌑' },
  Rare: { label: 'Rara', color: '#ffd24a', emoji: '⭐' },
};

export const TIPOS = {
  Digimon: { color: '#38bdf8' },
  'Opción': { color: '#f472b6' },
  'Digivolución': { color: '#a3e635' },
};

export const slug = (c) => String(c.id).padStart(3, '0');
