import {
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  CircleUserRound,
  ClipboardList,
  Hammer,
  Home,
  Map,
  Radio,
  Search,
  Sparkles,
  Star,
  WalletCards,
  Wind,
  Wrench,
  Zap,
  type LucideProps,
} from 'lucide-react-native';

const icons = {
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  CircleUserRound,
  ClipboardList,
  Hammer,
  Home,
  Map,
  Radio,
  Search,
  Sparkles,
  Star,
  WalletCards,
  Wind,
  Wrench,
  Zap,
};

export type IconName = keyof typeof icons;

export function AppIcon({ name, ...props }: LucideProps & { name: IconName }) {
  const Icon = icons[name];
  return <Icon {...props} />;
}
