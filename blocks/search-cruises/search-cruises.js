// Sample data for standalone/preview mode.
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

// Brand palette from BuildWidgetRequest
const PALETTE = ['#b6254f','#ea0063','#e60060','#003595','#cce7eb'];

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

export default async function decorate(block, bridge) {
  block.textContent = '';

  renderSearchForm(block, bridge);

  if (bridge) {
    bridge.applyHostStyles();
    bridge.reportSize(block.offsetWidth, block.offsetHeight);
    let resizeTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => bridge.reportSize(block.offsetWidth, block.offsetHeight), 150);
    });
    ro.observe(block);
  }
}

function renderSearchForm(block, bridge) {
  const container = document.createElement('div');
  container.className = 'search-container';

  // Hero image
  const heroImg = document.createElement('img');
  heroImg.src = SAMPLE_DATA[0].image_url;
  heroImg.alt = 'Cruise Search';
  heroImg.className = 'hero-image';
  container.appendChild(heroImg);

  // Form header with darkened palette background
  const header = document.createElement('div');
  header.className = 'form-header';
  header.style.cssText = `background: ${theme?.bg ?? '#1a1a1a'}; color: ${theme?.fg ?? '#fff'}`;

  const title = document.createElement('h2');
  title.textContent = 'Find Your Perfect Cruise';
  header.appendChild(title);

  const description = document.createElement('p');
  description.textContent = 'Search for available Princess Cruises voyages by destination, duration, and more.';
  header.appendChild(description);

  container.appendChild(header);

  // Form fields container
  const form = document.createElement('form');
  form.className = 'search-form';

  // Destination field (required)
  const destGroup = document.createElement('div');
  destGroup.className = 'form-group';

  const destLabel = document.createElement('label');
  destLabel.textContent = 'DESTINATION';
  destLabel.htmlFor = 'destination';
  const requiredStar = document.createElement('span');
  requiredStar.className = 'required';
  requiredStar.textContent = ' *';
  destLabel.appendChild(requiredStar);
  destGroup.appendChild(destLabel);

  const destSelect = document.createElement('select');
  destSelect.id = 'destination';
  destSelect.name = 'destination';
  destSelect.required = true;

  const destPlaceholder = document.createElement('option');
  destPlaceholder.value = '';
  destPlaceholder.textContent = 'Select a destination...';
  destSelect.appendChild(destPlaceholder);

  const destinations = [
    "Alaska", "Caribbean", "Europe", "Hawaii", "Asia", "Mexico",
    "Panama Canal", "South America", "Tahiti & South Pacific",
    "Australia & New Zealand", "Canada & New England"
  ];
  destinations.forEach(dest => {
    const option = document.createElement('option');
    option.value = dest;
    option.textContent = dest;
    destSelect.appendChild(option);
  });

  destGroup.appendChild(destSelect);
  form.appendChild(destGroup);

  // Duration field (optional)
  const durationGroup = document.createElement('div');
  durationGroup.className = 'form-group';

  const durationLabel = document.createElement('label');
  durationLabel.textContent = 'DURATION';
  durationLabel.htmlFor = 'duration';
  durationGroup.appendChild(durationLabel);

  const durationSelect = document.createElement('select');
  durationSelect.id = 'duration';
  durationSelect.name = 'duration';

  const durationPlaceholder = document.createElement('option');
  durationPlaceholder.value = '';
  durationPlaceholder.textContent = 'Any duration...';
  durationSelect.appendChild(durationPlaceholder);

  const durations = ["3-5 days", "6-9 days", "10+ days"];
  durations.forEach(dur => {
    const option = document.createElement('option');
    option.value = dur;
    option.textContent = dur;
    durationSelect.appendChild(option);
  });

  durationGroup.appendChild(durationSelect);
  form.appendChild(durationGroup);

  // Departure port field (optional)
  const portGroup = document.createElement('div');
  portGroup.className = 'form-group';

  const portLabel = document.createElement('label');
  portLabel.textContent = 'DEPARTURE PORT';
  portLabel.htmlFor = 'departure_port';
  portGroup.appendChild(portLabel);

  const portInput = document.createElement('input');
  portInput.type = 'text';
  portInput.id = 'departure_port';
  portInput.name = 'departure_port';
  portInput.placeholder = 'Enter port city...';
  portGroup.appendChild(portInput);
  form.appendChild(portGroup);

  // Ship field (optional)
  const shipGroup = document.createElement('div');
  shipGroup.className = 'form-group';

  const shipLabel = document.createElement('label');
  shipLabel.textContent = 'SHIP';
  shipLabel.htmlFor = 'ship';
  shipGroup.appendChild(shipLabel);

  const shipInput = document.createElement('input');
  shipInput.type = 'text';
  shipInput.id = 'ship';
  shipInput.name = 'ship';
  shipInput.placeholder = 'Enter ship name...';
  shipGroup.appendChild(shipInput);
  form.appendChild(shipGroup);

  // Submit button
  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'submit-btn';
  submitBtn.textContent = 'Find a Cruise';
  form.appendChild(submitBtn);

  // Form submit handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = {
      destination: destSelect.value
    };

    if (durationSelect.value) {
      formData.duration = durationSelect.value;
    }
    if (portInput.value.trim()) {
      formData.departure_port = portInput.value.trim();
    }
    if (shipInput.value.trim()) {
      formData.ship = shipInput.value.trim();
    }

    if (bridge) {
      bridge.callTool('search_cruises', formData);
    } else {
      // eslint-disable-next-line no-console
      console.log('Form submitted:', formData);
    }
  });

  container.appendChild(form);
  block.appendChild(container);
}
