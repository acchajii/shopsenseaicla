export type Category = "Audio" | "Wearables" | "Computing" | "Smart Home" | "Gaming" | "Photography";

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  emoji: string;
  hue: number;
  tags: string[];
  description: string;
  features: string[];
  stock: number;
  history: number[]; // last 12 weeks
}

export const CATEGORIES: { name: Category; emoji: string; blurb: string; hue: number }[] = [
  { name: "Audio", emoji: "🎧", blurb: "Headphones, earbuds and speakers", hue: 265 },
  { name: "Wearables", emoji: "⌚", blurb: "Watches, bands and rings", hue: 190 },
  { name: "Computing", emoji: "💻", blurb: "Laptops, tablets and accessories", hue: 220 },
  { name: "Smart Home", emoji: "💡", blurb: "Lighting, security and air", hue: 150 },
  { name: "Gaming", emoji: "🎮", blurb: "Controllers, mice and VR", hue: 330 },
  { name: "Photography", emoji: "📷", blurb: "Cameras, drones and gimbals", hue: 30 },
];

const hue = (c: Category) => CATEGORIES.find((x) => x.name === c)!.hue;
const hist = (price: number, seed: number) =>
  Array.from({ length: 12 }, (_, i) => (i === 11 ? price : Math.round(price * (1.04 + 0.1 * Math.sin(i * seed + seed)))));

function p(
  n: number, name: string, brand: string, category: Category, price: number, oldPrice: number | undefined,
  rating: number, reviews: number, emoji: string, tags: string, description: string, features: string[], stock = 20,
): Product {
  return {
    id: `p${n}`, name, brand, category, price, oldPrice, rating, reviews, emoji, hue: hue(category),
    tags: tags.split(",").map((t) => t.trim()), description, features, stock, history: hist(price, n * 0.7 + 1),
  };
}

