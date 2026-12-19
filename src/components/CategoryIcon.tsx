import {
  Pizza,
  Beef,
  Coffee,
  Sandwich,
  CakeSlice,
  CupSoda,
  UtensilsCrossed,
} from 'lucide-react';
import type { MenuCategoryId } from '../data/cafeData';

interface CategoryIconProps {
  categoryId: MenuCategoryId;
  className?: string;
}

export function CategoryIcon({
  categoryId,
  className = 'w-4 h-4 shrink-0',
}: CategoryIconProps) {
  switch (categoryId) {
    case 'pizza':
      return <Pizza className={className} aria-hidden="true" />;
    case 'burgers':
      return <Beef className={className} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className={className} aria-hidden="true" />;
    case 'sandwiches':
      return <Sandwich className={className} aria-hidden="true" />;
    case 'brownies':
      return <CakeSlice className={className} aria-hidden="true" />;
    case 'milkshakes':
      return <CupSoda className={className} aria-hidden="true" />;
    case 'snacks':
      return <UtensilsCrossed className={className} aria-hidden="true" />;
  }
}
