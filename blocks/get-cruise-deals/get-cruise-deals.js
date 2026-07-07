const SAMPLE_DATA = [
  {
    name: 'Alaska Cruise',
    description: 'Explore glaciers, national parks and wildlife on award-winning Alaska itineraries.',
    image_url: 'https://www.princess.com/content/dam/hero-v2-assets/alaska-hero-image.jpeg',
    category: 'Alaska'
  },
  {
    name: 'Caribbean Cruise',
    description: 'Escape to tropical paradise with unforgettable Caribbean adventures and award-winning service.',
    image_url: 'https://www.princess.com/content/dam/princess/destination/caribbean/sizzle-videos/whats-next-caribbean-16x9-15s-2164x765.jpg',
    category: 'Caribbean'
  },
  {
    name: 'Mediterranean Cruise',
    description: 'Explore Italy, Greece, Spain and more on a luxury Mediterranean voyage.',
    image_url: 'https://www.princess.com/content/dam/princess/destination/europe/mediterranean/Sizzle-Videos/whats-next-mediterranean-15s-2164x768.jpg',
    category: 'Europe'
  },
  {
    name: 'Hawaii Cruise',
    description: 'Discover volcanic landscapes, tropical beaches and Polynesian culture in paradise.',
    image_url: 'https://assets.princess.com/is/image/princesscruises/kauai-hawaii-na-pali-coast-mountains-aerial?qlt=82&ts=1778814072854',
    category: 'Hawaii'
  },
  {
    name: 'Japan Cruise',
    description: 'Experience the beauty and culture of Japan from Tokyo to Kyoto on a luxury voyage.',
    image_url: 'https://www.princess.com/content/dam/princess/destination/japan/tokyo-japan-asakusa-sensoji-skytree-skyline-twilight.jpg',
    category: 'Asia'
  },
  {
    name: 'Norway Cruise',
    description: 'Cruise majestic fjords and charming coastal towns with stunning Nordic scenery.',
    image_url: 'https://assets.princess.com/is/image/princesscruises/man-kayaking-in-fjord-geiranger-norway:Hero-XL?ts=1780955326640',
    category: 'Europe'
  },
  {
    name: 'Mexico Cruise',
    description: 'Explore sun-soaked beaches and vibrant culture on a luxury Mexican Riviera voyage.',
    image_url: 'https://assets.princess.com/is/image/princesscruises/cabo-san-lucas-mexico-couple-walking-on-empty-beach-ship-in-background?qlt=82&ts=1777055137548',
    category: 'Mexico'
  }
];

const PALETTE = ['#b6254f', '#ea0063', '#e60060', '#003595', '#cce7eb'];
const CARD_COLORS = ['#378ef0', '#9256d9', '#0fb5ae', '#e68619', '#d83790', '#2dca72', '#4046ca', '#72b340'];

function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#', '');
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  if (hex.length !== 6) return null;
  let [r, g, b] = [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const lum = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const relLum = (r, g, b) => 0.2126 * lum(r) + 0.7152 * lum(g) + 0.0722 * lum(b);
  if (relLum(r, g, b) <= 0.12) return { bg: `#${hex}`, fg: '#ffffff' };
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (relLum(Math.round(r * m), Math.round(g * m), Math.round(b * m)) > 0.12) hi = m; else lo = m;
  }
  const dr = Math.round(r * lo), dg = Math.round(g * lo), db = Math.round(b * lo);
  return { bg: `#${dr.toString(16).padStart(2, '0')}${dg.toString(16).padStart(2, '0')}${db.toString(16).padStart(2, '0')}`, fg: '#ffffff' };
}

const theme = getThemedCardBg(PALETTE);

