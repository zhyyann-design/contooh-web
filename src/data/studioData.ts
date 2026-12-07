import { StatDisplayItem } from '../utils/studioLogic';

export type InvitationCategoryId =
  | 'wedding'
  | 'engagement'
  | 'birthday'
  | 'anniversary'
  | 'special-events';

export interface InvitationItem {
  id: string;
  slotCode: string;
  name: string;
  categoryId: InvitationCategoryId;
  categoryLabel: string;
  shortDescription: string;
  editorialNote: string;
  /**
   * Replaceable temporary editorial imagery.
   * Swap `image` with the official invitation artwork URL when final templates are ready.
   */
  image: string | null;
  imageAlt: string;
  aspectVariant: 'tall' | 'portrait' | 'editorial';
  paletteSwatches: [string, string, string];
  /**
   * Set to the real live demo URL when available; null clearly tells visitors the interactive demo link is being prepared.
   */
  demoUrl: string | null;
  isPlaceholder: boolean;
}

export interface DesignPrinciple {
  number: string;
  titleEn: string;
  titleId: string;
  description: string;
}

export interface StudioService {
  id: string;
  index: string;
  title: string;
  subtitleEn: string;
  description: string;
  occasionsNote: string;
}

export interface ShowcasePlate {
  id: string;
  code: string;
  title: string;
  categoryLabel: string;
  caption: string;
  image: string;
  imageAlt: string;
  linkedInvitationId: string;
  size: 'large' | 'medium' | 'compact';
}

export interface CategoryShowcaseItem {
  id: InvitationCategoryId;
  titleEn: string;
  titleId: string;
  description: string;
}

export interface TestimonialSlot {
  id: string;
  slotLabel: string;
  quote: string;
  clientLabel: string;
  occasionLabel: string;
  isPlaceholder: boolean;
}

/**
 * Editorial placeholder imagery (generated bespoke fine-art studio plates).
 * Replace these paths with official SENORUPA DIGITAL invitation previews whenever ready.
 */
export const EDITORIAL_VISUALS = {
  botanicalLinen: '/src/assets/images/editorial_botanical_linen_1796583145308.jpg',
  champagneArch: '/src/assets/images/editorial_champagne_arch_1796583146002.jpg',
  roseWatercolor: '/src/assets/images/editorial_rose_watercolor_1796583152872.jpg',
  goldSilk: '/src/assets/images/editorial_gold_silk_1796583147470.jpg',
  studioDesk: '/src/assets/images/studio_craft_desk_1796583149976.jpg',
} as const;

export const NAVIGATION_ITEMS = [
  { id: 'collection', label: 'Koleksi', href: '#collection' },
  { id: 'about', label: 'Tentang', href: '#about' },
  { id: 'services', label: 'Layanan', href: '#services' },
  { id: 'contact', label: 'Kontak', href: '#contact' },
] as const;

/**
 * Replaceable Invitation Catalog Data.
 * Clearly flagged as `isPlaceholder: true` so visitors know official templates are coming soon,
 * while giving the studio a clean drop-in data structure.
 */
