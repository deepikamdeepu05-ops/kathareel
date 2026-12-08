const { saveBuffer } = require('./azureStorageService');

function isImageApiConfigured() {
  return Boolean(
    process.env.AZURE_OPENAI_ENDPOINT &&
      process.env.AZURE_OPENAI_API_KEY &&
      process.env.AZURE_OPENAI_IMAGE_DEPLOYMENT
  );
}

const STYLE_PALETTES = {
  'Indian Folk Art': [
    { skyTop: '#FDE68A', skyBot: '#FDBA74', hill1: '#B45309', hill2: '#7C2D12', accent: '#6D28D9', ground: '#D97706', border: '#4C1D95', sun: '#EA580C' },
    { skyTop: '#FED7AA', skyBot: '#F97316', hill1: '#9A3412', hill2: '#431407', accent: '#5B21B6', ground: '#B45309', border: '#3B0764', sun: '#FEF08A' },
    { skyTop: '#E9D5FF', skyBot: '#FDBA74', hill1: '#7E22CE', hill2: '#4C1D95', accent: '#EA580C', ground: '#92400E', border: '#451A03', sun: '#FDE047' },
  ],
  Watercolor: [
    { skyTop: '#E0F2FE', skyBot: '#FDE68A', hill1: '#86EFAC', hill2: '#15803D', accent: '#F97316', ground: '#65A30D', border: '#6D28D9', sun: '#FBBF24' },
    { skyTop: '#FCE7F3', skyBot: '#DDD6FE', hill1: '#6EE7B7', hill2: '#047857', accent: '#EA580C', ground: '#4D7C0F', border: '#5B21B6', sun: '#FDE68A' },
    { skyTop: '#FEF3C7', skyBot: '#FBCFE8', hill1: '#93C5FD', hill2: '#1D4ED8', accent: '#D97706', ground: '#3F6212', border: '#7C2D12', sun: '#FB923C' },
  ],
  Cartoon: [
    { skyTop: '#7DD3FC', skyBot: '#FEF08A', hill1: '#4ADE80', hill2: '#16A34A', accent: '#F97316', ground: '#22C55E', border: '#4C1D95', sun: '#FACC15' },
    { skyTop: '#FDBA74', skyBot: '#FDE047', hill1: '#34D399', hill2: '#059669', accent: '#7C3AED', ground: '#10B981', border: '#7C2D12', sun: '#FFFBEB' },
    { skyTop: '#C4B5FD', skyBot: '#FDE68A', hill1: '#60A5FA', hill2: '#2563EB', accent: '#EA580C', ground: '#16A34A', border: '#3B0764', sun: '#FDE047' },
  ],
  Storybook: [
    { skyTop: '#FFFBEB', skyBot: '#FDE68A', hill1: '#D97706', hill2: '#78350F', accent: '#6D28D9', ground: '#65A30D', border: '#7C2D12', sun: '#F59E0B' },
    { skyTop: '#FEF2F2', skyBot: '#FED7AA', hill1: '#B45309', hill2: '#451A03', accent: '#5B21B6', ground: '#4D7C0F', border: '#4C1D95', sun: '#EA580C' },
    { skyTop: '#F5F3FF', skyBot: '#FDE68A', hill1: '#A16207', hill2: '#713F12', accent: '#EA580C', ground: '#3F6212', border: '#4C1D95', sun: '#FBBF24' },
  ],
};

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function hashString(str) {
  let h = 0;
  for (let i = 0; i < String(str || '').length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Parse structured tags from visualPrompt, or infer dynamically from text.
 */
function parseSceneSpec(visualPrompt, narration) {
  const tagMatch = String(visualPrompt || '').match(/\[actors:([^|\]]*)\|loc:([^|\]]*)\|objs:([^|\]]*)\|action:([^\]]*)\]/);
  if (tagMatch) {
    return {
      actors: tagMatch[1].split(',').map((s) => s.trim()).filter(Boolean),
      location: tagMatch[2].trim() || 'village',
      objects: tagMatch[3].split(',').map((s) => s.trim()).filter(Boolean),
      action: tagMatch[4].trim() || 'storytelling',
    };
  }

  const lower = `${visualPrompt} ${narration}`.toLowerCase();
  const actors = [];
  if (/king|queen|prince|princess|ರಾಜ|ರಾಣಿ/.test(lower)) actors.push('king');
  if (/sage|guru|elder|grandmother|ಋಷಿ|ಅಜ್ಜಿ/.test(lower)) actors.push('sage');
  if (/farmer|villager|fisherman|woodcutter|ರೈತ/.test(lower)) actors.push('farmer');
  if (/boy|girl|child|kid|ಹುಡುಗ|ಹುಡುಗಿ|ಮಗು/.test(lower)) actors.push('child');
  if (/traveler|explorer|astronaut|hero|knight|ಸಾಹಸಿ/.test(lower)) actors.push('adventurer');
  if (/cow|calf|ಹಸು|ಪುಣ್ಯಕೋಟಿ/.test(lower)) actors.push('cow');
  if (/tiger|ಹುಲಿ/.test(lower)) actors.push('tiger');
  if (/lion|ಸಿಂಹ/.test(lower)) actors.push('lion');
  if (/elephant|ಆನೆ/.test(lower)) actors.push('elephant');
  if (/rabbit|hare|ಮೊಲ/.test(lower)) actors.push('rabbit');
  if (/fox|jackal|wolf|dog|ನರಿ|ನಾಯಿ/.test(lower)) actors.push('fox');
  if (/monkey|ಕೋತಿ/.test(lower)) actors.push('monkey');
  if (/crow|sparrow|bird|peacock|parrot|ಕಾಗೆ|ಹಕ್ಕಿ|ನವಿಲು/.test(lower)) actors.push('bird');
  if (/fish|turtle|frog|ಮೀನು|ಆಮೆ/.test(lower)) actors.push('fish');
  if (/dragon|fairy|genie|ಡ್ರ್ಯಾಗನ್/.test(lower)) actors.push('dragon');
  if (/deer|horse|ಜಿಂಕೆ|ಕುದುರೆ/.test(lower)) actors.push('deer');
  if (actors.length === 0) actors.push('storyteller');

  let location = 'village';
  if (/garden|flower|seed|plant|ತೋಟ|ಹೂವು|ಬೀಜ/.test(lower)) location = 'garden';
  else if (/palace|castle|throne|ಅರಮನೆ/.test(lower)) location = 'palace';
  else if (/temple|shrine|ದೇವಸ್ಥಾನ/.test(lower)) location = 'temple';
  else if (/river|ocean|sea|lake|pond|well|boat|ನದಿ|ಸಮುದ್ರ|ಕೆರೆ/.test(lower)) location = 'river';
  else if (/mountain|hill|cave|ಬೆಟ್ಟ|ಗುಹೆ/.test(lower)) location = 'mountain';
  else if (/forest|jungle|woods|ಕಾಡು/.test(lower)) location = 'forest';

  const objects = [];
  if (/pot|pitcher|jar|ಹೂಜಿ|ಮಡಕೆ/.test(lower)) objects.push('pot');
  if (/gold|coin|jewel|treasure|ಚಿನ್ನ|ನಾಣ್ಯ/.test(lower)) objects.push('treasure');
  if (/book|scroll|map|ಪುಸ್ತಕ/.test(lower)) objects.push('book');
  if (/magic|star|wand|crystal|ಮಾಂತ್ರಿಕ/.test(lower)) objects.push('magic');
  if (/fruit|mango|food|ಹಣ್ಣು/.test(lower)) objects.push('food');
  if (/boat|ship|ದೋಣಿ/.test(lower)) objects.push('boat');

  const action = /night|moon|ರಾತ್ರಿ/.test(lower)
    ? 'nighttime'
    : /happy|won|celebrat|ಸಂತೋಷ|ಜಯ/.test(lower)
      ? 'celebrating'
      : /danger|storm|roar|ಭಯ|ಸಂಕಷ್ಟ/.test(lower)
        ? 'tension'
        : /walk|travel|fly|ಹೋದ|ಬಂದ/.test(lower)
          ? 'traveling'
          : 'storytelling';

  return { actors: actors.slice(0, 2), location, objects: objects.slice(0, 2), action };
}

