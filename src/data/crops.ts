export interface Crop {
  id: string;
  name: string;
  season: string;
  description: string;
  image: string;
}

export const CROPS: Crop[] = [
  {
    id: 'wheat',
    name: 'Wheat',
    season: 'Rabi (Nov – Apr)',
    description:
      'Pakistan\u2019s staple food crop, grown across Punjab and Sindh on over 9 million hectares.',
    image:
      'https://images.pexels.com/photos/32417756/pexels-photo-32417756.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'cotton',
    name: 'Cotton',
    season: 'Kharif (Apr – Oct)',
    description:
      'The backbone of Pakistan\u2019s textile exports, concentrated in southern Punjab and Sindh.',
    image:
      'https://images.pexels.com/photos/4428675/pexels-photo-4428675.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'rice',
    name: 'Rice',
    season: 'Kharif (Jun – Nov)',
    description:
      'A major export crop including basmati varieties, grown with flooded field methods.',
    image:
      'https://images.pexels.com/photos/12030/pexels-photo.jpg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'maize',
    name: 'Maize',
    season: 'Spring & Autumn',
    description:
      'A fast-growing cereal used for food, feed and industry, with rising yields nationwide.',
    image:
      'https://images.pexels.com/photos/34953/acorn-rustic-oak-nature-oak-tree.jpg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    season: 'Autumn & Spring',
    description:
      'A high-value vegetable grown across the country, sensitive to leaf diseases in humid weather.',
    image:
      'https://images.pexels.com/photos/6342164/pexels-photo-6342164.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'potato',
    name: 'Potato',
    season: 'Rabi (Oct – Mar)',
    description:
      'A major winter crop of Punjab and Khyber Pakhtunkhwa, ranked among the top producers nationwide.',
    image:
      'https://images.pexels.com/photos/31908568/pexels-photo-31908568.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];

export const getCropById = (id: string | null | undefined): Crop | null =>
  id ? CROPS.find((c) => c.id === id) ?? null : null;