export const INVITATION_COLLECTION: InvitationItem[] = [
  {
    id: 'slot-01-botanical',
    slotCode: 'Katalog 01 · Pratinjau Sementara',
    name: 'Seri Linen Botani',
    categoryId: 'wedding',
    categoryLabel: 'Pernikahan',
    shortDescription:
      'Nuansa kertas kapas hangat, komposisi serif lembut, dan ritme ruang tenang untuk perayaan pernikahan intim.',
    editorialNote: 'Slot template sementara — dapat diganti langsung dengan katalog resmi.',
    image: EDITORIAL_VISUALS.botanicalLinen,
    imageAlt: 'Studi visual sementara kertas kapas hangat dengan kelopak mawar krem untuk seri pernikahan',
    aspectVariant: 'tall',
    paletteSwatches: ['#F6F1E7', '#D8B4A0', '#4A433D'],
    demoUrl: null,
    isPlaceholder: true,
  },
  {
    id: 'slot-02-arch',
    slotCode: 'Katalog 02 · Pratinjau Sementara',
    name: 'Seri Lengkung Travertine',
    categoryId: 'engagement',
    categoryLabel: 'Lamaran',
    shortDescription:
      'Siluet arsitektural klasik berpadu cahaya keemasan untuk undangan pertunangan dan lamaran yang berkelas.',
    editorialNote: 'Slot template sementara — dapat diganti langsung dengan katalog resmi.',
    image: EDITORIAL_VISUALS.champagneArch,
    imageAlt: 'Studi visual sementara lengkungan batu travertine bermandikan cahaya matahari dan ranting zaitun',
    aspectVariant: 'portrait',
    paletteSwatches: ['#EFE8DA', '#B8C9D9', '#6B5D4D'],
    demoUrl: null,
    isPlaceholder: true,
  },
  {
    id: 'slot-03-rose',
    slotCode: 'Katalog 03 · Pratinjau Sementara',
    name: 'Seri Kanvas Mawar',
    categoryId: 'wedding',
    categoryLabel: 'Pernikahan',
    shortDescription:
      'Sapuan cat minyak floral kontemporer dengan aksen koral hangat bagi pasangan yang menyukai sentuhan artistik.',
    editorialNote: 'Slot template sementara — dapat diganti langsung dengan katalog resmi.',
    image: EDITORIAL_VISUALS.roseWatercolor,
    imageAlt: 'Studi visual sementara lukisan floral mawar koral lembut pada kanvas linen alami',
    aspectVariant: 'tall',
    paletteSwatches: ['#E7E6DF', '#D97B6C', '#6A756A'],
    demoUrl: null,
    isPlaceholder: true,
  },
  {
    id: 'slot-04-silk',
    slotCode: 'Katalog 04 · Pratinjau Sementara',
    name: 'Seri Sutra Champagne',
    categoryId: 'anniversary',
    categoryLabel: 'Anniversary',
    shortDescription:
      'Tekstur sutra sampanye dan cahaya lembut yang dirancang untuk merayakan perjalanan cinta dan momen istimewa.',
    editorialNote: 'Slot template sementara — dapat diganti langsung dengan katalog resmi.',
    image: EDITORIAL_VISUALS.goldSilk,
    imageAlt: 'Studi visual sementara kain sutra sampanye lembut bersama bunga kering lunaria',
    aspectVariant: 'portrait',
    paletteSwatches: ['#F5EFE4', '#DFC69B', '#3E3832'],
    demoUrl: null,
    isPlaceholder: true,
  },
  {
    id: 'slot-05-editorial-typo',
    slotCode: 'Katalog 05 · Pratinjau Sementara',
    name: 'Seri Monograf Pesta',
    categoryId: 'birthday',
    categoryLabel: 'Ulang Tahun',
    shortDescription:
      'Komposisi tipografi editorial bersih dengan penekanan ruang negatif untuk perayaan ulang tahun berkarakter.',
    editorialNote: 'Slot template sementara — pratinjau tipografi editorial tanpa gambar eksternal.',
    image: null,
    imageAlt: 'Pratinjau tipografi editorial Seri Monograf Pesta',
    aspectVariant: 'editorial',
    paletteSwatches: ['#F2EDE2', '#E7D36C', '#1B1917'],
    demoUrl: null,
    isPlaceholder: true,
  },
  {
    id: 'slot-06-bespoke-event',
    slotCode: 'Katalog 06 · Pratinjau Sementara',
    name: 'Seri Perayaan Khusus',
    categoryId: 'special-events',
    categoryLabel: 'Acara Khusus',
    shortDescription:
      'Struktur undangan fleksibel untuk pameran, makan malam intim, syukuran, hingga acara privat yang terkurasi.',
    editorialNote: 'Slot template sementara — dapat disesuaikan penuh bersama tim studio.',
    image: null,
    imageAlt: 'Pratinjau tipografi editorial Seri Perayaan Khusus',
    aspectVariant: 'portrait',
    paletteSwatches: ['#2C4359', '#E9DFCE', '#D6B86C'],
    demoUrl: null,
    isPlaceholder: true,
  },
];

export const DESIGN_PRINCIPLES: DesignPrinciple[] = [
  {
    number: '01',
    titleEn: 'Thoughtful Design',
    titleId: 'Desain Penuh Pertimbangan',
    description:
      'Setiap undangan dirancang dengan perhatian saksama pada komposisi, hierarki tipografi, palet warna, dan detail visual yang tak lekang oleh waktu.',
  },
  {
    number: '02',
    titleEn: 'Personal Touch',
    titleId: 'Sentuhan Personal',
    description:
      'Setiap perayaan memiliki karakter dan kisahnya sendiri. Kami memastikan undangan digital Anda terasa hangat, autentik, dan mencerminkan kepribadian Anda.',
  },
  {
    number: '03',
    titleEn: 'Effortless Experience',
    titleId: 'Pengalaman yang Mengalir',
    description:
      'Undangan digital menghadirkan kemudahan berbagi kabar bahagia lintas jarak dengan tampilan rapi di berbagai perangkat, tanpa mengurangi nilai estetika.',
  },
];