function renderLocationBackdrop(location, palette, sceneNum) {
  const flip = sceneNum % 2 === 0;
  switch (location) {
    case 'garden':
      return `
        <g transform="translate(${flip ? 70 : 420}, 430)">
          <path d="M20,210 Q100,145 180,210" fill="#78350F" opacity="0.85"/>
          <circle cx="55" cy="150" r="22" fill="#EC4899"/><circle cx="55" cy="150" r="8" fill="#FACC15"/>
          <circle cx="115" cy="135" r="24" fill="#A855F7"/><circle cx="115" cy="135" r="9" fill="#FDE047"/>
          <circle cx="165" cy="158" r="20" fill="#F97316"/><circle cx="165" cy="158" r="7" fill="#FFFBEB"/>
        </g>
        <g transform="translate(${flip ? 530 : 120}, 365)">
          <path d="M-14,240 L-8,75 L10,75 L16,240 Z" fill="#78350F"/>
          <circle cx="0" cy="40" r="72" fill="#16A34A"/><circle cx="-40" cy="65" r="44" fill="#15803D"/><circle cx="40" cy="65" r="44" fill="#22C55E"/>
        </g>`;
    case 'palace':
      return `
        <g transform="translate(${flip ? 90 : 370}, 340)">
          <rect x="20" y="130" width="220" height="175" fill="#FEF3C7" stroke="#78350F" stroke-width="4"/>
          <path d="M50,305 L50,200 Q90,155 130,200 L130,305 Z" fill="#4C1D95"/>
          <path d="M150,305 L150,220 Q180,185 210,220 L210,305 Z" fill="#7C2D12"/>
          <path d="M10,130 Q130,35 250,130 Z" fill="#EA580C" stroke="#78350F" stroke-width="4"/>
          <rect x="122" y="22" width="16" height="40" fill="#FACC15"/>
          <circle cx="130" cy="18" r="10" fill="#F59E0B"/>
        </g>`;
    case 'temple':
      return `
        <g transform="translate(${flip ? 100 : 420}, 370)">
          <rect x="10" y="130" width="180" height="140" fill="#FED7AA" stroke="#7C2D12" stroke-width="4"/>
          <polygon points="20,130 100,20 180,130" fill="#EA580C" stroke="#7C2D12" stroke-width="4"/>
          <polygon points="45,130 100,52 155,130" fill="#F59E0B" opacity="0.7"/>
          <rect x="75" y="185" width="50" height="85" rx="25" fill="#451A03"/>
          <circle cx="100" cy="14" r="10" fill="#FACC15"/>
        </g>`;
    case 'river':
      return `
        <path d="M0,690 Q200,645 370,695 T720,680 L720,900 L0,900 Z" fill="#0284C7" opacity="0.85"/>
        <path d="M0,745 Q240,715 420,755 T720,740 L720,900 L0,900 Z" fill="#38BDF8" opacity="0.65"/>
        <path d="M70,730 Q190,718 290,734 M420,760 Q540,745 650,762" fill="none" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round"/>`;
    case 'mountain':
      return `
        <polygon points="0,650 180,350 380,650" fill="#57534E" stroke="#292524" stroke-width="4"/>
        <polygon points="260,650 470,290 700,650" fill="#44403C" stroke="#292524" stroke-width="4"/>
        <polygon points="470,290 412,385 452,372 480,395 528,385" fill="#F8FAFC" opacity="0.9"/>
        <polygon points="180,350 135,425 170,415 198,430 226,425" fill="#F8FAFC" opacity="0.85"/>`;
    case 'forest':
      return `
        <g transform="translate(${flip ? 530 : 120}, 340)">
          <path d="M-18,290 L-10,90 Q0,40 12,90 L20,290 Z" fill="#78350F" stroke="#451A03" stroke-width="3"/>
          <circle cx="0" cy="45" r="90" fill="#15803D"/>
          <circle cx="-58" cy="78" r="60" fill="#166534"/>
          <circle cx="58" cy="78" r="60" fill="#22C55E"/>
        </g>
        <g transform="translate(${flip ? 140 : 570}, 390) scale(0.75)">
          <path d="M-16,260 L-8,80 L10,80 L16,260 Z" fill="#78350F"/>
          <circle cx="0" cy="45" r="78" fill="#166534"/>
          <circle cx="-42" cy="70" r="48" fill="#15803D"/>
        </g>`;
    default: // village
      return `
        <g transform="translate(${flip ? 80 : 490}, 450)">
          <rect x="10" y="65" width="125" height="85" fill="#FEF3C7" stroke="#78350F" stroke-width="3"/>
          <polygon points="-8,70 72,10 152,70" fill="#B45309" stroke="#451A03" stroke-width="3"/>
          <rect x="52" y="100" width="36" height="50" rx="16" fill="#78350F"/>
        </g>
        <g transform="translate(${flip ? 560 : 120}, 375)">
          <path d="M-14,240 L-8,75 L10,75 L16,240 Z" fill="#78350F"/>
          <circle cx="0" cy="40" r="74" fill="#15803D"/>
          <circle cx="-42" cy="65" r="46" fill="#166534"/>
          <circle cx="42" cy="65" r="46" fill="#22C55E"/>
        </g>`;
  }
}

