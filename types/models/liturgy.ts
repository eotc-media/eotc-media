// Liturgy Types

export interface LtSection {
  id: number
  nameGeez: string
  nameAmharic: string
  nameEnglish: string
  orderIndex: number
  isHidden: boolean
  createdAt: Date
  updatedAt: Date
}

export interface LtRole {
  id: number
  roleKey: string
  nameAmharic: string
  nameEnglish: string
  orderIndex: number
  createdAt: Date
  updatedAt: Date
}

export interface LtLiturgicalText {
  id: number
  sectionId: number
  orderIndex: number
  roleId: number
  textGeez: string
  textAmharic: string
  textEnglishTransliteration: string
  textEnglishTranslation: string
  remark: string | null
  audioGeezFilePath: string | null
  audioEzilFilePath: string | null
  audioArarayFilePath: string | null
  kind: 'melody' | 'reading'
  createdAt: Date
  updatedAt: Date
  section?: LtSection
  role?: LtRole
  placements?: LtTextPlacement[]
}

// Where a text stands: one section, one position. A text shared by several
// anaphoras has one placement in each.
export interface LtTextPlacement {
  id: number
  sectionId: number
  textId: number
  position: number
  createdAt: Date
  updatedAt: Date
  section?: LtSection
  text?: LtLiturgicalText
}

export type LiturgyLanguage = 'geez' | 'amharic' | 'english' | 'english-transliteration'

export interface LiturgyData {
  sections: LtSection[]
  roles: LtRole[]
  liturgicalTexts: LtLiturgicalText[]
  language: LiturgyLanguage
}
