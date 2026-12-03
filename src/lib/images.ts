import type { ImageMetadata } from 'astro';
import type { ImageKey } from '../data/services';

import hero from '../assets/photos/hero.jpg';
import heroDetail from '../assets/photos/hero-detail.jpg';
import interiorLiving from '../assets/photos/interior-living.jpg';
import interiorKitchen from '../assets/photos/interior-kitchen.jpg';
import keys from '../assets/photos/keys.jpg';
import familyHome from '../assets/photos/family-home.jpg';
import streetscape from '../assets/photos/streetscape.jpg';
import investment from '../assets/photos/investment.jpg';
import refinance from '../assets/photos/refinance.jpg';
import construction from '../assets/photos/construction.jpg';
import office from '../assets/photos/office.jpg';
import portfolio from '../assets/photos/portfolio.jpg';
import commercial from '../assets/photos/commercial.jpg';
import sydney from '../assets/photos/sydney.jpg';
import textureStone from '../assets/photos/texture-stone.jpg';
import doorway from '../assets/photos/doorway.jpg';

/**
 * Photography library. All images are licensed stock (Unsplash License);
 * see src/assets/photos/credits.json. None depict Graham or his team.
 * Alt text describes the image for screen-reader users.
 */
export const photos: Record<ImageKey, { src: ImageMetadata; alt: string }> = {
  hero: { src: hero, alt: 'A low, contemporary home set among coastal dunes, its windows glowing at golden hour' },
  heroDetail: { src: heroDetail, alt: 'Pale stone facade panels casting sharp vertical shadows' },
  interiorLiving: { src: interiorLiving, alt: 'A bright living room with tan leather armchairs and a fireplace' },
  interiorKitchen: { src: interiorKitchen, alt: 'A kitchen with a marble island, oak cabinetry and herringbone floors' },
  keys: { src: keys, alt: 'A hand holding a set of house keys above a staircase' },
  familyHome: { src: familyHome, alt: 'A couple walking along a leafy path towards a house' },
  streetscape: { src: streetscape, alt: 'Terrace houses on a Sydney street with a jacaranda in flower' },
  investment: { src: investment, alt: 'An apartment building with balconies against a soft pink dusk sky' },
  refinance: { src: refinance, alt: 'Afternoon sun across a timber dining table in a quiet room' },
  construction: { src: construction, alt: 'The frame of a new house silhouetted against an orange sunset' },
  office: { src: office, alt: 'A timber meeting table beside large windows in natural light' },
  portfolio: { src: portfolio, alt: 'An aerial view of a leafy Australian suburb with jacarandas in bloom' },
  commercial: { src: commercial, alt: 'A small brick commercial building with a dark metal facade' },
  sydney: { src: sydney, alt: 'Sydney Harbour Bridge and the Opera House at sunrise' },
  textureStone: { src: textureStone, alt: '' },
  doorway: { src: doorway, alt: 'Tall timber double doors at a pale stone entrance' },
};