function renderHumanActor({ x, y, tunicColor, crown = false, staff = false, satchel = false, scale = 1, celebrating = false }) {
  const armAngle = celebrating ? -45 : 15;
  return `
    <g transform="translate(${x}, ${y}) scale(${scale})">
      <ellipse cx="0" cy="145" rx="45" ry="12" fill="rgba(0,0,0,0.18)"/>
      <!-- Legs -->
      <rect x="-18" y="88" width="14" height="54" rx="6" fill="#5C3317"/>
      <rect x="6" y="88" width="14" height="54" rx="6" fill="#5C3317"/>
      <!-- Body / Tunic -->
      <path d="M-28,22 Q0,10 28,22 L34,94 L-34,94 Z" fill="${tunicColor}" stroke="#292524" stroke-width="3"/>
      <!-- Arms -->
      <rect x="-42" y="28" width="14" height="50" rx="7" transform="rotate(${armAngle} -35 28)" fill="#FDBA74" stroke="#292524" stroke-width="2.5"/>
      <rect x="28" y="28" width="14" height="50" rx="7" transform="rotate(${-armAngle} 35 28)" fill="#FDBA74" stroke="#292524" stroke-width="2.5"/>
      <!-- Head -->
      <circle cx="0" cy="-6" r="28" fill="#FDBA74" stroke="#292524" stroke-width="3"/>
      <path d="M-26,-14 Q0,-40 26,-14" fill="#1E1B4B"/>
      <circle cx="-9" cy="-6" r="3.5" fill="#1E1B4B"/>
      <circle cx="9" cy="-6" r="3.5" fill="#1E1B4B"/>
      <path d="M-7,7 Q0,14 7,7" fill="none" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/>
      ${crown ? `<polygon points="-20,-28 -12,-50 0,-36 12,-50 20,-28" fill="#FACC15" stroke="#78350F" stroke-width="2.5"/>` : ''}
      ${staff ? `<line x1="46" y1="-20" x2="46" y2="142" stroke="#78350F" stroke-width="6" stroke-linecap="round"/><circle cx="46" cy="-24" r="7" fill="#F59E0B"/>` : ''}
      ${satchel ? `<rect x="-24" y="42" width="22" height="24" rx="4" fill="#92400E" stroke="#292524" stroke-width="2"/>` : ''}
    </g>`;
}

