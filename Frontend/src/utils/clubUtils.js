export function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const diff = Date.now() - dob.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)));
}

export function computeOverallRating(sports, player) {
  if (sports) {
    const metrics = [
      sports.explosiveness,
      sports.shootingAccuracy,
      sports.headingAccuracy,
      sports.ballControl,
      sports.teamSpirit,
      sports.ballRecovery,
      sports.endurance,
    ]
      .map((val) => Number.parseFloat(val))
      .filter((n) => !Number.isNaN(n) && n > 0);

    if (metrics.length > 0) {
      const avg = metrics.reduce((a, b) => a + b, 0) / metrics.length;
      const normalized = avg <= 10 ? Math.round(55 + avg * 4) : Math.round(avg);
      return Math.min(96, Math.max(65, normalized));
    }
  }

  // Deterministic fallback based on player idNo or name
  const seed = (player?.idNo || player?.surname || 'WSC')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return 72 + (seed % 18);
}

export function getShortPosition(position) {
  if (!position) return 'CM';
  const p = position.trim();
  const upper = p.toUpperCase();
  if (['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST', 'CF'].includes(upper)) {
    return upper;
  }
  const lower = p.toLowerCase();
  if (lower.includes('goal')) return 'GK';
  if (lower.includes('center back') || lower.includes('centre back')) return 'CB';
  if (lower.includes('left back')) return 'LB';
  if (lower.includes('right back')) return 'RB';
  if (lower.includes('defend')) return 'CB';
  if (lower.includes('defensive mid')) return 'CDM';
  if (lower.includes('attacking mid')) return 'CAM';
  if (lower.includes('midfield')) return 'CM';
  if (lower.includes('left wing')) return 'LW';
  if (lower.includes('right wing') || lower.includes('wing')) return 'RW';
  if (lower.includes('striker') || lower.includes('forward')) return 'ST';
  return upper.slice(0, 3);
}

export function getPositionCategory(position) {
  const short = getShortPosition(position);
  if (short === 'GK') return 'Goalkeeper';
  if (['CB', 'LB', 'RB', 'DEF'].includes(short)) return 'Defender';
  if (['ST', 'CF', 'LW', 'RW', 'FWD'].includes(short)) return 'Forward';
  return 'Midfielder';
}

const AFRICA_COUNTRIES = new Set([
  'senegal', 'nigeria', 'ghana', 'cameroon', 'morocco', 'cote d\'ivoire', 'ivory coast',
  'algeria', 'tunisia', 'egypt', 'mali', 'guinea', 'burkina faso', 'south africa',
  'kenya', 'tanzania', 'uganda', 'dr congo', 'congo', 'angola', 'zambia', 'zimbabwe',
]);

const EUROPE_COUNTRIES = new Set([
  'france', 'spain', 'england', 'united kingdom', 'uk', 'germany', 'italy', 'portugal',
  'netherlands', 'belgium', 'croatia', 'sweden', 'norway', 'denmark', 'switzerland',
  'poland', 'austria', 'scotland', 'ireland', 'serbia', 'greece', 'turkey',
]);

const SOUTH_AMERICA_COUNTRIES = new Set([
  'brazil', 'argentina', 'colombia', 'uruguay', 'chile', 'ecuador', 'peru',
  'paraguay', 'venezuela', 'bolivia',
]);

const ASIA_COUNTRIES = new Set([
  'japan', 'south korea', 'korea', 'china', 'india', 'saudi arabia', 'qatar',
  'uae', 'united arab emirates', 'iran', 'australia', 'thailand', 'vietnam', 'indonesia',
]);

export function getRegionForCountry(country) {
  if (!country) return 'Africa';
  const c = country.trim().toLowerCase();
  if (AFRICA_COUNTRIES.has(c)) return 'Africa';
  if (EUROPE_COUNTRIES.has(c)) return 'Europe';
  if (SOUTH_AMERICA_COUNTRIES.has(c)) return 'S. America';
  if (ASIA_COUNTRIES.has(c)) return 'Asia';
  return 'Europe';
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Just now';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Just now';
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

export function getInitials(name) {
  if (!name) return 'FE';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
