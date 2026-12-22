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
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
      <Icon aria-hidden className="size-4.5" />
    </span>
  );
}
