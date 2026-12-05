/**
 * Unified Icon Registry powered exclusively by FontAwesome
 * (react-native-vector-icons/FontAwesome)
 */

export interface VectorIconEntry {
  type: 'vector';
  glyph: string;
}

export interface CustomIconEntry {
  type: 'custom';
}

export type IconRegistryEntry = VectorIconEntry | CustomIconEntry;

// ──────────────────────────────────────────────
// All available icon names
// ──────────────────────────────────────────────
export type IconName =
  // Navigation / UI
  | 'home'
  | 'chart'
  | 'share'
  | 'settings'
  | 'clock'
  | 'bolt'
  | 'flame'
  | 'trophy'
  | 'phone'
  | 'chevronRight'
  | 'chevronDown'
  | 'chevronLeft'
  | 'chevronUp'
  | 'heart'
  | 'lock'
  | 'image'
  | 'message'
  | 'arrowRight'
  | 'arrowLeft'
  | 'check'
  | 'close'
  | 'search'
  | 'menu'
  | 'user'
  | 'bell'
  | 'star'
  | 'starOutline'
  | 'edit'
  | 'trash'
  | 'download'
  | 'upload'
  | 'camera'
  | 'eye'
  | 'eyeOff'
  | 'info'
  | 'warning'
  | 'help'
  | 'refresh'
  | 'filter'
  | 'calendar'
  | 'link'
  | 'copy'
  | 'logout'
  | 'swords'
  | 'crown'
  | 'medal'
  | 'sparkles'
  | 'moon'
  | 'sun'
  | 'palette'
  | 'goalsTarget'
  | 'insightsChart'
  | 'settingsGear'
  // Social / Brand (outline / standard FontAwesome glyphs)
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'twitter'
  | 'linkedin'
  | 'github'
  | 'whatsapp'
  | 'telegram'
  | 'discord'
  | 'tiktok'
  // Social / Brand (filled favicon style)
  | 'instagramFavicon'
  | 'facebookFavicon'
  | 'youtubeFavicon'
  // Unique Brainuse brand icons
  | 'brain'
  | 'mascotFavicon'
  | 'brandEmblem';

// ──────────────────────────────────────────────
// The FontAwesome registry
// ──────────────────────────────────────────────
export const ICON_REGISTRY: Record<IconName, IconRegistryEntry> = {
  // ── Navigation / UI ────────────────────────
  home:         { type: 'vector', glyph: 'home' },
  chart:        { type: 'vector', glyph: 'bar-chart' },
  share:        { type: 'vector', glyph: 'share-alt' },
  settings:     { type: 'vector', glyph: 'cog' },
  clock:        { type: 'vector', glyph: 'clock-o' },
  bolt:         { type: 'vector', glyph: 'bolt' },
  flame:        { type: 'vector', glyph: 'fire' },
  trophy:       { type: 'vector', glyph: 'trophy' },
  phone:        { type: 'vector', glyph: 'phone' },
  chevronRight: { type: 'vector', glyph: 'chevron-right' },
  chevronDown:  { type: 'vector', glyph: 'chevron-down' },
  chevronLeft:  { type: 'vector', glyph: 'chevron-left' },
  chevronUp:    { type: 'vector', glyph: 'chevron-up' },
  heart:        { type: 'vector', glyph: 'heart' },
  lock:         { type: 'vector', glyph: 'lock' },
  image:        { type: 'vector', glyph: 'image' },
  message:      { type: 'vector', glyph: 'comment-o' },
  arrowRight:   { type: 'vector', glyph: 'arrow-right' },
  arrowLeft:    { type: 'vector', glyph: 'arrow-left' },
  check:        { type: 'vector', glyph: 'check' },
  close:        { type: 'vector', glyph: 'times' },
  search:       { type: 'vector', glyph: 'search' },
  menu:         { type: 'vector', glyph: 'bars' },
  user:         { type: 'vector', glyph: 'user-circle-o' },
  bell:         { type: 'vector', glyph: 'bell-o' },
  star:         { type: 'vector', glyph: 'star' },
  starOutline:  { type: 'vector', glyph: 'star-o' },
  edit:         { type: 'vector', glyph: 'pencil' },
  trash:        { type: 'vector', glyph: 'trash-o' },
  download:     { type: 'vector', glyph: 'download' },
  upload:       { type: 'vector', glyph: 'upload' },
  camera:       { type: 'vector', glyph: 'camera' },
  eye:          { type: 'vector', glyph: 'eye' },
  eyeOff:       { type: 'vector', glyph: 'eye-slash' },
  info:         { type: 'vector', glyph: 'info-circle' },
  warning:      { type: 'vector', glyph: 'exclamation-triangle' },
  help:         { type: 'vector', glyph: 'question-circle' },
  refresh:      { type: 'vector', glyph: 'refresh' },
  filter:       { type: 'vector', glyph: 'filter' },
  calendar:     { type: 'vector', glyph: 'calendar-o' },
  link:         { type: 'vector', glyph: 'link' },
  copy:         { type: 'vector', glyph: 'clone' },
  logout:       { type: 'vector', glyph: 'sign-out' },
  swords:       { type: 'custom' },
  crown:        { type: 'custom' },
  goalsTarget:  { type: 'custom' },
  insightsChart:{ type: 'custom' },
  settingsGear: { type: 'custom' },
  medal:        { type: 'custom' },
  sparkles:     { type: 'custom' },
  moon:         { type: 'vector', glyph: 'moon-o' },
  sun:          { type: 'vector', glyph: 'sun-o' },
  palette:      { type: 'vector', glyph: 'paint-brush' },

  // ── Social / Brand (FontAwesome native glyphs) ──
  instagram:    { type: 'vector', glyph: 'instagram' },
  facebook:     { type: 'vector', glyph: 'facebook' },
  youtube:      { type: 'vector', glyph: 'youtube-play' },
  twitter:      { type: 'vector', glyph: 'twitter' },
  linkedin:     { type: 'vector', glyph: 'linkedin' },
  github:       { type: 'vector', glyph: 'github' },
  whatsapp:     { type: 'vector', glyph: 'whatsapp' },
  telegram:     { type: 'vector', glyph: 'telegram' },
  discord:      { type: 'vector', glyph: 'gamepad' },
  tiktok:       { type: 'vector', glyph: 'music' },

  // ── Social / Brand (filled favicons) ──
  instagramFavicon: { type: 'custom' },
  facebookFavicon:  { type: 'custom' },
  youtubeFavicon:   { type: 'custom' },

  // ── Brainuse mascot & emblem ──
  brain:          { type: 'vector', glyph: 'lightbulb-o' },
  mascotFavicon:  { type: 'vector', glyph: 'lightbulb-o' },
  brandEmblem:    { type: 'custom' },
};

// ──────────────────────────────────────────────
// Brand color map for social icons
// ──────────────────────────────────────────────
export const SOCIAL_BRAND_COLORS: Partial<Record<IconName, string>> = {
  instagram:        '#E4405F',
  instagramFavicon: '#E4405F',
  youtube:          '#FF0000',
  youtubeFavicon:   '#FF0000',
  facebook:         '#1877F2',
  facebookFavicon:  '#1877F2',
  twitter:          '#1DA1F2',
  linkedin:         '#0A66C2',
  github:           '#333333',
  whatsapp:         '#25D366',
  telegram:         '#26A5E4',
  discord:          '#5865F2',
  tiktok:           '#000000',
};