export default async function decorate(block, bridge) {
  let items;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      items = SAMPLE_DATA;
    } else {
      const _result = await bridge.toolResult;
      const structuredContent = _result?.structuredContent || _result;
      items = structuredContent?.deals || [];
    }
  } else {
    items = SAMPLE_DATA;
  }

  block.textContent = '';
  renderDeals(block, items, bridge);

  if (bridge) {
    bridge.reportSize(block.offsetWidth, block.offsetHeight);
    let resizeTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => bridge.reportSize(block.offsetWidth, block.offsetHeight), 150);
    });
    ro.observe(block);
  }
}

function renderDeals(block, deals, bridge) {
  const wrapper = document.createElement('div');
  wrapper.className = 'deals-wrapper';

  const carousel = document.createElement('div');
  carousel.className = 'deals-carousel';

  deals.slice(0, 7).forEach((deal, i) => {
    const card = document.createElement('div');
    card.className = 'deal-card';

    const imageWrapper = document.createElement('div');
    imageWrapper.className = 'deal-image';

    const fallbackColor = CARD_COLORS[i % CARD_COLORS.length];
    const colorDiv = () => {
      const d = document.createElement('div');
      d.style.cssText = `width:100%;height:100%;background-color:${fallbackColor};`;
      return d;
    };

    if (deal.image_url) {
      const img = document.createElement('img');
      img.src = deal.image_url;
      img.alt = deal.name || '';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      img.onerror = () => img.parentNode.replaceChild(colorDiv(), img);
      imageWrapper.appendChild(img);
    } else {
      imageWrapper.appendChild(colorDiv());
    }

    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'cta-overlay';
    ctaBtn.textContent = 'View Deal';
    ctaBtn.setAttribute('aria-label', `View deal for ${deal.name || 'cruise'}`);
    if (bridge) {
      ctaBtn.addEventListener('click', () => {
        bridge.sendMessage(`Tell me more about the ${deal.name}`);
      });
    }
    imageWrapper.appendChild(ctaBtn);

    card.appendChild(imageWrapper);

    const info = document.createElement('div');
    info.className = 'deal-info';
    info.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'}`;

    const name = document.createElement('div');
    name.className = 'deal-name';
    name.textContent = deal.name || '';
    info.appendChild(name);

    const desc = document.createElement('div');
    desc.className = 'deal-description';
    desc.textContent = deal.description || '';
    info.appendChild(desc);

    if (deal.category) {
      const badge = document.createElement('div');
      badge.className = 'deal-badge';
      badge.textContent = deal.category;
      info.appendChild(badge);
    }

    card.appendChild(info);
    carousel.appendChild(card);
  });

  const leftArrow = document.createElement('button');
  leftArrow.className = 'nav-arrow left-arrow hidden';
  leftArrow.textContent = '◀';
  leftArrow.setAttribute('aria-label', 'Scroll left');
  leftArrow.addEventListener('click', () => {
    carousel.scrollBy({ left: -236, behavior: 'smooth' });
  });

  const rightArrow = document.createElement('button');
  rightArrow.className = 'nav-arrow right-arrow';
  rightArrow.textContent = '▶';
  rightArrow.setAttribute('aria-label', 'Scroll right');
  rightArrow.addEventListener('click', () => {
    carousel.scrollBy({ left: 236, behavior: 'smooth' });
  });

  const updateArrows = () => {
    const atStart = carousel.scrollLeft <= 0;
    const atEnd = carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 1;
    leftArrow.classList.toggle('hidden', atStart);
    rightArrow.classList.toggle('hidden', atEnd);
  };

  carousel.addEventListener('scroll', updateArrows);
  updateArrows();

  const fade = document.createElement('div');
  fade.className = 'fade-edge';
  fade.style.cssText = `position:absolute;top:0;right:0;height:100%;width:60px;background:linear-gradient(to right,transparent,${theme?.bg ?? '#1a1a1a'}cc);pointer-events:none;border-radius:0 10px 10px 0;`;

  wrapper.appendChild(carousel);
  wrapper.appendChild(leftArrow);
  wrapper.appendChild(rightArrow);
  wrapper.appendChild(fade);
  block.appendChild(wrapper);
}