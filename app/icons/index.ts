/**
 * Ícones do app (Phosphor, licença MIT), no estilo dos modelos:
 * - "fill": ícones de categoria e recurso (avião, cama, garfo e faca, câmera, alfinete, moedas...);
 * - "bold"/"regular": controles (setas, menu, fechar, editar...).
 *
 * Os nomes exportados são semânticos e estáveis; para trocar um desenho ou a espessura,
 * altere só aqui. Qualquer uso pode sobrescrever com a prop `weight`.
 */
import {
  PhAirplaneTilt, PhArrowClockwise, PhArrowDown, PhArrowLeft, PhArrowRight, PhArrowSquareOut, PhArrowUp,
  PhArrowsDownUp, PhArrowsLeftRight, PhBank, PhBed, PhBell, PhBellRinging, PhBellSlash, PhBuildings, PhBus,
  PhCalculator, PhCalendarDots, PhCalendarPlus, PhCamera, PhCaretDown, PhCaretRight, PhCastleTurret, PhCheck,
  PhCheckCircle, PhCircleNotch, PhClock, PhCloudSlash, PhCoins, PhCompass, PhCrown, PhDotsThreeVertical, PhEye,
  PhEyeSlash, PhFileText, PhFlask, PhForkKnife, PhHeart, PhHouse, PhImage, PhInfo, PhList, PhLock,
  PhMagicWand, PhMagnifyingGlass, PhMapPin, PhMapTrifold, PhMinus, PhMinusCircle, PhMoon, PhMountains,
  PhMusicNotes, PhPalette, PhPath, PhPencilSimple, PhPlus, PhRobot, PhSealCheck, PhShareNetwork, PhShieldCheck,
  PhShieldWarning, PhShoppingBag, PhSignIn, PhSignOut, PhSlidersHorizontal, PhSparkle, PhStar, PhSuitcaseRolling,
  PhSun, PhTent, PhThumbsUp, PhTicket, PhTimer, PhTrash, PhTray, PhTree, PhTreePalm, PhUser, PhUserPlus, PhUsers,
  PhUsersThree, PhWallet, PhWarning, PhWarningCircle, PhX, PhXCircle,
} from '@phosphor-icons/vue'
import { type Component, type FunctionalComponent, h } from 'vue'

type Weight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone'

function icon(component: Component, weight: Weight): FunctionalComponent {
  const wrapped: FunctionalComponent = (_, { attrs }) => h(component, { weight, ...attrs })
  wrapped.inheritAttrs = false
  return wrapped
}

const fill = (c: Component) => icon(c, 'fill')
const bold = (c: Component) => icon(c, 'bold')
const regular = (c: Component) => icon(c, 'regular')

// Categorias e recursos (preenchidos, como nos modelos)
export const Plane = fill(PhAirplaneTilt)
export const Ticket = fill(PhTicket)
export const Bus = fill(PhBus)
export const BedDouble = fill(PhBed)
export const UtensilsCrossed = fill(PhForkKnife)
export const Camera = fill(PhCamera)
export const MapPin = fill(PhMapPin)
export const MapPinned = fill(PhMapTrifold)
export const Coins = fill(PhCoins)
export const Wallet = fill(PhWallet)
export const CalendarDays = fill(PhCalendarDots)
export const CalendarPlus = fill(PhCalendarPlus)
export const Route = fill(PhPath)
export const Calculator = fill(PhCalculator)
export const Luggage = regular(PhSuitcaseRolling)
export const Star = fill(PhStar)
export const Users = fill(PhUsers)
export const UsersRound = fill(PhUsersThree)
export const Sparkles = fill(PhSparkle)
export const WandSparkles = fill(PhMagicWand)
export const Bot = fill(PhRobot)
export const Crown = fill(PhCrown)
export const ShieldCheck = fill(PhShieldCheck)
export const ShieldAlert = fill(PhShieldWarning)
export const BadgeCheck = fill(PhSealCheck)
export const FlaskConical = fill(PhFlask)
export const ThumbsUp = fill(PhThumbsUp)
export const BellRing = fill(PhBellRinging)
export const Info = fill(PhInfo)
export const TriangleAlert = fill(PhWarning)
export const CircleAlert = fill(PhWarningCircle)
export const CircleCheck = fill(PhCheckCircle)
export const CircleMinus = fill(PhMinusCircle)
export const CircleX = fill(PhXCircle)

// Interesses e tipos de hospedagem
export const Building2 = fill(PhBuildings)
export const House = fill(PhHouse)
export const Landmark = fill(PhBank)
export const Castle = fill(PhCastleTurret)
export const Mountain = fill(PhMountains)
export const Music = fill(PhMusicNotes)
export const Palette = fill(PhPalette)
export const Tent = fill(PhTent)
export const TreePalm = fill(PhTreePalm)
export const Trees = fill(PhTree)
export const ShoppingBag = fill(PhShoppingBag)

// Navegação e controles
export const Compass = regular(PhCompass)
export const Heart = regular(PhHeart)
export const UserRound = regular(PhUser)
export const UserPlus = regular(PhUserPlus)
export const Bell = regular(PhBell)
export const BellOff = regular(PhBellSlash)
export const Inbox = regular(PhTray)
export const CloudOff = regular(PhCloudSlash)
export const Clock = regular(PhClock)
export const Timer = regular(PhTimer)
export const Image = regular(PhImage)
export const Lock = regular(PhLock)
export const FileText = regular(PhFileText)
export const Eye = regular(PhEye)
export const EyeOff = regular(PhEyeSlash)
export const LogIn = regular(PhSignIn)
export const LogOut = regular(PhSignOut)
export const Pencil = regular(PhPencilSimple)
export const Trash2 = regular(PhTrash)
export const Share2 = regular(PhShareNetwork)
export const ExternalLink = regular(PhArrowSquareOut)
export const Settings2 = regular(PhSlidersHorizontal)
export const SlidersHorizontal = regular(PhSlidersHorizontal)
export const Search = bold(PhMagnifyingGlass)
export const SearchX = regular(PhMagnifyingGlass)
export const Menu = bold(PhList)
export const X = bold(PhX)
export const Check = bold(PhCheck)
export const Plus = bold(PhPlus)
export const Minus = bold(PhMinus)
export const ArrowLeft = bold(PhArrowLeft)
export const ArrowRight = bold(PhArrowRight)
export const ArrowUp = bold(PhArrowUp)
export const ArrowDown = bold(PhArrowDown)
export const ArrowLeftRight = bold(PhArrowsLeftRight)
export const ArrowUpDown = bold(PhArrowsDownUp)
export const ChevronDown = bold(PhCaretDown)
export const ChevronRight = bold(PhCaretRight)
export const EllipsisVertical = bold(PhDotsThreeVertical)
export const RotateCw = bold(PhArrowClockwise)
export const LoaderCircle = bold(PhCircleNotch)

// Tema
export const Sun = fill(PhSun)
export const Moon = fill(PhMoon)
