/**
 * Local inline SVG data-URI generators for TravelMind Community sample imagery.
 * Uses only TravelMind's existing parchment & teal design tokens so zero remote
 * URLs or CDNs are ever requested.
 */

export type SceneKind =
  | "kyoto"
  | "iceland"
  | "morocco"
  | "peru"
  | "portugal"
  | "newzealand"
  | "italy"
  | "india"
  | "norway"
  | "vietnam"
  | "greece"
  | "chile"
  | "scotland"
  | "georgia"
  | "mexico"
  | "taiwan"
  | "colombia"
  | "croatia"
  | "korea"
  | "turkey"
  | "slovenia"
  | "oman"
  | "bhutan"
  | "argentina";

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sceneArtwork(scene: SceneKind, variant: 0 | 1 | 2): string {
  switch (scene) {
    case "kyoto":
    case "korea":
      return variant === 0
        ? `<circle cx="620" cy="145" r="56" fill="#FFEBAF" opacity="0.92"/>
           <path d="M0 410 Q200 320 420 370 T800 340 L800 600 L0 600 Z" fill="#1F4F5B"/>
           <path d="M0 460 Q280 390 540 445 T800 420 L800 600 L0 600 Z" fill="#163E48"/>
           <rect x="250" y="235" width="300" height="22" rx="4" fill="#FFEBAF"/>
           <rect x="278" y="272" width="244" height="14" rx="3" fill="#FFEBAF"/>
           <rect x="308" y="252" width="22" height="218" fill="#FFEBAF"/>
           <rect x="470" y="252" width="22" height="218" fill="#FFEBAF"/>
           <path d="M235 235 Q400 205 565 235" stroke="#163E48" stroke-width="6" fill="none"/>`
        : `<circle cx="195" cy="155" r="46" fill="#FFEBAF" opacity="0.88"/>
           <path d="M0 390 L160 300 L310 385 L490 280 L670 375 L800 325 L800 600 L0 600 Z" fill="#2A5C69"/>
           <rect x="355" y="280" width="90" height="120" rx="45" fill="#FFEBAF" opacity="0.9"/>
           <line x1="400" y1="180" x2="400" y2="280" stroke="#FFEBAF" stroke-width="5"/>
           <path d="M0 480 Q400 440 800 485 L800 600 L0 600 Z" fill="#163E48"/>`;

    case "iceland":
    case "scotland":
      return variant === 0
        ? `<path d="M0 155 Q190 95 390 150 T800 120" stroke="#FFEBAF" stroke-width="18" stroke-linecap="round" fill="none" opacity="0.55"/>
           <path d="M40 205 Q250 150 470 200 T800 170" stroke="#FFF8E0" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.45"/>
           <polygon points="0,440 165,245 315,440" fill="#1F4F5B"/>
           <polygon points="165,245 215,315 165,305 130,320" fill="#FFF8E0" opacity="0.85"/>
           <polygon points="240,445 470,205 680,445" fill="#163E48"/>
           <polygon points="470,205 535,285 468,275 420,295" fill="#FFEBAF" opacity="0.85"/>
           <rect x="0" y="438" width="800" height="162" fill="#2A5C69"/>
           <line x1="120" y1="490" x2="660" y2="490" stroke="#FFEBAF" stroke-width="3" opacity="0.4"/>`
        : `<polygon points="80,450 220,220 360,450" fill="#163E48"/>
           <polygon points="420,450 590,260 760,450" fill="#1F4F5B"/>
           <rect x="360" y="290" width="80" height="160" fill="#FFEBAF" opacity="0.82"/>
           <rect x="0" y="445" width="800" height="155" fill="#163E48"/>`;

    case "morocco":
    case "oman":
      return variant === 0
        ? `<circle cx="400" cy="160" r="64" fill="#FFEBAF"/>
           <path d="M0 440 Q220 350 440 415 T800 370 L800 600 L0 600 Z" fill="#2A5C69"/>
           <path d="M180 600 L180 285 Q180 190 400 190 Q620 190 620 285 L620 600 Z" fill="#1F4F5B" opacity="0.92"/>
           <path d="M245 600 L245 335 Q245 250 400 250 Q555 250 555 335 L555 600 Z" fill="#FFEBAF" opacity="0.9"/>
           <path d="M310 600 L310 385 Q310 325 400 325 Q490 325 490 385 L490 600 Z" fill="#163E48"/>`
        : `<path d="M0 370 Q200 295 400 365 T800 330 L800 600 L0 600 Z" fill="#1F4F5B"/>
           <path d="M0 455 Q240 400 480 455 T800 420 L800 600 L0 600 Z" fill="#163E48"/>
           <circle cx="590" cy="165" r="52" fill="#FFEBAF"/>`;

    case "peru":
    case "georgia":
      return `<circle cx="190" cy="140" r="46" fill="#FFEBAF" opacity="0.9"/>
              <polygon points="0,460 180,210 370,460" fill="#2A5C69"/>
              <polygon points="220,470 465,165 710,470" fill="#1F4F5B"/>
              <polygon points="480,470 680,240 800,390 800,470" fill="#163E48"/>
              <path d="M110 380 Q280 350 450 380 T760 365" stroke="#FFF8E0" stroke-width="14" stroke-linecap="round" fill="none" opacity="0.55"/>
              <rect x="0" y="455" width="800" height="145" fill="#163E48"/>
              <path d="M120 495 L680 495 M160 525 L640 525 M210 555 L590 555" stroke="#4C9DB0" stroke-width="6" stroke-dasharray="18 10"/>`;

    case "portugal":
    case "colombia":
      return `<circle cx="620" cy="135" r="52" fill="#FFEBAF"/>
              <path d="M0 420 Q200 330 420 390 T800 350 L800 600 L0 600 Z" fill="#2A5C69"/>
              <rect x="140" y="250" width="110" height="180" rx="6" fill="#FFF8E0"/>
              <rect x="265" y="210" width="130" height="220" rx="6" fill="#FFEBAF"/>
              <rect x="415" y="245" width="120" height="185" rx="6" fill="#4C9DB0"/>
              <rect x="555" y="275" width="110" height="155" rx="6" fill="#FFF8E0"/>
              <rect x="295" y="340" width="170" height="90" rx="18" fill="#1F4F5B" stroke="#FFEBAF" stroke-width="5"/>
              <rect x="320" y="362" width="44" height="32" rx="4" fill="#FFEBAF"/>
              <rect x="382" y="362" width="44" height="32" rx="4" fill="#FFEBAF"/>
              <path d="M0 445 Q400 415 800 455 L800 600 L0 600 Z" fill="#163E48"/>`;

    case "newzealand":
    case "slovenia":
      return `<circle cx="400" cy="150" r="44" fill="#FFF8E0" opacity="0.9"/>
              <polygon points="0,410 190,170 365,410" fill="#163E48"/>
              <polygon points="435,410 620,155 800,410" fill="#1F4F5B"/>
              <polygon points="245,415 400,235 555,415" fill="#2A5C69"/>
              <rect x="0" y="408" width="800" height="192" fill="#1F4F5B"/>
              <path d="M180 455 L620 455 M240 495 L560 495 M300 535 L500 535" stroke="#FFEBAF" stroke-width="4" stroke-linecap="round" opacity="0.5"/>`;

    case "italy":
    case "croatia":
      return `<circle cx="170" cy="135" r="54" fill="#FFEBAF"/>
              <path d="M0 240 L210 275 L340 370 L460 440 L0 440 Z" fill="#1F4F5B"/>
              <rect x="75" y="260" width="75" height="62" rx="4" fill="#FFF8E0"/>
              <rect x="165" y="295" width="70" height="65" rx="4" fill="#FFEBAF"/>
              <rect x="115" y="335" width="85" height="68" rx="4" fill="#4C9DB0"/>
              <rect x="245" y="355" width="72" height="58" rx="4" fill="#FFF8E0"/>
              <path d="M0 435 Q200 405 400 435 T800 420 L800 600 L0 600 Z" fill="#163E48"/>
              <path d="M490 485 Q610 465 730 485" stroke="#FFEBAF" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.65"/>`;

    case "india":
    case "bhutan":
      return `<circle cx="610" cy="135" r="48" fill="#FFEBAF"/>
              <polygon points="0,425 220,185 450,425" fill="#2A5C69"/>
              <polygon points="280,425 540,155 800,425" fill="#1F4F5B"/>
              <path d="M80 265 Q400 325 720 250" stroke="#163E48" stroke-width="3" fill="none"/>
              <rect x="195" y="276" width="28" height="36" fill="#FFEBAF"/>
              <rect x="255" y="286" width="28" height="36" fill="#4C9DB0"/>
              <rect x="315" y="293" width="28" height="36" fill="#FFF8E0"/>
              <rect x="375" y="296" width="28" height="36" fill="#FFEBAF"/>
              <rect x="435" y="293" width="28" height="36" fill="#4C9DB0"/>
              <rect x="495" y="286" width="28" height="36" fill="#FFF8E0"/>
              <rect x="555" y="275" width="28" height="36" fill="#FFEBAF"/>
              <rect x="0" y="425" width="800" height="175" fill="#163E48"/>`;

    case "norway":
    case "argentina":
      return `<circle cx="400" cy="145" r="56" fill="#FFEBAF" opacity="0.85"/>
              <polygon points="0,435 190,190 385,435" fill="#163E48"/>
              <polygon points="335,435 555,175 795,435" fill="#1F4F5B"/>
              <rect x="195" y="365" width="95" height="70" fill="#FFF8E0"/>
              <polygon points="185,365 242,320 300,365" fill="#163E48"/>
              <rect x="315" y="380" width="76" height="55" fill="#FFEBAF"/>
              <polygon points="308,380 353,345 398,380" fill="#163E48"/>
              <rect x="0" y="435" width="800" height="165" fill="#2A5C69"/>
              <line x1="90" y1="485" x2="710" y2="485" stroke="#FFEBAF" stroke-width="3" opacity="0.45"/>`;

    case "vietnam":
    case "taiwan":
      return `<circle cx="620" cy="140" r="46" fill="#FFEBAF" opacity="0.9"/>
              <path d="M85 430 C95 305 145 275 185 280 C225 285 255 340 265 430 Z" fill="#1F4F5B"/>
              <path d="M315 430 C330 250 385 215 435 225 C485 235 510 315 535 430 Z" fill="#163E48"/>
              <path d="M560 430 C580 315 620 280 675 290 C715 300 735 350 745 430 Z" fill="#2A5C69"/>
              <rect x="0" y="425" width="800" height="175" fill="#2A5C69"/>
              <path d="M240 495 Q310 520 380 495 L360 480 L260 480 Z" fill="#FFEBAF"/>
              <polygon points="310,420 310,478 350,470" fill="#FFF8E0"/>`;

    case "greece":
    case "turkey":
      return `<circle cx="640" cy="130" r="52" fill="#FFEBAF"/>
              <rect x="130" y="250" width="210" height="180" rx="8" fill="#FFF8E0"/>
              <path d="M165 250 A70 70 0 0 1 305 250 Z" fill="#4C9DB0"/>
              <rect x="370" y="290" width="180" height="140" rx="8" fill="#FFF8E0"/>
              <path d="M405 290 A55 55 0 0 1 515 290 Z" fill="#1F4F5B"/>
              <rect x="215" y="305" width="38" height="58" rx="19" fill="#163E48"/>
              <rect x="440" y="340" width="36" height="50" rx="18" fill="#163E48"/>
              <path d="M0 430 Q200 398 400 430 T800 420 L800 600 L0 600 Z" fill="#163E48"/>`;

    case "chile":
    case "mexico":
      return `<circle cx="400" cy="155" r="58" fill="#FFEBAF"/>
              <path d="M0 365 Q180 295 360 355 T800 320 L800 600 L0 600 Z" fill="#4C9DB0"/>
              <path d="M0 430 Q230 355 465 425 T800 395 L800 600 L0 600 Z" fill="#1F4F5B"/>
              <path d="M0 500 Q260 445 520 500 T800 475 L800 600 L0 600 Z" fill="#163E48"/>
              <circle cx="150" cy="110" r="4" fill="#FFF8E0"/>
              <circle cx="240" cy="85" r="3" fill="#FFF8E0"/>
              <circle cx="575" cy="95" r="4" fill="#FFF8E0"/>
              <circle cx="670" cy="130" r="3" fill="#FFF8E0"/>`;
  }
}

