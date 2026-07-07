// Sample data for standalone EDS preview (no bridge).
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  {
    "name": "Alaska Cruise",
    "description": "Explore glaciers, national parks and wildlife on award-winning Alaska itineraries.",
    "image_url": "https://www.princess.com/content/dam/hero-v2-assets/alaska-hero-image.jpeg",
    "category": "Alaska"
  },
  {
    "name": "Caribbean Cruise",
    "description": "Escape to tropical paradise with unforgettable Caribbean adventures and award-winning service.",
    "image_url": "https://www.princess.com/content/dam/princess/destination/caribbean/sizzle-videos/whats-next-caribbean-16x9-15s-2164x765.jpg",
    "category": "Caribbean"
  },
  {
    "name": "Mediterranean Cruise",
    "description": "Explore Italy, Greece, Spain and more on a luxury Mediterranean voyage.",
    "image_url": "https://www.princess.com/content/dam/princess/destination/europe/mediterranean/Sizzle-Videos/whats-next-mediterranean-15s-2164x768.jpg",
    "category": "Europe"
  },
  {
    "name": "Hawaii Cruise",
    "description": "Discover volcanic landscapes, tropical beaches and Polynesian culture in paradise.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/kauai-hawaii-na-pali-coast-mountains-aerial?qlt=82&ts=1778814072854",
    "category": "Hawaii"
  },
  {
    "name": "Japan Cruise",
    "description": "Experience the beauty and culture of Japan from Tokyo to Kyoto on a luxury voyage.",
    "image_url": "https://www.princess.com/content/dam/princess/destination/japan/tokyo-japan-asakusa-sensoji-skytree-skyline-twilight.jpg",
    "category": "Asia"
  },
  {
    "name": "Norway Cruise",
    "description": "Cruise majestic fjords and charming coastal towns with stunning Nordic scenery.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/man-kayaking-in-fjord-geiranger-norway:Hero-XL?ts=1780955326640",
    "category": "Europe"
  },
  {
    "name": "Mexico Cruise",
    "description": "Explore sun-soaked beaches and vibrant culture on a luxury Mexican Riviera voyage.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/cabo-san-lucas-mexico-couple-walking-on-empty-beach-ship-in-background?qlt=82&ts=1777055137548",
    "category": "Mexico"
  }
];

// Brand palette from BuildWidgetRequest — used to derive card info-strip background.
const PALETTE = ['#b6254f','#ea0063','#e60060','#003595','#cce7eb'];

// Darken palette[0] to luminance ≤ 0.12 for WCAG AA contrast with white text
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
const CARD_COLORS = ['#378ef0','#9256d9','#0fb5ae','#e68619','#d83790','#2dca72','#4046ca','#72b340'];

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
      // structuredContent.destinations — bare array outputSchema; key derived from actionName "search_destinations"
      items = structuredContent?.destinations || [];
    }
  } else {
    items = SAMPLE_DATA;
  }

  block.textContent = '';
  renderCarousel(block, items, bridge);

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

function renderCarousel(block, items, bridge) {
  const wrapper = document.createElement('div');
  wrapper.className = 'carousel-wrapper';

  const scrollContainer = document.createElement('div');
  scrollContainer.className = 'carousel-scroll';

  items.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'destination-card';

    const imageContainer = document.createElement('div');
    imageContainer.className = 'card-image';

    const fallbackColor = CARD_COLORS[index % CARD_COLORS.length];
    const colorDiv = () => {
      const d = document.createElement('div');
      d.style.cssText = `width:100%;height:100%;background-color:${fallbackColor};`;
      return d;
    };

    if (item.image_url) {
      const img = document.createElement('img');
      img.src = item.image_url;
      img.alt = item.name || '';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      img.onerror = () => img.parentNode.replaceChild(colorDiv(), img);
      imageContainer.appendChild(img);
    } else {
      imageContainer.appendChild(colorDiv());
    }

    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'card-cta';
    ctaBtn.textContent = 'View Cruises';
    ctaBtn.setAttribute('aria-label', `View cruises to ${item.name}`);
    if (bridge) {
      ctaBtn.addEventListener('click', () => {
        bridge.sendMessage(`Tell me more about ${item.name}`);
      });
    }
    imageContainer.appendChild(ctaBtn);
    card.appendChild(imageContainer);

    const contentDiv = document.createElement('div');
    contentDiv.className = 'card-content';
    contentDiv.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'}`;

    const name = document.createElement('h3');
    name.className = 'card-name';
    name.textContent = item.name;
    contentDiv.appendChild(name);

    const desc = document.createElement('p');
    desc.className = 'card-description';
    desc.textContent = item.description;
    contentDiv.appendChild(desc);

    const badgeRow = document.createElement('div');
    badgeRow.className = 'card-badge-row';
    const badge = document.createElement('span');
    badge.className = 'card-badge';
    badge.textContent = item.category;
    badgeRow.appendChild(badge);
    contentDiv.appendChild(badgeRow);

    card.appendChild(contentDiv);
    scrollContainer.appendChild(card);
  });

  wrapper.appendChild(scrollContainer);

  // Right fade gradient
  const fade = document.createElement('div');
  fade.className = 'carousel-fade';
  fade.style.cssText = `position:absolute;top:0;right:0;height:100%;width:60px;background:linear-gradient(to right,transparent,${theme?.bg ?? '#1a1a1a'}cc);pointer-events:none;border-radius:0 10px 10px 0;`;
  wrapper.appendChild(fade);

  // Navigation arrows
  const leftArrow = document.createElement('button');
  leftArrow.className = 'carousel-arrow carousel-arrow-left';
  leftArrow.innerHTML = '◀';
  leftArrow.setAttribute('aria-label', 'Scroll left');
  leftArrow.style.display = 'none';

  const rightArrow = document.createElement('button');
  rightArrow.className = 'carousel-arrow carousel-arrow-right';
  rightArrow.innerHTML = '▶';
  rightArrow.setAttribute('aria-label', 'Scroll right');

  const updateArrows = () => {
    const atStart = scrollContainer.scrollLeft <= 0;
    const atEnd = scrollContainer.scrollLeft + scrollContainer.offsetWidth >= scrollContainer.scrollWidth - 1;
    leftArrow.style.display = atStart ? 'none' : 'flex';
    rightArrow.style.display = atEnd ? 'none' : 'flex';
  };

  const scrollByCard = (direction) => {
    const cardWidth = 220 + 16; // card width + gap
    scrollContainer.scrollBy({ left: direction * cardWidth, behavior: 'smooth' });
    setTimeout(updateArrows, 300);
  };

  leftArrow.addEventListener('click', () => scrollByCard(-1));
  rightArrow.addEventListener('click', () => scrollByCard(1));
  leftArrow.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scrollByCard(-1);
    }
  });
  rightArrow.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scrollByCard(1);
    }
  });

  scrollContainer.addEventListener('scroll', updateArrows);
  updateArrows();

  wrapper.appendChild(leftArrow);
  wrapper.appendChild(rightArrow);
  block.appendChild(wrapper);
}