function renderActor(actorId, { x, y, tunicColor, action }) {
  const celebrating = action === 'celebrating';
  switch (actorId) {
    case 'king':
      return renderHumanActor({ x, y, tunicColor, crown: true, celebrating });
    case 'sage':
      return renderHumanActor({ x, y, tunicColor: '#EA580C', staff: true, celebrating });
    case 'farmer':
      return renderHumanActor({ x, y, tunicColor, celebrating });
    case 'child':
      return renderHumanActor({ x, y: y + 18, tunicColor, scale: 0.84, celebrating });
    case 'adventurer':
      return renderHumanActor({ x, y, tunicColor, satchel: true, celebrating });
    case 'cow':
      return `
        <g transform="translate(${x - 95}, ${y - 10})">
          <ellipse cx="95" cy="122" rx="80" ry="16" fill="rgba(0,0,0,0.16)"/>
          <rect x="40" y="68" width="14" height="52" rx="6" fill="#FFFBEB" stroke="#451A03" stroke-width="3"/>
          <rect x="135" y="68" width="14" height="52" rx="6" fill="#FFFBEB" stroke="#451A03" stroke-width="3"/>
          <ellipse cx="95" cy="52" rx="70" ry="42" fill="#FFFBEB" stroke="#451A03" stroke-width="4"/>
          <circle cx="165" cy="30" r="28" fill="#FFFBEB" stroke="#451A03" stroke-width="4"/>
          <path d="M150,8 Q142,-10 156,-6 M180,8 Q188,-10 174,-6" fill="none" stroke="#92400E" stroke-width="4" stroke-linecap="round"/>
          <circle cx="160" cy="24" r="3.5" fill="#1E1B4B"/><circle cx="174" cy="24" r="3.5" fill="#1E1B4B"/>
        </g>`;
    case 'tiger':
    case 'lion': {
      const isLion = actorId === 'lion';
      const col = isLion ? '#F59E0B' : '#EA580C';
      return `
        <g transform="translate(${x - 95}, ${y - 10})">
          <ellipse cx="95" cy="122" rx="82" ry="16" fill="rgba(0,0,0,0.18)"/>
          <rect x="45" y="68" width="16" height="52" rx="6" fill="${col}" stroke="#451A03" stroke-width="3"/>
          <rect x="130" y="68" width="16" height="52" rx="6" fill="${col}" stroke="#451A03" stroke-width="3"/>
          <ellipse cx="95" cy="52" rx="66" ry="38" fill="${col}" stroke="#451A03" stroke-width="4"/>
          ${isLion ? `<circle cx="162" cy="30" r="38" fill="#92400E" stroke="#451A03" stroke-width="3"/>` : `<path d="M68,20 L74,48 M92,16 L98,48 M116,20 L122,48" stroke="#1E1B4B" stroke-width="5" stroke-linecap="round"/>`}
          <circle cx="162" cy="30" r="26" fill="#FBBF24" stroke="#451A03" stroke-width="3"/>
          <circle cx="154" cy="25" r="3.5" fill="#1E1B4B"/><circle cx="171" cy="25" r="3.5" fill="#1E1B4B"/>
        </g>`;
    }
    case 'elephant':
      return `
        <g transform="translate(${x - 90}, ${y - 25})">
          <ellipse cx="95" cy="140" rx="85" ry="16" fill="rgba(0,0,0,0.18)"/>
          <rect x="42" y="75" width="24" height="62" rx="8" fill="#94A3B8" stroke="#334155" stroke-width="3"/>
          <rect x="122" y="75" width="24" height="62" rx="8" fill="#94A3B8" stroke="#334155" stroke-width="3"/>
          <ellipse cx="95" cy="58" rx="72" ry="50" fill="#94A3B8" stroke="#334155" stroke-width="4"/>
          <circle cx="164" cy="40" r="34" fill="#94A3B8" stroke="#334155" stroke-width="4"/>
          <path d="M188,44 Q212,75 194,104" fill="none" stroke="#94A3B8" stroke-width="14" stroke-linecap="round"/>
          <ellipse cx="144" cy="42" rx="22" ry="30" fill="#CBD5E1" stroke="#334155" stroke-width="3"/>
          <circle cx="170" cy="30" r="4" fill="#1E1B4B"/>
        </g>`;
    case 'rabbit':
      return `
        <g transform="translate(${x - 50}, ${y + 15})">
          <ellipse cx="50" cy="95" rx="46" ry="12" fill="rgba(0,0,0,0.15)"/>
          <ellipse cx="42" cy="60" rx="34" ry="30" fill="#FFFBEB" stroke="#451A03" stroke-width="3"/>
          <circle cx="72" cy="38" r="22" fill="#FFFBEB" stroke="#451A03" stroke-width="3"/>
          <ellipse cx="64" cy="4" rx="8" ry="24" fill="#FFFBEB" stroke="#451A03" stroke-width="3"/>
          <ellipse cx="80" cy="4" rx="8" ry="24" fill="#FFFBEB" stroke="#451A03" stroke-width="3"/>
          <circle cx="80" cy="35" r="3.5" fill="#1E1B4B"/>
        </g>`;
    case 'fox':
      return `
        <g transform="translate(${x - 70}, ${y + 10})">
          <ellipse cx="70" cy="100" rx="60" ry="14" fill="rgba(0,0,0,0.16)"/>
          <ellipse cx="22" cy="56" rx="28" ry="16" transform="rotate(-25 22 56)" fill="#EA580C" stroke="#451A03" stroke-width="3"/>
          <ellipse cx="70" cy="60" rx="46" ry="28" fill="#EA580C" stroke="#451A03" stroke-width="3"/>
          <polygon points="104,22 146,44 108,58" fill="#EA580C" stroke="#451A03" stroke-width="3"/>
          <circle cx="118" cy="38" r="3.5" fill="#1E1B4B"/>
        </g>`;
    case 'monkey':
      return `
        <g transform="translate(${x - 45}, ${y})">
          <ellipse cx="45" cy="118" rx="42" ry="12" fill="rgba(0,0,0,0.16)"/>
          <path d="M18,75 Q-18,45 4,18" fill="none" stroke="#78350F" stroke-width="7" stroke-linecap="round"/>
          <ellipse cx="45" cy="68" rx="30" ry="38" fill="#92400E" stroke="#451A03" stroke-width="3"/>
          <circle cx="45" cy="24" r="24" fill="#92400E" stroke="#451A03" stroke-width="3"/>
          <ellipse cx="45" cy="28" rx="16" ry="13" fill="#FDBA74"/>
          <circle cx="38" cy="22" r="3.5" fill="#1E1B4B"/><circle cx="52" cy="22" r="3.5" fill="#1E1B4B"/>
        </g>`;
    case 'bird':
      return `
        <g transform="translate(${x - 45}, ${y - 20})">
          <ellipse cx="45" cy="112" rx="38" ry="10" fill="rgba(0,0,0,0.14)"/>
          <ellipse cx="45" cy="62" rx="34" ry="26" fill="${tunicColor}" stroke="#1E1B4B" stroke-width="3"/>
          <path d="M22,58 Q48,26 68,54" fill="#F59E0B" opacity="0.85"/>
          <circle cx="72" cy="40" r="18" fill="${tunicColor}" stroke="#1E1B4B" stroke-width="3"/>
          <polygon points="88,38 106,44 88,48" fill="#FACC15" stroke="#1E1B4B" stroke-width="2"/>
          <circle cx="76" cy="36" r="3" fill="#FFFBEB"/>
        </g>`;
    case 'fish':
      return `
        <g transform="translate(${x - 55}, ${y + 35})">
          <polygon points="0,35 28,15 28,55" fill="#F97316" stroke="#1E3A8A" stroke-width="3"/>
          <ellipse cx="66" cy="35" rx="44" ry="26" fill="#FACC15" stroke="#1E3A8A" stroke-width="3"/>
          <circle cx="88" cy="28" r="4" fill="#1E1B4B"/>
        </g>`;
    case 'dragon':
      return `
        <g transform="translate(${x - 80}, ${y - 20})">
          <path d="M40,55 L10,5 L75,35 Z" fill="#A855F7" stroke="#3B0764" stroke-width="3"/>
          <ellipse cx="75" cy="68" rx="52" ry="34" fill="#7C3AED" stroke="#3B0764" stroke-width="4"/>
          <circle cx="128" cy="38" r="24" fill="#7C3AED" stroke="#3B0764" stroke-width="3"/>
          <circle cx="134" cy="34" r="4" fill="#FEF08A"/>
        </g>`;
    case 'deer':
      return `
        <g transform="translate(${x - 75}, ${y})">
          <ellipse cx="75" cy="115" rx="60" ry="14" fill="rgba(0,0,0,0.15)"/>
          <rect x="44" y="65" width="10" height="48" fill="#B45309"/>
          <rect x="98" y="65" width="10" height="48" fill="#B45309"/>
          <ellipse cx="75" cy="52" rx="48" ry="28" fill="#D97706" stroke="#451A03" stroke-width="3"/>
          <circle cx="120" cy="24" r="18" fill="#D97706" stroke="#451A03" stroke-width="3"/>
          <path d="M116,8 L108,-14 M124,8 L134,-14" stroke="#451A03" stroke-width="3"/>
        </g>`;
    default: // storyteller lamp
      return `
        <g transform="translate(${x - 50}, ${y})">
          <ellipse cx="50" cy="118" rx="54" ry="14" fill="rgba(0,0,0,0.16)"/>
          <rect x="40" y="80" width="20" height="34" rx="4" fill="#F59E0B" stroke="#451A03" stroke-width="3"/>
          <ellipse cx="50" cy="114" rx="30" ry="7" fill="#D97706" stroke="#451A03" stroke-width="3"/>
          <path d="M20,80 Q50,95 80,80 L68,70 L32,70 Z" fill="#FBBF24" stroke="#451A03" stroke-width="3"/>
          <path d="M50,38 Q62,56 50,70 Q38,56 50,38 Z" fill="#EA580C"/>
          <path d="M50,48 Q56,58 50,67 Q44,58 50,48 Z" fill="#FEF08A"/>
        </g>`;
  }
}

