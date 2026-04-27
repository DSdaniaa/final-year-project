import { Apple, Clock, Sparkles } from 'lucide-react';

const FOOD_EMOJIS = {
  avocado: '🥑',
  salmon: '🐟',
  blueberry: '🫐',
  blueberries: '🫐',
  spinach: '🥬',
  walnut: '🌰',
  walnuts: '🌰',
  almond: '🌰',
  almonds: '🌰',
  tomato: '🍅',
  tomatoes: '🍅',
  carrot: '🥕',
  carrots: '🥕',
  yogurt: '🥛',
  egg: '🥚',
  eggs: '🥚',
  green: '🥗',
  tea: '🍵',
  oats: '🌾',
  oatmeal: '🌾',
  sweet: '🍠',
  potato: '🥔',
  banana: '🍌',
  orange: '🍊',
  lemon: '🍋',
  apple: '🍎',
  pomegranate: '🍎',
  watermelon: '🍉',
  papaya: '🍈',
  cucumber: '🥒',
  broccoli: '🥦',
  pumpkin: '🎃',
  fish: '🐟',
  chicken: '🍗',
  flax: '🌱',
  flaxseed: '🌱',
  seed: '🌱',
  seeds: '🌱',
  honey: '🍯',
  ginger: '🫚',
  garlic: '🧄',
  bell: '🫑',
  pepper: '🫑',
  cabbage: '🥬',
};

function pickEmoji(food) {
  if (!food) return '🥗';
  const lower = food.toLowerCase();
  for (const key of Object.keys(FOOD_EMOJIS)) {
    if (lower.includes(key)) return FOOD_EMOJIS[key];
  }
  return '🥗';
}

export default function NutritionCard({ item, index }) {
  return (
    <article className="card-soft animate-fade-up">
      <div className="flex items-start gap-4">
        <div className="grid h-14 w-14 flex-shrink-0 place-items-center rounded-2xl bg-cream-300 text-3xl shadow-soft">
          {pickEmoji(item.food)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-sage-700">
            Suggestion {index + 1}
          </p>
          <h3 className="mt-1 font-serif text-xl text-ink-700">
            {item.food}
          </h3>
        </div>
      </div>

      {item.why_for_you && (
        <div className="mt-4 rounded-2xl bg-sage-100 p-3.5">
          <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-sage-800">
            <Sparkles size={12} strokeWidth={1.5} /> Why for you
          </h4>
          <p className="mt-1 text-sm text-ink-700">{item.why_for_you}</p>
        </div>
      )}

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {item.timing && (
          <div className="rounded-2xl bg-blush-100 p-3.5">
            <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-ink-700">
              <Clock size={12} strokeWidth={1.5} /> When
            </h4>
            <p className="mt-1 text-sm text-ink-700">{item.timing}</p>
          </div>
        )}
        {item.portion && (
          <div className="rounded-2xl bg-cream-300 p-3.5">
            <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-ink-700">
              <Apple size={12} strokeWidth={1.5} /> Portion
            </h4>
            <p className="mt-1 text-sm text-ink-700">{item.portion}</p>
          </div>
        )}
      </div>
    </article>
  );
}
