const SAMPLE_DATA = [
  {
    "name": "Alaska Cruise",
    "description": "Sail the Inside Passage with glacier viewing and wildlife on the highest-rated Alaska cruise line.",
    "image_url": "https://www.princess.com/content/dam/hero-v2-assets/alaska-hero-image.jpeg",
    "price": "from $264/person",
    "category": "Alaska"
  },
  {
    "name": "Eastern Caribbean with Turks & Caicos",
    "description": "6-day roundtrip from Fort Lauderdale visiting Celebration Key, Grand Turk, and Nassau.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/st-thomas-caribbean-saint-thomas-us-virgin-islands%3A4x5-Portrait?ts=1780948512364",
    "price": "from $489/person",
    "category": "Caribbean"
  },
  {
    "name": "Mediterranean & Greek Isles",
    "description": "Explore iconic European coastlines from Santorini sunsets to Barcelona architecture.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/plc-santorini-greece-sp-sun-fira-sunset-location-drone:16x9",
    "price": "from $599/person",
    "category": "Europe"
  },
  {
    "name": "California Coast Cruise",
    "description": "Scenic Pacific coastline voyage featuring Big Sur, San Francisco, and wine country ports.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/big-sur-panoramic-view-coastline-california-usa?qlt=82&ts=1772204872644",
    "price": "from $264/person",
    "category": "Pacific Coastal"
  },
  {
    "name": "Pacific Wine Country",
    "description": "6-day Vancouver to Los Angeles cruise with stops in San Francisco and Santa Barbara.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/vancouver-canada-1%3A1x1-Square?ts=1780518817841",
    "price": "from $459/person",
    "category": "Pacific Coastal"
  }
];

const PALETTE = ['#b6254f','#e60060','#003595','#ea0063','#020215'];
const CARD_COLORS = ['#378ef0','#9256d9','#0fb5ae','#e68619','#d83790','#2dca72','#4046ca','#72b340'];

function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#','');
  if(hex.length===3)hex=hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  if(hex.length!==6)return null;
  let [r,g,b]=[parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16)];
  if(isNaN(r)||isNaN(g)||isNaN(b))return null;
  const lum=(c)=>{const s=c/255;return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4);};
  const relLum=(r,g,b)=>0.2126*lum(r)+0.7152*lum(g)+0.0722*lum(b);
  if(relLum(r,g,b)<=0.12)return{bg:`#${hex}`,fg:'#ffffff'};
  let lo=0,hi=1;
  for(let i=0;i<20;i++){const m=(lo+hi)/2;if(relLum(Math.round(r*m),Math.round(g*m),Math.round(b*m))>0.12)hi=m;else lo=m;}
  const dr=Math.round(r*lo),dg=Math.round(g*lo),db=Math.round(b*lo);
  return{bg:`#${dr.toString(16).padStart(2,'0')}${dg.toString(16).padStart(2,'0')}${db.toString(16).padStart(2,'0')}`,fg:'#ffffff'};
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
      items = structuredContent?.cruises || [];
    }
  } else {
    items = SAMPLE_DATA;
  }

  block.textContent = '';
  renderCruises(block, items, bridge);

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

function renderCruises(block, cruises, bridge) {
  const wrapper = document.createElement('div');
  wrapper.className = 'cruise-carousel-wrapper';

  const leftArrow = document.createElement('button');
  leftArrow.className = 'carousel-arrow left';
  leftArrow.setAttribute('aria-label', 'Scroll left');
  leftArrow.textContent = '◀';
  leftArrow.style.display = 'none';
  wrapper.appendChild(leftArrow);

  const carousel = document.createElement('div');
  carousel.className = 'cruise-carousel';

  cruises.slice(0, 5).forEach((cruise, i) => {
    const card = document.createElement('div');
    card.className = 'cruise-card';

    const imageContainer = document.createElement('div');
    imageContainer.className = 'cruise-image';

    const fallbackColor = CARD_COLORS[i % CARD_COLORS.length];
    const colorDiv = () => {
      const d = document.createElement('div');
      d.style.cssText = `width:100%;height:100%;background-color:${fallbackColor};`;
      return d;
    };

    if (cruise.image_url) {
      const img = document.createElement('img');
      img.src = cruise.image_url;
      img.alt = cruise.name || 'Cruise';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      img.onerror = () => img.parentNode.replaceChild(colorDiv(), img);
      imageContainer.appendChild(img);
    } else {
      imageContainer.appendChild(colorDiv());
    }

    const cta = document.createElement('button');
    cta.className = 'cruise-cta';
    cta.textContent = 'Book Now';
    if (bridge) {
      cta.addEventListener('click', () => {
        bridge.sendMessage(`I want to book the ${cruise.name}`);
      });
    }
    imageContainer.appendChild(cta);

    card.appendChild(imageContainer);

    const info = document.createElement('div');
    info.className = 'cruise-info';
    info.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'}`;

    const name = document.createElement('h3');
    name.className = 'cruise-name';
    name.textContent = cruise.name || '';
    info.appendChild(name);

    const desc = document.createElement('p');
    desc.className = 'cruise-desc';
    desc.textContent = cruise.description || '';
    info.appendChild(desc);

    const meta = document.createElement('div');
    meta.className = 'cruise-meta';

    const price = document.createElement('span');
    price.className = 'cruise-price';
    price.textContent = cruise.price || '';
    meta.appendChild(price);

    if (cruise.category) {
      const badge = document.createElement('span');
      badge.className = 'cruise-badge';
      badge.textContent = cruise.category;
      meta.appendChild(badge);
    }

    info.appendChild(meta);
    card.appendChild(info);
    carousel.appendChild(card);
  });

  wrapper.appendChild(carousel);

  const rightArrow = document.createElement('button');
  rightArrow.className = 'carousel-arrow right';
  rightArrow.setAttribute('aria-label', 'Scroll right');
  rightArrow.textContent = '▶';
  wrapper.appendChild(rightArrow);

  const fade = document.createElement('div');
  fade.className = 'carousel-fade';
  fade.style.cssText = `position:absolute;top:0;right:0;height:100%;width:60px;background:linear-gradient(to right,transparent,${theme?.bg ?? '#1a1a1a'}cc);pointer-events:none;border-radius:0 10px 10px 0;`;
  wrapper.appendChild(fade);

  block.appendChild(wrapper);

  const cardWidth = 220 + 16;
  const updateArrows = () => {
    leftArrow.style.display = carousel.scrollLeft <= 1 ? 'none' : 'flex';
    rightArrow.style.display = carousel.scrollLeft >= carousel.scrollWidth - carousel.clientWidth - 1 ? 'none' : 'flex';
  };

  leftArrow.addEventListener('click', () => {
    carousel.scrollBy({ left: -cardWidth, behavior: 'smooth' });
  });
  rightArrow.addEventListener('click', () => {
    carousel.scrollBy({ left: cardWidth, behavior: 'smooth' });
  });

  [leftArrow, rightArrow].forEach(btn => {
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
    });
  });

  carousel.addEventListener('scroll', updateArrows);
  updateArrows();
}