/**
 * Unified Icon Registry
 *
 * Maps logical icon names to either:
 *   1. A react-native-vector-icons glyph (library + glyph name)
 *   2. A custom SVG icon rendered inline (type: 'custom')
 *
 * Usage:
 *   import { ICON_REGISTRY, type IconName } from '../lib/iconRegistry';
 *   const entry = ICON_REGISTRY['home']; // { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'home' }
 */

export type VectorLibrary =
  | 'MaterialCommunityIcons'
  | 'Ionicons'
  | 'Feather'
  | 'FontAwesome5';

export interface VectorIconEntry {
  type: 'vector';
  library: VectorLibrary;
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
  // Social / Brand (outline style for settings rows)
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
  // Custom SVG (unique to Brainuse)
  | 'brain'
  | 'mascotFavicon'
  | 'brandEmblem';

// ──────────────────────────────────────────────
// The registry
// ──────────────────────────────────────────────
export const ICON_REGISTRY: Record<IconName, IconRegistryEntry> = {
  // ── Navigation / UI ────────────────────────
  home:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'home-outline' },
  chart:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'chart-bar' },
  share:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'share-outline' },
  settings:     { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'cog-outline' },
  clock:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'clock-outline' },
  bolt:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'lightning-bolt' },
  flame:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'fire' },
  trophy:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'trophy-outline' },
  phone:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'cellphone' },
  chevronRight: { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'chevron-right' },
  chevronDown:  { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'chevron-down' },
  chevronLeft:  { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'chevron-left' },
  chevronUp:    { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'chevron-up' },
  heart:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'heart' },
  lock:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'lock-outline' },
  image:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'image-outline' },
  message:      { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'message-outline' },
  arrowRight:   { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'arrow-right' },
  arrowLeft:    { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'arrow-left' },
  check:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'check' },
  close:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'close' },
  search:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'magnify' },
  menu:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'menu' },
  user:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'account-outline' },
  bell:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'bell-outline' },
  star:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'star' },
  starOutline:  { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'star-outline' },
  edit:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'pencil-outline' },
  trash:        { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'trash-can-outline' },
  download:     { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'download-outline' },
  upload:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'upload-outline' },
  camera:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'camera-outline' },
  eye:          { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'eye-outline' },
  eyeOff:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'eye-off-outline' },
  info:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'information-outline' },
  warning:      { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'alert-outline' },
  help:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'help-circle-outline' },
  refresh:      { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'refresh' },
  filter:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'filter-outline' },
  calendar:     { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'calendar-outline' },
  link:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'link-variant' },
  copy:         { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'content-copy' },
  logout:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'logout' },
  swords:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'sword-cross' },

  // ── Social / Brand (outline for settings rows) ──
  instagram:    { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'instagram' },
  facebook:     { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'facebook' },
  youtube:      { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'youtube' },
  twitter:      { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'twitter' },
  linkedin:     { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'linkedin' },
  github:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'github' },
  whatsapp:     { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'whatsapp' },
  telegram:     { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'telegram' },
  discord:      { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'discord' },
  tiktok:       { type: 'vector', library: 'MaterialCommunityIcons', glyph: 'music-note' },

  // ── Social / Brand (filled favicon, custom SVG) ──
  instagramFavicon: { type: 'custom' },
  facebookFavicon:  { type: 'custom' },
  youtubeFavicon:   { type: 'custom' },

  // ── Unique Brainuse brand icons (custom SVG) ──
  brain:          { type: 'custom' },
  mascotFavicon:  { type: 'custom' },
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
