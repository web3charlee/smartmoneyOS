import {
  RefreshCw, Grid3x3, TrendingUp, ShieldAlert, ArrowRight, Wallet, Sparkles,
  ChevronRight, Check, AlertTriangle, Activity, Search, ArrowLeftRight, Info,
  Pause, ExternalLink, Zap, Loader2,
} from "lucide-react";

const MAP = {
  "refresh-cw": RefreshCw,
  "grid-3x3": Grid3x3,
  "trending-up": TrendingUp,
  "shield-alert": ShieldAlert,
  "arrow-right": ArrowRight,
  wallet: Wallet,
  sparkles: Sparkles,
  "chevron-right": ChevronRight,
  check: Check,
  "alert-triangle": AlertTriangle,
  activity: Activity,
  search: Search,
  swap: ArrowLeftRight,
  info: Info,
  pause: Pause,
  external: ExternalLink,
  zap: Zap,
  spinner: Loader2,
};

export default function Icon({ name, size = 18, className = "" }) {
  const Cmp = MAP[name] ?? Info;
  return <Cmp size={size} className={className} />;
}