export const STUDIO_SERVICES: StudioService[] = [
  {
    id: 'wedding-invitation',
    index: '01',
    title: 'Undangan Pernikahan Digital',
    subtitleEn: 'Digital Wedding Invitations',
    description:
      'Rancangan undangan pernikahan dengan narasi visual romantis, penataan informasi acara yang jernih, dan nuansa editorial yang berkesan bagi tamu.',
    occasionsNote: 'Akad, Resepsi, Intimate Wedding',
  },
  {
    id: 'engagement-invitation',
    index: '02',
    title: 'Undangan Lamaran & Tunangan',
    subtitleEn: 'Engagement Invitations',
    description:
      'Tampilan hangat dan anggun untuk mengundang keluarga serta kerabat terdekat menyaksikan langkah awal menuju hari bahagia Anda.',
    occasionsNote: 'Lamaran, Sangjit, Pertunangan',
  },
  {
    id: 'birthday-invitation',
    index: '03',
    title: 'Undangan Ulang Tahun',
    subtitleEn: 'Birthday Invitations',
    description:
      'Komposisi visual kontemporer dan berkarakter untuk perayaan pertambahan usia, mulai dari jamuan intim hingga perayaan keluarga.',
    occasionsNote: 'Sweet Seventeen, Milestone, Private Dinner',
  },
  {
    id: 'event-invitation',
    index: '04',
    title: 'Undangan Acara & Perayaan',
    subtitleEn: 'Event Invitations',
    description:
      'Undangan digital terkurasi untuk syukuran, anniversary, peluncuran, pameran, maupun pertemuan privat yang membutuhkan kesan rapi dan premium.',
    occasionsNote: 'Anniversary, Syukuran, Gathering Privat',
  },
  {
    id: 'custom-design',
    index: '05',
    title: 'Desain Undangan Kustom',
    subtitleEn: 'Custom Invitation Design',
    description:
      'Kolaborasi kreatif bersama studio untuk menerjemahkan tema, warna, atau konsep visual khusus Anda menjadi undangan digital yang sepenuhnya orisinal.',
    occasionsNote: 'Arah Seni Khusus · Konsultasi Studio',
  },
];

/**
 * Editable Studio Statistics.
 * Values remain `null` ("—") so zero fake business figures are fabricated.
 * Replace `value: null` with a real number (e.g., `value: 120`) to automatically enable the scroll count-up animation.
 */
export const STUDIO_STATISTICS: StatDisplayItem[] = [
  {
    id: 'invitations-created',
    label: 'Invitations Created',
    labelId: 'Undangan Dirancang',
    value: null,
    suffix: '+',
    placeholderDisplay: '—',
    note: 'Data resmi segera diperbarui',
  },
  {
    id: 'happy-clients',
    label: 'Happy Clients',
    labelId: 'Klien Bahagia',
    value: null,
    suffix: '+',
    placeholderDisplay: '—',
    note: 'Data resmi segera diperbarui',
  },
  {
    id: 'design-collections',
    label: 'Design Collections',
    labelId: 'Koleksi Desain',
    value: null,
    suffix: '+',
    placeholderDisplay: '—',
    note: 'Katalog sedang dikurasi',
  },
  {
    id: 'special-moments',
    label: 'Special Moments Celebrated',
    labelId: 'Momen Dirayakan',
    value: null,
    suffix: '+',
    placeholderDisplay: '—',
    note: 'Data resmi segera diperbarui',
  },
];

