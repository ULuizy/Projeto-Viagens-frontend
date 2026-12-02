/**
 * Ícones do app (Lucide, licença ISC). Os componentes usam só este módulo, então trocar de
 * biblioteca ou de espessura exige mudar apenas aqui.
 *
 * - Traço padrão do Lucide. Use `stroke-width` para ajustar um ícone específico.
 * - Para preencher um ícone (coração favoritado), passe `fill="currentColor"`; `Star` já vem preenchida.
 */
import { type Component, type FunctionalComponent, h } from 'vue'
import { Star as LucideStar } from 'lucide-vue-next'

export {
  ArrowDown, ArrowLeft, ArrowLeftRight, ArrowRight, ArrowUp, ArrowUpDown, BadgeCheck, Bed as BedDouble, Bell, BellOff,
  BellRing, Bot, Building2, Bus, Calculator, Calendar, CalendarDays, CalendarPlus, Camera, Car, Castle, Check,
  ChevronDown, ChevronRight, ChevronUp, CircleAlert, CircleCheck, CircleHelp, CircleMinus, CircleX, Clock, CloudOff,
  Coins, Compass, Crown, EllipsisVertical, ExternalLink, Eye, EyeOff, FileText, Flame, FlaskConical, GripVertical,
  Heart, House, Image, Inbox, Info, Landmark, List, LoaderCircle, Lock, LogIn, LogOut, Luggage, Map, MapPin, MapPinned,
  Menu, Minus, Mountain, Moon, Music, Navigation, Palette, Pencil, Plane, Plus, Route, RotateCw, Search, SearchX,
  Settings, Settings as Settings2, Share2, ShieldAlert, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, Sun,
  Tent, ThumbsUp, Ticket, Timer, Trash2, TreePalm, Trees, TriangleAlert, UserPlus, UserRound, Users, UsersRound,
  Utensils, UtensilsCrossed, Wallet, WandSparkles, Waves, X,
} from 'lucide-vue-next'

function filled(component: Component): FunctionalComponent {
  const wrapped: FunctionalComponent = (_, { attrs }) => h(component, { fill: 'currentColor', ...attrs })
  wrapped.inheritAttrs = false
  return wrapped
}

/** Estrela preenchida (avaliações). */
export const Star = filled(LucideStar)
