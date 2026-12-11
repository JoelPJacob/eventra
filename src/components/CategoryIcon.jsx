import {
  Dumbbell, Drama, Film, Gamepad2, Lightbulb, Mic, Music, Palette, PartyPopper,
  Presentation, Sparkles, Tent, Trophy, UtensilsCrossed,
} from 'lucide-react';

export const ICONS = {
  Music, Mic, PartyPopper, Trophy, Drama, UtensilsCrossed, Lightbulb,
  Presentation, Palette, Sparkles, Film, Gamepad2, Dumbbell, Tent,
};

export default function CategoryIcon({ name, ...props }) {
  const Icon = ICONS[name] || Sparkles;
  return <Icon {...props} />;
}
