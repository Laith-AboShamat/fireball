/*
 * Product imagery.
 *  - public/assets/can.png      real can cut out of the official photo → used for every can
 *  - public/assets/poster-N.jpg your own posters (optional) → home gallery; falls back to official photos
 *  - HERO_PHOTO                 official "can between lava rocks" photo
 */
const BASE = import.meta.env.BASE_URL;
export const PRODUCT_PHOTO = `${BASE}assets/can.png`;
export const OFFICIAL = 'https://www.fireballenergydrink.com/';
export const HERO_PHOTO = OFFICIAL + 'specmatrix.jpg';
const OFFICIAL_POSTERS = ['mosaic_09', 'mosaic_04', 'mosaic_01', 'mosaic_10', 'mosaic_06', 'mosaic_12'].map((n) => `${OFFICIAL}${n}.jpg`);

let productPhoto = null; // HTMLImageElement | false
let posters = [];

const probe = (src) => new Promise((res) => {
  const img = new Image();
  img.onload = () => res(img);
  img.onerror = () => res(null);
  img.src = src;
});

export async function loadAssets() {
  productPhoto = (await probe(PRODUCT_PHOTO)) || false;
  posters = [];
  for (let i = 1; i <= 8; i++) {
    const [jpg, png] = await Promise.all([probe(`${BASE}assets/poster-${i}.jpg`), probe(`${BASE}assets/poster-${i}.png`)]);
    const img = jpg || png;
    if (!img) break;
    posters.push(img.src);
  }
  if (!posters.length) posters = OFFICIAL_POSTERS;
}

export const getProductPhoto = () => productPhoto;
export const getPosters = () => posters;