function renderObjectProp(objId, { x, y }) {
  switch (objId) {
    case 'pot':
      return `
        <g transform="translate(${x}, ${y})">
          <ellipse cx="0" cy="24" rx="28" ry="30" fill="#B45309" stroke="#451A03" stroke-width="3"/>
          <rect x="-14" y="-10" width="28" height="14" rx="4" fill="#D97706" stroke="#451A03" stroke-width="3"/>
        </g>`;
    case 'treasure':
      return `
        <g transform="translate(${x}, ${y})">
          <rect x="-32" y="4" width="64" height="36" rx="6" fill="#92400E" stroke="#451A03" stroke-width="3"/>
          <circle cx="-12" cy="4" r="10" fill="#FACC15" stroke="#78350F" stroke-width="2"/>
          <circle cx="8" cy="2" r="10" fill="#FDE047" stroke="#78350F" stroke-width="2"/>
        </g>`;
    case 'magic':
      return `
        <g transform="translate(${x}, ${y})">
          <polygon points="0,-24 7,-7 25,-7 10,4 16,22 0,11 -16,22 -10,4 -25,-7 -7,-7" fill="#FDE047" stroke="#6D28D9" stroke-width="2.5"/>
        </g>`;
    case 'book':
      return `
        <g transform="translate(${x}, ${y})">
          <rect x="-26" y="-12" width="52" height="34" rx="4" fill="#FEF3C7" stroke="#78350F" stroke-width="3"/>
          <line x1="0" y1="-12" x2="0" y2="22" stroke="#78350F" stroke-width="3"/>
        </g>`;
    case 'boat':
      return `
        <g transform="translate(${x}, ${y + 25})">
          <path d="M-60,0 L60,0 L42,26 L-42,26 Z" fill="#92400E" stroke="#451A03" stroke-width="3"/>
        </g>`;
    default:
      return '';
  }
}

