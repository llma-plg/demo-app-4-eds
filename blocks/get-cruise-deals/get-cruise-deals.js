// Sample data for standalone/preview mode.
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  {
    "name": "Alaska Cruises",
    "description": "Glacier Bay, Denali, and Inside Passage voyages departing from Seattle and Vancouver.",
    "image_url": "https://www.princess.com/content/dam/hero-v2-assets/alaska-hero-image.jpeg",
    "price": "from $264/person",
    "category": "Alaska"
  },
  {
    "name": "Caribbean Cruises",
    "description": "Eastern, Western, and Southern Caribbean itineraries with tropical port stops.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/st-thomas-caribbean-saint-thomas-us-virgin-islands%3A4x5-Portrait?ts=1780948512364",
    "price": "from $489/person",
    "category": "Caribbean"
  },
  {
    "name": "Mediterranean Cruises",
    "description": "Greek Isles, Italian coast, and Western Mediterranean voyages.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/plc-santorini-greece-sp-sun-fira-sunset-location-drone:16x9",
    "price": "from $599/person",
    "category": "Mediterranean"
  },
  {
    "name": "Hawaii Cruises",
    "description": "Island-hopping itineraries visiting Honolulu, Maui, and Na Pali Coast.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/kauai-hawaii-na-pali-coast-mountains-aerial?qlt=82&ts=1778814072854",
    "price": "from $699/person",
    "category": "Hawaii"
  },
  {
    "name": "Pacific Coastal Cruises",
    "description": "Short getaways along the California coast with San Francisco, San Diego, and wine country ports.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/santa-monica-california%3A4x5-Portrait?ts=1756238489918",
    "price": "from $264/person",
    "category": "Pacific Coastal"
  },
  {
    "name": "Canada & New England Cruises",
    "description": "Fall foliage voyages along the eastern seaboard and Canadian Maritime provinces.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/vancouver-canada-1%3A1x1-Square?ts=1780518817841",
    "price": "from $499/person",
    "category": "Canada & New England"
  },
  {
    "name": "Japan Cruises",
    "description": "Cultural voyages visiting Tokyo, Osaka, Kyoto, and scenic Japanese ports.",
    "image_url": "https://assets.princess.com/is/image/princesscruises/honolulu-sunset%3A4x5-Portrait?ts=1780951699953",
    "price": "from $899/person",
    "category": "Japan"
  }
];

// Brand palette from BuildWidgetRequest — used to derive card info-strip background.
const PALETTE = ['#b6254f','#e60060','#020215','#003595','#ea0063'];

// Darken palette color to luminance ≤ 0.12 for WCAG AA contrast with white text
function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#', '');
  if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  if (hex.length !== 6) return null;
  let [r, g, b] = [parseInt(hex.slice(0,2),16), parseInt(hex.slice(2,4),16), parseInt(hex.slice(4,6),16)];
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const lum = (c) => { const s=c/255; return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4); };
  const relLum = (r,g,b) => 0.2126*lum(r)+0.7152*lum(g)+0.0722*lum(b);
  if (relLum(r,g,b) <= 0.12) return { bg: `#${hex}`, fg: '#ffffff' };
  let lo=0, hi=1;
  for (let i=0; i<20; i++) {
    const m=(lo+hi)/2;
    if (relLum(Math.round(r*m),Math.round(g*m),Math.round(b*m)) > 0.12) hi=m; else lo=m;
  }
  const dr=Math.round(r*lo), dg=Math.round(g*lo), db=Math.round(b*lo);
  return { bg:`#${dr.toString(16).padStart(2,'0')}${dg.toString(16).padStart(2,'0')}${db.toString(16).padStart(2,'0')}`, fg:'#ffffff' };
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
      // structuredContent.deals — bare array outputSchema; key derived from actionName "get_cruise_deals"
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

