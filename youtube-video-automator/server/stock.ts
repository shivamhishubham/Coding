/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StockAsset } from '../src/types.js';

// Pre-curated, high-fidelity royalty-free cinematic stock video loops
// These are ultra-fast, high-quality CDN-hosted MP4 background clips representing popular YouTube niches (Tech, Business, Space, Nature, etc.)
export const STOCK_CATALOG: StockAsset[] = [
  {
    id: 'nature_drone',
    title: 'Majestic Aerial Mountain flight',
    url: 'https://cdn.pixabay.com/video/2015/10/16/1029-142512686_large.mp4',
    type: 'video',
    category: 'Nature',
    duration: 15
  },
  {
    id: 'cyberpunk_code',
    title: 'Cyberpunk Cascading Terminal digital text stream',
    url: 'https://cdn.pixabay.com/video/2021/04/27/72535-544431872_large.mp4',
    type: 'video',
    category: 'Technology',
    duration: 10
  },
  {
    id: 'ai_brain',
    title: 'Glowing Artificial Intelligence neural network lines',
    url: 'https://cdn.pixabay.com/video/2023/10/19/185711-876101150_large.mp4',
    type: 'video',
    category: 'Technology',
    duration: 23
  },
  {
    id: 'deep_space',
    title: 'Cosmic journey through space nebula clusters',
    url: 'https://cdn.pixabay.com/video/2024/02/09/199841-911475141_large.mp4',
    type: 'video',
    category: 'Space',
    duration: 12
  },
  {
    id: 'city_night',
    title: 'Metropolis highway traffic light trails speed-up',
    url: 'https://cdn.pixabay.com/video/2016/11/02/6122-188730925_large.mp4',
    type: 'video',
    category: 'Urban',
    duration: 18
  },
  {
    id: 'ocean_sunset',
    title: 'Cinematic golden hour coast waves crashing cliffside',
    url: 'https://cdn.pixabay.com/video/2020/09/01/48856-455243886_large.mp4',
    type: 'video',
    category: 'Nature',
    duration: 30
  },
  {
    id: 'workspace_cafe',
    title: 'Productive laptop workflow at cozy cafe with shallow focus',
    url: 'https://cdn.pixabay.com/video/2020/07/07/43834-437562846_large.mp4',
    type: 'video',
    category: 'Business',
    duration: 15
  },
  {
    id: 'finance_graph',
    title: 'Fluctuating positive financial candlesticks and graphs',
    url: 'https://cdn.pixabay.com/video/2022/10/13/134653-760113110_large.mp4',
    type: 'video',
    category: 'Business',
    duration: 18
  },
  {
    id: 'abstract_wave',
    title: 'Smooth futuristic liquid chrome morphing waves',
    url: 'https://cdn.pixabay.com/video/2024/04/18/208535_large.mp4',
    type: 'video',
    category: 'Creative',
    duration: 14
  }
];

/**
 * Perform semantic matching against the stock video catalog based on keyword scores.
 */
export function matchStockFootage(sceneKeywords: string[]): string {
  if (!sceneKeywords || sceneKeywords.length === 0) {
    return STOCK_CATALOG[0].url;
  }

  const queryText = sceneKeywords.join(' ').toLowerCase();

  let bestAsset = STOCK_CATALOG[0];
  let highestScore = -1;

  for (const asset of STOCK_CATALOG) {
    let score = 0;
    // Score based on Category match
    if (queryText.includes(asset.category.toLowerCase())) {
      score += 5;
    }
    // Score based on keywords inside title description and catalog item fields
    const titleWords = asset.title.toLowerCase().split(/\s+/);
    for (const kw of sceneKeywords) {
      const cleanKw = kw.toLowerCase();
      if (titleWords.some(w => w.includes(cleanKw) || cleanKw.includes(w))) {
        score += 3;
      }
      if (asset.category.toLowerCase().includes(cleanKw)) {
        score += 2;
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestAsset = asset;
    }
  }

  return bestAsset.url;
}