function buildDynamicSvg({ storyId, sceneTitle, sceneNumber, visualPrompt, narration, artStyle, variation = 0 }) {
  const palettes = STYLE_PALETTES[artStyle] || STYLE_PALETTES['Indian Folk Art'];
  const palette = palettes[(sceneNumber + variation) % palettes.length];
  const spec = parseSceneSpec(visualPrompt, narration);

  const isNight = spec.action === 'nighttime';
  const sunX = 140 + ((sceneNumber * 125 + variation * 65) % 440);
  const sunY = 165 + ((sceneNumber * 28) % 75);

  const skyTop = isNight ? '#1E1B4B' : palette.skyTop;
  const skyBot = isNight ? '#4C1D95' : palette.skyBot;

  // Story-consistent tunic color for human/bird characters
  const tunicChoices = ['#6D28D9', '#EA580C', '#0D9488', '#DB2777', '#2563EB'];
  const baseHash = hashString(storyId || sceneTitle);
  const primaryTunic = tunicChoices[baseHash % tunicChoices.length];
  const secondaryTunic = tunicChoices[(baseHash + 2) % tunicChoices.length];

  const actor1X = spec.actors.length > 1 ? 230 : 350;
  const actor2X = 485;
  const actorY = 550;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 960" width="720" height="960">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${skyTop}"/>
      <stop offset="100%" stop-color="${skyBot}"/>
    </linearGradient>
    <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${palette.ground}"/>
      <stop offset="100%" stop-color="#451A03"/>
    </linearGradient>
  </defs>

  <rect width="720" height="960" fill="url(#skyGrad)"/>

  ${
    isNight
      ? `<circle cx="${sunX}" cy="${sunY}" r="50" fill="#FEF08A"/>
         <circle cx="${sunX + 16}" cy="${sunY - 10}" r="42" fill="${skyTop}"/>
         <circle cx="130" cy="130" r="3.5" fill="#FFFBEB"/><circle cx="560" cy="145" r="4" fill="#FFFBEB"/>`
      : `<circle cx="${sunX}" cy="${sunY}" r="74" fill="${palette.sun}" opacity="0.28"/>
         <circle cx="${sunX}" cy="${sunY}" r="50" fill="${palette.sun}"/>`
  }

  <path d="M0,560 Q180,450 360,535 T720,515 L720,760 L0,760 Z" fill="${palette.hill1}" opacity="0.82"/>
  <path d="M0,620 Q220,535 440,605 T720,585 L720,780 L0,780 Z" fill="${palette.hill2}" opacity="0.88"/>

  <rect x="0" y="640" width="720" height="320" fill="url(#groundGrad)"/>

  ${renderLocationBackdrop(spec.location, palette, sceneNumber)}

  ${renderActor(spec.actors[0], { x: actor1X, y: actorY, tunicColor: primaryTunic, action: spec.action })}
  ${spec.actors[1] ? renderActor(spec.actors[1], { x: actor2X, y: actorY + 5, tunicColor: secondaryTunic, action: spec.action }) : ''}

  ${spec.objects[0] ? renderObjectProp(spec.objects[0], { x: 360, y: 655 }) : ''}

  ${
    spec.action === 'celebrating'
      ? `<circle cx="180" cy="420" r="6" fill="#FEF08A"/><circle cx="540" cy="400" r="7" fill="#FDE047"/><circle cx="360" cy="360" r="6" fill="#FDBA74"/>`
      : ''
  }

  <rect x="18" y="18" width="684" height="924" rx="28" fill="none" stroke="${palette.border}" stroke-width="10"/>
  <rect x="32" y="32" width="656" height="896" rx="20" fill="none" stroke="#FEF3C7" stroke-width="3" stroke-dasharray="14 8"/>

  <g transform="translate(48, 48)">
    <rect x="0" y="0" width="168" height="44" rx="22" fill="${palette.border}" opacity="0.92"/>
    <text x="84" y="28" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="bold" fill="#FEF3C7">SCENE ${sceneNumber}</text>
  </g>

  <g transform="translate(490, 48)">
    <rect x="0" y="0" width="182" height="44" rx="22" fill="#FFFBEB" opacity="0.9"/>
    <text x="91" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="${palette.border}">${escapeXml(artStyle)}</text>
  </g>

  <rect x="44" y="845" width="632" height="66" rx="18" fill="${palette.border}" opacity="0.9"/>
  <text x="360" y="886" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="bold" fill="#FEF3C7">${escapeXml(sceneTitle.slice(0, 42))}</text>
</svg>`;
}

/**
 * Generate an illustration for a scene. Uses configured image API if available,
 * otherwise creates a story-independent, character-consistent SVG scene illustration.
 */
async function generateSceneImage({
  storyId,
  sceneNumber,
  storyTitle,
  sceneTitle,
  visualPrompt,
  narration,
  artStyle = 'Indian Folk Art',
  variation = 0,
}) {
  if (isImageApiConfigured()) {
    try {
      const { AzureOpenAI } = require('openai');
      const client = new AzureOpenAI({
        endpoint: process.env.AZURE_OPENAI_ENDPOINT.trim(),
        apiKey: process.env.AZURE_OPENAI_API_KEY.trim(),
        deployment: process.env.AZURE_OPENAI_IMAGE_DEPLOYMENT.trim(),
        apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-08-01-preview',
      });
      const imgRes = await client.images.generate({
        model: process.env.AZURE_OPENAI_IMAGE_DEPLOYMENT.trim(),
        prompt: `${visualPrompt}. Child-friendly ${artStyle} storybook illustration, no text.`,
        n: 1,
        size: '1024x1792',
        response_format: 'b64_json',
      });
      const b64 = imgRes.data?.[0]?.b64_json;
      if (b64) {
        const buffer = Buffer.from(b64, 'base64');
        const filename = `${storyId}-scene-${sceneNumber}-${Date.now()}.png`;
        const saved = await saveBuffer({
          buffer,
          filename,
          subdir: 'images',
          contentType: 'image/png',
        });
        return {
          imageUrl: saved.url,
          provider: 'azure-image',
          storage: saved.storage,
        };
      }
    } catch (err) {
      console.warn(`[ImageService] External image API failed (${err.message}). Using dynamic SVG fallback.`);
    }
  }

  const svg = buildDynamicSvg({
    storyId,
    title: storyTitle,
    sceneTitle,
    sceneNumber,
    visualPrompt,
    narration,
    artStyle,
    variation,
  });

  const filename = `${storyId}-scene-${sceneNumber}-${Date.now()}.svg`;
  const saved = await saveBuffer({
    buffer: Buffer.from(svg, 'utf-8'),
    filename,
    subdir: 'images',
    contentType: 'image/svg+xml',
  });

  return {
    imageUrl: saved.url,
    provider: 'local-svg',
    storage: saved.storage,
  };
}

module.exports = {
  generateSceneImage,
  isImageApiConfigured,
};
