export interface BreedOption {
  name: string;
  species: 'Dog' | 'Cat' | 'Bird' | 'Rabbit' | 'Other';
  earShape: 'floppy' | 'pointy' | 'round' | 'upright';
  popularCoat: string;
}

export const POPULAR_BREEDS: BreedOption[] = [
  // Dogs
  { name: 'Indian Pariah / Indie', species: 'Dog', earShape: 'pointy', popularCoat: 'Warm Brown' },
  { name: 'Rajapalayam', species: 'Dog', earShape: 'floppy', popularCoat: 'White' },
  { name: 'Mudhol Hound', species: 'Dog', earShape: 'floppy', popularCoat: 'Warm Brown' },
  { name: 'Chippiparai', species: 'Dog', earShape: 'pointy', popularCoat: 'Cream/Golden' },
  { name: 'Golden Retriever', species: 'Dog', earShape: 'floppy', popularCoat: 'Cream/Golden' },
  { name: 'Labrador Retriever', species: 'Dog', earShape: 'floppy', popularCoat: 'Cream/Golden' },
  { name: 'German Shepherd', species: 'Dog', earShape: 'pointy', popularCoat: 'Warm Brown' },
  { name: 'Shih Tzu', species: 'Dog', earShape: 'floppy', popularCoat: 'White' },
  { name: 'Pug', species: 'Dog', earShape: 'floppy', popularCoat: 'Warm Brown' },
  { name: 'Beagle', species: 'Dog', earShape: 'floppy', popularCoat: 'Spotted/Calico' },
  { name: 'Cocker Spaniel', species: 'Dog', earShape: 'floppy', popularCoat: 'Warm Brown' },
  { name: 'Pomeranian', species: 'Dog', earShape: 'pointy', popularCoat: 'Ginger/Orange' },
  { name: 'Mixed Breed / Mutty', species: 'Dog', earShape: 'floppy', popularCoat: 'Warm Brown' },

  // Cats
  { name: 'Persian Cat', species: 'Cat', earShape: 'round', popularCoat: 'White' },
  { name: 'Siamese Cat', species: 'Cat', earShape: 'pointy', popularCoat: 'Cream/Golden' },
  { name: 'Maine Coon', species: 'Cat', earShape: 'pointy', popularCoat: 'Warm Brown' },
  { name: 'Indian Domestic Shorthair (Billu)', species: 'Cat', earShape: 'pointy', popularCoat: 'Spotted/Calico' },
  { name: 'British Shorthair', species: 'Cat', earShape: 'round', popularCoat: 'Black' },
  { name: 'Ginger Tabby', species: 'Cat', earShape: 'pointy', popularCoat: 'Ginger/Orange' },
  { name: 'Calico / Tuxedo', species: 'Cat', earShape: 'pointy', popularCoat: 'Spotted/Calico' },

  // Others
  { name: 'Holland Lop Rabbit', species: 'Rabbit', earShape: 'floppy', popularCoat: 'Cream/Golden' },
  { name: 'Cockatiel Bird', species: 'Bird', earShape: 'upright', popularCoat: 'Ginger/Orange' },
  { name: 'Dwarf Hamster', species: 'Other', earShape: 'round', popularCoat: 'Warm Brown' },
];

export const COAT_COLOR_SWATCHES = [
  { label: 'Cream/Golden', hex: '#eab308', bg: 'bg-amber-400' },
  { label: 'Warm Brown', hex: '#b45309', bg: 'bg-amber-700' },
  { label: 'Black', hex: '#1f2937', bg: 'bg-slate-800' },
  { label: 'White', hex: '#f3f4f6', bg: 'bg-slate-100 border border-slate-300' },
  { label: 'Ginger/Orange', hex: '#f97316', bg: 'bg-orange-500' },
  { label: 'Spotted/Calico', hex: '#ec4899', bg: 'bg-pink-500' },
];

export function getCoatColorHex(colorName?: string): string {
  const found = COAT_COLOR_SWATCHES.find(c => c.label.toLowerCase() === (colorName || '').toLowerCase());
  return found ? found.hex : '#f59e0b';
}

export function getEarShapeForBreed(breed: string, species: string): 'floppy' | 'pointy' | 'round' | 'upright' {
  const found = POPULAR_BREEDS.find(b => b.name.toLowerCase() === (breed || '').toLowerCase());
  if (found) return found.earShape;
  if (species === 'Cat') return 'pointy';
  if (species === 'Bird') return 'upright';
  return 'floppy';
}
