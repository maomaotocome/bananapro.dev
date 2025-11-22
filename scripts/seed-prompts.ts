/**
 * Seed script for prompt templates
 * Run with: npx tsx scripts/seed-prompts.ts
 */

import { getDB } from '@/config/db';
import { promptTemplate } from '@/config/db/schema';
import { getUuid } from '@/shared/lib/hash';

const PROMPT_TEMPLATES = [
  // Animals (5)
  {
    category: 'animals',
    title: 'Majestic Lion Portrait',
    prompt:
      'A majestic lion with a flowing golden mane, standing on a rocky outcrop at sunset, dramatic lighting, photorealistic, 8k resolution',
    isFeatured: true,
  },
  {
    category: 'animals',
    title: 'Underwater Turtle',
    prompt:
      'A sea turtle swimming gracefully through crystal clear turquoise water, sunbeams filtering through the surface, coral reef in background, underwater photography style',
    isFeatured: false,
  },
  {
    category: 'animals',
    title: 'Arctic Fox in Snow',
    prompt:
      'A white arctic fox curled up in fresh snow, soft winter light, snowflakes falling gently, minimalist composition, serene atmosphere',
    isFeatured: false,
  },
  {
    category: 'animals',
    title: 'Hummingbird and Flowers',
    prompt:
      'A vibrant hummingbird hovering near exotic tropical flowers, iridescent feathers catching the light, macro photography style, bokeh background',
    isFeatured: false,
  },
  {
    category: 'animals',
    title: 'Wolf Pack at Dawn',
    prompt:
      'A pack of wolves howling at dawn in a misty forest clearing, golden hour lighting, atmospheric fog, wildlife photography style',
    isFeatured: false,
  },

  // Nature & Landscapes (5)
  {
    category: 'nature',
    title: 'Northern Lights Over Mountains',
    prompt:
      'Spectacular aurora borealis dancing over snow-capped mountains, reflecting in a perfectly still lake, stars visible, long exposure photography style',
    isFeatured: true,
  },
  {
    category: 'nature',
    title: 'Cherry Blossom Garden',
    prompt:
      'A serene Japanese garden with cherry blossoms in full bloom, traditional wooden bridge over koi pond, soft pink petals falling, spring atmosphere',
    isFeatured: false,
  },
  {
    category: 'nature',
    title: 'Dramatic Thunderstorm',
    prompt:
      'A powerful thunderstorm over open plains, multiple lightning bolts striking the ground, dramatic dark clouds, nature photography, high contrast',
    isFeatured: false,
  },
  {
    category: 'nature',
    title: 'Autumn Forest Path',
    prompt:
      'A winding path through a forest in peak autumn colors, golden and red leaves covering the ground, morning mist, warm sunlight filtering through trees',
    isFeatured: false,
  },
  {
    category: 'nature',
    title: 'Tropical Waterfall Paradise',
    prompt:
      'A hidden tropical waterfall cascading into an emerald pool, lush green vegetation, rainbow in the mist, paradise landscape, photorealistic',
    isFeatured: false,
  },

  // Sci-Fi & Tech (5)
  {
    category: 'sci-fi',
    title: 'Cyberpunk City Street',
    prompt:
      'A neon-lit cyberpunk city street at night, holographic advertisements, flying vehicles, rain-slicked pavement reflecting lights, blade runner aesthetic',
    isFeatured: true,
  },
  {
    category: 'sci-fi',
    title: 'Space Station Interior',
    prompt:
      'Interior of a futuristic space station, large windows showing Earth and stars, holographic displays, clean white and blue design, sci-fi concept art',
    isFeatured: false,
  },
  {
    category: 'sci-fi',
    title: 'Robot Companion',
    prompt:
      'A friendly humanoid robot with glowing blue eyes, sleek white and silver design, warm expression, soft studio lighting, product photography style',
    isFeatured: false,
  },
  {
    category: 'sci-fi',
    title: 'Alien Planet Landscape',
    prompt:
      'An alien planet with purple sky and two moons, bioluminescent plants, strange rock formations, otherworldly atmosphere, science fiction concept art',
    isFeatured: false,
  },
  {
    category: 'sci-fi',
    title: 'Quantum Computer Core',
    prompt:
      'A quantum computer core with intricate crystalline structures, glowing energy patterns, advanced technology, clean room environment, tech visualization',
    isFeatured: false,
  },

  // Fantasy & Magic (5)
  {
    category: 'fantasy',
    title: 'Dragon and Castle',
    prompt:
      'A magnificent dragon perched on a medieval castle tower, breathing fire against a stormy sky, epic fantasy scene, detailed scales and wings',
    isFeatured: true,
  },
  {
    category: 'fantasy',
    title: 'Enchanted Forest',
    prompt:
      'An enchanted forest with glowing mushrooms and fireflies, ancient trees with faces, magical mist, fantasy illustration style, ethereal lighting',
    isFeatured: false,
  },
  {
    category: 'fantasy',
    title: 'Wizard Tower Library',
    prompt:
      'A wizard\'s tower library with floating books and magical artifacts, spiral staircase, stained glass windows casting colorful light, fantasy interior',
    isFeatured: false,
  },
  {
    category: 'fantasy',
    title: 'Phoenix Rising',
    prompt:
      'A phoenix rising from ashes, brilliant orange and gold flames forming wings, sparks and embers swirling, dark background, dramatic lighting',
    isFeatured: false,
  },
  {
    category: 'fantasy',
    title: 'Underwater Kingdom',
    prompt:
      'An underwater kingdom with crystal spires and coral architecture, mermaids swimming, bioluminescent fish, deep sea fantasy, magical atmosphere',
    isFeatured: false,
  },

  // Portraits & People (5)
  {
    category: 'portraits',
    title: 'Elegant Fashion Portrait',
    prompt:
      'An elegant fashion portrait of a woman in haute couture, dramatic lighting, strong pose, editorial photography style, high-end magazine quality',
    isFeatured: true,
  },
  {
    category: 'portraits',
    title: 'Vintage Film Noir',
    prompt:
      'A classic film noir portrait, dramatic shadows, fedora hat, mysterious atmosphere, black and white, 1940s Hollywood style',
    isFeatured: false,
  },
  {
    category: 'portraits',
    title: 'Tribal Warrior',
    prompt:
      'A powerful tribal warrior with traditional face paint and headdress, proud expression, cultural authenticity, studio portrait lighting',
    isFeatured: false,
  },
  {
    category: 'portraits',
    title: 'Steampunk Inventor',
    prompt:
      'A steampunk inventor wearing brass goggles and leather apron, surrounded by gears and gadgets, warm workshop lighting, Victorian aesthetic',
    isFeatured: false,
  },
  {
    category: 'portraits',
    title: 'Royal Court Portrait',
    prompt:
      'A renaissance-style royal court portrait, ornate golden frame, rich velvet robes, regal pose, classical oil painting technique',
    isFeatured: false,
  },

  // Architecture (5)
  {
    category: 'architecture',
    title: 'Futuristic Skyscraper',
    prompt:
      'A twisting futuristic skyscraper with vertical gardens, sustainable design, glass and steel, blue sky backdrop, architectural visualization',
    isFeatured: true,
  },
  {
    category: 'architecture',
    title: 'Ancient Temple Ruins',
    prompt:
      'Ancient temple ruins overgrown with vines and moss, morning mist, shafts of sunlight, atmospheric decay, archaeological discovery mood',
    isFeatured: false,
  },
  {
    category: 'architecture',
    title: 'Modern Minimalist Home',
    prompt:
      'A modern minimalist home with floor-to-ceiling windows, infinity pool, mountain views, clean lines, architectural photography, golden hour',
    isFeatured: false,
  },
  {
    category: 'architecture',
    title: 'Gothic Cathedral Interior',
    prompt:
      'Gothic cathedral interior with soaring vaulted ceilings, stained glass windows casting colored light, dramatic architecture, sacred atmosphere',
    isFeatured: false,
  },
  {
    category: 'architecture',
    title: 'Treehouse Village',
    prompt:
      'A magical treehouse village connected by rope bridges, warm lantern light, cozy atmosphere, fantasy architecture integrated with nature',
    isFeatured: false,
  },

  // Food & Drinks (5)
  {
    category: 'food',
    title: 'Gourmet Burger Stack',
    prompt:
      'A towering gourmet burger with melted cheese, crispy bacon, fresh vegetables, sesame seed bun, dramatic side lighting, food photography',
    isFeatured: true,
  },
  {
    category: 'food',
    title: 'Artisan Coffee Art',
    prompt:
      'A perfect latte with intricate foam art, rustic wooden table, morning light, cafe atmosphere, overhead shot, instagram food photography',
    isFeatured: false,
  },
  {
    category: 'food',
    title: 'Japanese Sushi Platter',
    prompt:
      'An exquisite Japanese sushi platter with fresh sashimi, perfectly formed nigiri, artistic presentation, black slate, minimalist style',
    isFeatured: false,
  },
  {
    category: 'food',
    title: 'Decadent Chocolate Cake',
    prompt:
      'A rich chocolate layer cake with ganache drip, berries and gold leaf decoration, dramatic dark background, professional pastry photography',
    isFeatured: false,
  },
  {
    category: 'food',
    title: 'Fresh Fruit Smoothie',
    prompt:
      'A vibrant tropical fruit smoothie in a glass, fresh fruits arranged around it, water droplets, bright natural lighting, healthy lifestyle',
    isFeatured: false,
  },

  // Abstract & Art (5)
  {
    category: 'abstract',
    title: 'Flowing Liquid Metal',
    prompt:
      'Abstract flowing liquid metal in gold and silver, organic shapes, reflections and refractions, high contrast, 3D render, premium look',
    isFeatured: true,
  },
  {
    category: 'abstract',
    title: 'Geometric Explosion',
    prompt:
      'An explosion of colorful geometric shapes, triangles and polygons, dynamic composition, bold colors, modern abstract art style',
    isFeatured: false,
  },
  {
    category: 'abstract',
    title: 'Neural Network Visualization',
    prompt:
      'Abstract visualization of a neural network, glowing nodes and connections, deep learning concept, blue and purple color scheme, digital art',
    isFeatured: false,
  },
  {
    category: 'abstract',
    title: 'Marble Texture Waves',
    prompt:
      'Fluid marble texture with waves of gold, white and black, luxury abstract pattern, high resolution texture, premium design element',
    isFeatured: false,
  },
  {
    category: 'abstract',
    title: 'Cosmic Nebula Swirl',
    prompt:
      'A swirling cosmic nebula with vibrant purples, blues and pinks, star formation, space abstract art, galaxy texture, astronomical beauty',
    isFeatured: false,
  },

  // Business & Marketing (5)
  {
    category: 'business',
    title: 'Professional Headshot',
    prompt:
      'A confident professional headshot with neutral gray background, perfect lighting, business attire, approachable smile, corporate portrait',
    isFeatured: true,
  },
  {
    category: 'business',
    title: 'Modern Office Space',
    prompt:
      'A modern open-plan office with natural light, green plants, collaborative spaces, minimalist furniture, productive atmosphere, commercial photography',
    isFeatured: false,
  },
  {
    category: 'business',
    title: 'Product Launch Hero',
    prompt:
      'A sleek product hero image with dramatic lighting, floating on gradient background, premium feel, apple-style minimalist, product photography',
    isFeatured: false,
  },
  {
    category: 'business',
    title: 'Team Collaboration',
    prompt:
      'Diverse business team collaborating around a table, natural interaction, modern office, warm lighting, genuine expressions, corporate culture',
    isFeatured: false,
  },
  {
    category: 'business',
    title: 'Growth Chart Concept',
    prompt:
      'Abstract business growth concept with ascending arrow, graph elements, success theme, blue and green colors, clean corporate design',
    isFeatured: false,
  },

  // Fashion & Style (5)
  {
    category: 'fashion',
    title: 'Luxury Handbag Display',
    prompt:
      'A luxury designer handbag on marble pedestal, soft studio lighting, premium materials visible, high-end product photography, editorial style',
    isFeatured: true,
  },
  {
    category: 'fashion',
    title: 'Street Style Portrait',
    prompt:
      'A street style fashion portrait, urban background, trendy outfit layers, confident pose, natural lighting, fashion week photography',
    isFeatured: false,
  },
  {
    category: 'fashion',
    title: 'Jewelry Macro Shot',
    prompt:
      'A macro shot of fine jewelry with diamonds and gold, sparkling reflections, black velvet background, high-end jewelry photography',
    isFeatured: false,
  },
  {
    category: 'fashion',
    title: 'Sneaker Product Shot',
    prompt:
      'A premium sneaker floating with dynamic angle, clean white background, visible texture and details, hype beast style, product photography',
    isFeatured: false,
  },
  {
    category: 'fashion',
    title: 'Perfume Bottle Elegance',
    prompt:
      'An elegant perfume bottle with water droplets and flower petals, soft focus background, luxury cosmetic photography, romantic mood lighting',
    isFeatured: false,
  },
];

async function seedPrompts() {
  console.log('Starting prompt template seeding...');

  const db = await getDB();

  // Check if prompts already exist
  const existing = await db.select().from(promptTemplate).limit(1);
  if (existing.length > 0) {
    console.log('Prompts already exist. Skipping seed.');
    return;
  }

  // Insert all prompts
  const prompts = PROMPT_TEMPLATES.map((template) => ({
    id: getUuid(),
    category: template.category,
    title: template.title,
    prompt: template.prompt,
    coverImage: null,
    likes: Math.floor(Math.random() * 100),
    uses: Math.floor(Math.random() * 500),
    isFeatured: template.isFeatured,
  }));

  await db.insert(promptTemplate).values(prompts);

  console.log(`Successfully seeded ${prompts.length} prompt templates!`);
}

seedPrompts()
  .then(() => {
    console.log('Seeding complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });
