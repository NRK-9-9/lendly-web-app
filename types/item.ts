export interface Item {
  id: string;
  title: string;
  description: string;
  price: number;
  priceUnit: 'day' | 'week' | 'month';
  location: string;
  imageUrls: string[];
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair';
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
  status: 'available' | 'rented' | 'maintenance' | 'hidden';
}

export interface ItemCreateInput extends Omit<Item, 'id' | 'createdAt' | 'updatedAt'> {}

export interface ItemUpdateInput extends Partial<Omit<Item, 'id' | 'createdAt' | 'updatedAt'>> {}