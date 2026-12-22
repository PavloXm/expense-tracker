import {
  Banknote,
  Bus,
  HeartPulse,
  House,
  PiggyBank,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Ticket,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Entertainment: Ticket,
  Groceries: ShoppingCart,
  Health: HeartPulse,
  Housing: House,
  'Other expenses': ShoppingBag,
  'Other income': PiggyBank,
  Salary: Banknote,
  Transport: Bus,
};

/** Для невідомої категорії показує загальну іконку. */
export function CategoryIcon({ name }: { name: string }) {
  const Icon = ICONS[name] ?? Tag;
  return <Icon aria-hidden strokeWidth={1.75} className="size-5 shrink-0 text-muted" />;
}
