import type { AestheticDefinition } from '../schemas/aesthetic';

/**
 * Catálogo inicial de aesthetics (rascunho v1 — revisar conteúdo na Fase 0).
 * Fonte única: o seed do Supabase é gerado daqui (`pnpm --filter @aesthetic/core db:seed`).
 * A ordem do array é a ordem de exibição.
 */
export const AESTHETICS: readonly AestheticDefinition[] = [
  {
    slug: 'clean-girl',
    name: 'Clean Girl',
    description:
      'Visual polido e sem esforço aparente: pele em evidência, cabelo preso liso, básicos de boa qualidade e dourado discreto.',
    palette: ['#F5EFE6', '#E8D9C5', '#C9B29B', '#FFFFFF', '#D4AF37'],
    keyPieces: [
      'regata canelada',
      'calça de alfaiataria reta',
      'blazer oversized',
      'argola dourada',
      'coque baixo',
    ],
    references: { celebrities: ['Hailey Bieber', 'Sofia Richie'], music: ['SZA', 'Daniel Caesar'] },
    keywords: ['minimalista', 'polido', 'neutro', 'skin first'],
  },
  {
    slug: 'coquette',
    name: 'Coquette',
    description:
      'Romântico e delicado, com laços, rendas e tons pastel. Feminilidade exagerada de propósito, com referências vintage.',
    palette: ['#F8D7DA', '#FFFFFF', '#F3E5DC', '#E8A0BF', '#C9184A'],
    keyPieces: [
      'laço no cabelo',
      'blusa de renda',
      'saia midi plissada',
      'sapatilha boneca',
      'meia 3/4',
    ],
    references: {
      celebrities: ['Lana Del Rey', 'Sabrina Carpenter'],
      music: ['Lana Del Rey', 'Melanie Martinez'],
    },
    keywords: ['romântico', 'laços', 'pastel', 'vintage'],
  },
  {
    slug: 'softboy',
    name: 'Softboy',
    description:
      'Masculinidade suave e artística: tricôs, camisas abertas, tons terrosos e acessórios delicados como colares finos e anéis.',
    palette: ['#C8B6A6', '#8D7B68', '#A4907C', '#F1DEC9', '#5F6F52'],
    keyPieces: [
      'cardigã de tricô',
      'camisa listrada aberta',
      'calça wide leg',
      'colar fino de prata',
      'anéis',
    ],
    references: {
      celebrities: ['Harry Styles', 'Timothée Chalamet'],
      music: ['Rex Orange County', 'Steve Lacy'],
    },
    keywords: ['sensível', 'artístico', 'terroso', 'tricô'],
  },
  {
    slug: 'dark-academia',
    name: 'Dark Academia',
    description:
      'Estética de biblioteca antiga e universidade clássica: tweed, xadrez, tons escuros e uma vibe intelectual e melancólica.',
    palette: ['#3E2723', '#5D4037', '#1B1B1B', '#4E342E', '#8D6E63', '#2E3B2F'],
    keyPieces: [
      'blazer de tweed',
      'gola alta',
      'calça de alfaiataria',
      'mocassim',
      'sobretudo longo',
    ],
    references: { celebrities: ['Donna Tartt', 'Paul Mescal'], music: ['Hozier', 'Mitski'] },
    keywords: ['literário', 'clássico', 'escuro', 'tweed'],
  },
  {
    slug: 'light-academia',
    name: 'Light Academia',
    description:
      'Versão clara e solar da academia: linho, bege, creme, poesia ao ar livre e peças clássicas em tons suaves.',
    palette: ['#F5F0E1', '#E6D5B8', '#C8AD7F', '#FFFFFF', '#A68A64'],
    keyPieces: [
      'camisa de linho',
      'colete de tricô',
      'saia ou calça creme',
      'oxford claro',
      'bolsa de couro caramelo',
    ],
    references: {
      celebrities: ['Emma Watson', 'Keira Knightley'],
      music: ['Phoebe Bridgers', 'Debussy'],
    },
    keywords: ['poético', 'claro', 'linho', 'clássico'],
  },
  {
    slug: 'cottagecore',
    name: 'Cottagecore',
    description:
      'Vida de campo idealizada: vestidos florais, tecidos naturais, cestas de vime e uma relação romântica com a natureza.',
    palette: ['#F2E8CF', '#A7C957', '#6A994E', '#E9C46A', '#BC6C25'],
    keyPieces: [
      'vestido floral midi',
      'avental ou jardineira',
      'manga bufante',
      'cesta de vime',
      'bota de cano curto',
    ],
    references: {
      celebrities: ['Taylor Swift (era Folklore)', 'Florence Pugh'],
      music: ['Taylor Swift', 'Fleet Foxes'],
    },
    keywords: ['campo', 'floral', 'natural', 'artesanal'],
  },
  {
    slug: 'y2k',
    name: 'Y2K',
    description:
      'Nostalgia dos anos 2000: cintura baixa, brilho, cores vibrantes, baby tee, óculos coloridos e acessórios exagerados.',
    palette: ['#FF69B4', '#C0C0C0', '#00BFFF', '#FFFFFF', '#9B5DE5'],
    keyPieces: [
      'baby tee',
      'calça de cintura baixa',
      'saia mini',
      'óculos colorido',
      'bolsa baguete',
    ],
    references: {
      celebrities: ['Paris Hilton', 'Bella Hadid'],
      music: ['Britney Spears', 'Charli XCX'],
    },
    keywords: ['anos 2000', 'brilho', 'nostalgia', 'cintura baixa'],
  },
  {
    slug: 'whimsigoth',
    name: 'Whimsigoth',
    description:
      'Gótico místico dos anos 90: veludo, estampas celestes, roxo profundo, cristais e uma vibe de bruxa contemporânea.',
    palette: ['#2D0A31', '#4B1D52', '#1A1A2E', '#B08968', '#6D597A'],
    keyPieces: [
      'vestido de veludo',
      'kimono estampado',
      'colar de lua',
      'bota plataforma',
      'anéis de pedra',
    ],
    references: {
      celebrities: ['Stevie Nicks', 'Jenna Ortega'],
      music: ['Florence + The Machine', 'Mazzy Star'],
    },
    keywords: ['místico', 'veludo', 'celestial', 'anos 90'],
  },
  {
    slug: 'old-money',
    name: 'Old Money',
    description:
      'Luxo silencioso: peças atemporais, tecidos nobres, sem logos aparentes. Parece herança, não compra recente.',
    palette: ['#1F2A44', '#F5F5DC', '#FFFFFF', '#8B7355', '#2F4F4F'],
    keyPieces: [
      'suéter de cashmere',
      'camisa polo de tricô',
      'calça de linho',
      'mocassim de couro',
      'relógio clássico',
    ],
    references: {
      celebrities: ['Carolyn Bessette-Kennedy', 'Jacob Elordi'],
      music: ['Frank Sinatra', 'Norah Jones'],
    },
    keywords: ['quiet luxury', 'atemporal', 'sem logo', 'navy'],
  },
  {
    slug: 'streetwear',
    name: 'Streetwear',
    description:
      'Cultura de rua, skate e hip-hop: moletons, tênis em destaque, peças oversized e marcas como linguagem.',
    palette: ['#000000', '#FFFFFF', '#808080', '#FF4500', '#556B2F'],
    keyPieces: [
      'moletom oversized',
      'calça cargo',
      'tênis de cano alto',
      'boné',
      'camiseta gráfica',
    ],
    references: { celebrities: ['A$AP Rocky', 'Rihanna'], music: ['Travis Scott', 'Matuê'] },
    keywords: ['urbano', 'oversized', 'tênis', 'hip-hop'],
  },
  {
    slug: 'grunge',
    name: 'Grunge',
    description:
      'Desleixo calculado dos anos 90: flanela, jeans rasgado, coturno e camadas que parecem jogadas por cima.',
    palette: ['#2B2B2B', '#7B3F00', '#556B2F', '#8B0000', '#696969'],
    keyPieces: [
      'camisa de flanela xadrez',
      'jeans rasgado',
      'coturno',
      'camiseta de banda',
      'meia-calça desfiada',
    ],
    references: { celebrities: ['Kurt Cobain', 'Zoë Kravitz'], music: ['Nirvana', 'Hole'] },
    keywords: ['anos 90', 'flanela', 'desconstruído', 'rock'],
  },
  {
    slug: 'minimalist',
    name: 'Minimalista',
    description:
      'Menos é mais: cortes limpos, paleta reduzida, peças versáteis e foco total em caimento e qualidade.',
    palette: ['#000000', '#FFFFFF', '#D3D3D3', '#36454F', '#E5E4E2'],
    keyPieces: [
      'camiseta branca premium',
      'calça reta preta',
      'trench coat',
      'tênis branco liso',
      'bolsa estruturada',
    ],
    references: {
      celebrities: ['Zendaya (looks de dia)', 'Jil Sander'],
      music: ['Bon Iver', 'The xx'],
    },
    keywords: ['essencial', 'monocromático', 'cápsula', 'caimento'],
  },
  {
    slug: 'boho',
    name: 'Boho',
    description:
      'Espírito livre e festivaleiro: tecidos fluidos, franjas, estampas étnicas, camurça e acessórios artesanais.',
    palette: ['#C68B59', '#8B5A2B', '#F4E1C1', '#A0522D', '#6B8E23'],
    keyPieces: [
      'vestido longo fluido',
      'colete de franja',
      'chapéu de aba larga',
      'bota de camurça',
      'colares em camadas',
    ],
    references: {
      celebrities: ['Sienna Miller', 'Vanessa Hudgens'],
      music: ['Fleetwood Mac', 'Novos Baianos'],
    },
    keywords: ['livre', 'franja', 'festival', 'artesanal'],
  },
  {
    slug: 'balletcore',
    name: 'Balletcore',
    description:
      'Inspirado no figurino de bailarina: body, saia de tule, sapatilha, polainas e tons de rosa claro e nude.',
    palette: ['#F4C2C2', '#FFF0F5', '#E6CFC1', '#FFFFFF', '#2F2F2F'],
    keyPieces: [
      'body de manga longa',
      'saia de tule',
      'sapatilha de amarrar',
      'polaina de tricô',
      'cardigã curto transpassado',
    ],
    references: { celebrities: ['Natalie Portman', 'Dua Lipa'], music: ['Tchaikovsky', 'Clairo'] },
    keywords: ['bailarina', 'tule', 'rosa claro', 'delicado'],
  },
  {
    slug: 'gorpcore',
    name: 'Gorpcore',
    description:
      'Roupa de trilha usada na cidade: corta-vento técnico, fleece, bota de caminhada e utilidade acima de tudo.',
    palette: ['#556B2F', '#FF8C00', '#2F4F4F', '#D2B48C', '#000000'],
    keyPieces: [
      'jaqueta corta-vento',
      'fleece',
      'calça cargo técnica',
      'tênis de trilha',
      'bolsa transversal',
    ],
    references: {
      celebrities: ['Frank Ocean', 'Hailey Bieber (looks de trilha)'],
      music: ['Tame Impala', 'Khruangbin'],
    },
    keywords: ['outdoor', 'técnico', 'utilitário', 'trilha'],
  },
  {
    slug: 'mob-wife',
    name: 'Mob Wife',
    description:
      'Glamour maximalista e ousado: casaco de pele sintética, estampa de oncinha, preto, dourado e batom vermelho.',
    palette: ['#000000', '#8B0000', '#D4AF37', '#C19A6B', '#4B3621'],
    keyPieces: [
      'casaco de pele sintética',
      'estampa de oncinha',
      'óculos escuro grande',
      'joias douradas grossas',
      'salto alto',
    ],
    references: {
      celebrities: ['Kim Kardashian', 'Sophia Loren'],
      music: ['Amy Winehouse', 'Lana Del Rey'],
    },
    keywords: ['glamour', 'maximalista', 'oncinha', 'ousado'],
  },
  {
    slug: 'indie-sleaze',
    name: 'Indie Sleaze',
    description:
      'Festa indie de 2008 revisitada: jaqueta de couro, delineado borrado, skinny, flash de câmera digital e caos charmoso.',
    palette: ['#000000', '#FFFFFF', '#C0C0C0', '#8B0000', '#191970'],
    keyPieces: [
      'jaqueta de couro',
      'calça skinny preta',
      'meia-calça arrastão',
      'ankle boot',
      'camiseta vintage',
    ],
    references: {
      celebrities: ['Alexa Chung', 'Pete Doherty'],
      music: ['The Strokes', 'Arctic Monkeys'],
    },
    keywords: ['festa', '2008', 'couro', 'rock indie'],
  },
  {
    slug: 'techwear',
    name: 'Techwear',
    description:
      'Futurista e funcional: tecidos técnicos pretos, muitos bolsos, fivelas, camadas modulares e silhueta urbana tática.',
    palette: ['#000000', '#1C1C1C', '#3A3A3A', '#708090', '#00FF7F'],
    keyPieces: [
      'jaqueta impermeável com capuz',
      'calça cargo técnica',
      'colete utilitário',
      'tênis preto robusto',
      'mochila de fivelas',
    ],
    references: { celebrities: ['Errolson Hugh', 'Keanu Reeves'], music: ['Kavinsky', 'Burial'] },
    keywords: ['futurista', 'tático', 'preto', 'funcional'],
  },
  {
    slug: 'preppy',
    name: 'Preppy',
    description:
      'Uniforme de escola particular reinterpretado: xadrez, camisa social, suéter nos ombros, saia pregueada e mocassim.',
    palette: ['#1F3A93', '#FFFFFF', '#C41E3A', '#F5DEB3', '#006400'],
    keyPieces: ['suéter com gola V', 'saia pregueada xadrez', 'camisa social', 'mocassim', 'tiara'],
    references: {
      celebrities: ['Blair Waldorf (Gossip Girl)', 'Gigi Hadid'],
      music: ['Vampire Weekend', 'Olivia Rodrigo'],
    },
    keywords: ['escola', 'xadrez', 'clássico', 'arrumado'],
  },
  {
    slug: 'e-girl-e-boy',
    name: 'E-girl / E-boy',
    description:
      'Nascido no TikTok e nos games: listras, correntes, cabelo colorido, maquiagem gráfica e mistura de skate com emo.',
    palette: ['#000000', '#FF1493', '#FFFFFF', '#7FFF00', '#8A2BE2'],
    keyPieces: [
      'camiseta listrada de manga longa',
      'corrente prateada',
      'saia xadrez ou calça larga',
      'tênis de skate',
      'presilhas coloridas',
    ],
    references: {
      celebrities: ['Billie Eilish (início)', 'Jaden Hossler'],
      music: ['Machine Gun Kelly', 'Billie Eilish'],
    },
    keywords: ['internet', 'correntes', 'listras', 'emo'],
  },
];

const bySlug = new Map<string, AestheticDefinition>(AESTHETICS.map((a) => [a.slug, a]));

export function getAesthetic(slug: string): AestheticDefinition | undefined {
  return bySlug.get(slug);
}

export function isKnownAesthetic(slug: string): boolean {
  return bySlug.has(slug);
}