export const SHOWCASE_PLATES: ShowcasePlate[] = [
  {
    id: 'showcase-01',
    code: 'Studi Visual 01',
    title: 'Komposisi Botani & Cahaya Pagi',
    categoryLabel: 'Pernikahan · Pratinjau Sementara',
    caption: 'Eksplorasi ruang negatif dan tekstur organik yang menghadirkan keheningan elegan pada layar ponsel.',
    image: EDITORIAL_VISUALS.botanicalLinen,
    imageAlt: 'Showcase studi visual komposisi kertas botani dan bunga mawar',
    linkedInvitationId: 'slot-01-botanical',
    size: 'large',
  },
  {
    id: 'showcase-02',
    code: 'Studi Visual 02',
    title: 'Sapuan Floral Kontemporer',
    categoryLabel: 'Pernikahan · Pratinjau Sementara',
    caption: 'Harmoni kelopak koral dan kanvas alami untuk nuansa puitis yang romantis.',
    image: EDITORIAL_VISUALS.roseWatercolor,
    imageAlt: 'Showcase studi visual lukisan floral mawar kontemporer',
    linkedInvitationId: 'slot-03-rose',
    size: 'medium',
  },
  {
    id: 'showcase-03',
    code: 'Studi Visual 03',
    title: 'Arsitektur & Siluet Hangat',
    categoryLabel: 'Lamaran · Pratinjau Sementara',
    caption: 'Bingkai lengkung travertine dengan kedalaman atmosfer yang tenang.',
    image: EDITORIAL_VISUALS.champagneArch,
    imageAlt: 'Showcase studi visual arsitektur lengkung travertine',
    linkedInvitationId: 'slot-02-arch',
    size: 'compact',
  },
  {
    id: 'showcase-04',
    code: 'Studi Visual 04',
    title: 'Sutra Sampanye & Detail Halus',
    categoryLabel: 'Anniversary · Pratinjau Sementara',
    caption: 'Permainan cahaya hangat dan material lembut untuk momen perayaan intim.',
    image: EDITORIAL_VISUALS.goldSilk,
    imageAlt: 'Showcase studi visual sutra sampanye dan bunga kering lunaria',
    linkedInvitationId: 'slot-04-silk',
    size: 'medium',
  },
];

export const INVITATION_CATEGORIES: CategoryShowcaseItem[] = [
  {
    id: 'wedding',
    titleEn: 'Wedding',
    titleId: 'Pernikahan',
    description: 'Narasi visual romantis untuk akad, resepsi, dan perayaan intim.',
  },
  {
    id: 'engagement',
    titleEn: 'Engagement',
    titleId: 'Lamaran',
    description: 'Langkah awal yang hangat dan berkesan bersama keluarga tercinta.',
  },
  {
    id: 'birthday',
    titleEn: 'Birthday',
    titleId: 'Ulang Tahun',
    description: 'Perayaan pertambahan usia dengan gaya editorial yang segar.',
  },
  {
    id: 'anniversary',
    titleEn: 'Anniversary',
    titleId: 'Anniversary',
    description: 'Merayakan perjalanan waktu dan kenangan yang terus bertumbuh.',
  },
  {
    id: 'special-events',
    titleEn: 'Special Events',
    titleId: 'Acara Khusus',
    description: 'Syukuran, jamuan makan malam, hingga perayaan privat terkurasi.',
  },
];

/**
 * Editable Testimonial Placeholders.
 * No fabricated customer names, photos, or reviews are used.
 * Replace each slot with verified client feedback when available.
 */
export const TESTIMONIAL_SLOTS: TestimonialSlot[] = [
  {
    id: 'testimonial-slot-01',
    slotLabel: 'Slot Testimoni 01 · Segera Hadir',
    quote:
      'Ruang ini disiapkan untuk menampilkan cerita dan kesan asli dari klien SENORUPA DIGITAL setelah publikasi katalog resmi.',
    clientLabel: 'Nama Klien — Akan Ditambahkan',
    occasionLabel: 'Kategori Acara · Belum Dipublikasikan',
    isPlaceholder: true,
  },
  {
    id: 'testimonial-slot-02',
    slotLabel: 'Slot Testimoni 02 · Segera Hadir',
    quote:
      'Setiap ulasan yang ditampilkan di sini nantinya berasal dari pengalaman nyata klien dalam merancang undangan digital bersama kami.',
    clientLabel: 'Nama Klien — Akan Ditambahkan',
    occasionLabel: 'Kategori Acara · Belum Dipublikasikan',
    isPlaceholder: true,
  },
  {
    id: 'testimonial-slot-03',
    slotLabel: 'Slot Testimoni 03 · Segera Hadir',
    quote:
      'Struktur data testimoni terpisah dari tampilan sehingga cerita klien terbaru dapat diperbarui kapan saja dengan mudah.',
    clientLabel: 'Nama Klien — Akan Ditambahkan',
    occasionLabel: 'Kategori Acara · Belum Dipublikasikan',
    isPlaceholder: true,
  },
];
