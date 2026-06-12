const SAMPLE_DATA = [
  {
    name: 'Alaska Cruises',
    description: 'Glacier Bay, Denali, and Inside Passage voyages departing from Seattle and Vancouver.',
    image_url: 'https://www.princess.com/content/dam/hero-v2-assets/alaska-hero-image.jpeg',
    price: 'from $264/person',
    category: 'Alaska'
  },
  {
    name: 'Caribbean Cruises',
    description: 'Eastern, Western, and Southern Caribbean itineraries with tropical port stops.',
    image_url: 'https://assets.princess.com/is/image/princesscruises/st-thomas-caribbean-saint-thomas-us-virgin-islands%3A4x5-Portrait?ts=1780948512364',
    price: 'from $489/person',
    category: 'Caribbean'
  },
  {
    name: 'Mediterranean Cruises',
    description: 'Greek Isles, Italian coast, and Western Mediterranean voyages.',
    image_url: 'https://assets.princess.com/is/image/princesscruises/plc-santorini-greece-sp-sun-fira-sunset-location-drone:16x9',
    price: 'from $599/person',
    category: 'Mediterranean'
  },
  {
    name: 'Hawaii Cruises',
    description: 'Island-hopping itineraries visiting Honolulu, Maui, and Na Pali Coast.',
    image_url: 'https://assets.princess.com/is/image/princesscruises/kauai-hawaii-na-pali-coast-mountains-aerial?qlt=82&ts=1778814072854',
    price: 'from $699/person',
    category: 'Hawaii'
  },
  {
    name: 'Pacific Coastal Cruises',
    description: 'Short getaways along the California coast with San Francisco, San Diego, and wine country ports.',
    image_url: 'https://assets.princess.com/is/image/princesscruises/santa-monica-california%3A4x5-Portrait?ts=1756238489918',
    price: 'from $264/person',
    category: 'Pacific Coastal'
  },
  {
    name: 'Canada & New England Cruises',
    description: 'Fall foliage voyages along the eastern seaboard and Canadian Maritime provinces.',
    image_url: 'https://assets.princess.com/is/image/princesscruises/vancouver-canada-1%3A1x1-Square?ts=1780518817841',
    price: 'from $499/person',
    category: 'Canada & New England'
  },
  {
    name: 'Japan Cruises',
    description: 'Cultural voyages visiting Tokyo, Osaka, Kyoto, and scenic Japanese ports.',
    image_url: 'https://assets.princess.com/is/image/princesscruises/honolulu-sunset%3A4x5-Portrait?ts=1780951699953',
    price: 'from $899/person',
    category: 'Japan'
  }
];

const PALETTE = ['#b6254f','#e60060','#020215','#003595','#ea0063'];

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
      items = structuredContent?.cruises || [];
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

  const carousel = document.createElement('div');
  carousel.className = 'carousel';

  items.slice(0, 5).forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'cruise-card';

    const imageContainer = document.createElement('div');
    imageContainer.className = 'image-container';

    const fallbackColor = CARD_COLORS[i % CARD_COLORS.length];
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
      img.onerror = () => {
        if (img.parentNode) {
          img.parentNode.replaceChild(colorDiv(), img);
        }
      };
      imageContainer.appendChild(img);
    } else {
      imageContainer.appendChild(colorDiv());
    }

    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'cta-btn';
    ctaBtn.textContent = 'View Itinerary';
    if (bridge) {
      ctaBtn.addEventListener('click', () => {
        bridge.sendMessage(`Tell me more about ${item.name}`);
      });
    }
    imageContainer.appendChild(ctaBtn);
    card.appendChild(imageContainer);

    const cardInfo = document.createElement('div');
    cardInfo.className = 'card-info';
    cardInfo.style.cssText = `background: ${theme?.bg ?? '#1a1a1a'}; color: ${theme?.fg ?? '#fff'};`;

    const name = document.createElement('h3');
    name.className = 'cruise-name';
    name.textContent = item.name || '';
    cardInfo.appendChild(name);

    const desc = document.createElement('p');
    desc.className = 'cruise-description';
    desc.textContent = item.description || '';
    cardInfo.appendChild(desc);

    const meta = document.createElement('div');
    meta.className = 'cruise-meta';

    const price = document.createElement('span');
    price.className = 'cruise-price';
    price.textContent = item.price || '';
    meta.appendChild(price);

    if (item.category) {
      const category = document.createElement('span');
      category.className = 'cruise-category';
      category.textContent = item.category;
      meta.appendChild(category);
    }

    cardInfo.appendChild(meta);
    card.appendChild(cardInfo);
    carousel.appendChild(card);
  });

  wrapper.appendChild(carousel);

  const leftArrow = document.createElement('button');
  leftArrow.className = 'nav-arrow left hidden';
  leftArrow.setAttribute('aria-label', 'Scroll left');
  leftArrow.textContent = '◀';
  wrapper.appendChild(leftArrow);

  const rightArrow = document.createElement('button');
  rightArrow.className = 'nav-arrow right';
  rightArrow.setAttribute('aria-label', 'Scroll right');
  rightArrow.textContent = '▶';
  wrapper.appendChild(rightArrow);

  const fade = document.createElement('div');
  fade.style.cssText = `position:absolute;top:0;right:0;height:100%;width:60px;background:linear-gradient(to right,transparent,${theme?.bg ?? '#1a1a1a'}cc);pointer-events:none;border-radius:0 10px 10px 0;`;
  wrapper.appendChild(fade);

  const updateArrows = () => {
    leftArrow.classList.toggle('hidden', carousel.scrollLeft <= 0);
    rightArrow.classList.toggle('hidden', carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 1);
  };

  carousel.addEventListener('scroll', updateArrows);
  updateArrows();

  leftArrow.addEventListener('click', () => {
    carousel.scrollBy({ left: -220, behavior: 'smooth' });
  });
  leftArrow.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      carousel.scrollBy({ left: -220, behavior: 'smooth' });
    }
  });

  rightArrow.addEventListener('click', () => {
    carousel.scrollBy({ left: 220, behavior: 'smooth' });
  });
  rightArrow.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      carousel.scrollBy({ left: 220, behavior: 'smooth' });
    }
  });

  block.appendChild(wrapper);
}