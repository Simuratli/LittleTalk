import {
  Bath,
  Blocks,
  BookOpen,
  Footprints,
  HandHeart,
  HeartHandshake,
  MessageCircleQuestionMark,
  MoonStar,
  PawPrint,
  Smile,
  Sparkles,
  Sunrise,
  Thermometer,
  Trees,
  Utensils,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";
import type { CategoryIconName } from "@/types/phrase";

const ICONS: Record<CategoryIconName, LucideIcon> = {
  sunrise: Sunrise,
  utensils: Utensils,
  bath: Bath,
  blocks: Blocks,
  trees: Trees,
  "moon-star": MoonStar,
  sparkles: Sparkles,
  "hand-heart": HandHeart,
  "message-question": MessageCircleQuestionMark,
  "heart-handshake": HeartHandshake,
  "paw-print": PawPrint,
  "book-open": BookOpen,
  "washing-machine": WashingMachine,
  smile: Smile,
  footprints: Footprints,
  thermometer: Thermometer,
};

export function CategoryIcon({
  name,
  className,
  strokeWidth = 1.75,
}: {
  name: CategoryIconName;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = ICONS[name];
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