export const PRODUCTS: Product[] = [
  p(1, "Aurora ANC Headphones", "Sonic", "Audio", 249, 329, 4.7, 2841, "🎧", "headphones,wireless,noise cancelling,travel,music", "Over-ear headphones with adaptive noise cancelling and 40-hour battery life.", ["Adaptive ANC", "40h battery", "Multipoint Bluetooth", "Fold-flat case"]),
  p(2, "Pulse Buds Pro", "Sonic", "Audio", 129, 169, 4.5, 1932, "🎵", "earbuds,wireless,workout,music,compact", "Sweat-resistant earbuds with clear calls and a pocketable charging case.", ["IPX5 rated", "28h with case", "Wireless charging", "Transparency mode"]),
  p(3, "Nimbus Soundbar", "Wavelet", "Audio", 199, undefined, 4.4, 812, "🔊", "speaker,soundbar,tv,home theater,movies", "Slim soundbar with virtual surround and a built-in dialogue booster.", ["Virtual surround", "HDMI eARC", "Dialogue mode", "Wall-mount kit"]),
  p(4, "Orbit Watch S2", "Kinetic", "Wearables", 299, 349, 4.6, 2210, "⌚", "smartwatch,fitness,health,tracker,gps", "GPS smartwatch with sleep and heart-health tracking and a bright always-on display.", ["Built-in GPS", "5-day battery", "ECG sensor", "50m water resistant"]),
  p(5, "Loop Fitness Band", "Kinetic", "Wearables", 79, undefined, 4.3, 3401, "🏃", "fitness,tracker,running,gym,budget,runner", "Lightweight band for steps, workouts and sleep with a two-week battery.", ["14-day battery", "100+ workout modes", "Sleep score", "Light 24g body"], 60),
  p(6, "Halo Smart Ring", "Ouro", "Wearables", 249, 279, 4.2, 640, "💍", "ring,sleep,health,tracker,minimal", "A titanium ring that tracks sleep, recovery and temperature trends.", ["7-day battery", "Titanium body", "Sleep staging", "No subscription"], 8),
  p(7, "Vector Ultrabook 14", "Nova", "Computing", 1199, 1399, 4.8, 1288, "💻", "laptop,ultrabook,work,productivity,portable,student", "A 1.2 kg laptop with a 14-inch OLED display and all-day battery.", ["14\" OLED", "18h battery", "32GB RAM option", "Thunderbolt 4"], 12),
  p(8, "Slate Pro Tablet 11", "Nova", "Computing", 599, 699, 4.5, 975, "📱", "tablet,drawing,reading,student,portable", "An 11-inch tablet with a pressure-sensitive stylus for notes and sketching.", ["120Hz display", "Stylus included", "Quad speakers", "Wi-Fi 6E"]),
  p(9, "Keystone Mechanical Keyboard", "Typeform", "Computing", 119, undefined, 4.6, 1544, "⌨️", "keyboard,mechanical,work,typing,productivity", "Hot-swappable 75% keyboard with gasket mount for a soft, quiet typing feel.", ["Hot-swap switches", "Bluetooth + USB-C", "PBT keycaps", "Per-key RGB"]),
  p(10, "Lumen Smart Bulb Kit", "Brightly", "Smart Home", 49, 69, 4.4, 2205, "💡", "lighting,bulb,smart home,voice,energy", "Four colour-tunable bulbs that schedule themselves around your day.", ["16M colours", "Voice control", "Energy reports", "No hub needed"], 80),
  p(11, "Sentry Video Doorbell", "Brightly", "Smart Home", 149, 189, 4.3, 1170, "🚪", "doorbell,security,camera,smart home", "2K doorbell camera with package alerts and local video storage.", ["2K HDR video", "Package detection", "Local storage", "Two-way audio"]),
  p(12, "Breeze Air Purifier", "Aeris", "Smart Home", 179, 229, 4.5, 904, "🌬️", "air,purifier,allergy,smart home,bedroom", "HEPA purifier that auto-adjusts to air quality and runs at 24 dB.", ["True HEPA H13", "24 dB sleep mode", "Air-quality display", "App schedules"]),
  p(13, "Phantom Gaming Controller", "Vortex", "Gaming", 69, undefined, 4.6, 4120, "🎮", "gaming,controller,pc,console,wireless", "Wireless controller with Hall-effect sticks that never drift.", ["Hall-effect sticks", "40h battery", "Remappable back paddles", "PC + console"], 45),
  p(14, "Rift VR Headset", "Vortex", "Gaming", 399, 499, 4.4, 730, "🥽", "vr,gaming,headset,fitness,immersive", "Standalone VR headset with colour passthrough and 2K-per-eye lenses.", ["2K per eye", "Colour passthrough", "No PC required", "2.5h play time"], 6),
  p(15, "Strike Gaming Mouse", "Vortex", "Gaming", 59, 79, 4.5, 2650, "🖱️", "mouse,gaming,esports,lightweight,budget", "A 58 g wireless mouse with a 26K sensor and 80-hour battery.", ["58 g weight", "26K DPI sensor", "80h battery", "1000Hz polling"]),
  p(16, "Focus Mirrorless Camera", "Aperture", "Photography", 899, 999, 4.7, 560, "📷", "camera,photography,mirrorless,travel,video", "24MP mirrorless camera with fast autofocus and 4K 60p video.", ["24MP sensor", "4K 60p", "5-axis stabilisation", "Weather sealed"], 9),
  p(17, "Drift Pocket Drone", "Aperture", "Photography", 449, undefined, 4.3, 388, "🚁", "drone,photography,travel,video,portable", "A sub-250 g folding drone with 4K video and obstacle avoidance.", ["Under 250 g", "4K 30p", "34-min flight", "Obstacle sensing"], 14),
  p(18, "Glide Gimbal", "Aperture", "Photography", 129, 159, 4.5, 702, "🎥", "gimbal,video,phone,travel,vlog,stabilizer", "A 3-axis phone gimbal that folds flat for travel and vlogging.", ["3-axis stabilising", "Foldable body", "12h battery", "Face tracking"], 30),
];

export const byId = (id: string) => PRODUCTS.find((x) => x.id === id);
export const discountPct = (x: Product) => (x.oldPrice ? Math.round((1 - x.price / x.oldPrice) * 100) : 0);
export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
