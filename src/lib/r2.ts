// ============================================================
// lib/r2.ts — R2 image URL helpers
// All image URL construction goes through here
// ============================================================

import { R2_BASE_URL, CITY_IMAGES, INDUSTRY_IMAGES, HERO_IMAGE } from '../types';
import type { City, Industry } from '../types';

export function getCityImage(city: string): string {
  return CITY_IMAGES[city as City] ?? `${R2_BASE_URL}/cities/default.jpg`;
}

export function getIndustryImage(industry: string): string {
  return INDUSTRY_IMAGES[industry as Industry] ?? `${R2_BASE_URL}/industries/default.jpg`;
}

export function getBlogImage(slug: string, filename: string): string {
  return `${R2_BASE_URL}/blog/${slug}/${filename}`;
}

export function getAssetImage(filename: string): string {
  return `${R2_BASE_URL}/assets/${filename}`;
}

export { HERO_IMAGE };