export function createTravelPostcardUrl(options: {
  scene: SceneKind;
  place: string;
  country: string;
  variant?: 0 | 1 | 2;
}): string {
  const { scene, place, country, variant = 0 } = options;
  const skyTop = variant === 0 ? "#4C9DB0" : variant === 1 ? "#2A5C69" : "#1F4F5B";
  const skyBottom = variant === 0 ? "#FFEBAF" : variant === 1 ? "#4C9DB0" : "#FFEBAF";
  const art = sceneArtwork(scene, variant);
  const label = escapeXml(`${place.toUpperCase()} · ${country.toUpperCase()}`);

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${skyTop}"/>
          <stop offset="68%" stop-color="${skyBottom}"/>
        </linearGradient>
        <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.2" fill="#163E48" opacity="0.1"/>
        </pattern>
      </defs>
      <rect width="800" height="600" fill="url(#sky)"/>
      <rect width="800" height="600" fill="url(#dots)"/>
      ${art}
      <text x="48" y="556" fill="#FFF8E0" font-family="Oswald, sans-serif" font-size="20" font-weight="700" letter-spacing="3" opacity="0.82">${label}</text>
    </svg>
  `;
  return encodeSvg(svg);
}

export function createAvatarUrl(initials: string, bgColor: string, accentColor: string): string {
  const cleanInitials = escapeXml(initials.slice(0, 2).toUpperCase());
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
      <rect width="120" height="120" rx="60" fill="${bgColor}"/>
      <circle cx="94" cy="26" r="24" fill="${accentColor}" opacity="0.45"/>
      <circle cx="24" cy="98" r="20" fill="${accentColor}" opacity="0.35"/>
      <circle cx="60" cy="60" r="54" fill="none" stroke="#FFF8E0" stroke-width="3" stroke-dasharray="6 5" opacity="0.6"/>
      <text x="60" y="72" text-anchor="middle" fill="#FFF8E0" font-family="Oswald, sans-serif" font-size="40" font-weight="700" letter-spacing="2">${cleanInitials}</text>
    </svg>
  `;
  return encodeSvg(svg);
}