function renderDeals(block, items, bridge) {
  const wrapper = document.createElement('div');
  wrapper.className = 'deals-wrapper';

  const carousel = document.createElement('div');
  carousel.className = 'deals-carousel';

  items.slice(0, 5).forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'deal-card';

    const imageContainer = document.createElement('div');
    imageContainer.className = 'deal-image';

    const fallbackColor = CARD_COLORS[i % CARD_COLORS.length];
    const colorDiv = () => {
      const d = document.createElement('div');
      d.style.cssText = `width:100%;height:100%;background-color:${fallbackColor};`;
      return d;
    };

    const imageUrl = item.image_url || item.imageUrl;
    if (imageUrl) {
      const img = document.createElement('img');
      img.src = imageUrl;
      img.alt = item.name || item.deal_name || '';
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

    // Discount badge
    const discount = item.discount;
    if (discount) {
      const badge = document.createElement('div');
      badge.className = 'discount-badge';
      badge.textContent = discount;
      imageContainer.appendChild(badge);
    }

    // CTA button on image
    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'deal-cta';
    ctaBtn.textContent = 'View Deal';
    ctaBtn.setAttribute('aria-label', `View deal for ${item.name || item.deal_name || 'cruise'}`);
    if (bridge) {
      ctaBtn.addEventListener('click', () => {
        const dealName = item.name || item.deal_name || 'this cruise deal';
        bridge.sendMessage(`Tell me more about ${dealName}`);
      });
    }
    imageContainer.appendChild(ctaBtn);

    card.appendChild(imageContainer);

    // Card content section with darkened palette background
    const content = document.createElement('div');
    content.className = 'deal-content';
    content.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'}`;

    const title = document.createElement('div');
    title.className = 'deal-title';
    title.textContent = item.name || item.deal_name || 'Cruise Deal';
    content.appendChild(title);

    const priceRow = document.createElement('div');
    priceRow.className = 'deal-price-row';

    // Original price (crossed out) if available
    if (item.original_price) {
      const originalPrice = document.createElement('span');
      originalPrice.className = 'original-price';
      originalPrice.textContent = typeof item.original_price === 'number'
        ? `$${item.original_price}`
        : item.original_price;
      priceRow.appendChild(originalPrice);
    }

    // Sale price
    const price = document.createElement('span');
    price.className = 'sale-price';
    if (item.price_from) {
      price.textContent = typeof item.price_from === 'number'
        ? `$${item.price_from}`
        : item.price_from;
    } else if (item.price) {
      price.textContent = item.price;
    }
    priceRow.appendChild(price);

    content.appendChild(priceRow);

    // Category badge
    const category = item.category || item.destination;
    if (category) {
      const categoryBadge = document.createElement('span');
      categoryBadge.className = 'category-badge';
      categoryBadge.textContent = category;
      content.appendChild(categoryBadge);
    }

    card.appendChild(content);
    carousel.appendChild(card);
  });

  wrapper.appendChild(carousel);

  // Add fade gradient
  const fade = document.createElement('div');
  fade.className = 'fade-gradient';
  fade.style.cssText = `position:absolute;top:0;right:0;height:100%;width:60px;background:linear-gradient(to right,transparent,${theme?.bg ?? '#1a1a1a'}cc);pointer-events:none;border-radius:0 10px 10px 0;`;
  wrapper.appendChild(fade);

  // Scroll navigation buttons
  const leftBtn = document.createElement('button');
  leftBtn.className = 'scroll-btn scroll-left';
  leftBtn.setAttribute('aria-label', 'Scroll left');
  leftBtn.textContent = '◀';
  leftBtn.style.display = 'none';

  const rightBtn = document.createElement('button');
  rightBtn.className = 'scroll-btn scroll-right';
  rightBtn.setAttribute('aria-label', 'Scroll right');
  rightBtn.textContent = '▶';

  const updateButtons = () => {
    const scrollLeft = carousel.scrollLeft;
    const maxScroll = carousel.scrollWidth - carousel.clientWidth;
    leftBtn.style.display = scrollLeft > 10 ? 'flex' : 'none';
    rightBtn.style.display = scrollLeft < maxScroll - 10 ? 'flex' : 'none';
  };

  leftBtn.addEventListener('click', () => {
    carousel.scrollBy({ left: -220, behavior: 'smooth' });
    setTimeout(updateButtons, 350);
  });

  rightBtn.addEventListener('click', () => {
    carousel.scrollBy({ left: 220, behavior: 'smooth' });
    setTimeout(updateButtons, 350);
  });

  carousel.addEventListener('scroll', updateButtons);
  updateButtons();

  wrapper.appendChild(leftBtn);
  wrapper.appendChild(rightBtn);

  block.appendChild(wrapper);
}