import {
  KeyRound,
  FileText,
  BookOpen,
  Laptop,
  Watch,
  Wrench,
  Shirt,
  Pill,
  Package,
} from 'lucide-react';

export const ITEM_CATEGORIES = [
  { id: 'keys', label: 'Keys', icon: KeyRound },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'books', label: 'Books', icon: BookOpen },
  { id: 'electronics', label: 'Electronics', icon: Laptop },
  { id: 'accessories', label: 'Jewelry & Watches', icon: Watch },
  { id: 'tools', label: 'Tools & Hardware', icon: Wrench },
  { id: 'clothing', label: 'Clothing', icon: Shirt },
  { id: 'medical', label: 'Medical & First Aid', icon: Pill },
  { id: 'other', label: 'Other', icon: Package },
];

const CATEGORY_MAP = new Map(ITEM_CATEGORIES.map((cat) => [cat.id, cat]));

/**
 * Resolve category label and Lucide icon uniformly.
 */
export function getCategoryMeta(categoryId) {
  return CATEGORY_MAP.get(categoryId) || CATEGORY_MAP.get('other');
}
