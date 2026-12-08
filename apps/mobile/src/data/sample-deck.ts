export type SampleCard = {
  id: string;
  lang: 'ja' | 'en' | 'id';
  front: string;
  reading?: string;
  gloss: string;
  example?: string;
};

export const sampleCards: SampleCard[] = [
  {
    id: 'ja-kana-a',
    lang: 'ja',
    front: 'あ',
    reading: 'a',
    gloss: 'hiragana vowel',
  },
  {
    id: 'en-vocab-water',
    lang: 'en',
    front: 'water',
    gloss: 'air · 水',
    example: 'Could I get some water, please?',
  },
  {
    id: 'id-vocab-gpp',
    lang: 'id',
    front: 'gpp',
    gloss: "it's fine / no problem · tidak apa-apa",
    example: 'Gw gpp kok.',
  },
  {
    id: 'ja-kana-i',
    lang: 'ja',
    front: 'い',
    reading: 'i',
    gloss: 'hiragana vowel',
  },
  {
    id: 'en-vocab-hello',
    lang: 'en',
    front: 'hello',
    gloss: 'halo · こんにちは',
    example: 'Hello, how are you?',
  },
];
