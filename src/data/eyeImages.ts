export interface EyeImage {
  src: string;
  alt: string;
  condition: string;
  ageGroup: string;
}

// Row 1 - Exact Figma Photos from User Assets
export const ROW_1_EYES: EyeImage[] = [
  {
    src: '/assets/eyes/figma_eye_1_1.jpg',
    alt: 'Gadis dengan tatapan tajam berhijab',
    condition: 'Kelainan Refraksi (Refractive Error)',
    ageGroup: 'Anak-anak',
  },
  {
    src: '/assets/eyes/figma_eye_1_2.jpg',
    alt: 'Lansia dengan katarak senilis matang',
    condition: 'Katarak Senilis Matang (Dense Cataract)',
    ageGroup: 'Lansia',
  },
  {
    src: '/assets/eyes/figma_eye_1_3.jpg',
    alt: 'Mata anak dengan pandangan waspada',
    condition: 'Kurang Awas (Low Vision)',
    ageGroup: 'Anak',
  },
  {
    src: '/assets/eyes/figma_eye_extra_1.jpg',
    alt: 'Mata biru jernih lansia',
    condition: 'Degenerasi Makula Terkait Usia',
    ageGroup: 'Lansia',
  },
];

// Row 2 - Exact Figma Photos from User Assets
export const ROW_2_EYES: EyeImage[] = [
  {
    src: '/assets/eyes/figma_eye_2_1.jpg',
    alt: 'Close-up mata katarak lansia dengan kerutan',
    condition: 'Katarak Lanjut & Kerutan Senilis',
    ageGroup: 'Lansia',
  },
  {
    src: '/assets/eyes/figma_eye_2_2.jpg',
    alt: 'Mata anak tersenyum',
    condition: 'Kesehatan Mata Anak & Refraksi',
    ageGroup: 'Anak',
  },
  {
    src: '/assets/eyes/figma_eye_2_3.jpg',
    alt: 'Anak dengan kekeruhan pupil (leukokoria)',
    condition: 'Katarak Kongenital / Leukokoria',
    ageGroup: 'Anak',
  },
  {
    src: '/assets/eyes/figma_eye_extra_2.jpg',
    alt: 'Mata anak dengan tatapan hangat',
    condition: 'Kelainan Refraksi',
    ageGroup: 'Anak',
  },
];

// Row 3 - Exact Figma Photos from User Assets
export const ROW_3_EYES: EyeImage[] = [
  {
    src: '/assets/eyes/figma_eye_3_1.jpg',
    alt: 'Wanita dengan satu mata katarak putih dan satu normal',
    condition: 'Katarak Unilateral / Leukoma Kornea',
    ageGroup: 'Dewasa',
  },
  {
    src: '/assets/eyes/figma_eye_3_2.jpg',
    alt: 'Anak berkulit gelap dengan mata cokelat kehijauan',
    condition: 'Kurang Awas (Low Vision)',
    ageGroup: 'Anak',
  },
  {
    src: '/assets/eyes/figma_eye_3_3.jpg',
    alt: 'Mata dengan alis tegas',
    condition: 'Miopia Berat (High Myopia)',
    ageGroup: 'Dewasa',
  },
  {
    src: '/assets/eyes/figma_eye_1_2.jpg',
    alt: 'Mata lansia penderita katarak',
    condition: 'Kekeruhan Lensa',
    ageGroup: 'Lansia',
  },
];
