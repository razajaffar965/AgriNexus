export type PredictionStatus =
  | 'recognized'
  | 'healthy'
  | 'low_confidence'
  | 'unknown'
  | 'invalid_image'
  | 'error';

export interface SourceReference {
  title: string;
  url: string;
}

export interface AdvisorySection {
  heading: string;
  content: string;
}

export interface AdvisoryContent {
  available: boolean;
  status?: string;
  document_id?: string | null;
  language: 'en' | 'ur';
  canonical_name?: string | null;
  category?: string | null;
  mapping_status?: string | null;
  source_review_status?: string | null;
  chemical_advice_status?: string | null;
  no_medicine_recommendation?: boolean;
  notice?: string | null;
  sections: AdvisorySection[];
  references: SourceReference[];
}

export interface PredictionResponse {
  status: PredictionStatus;
  crop: string;
  disease: string | null;
  confidence: number;
  modelLabel?: string;
  language?: 'en' | 'ur';
  advisory?: AdvisoryContent;
  message?: string;
  symptoms?: string[];
  causes?: string[];
  treatment?: string[];
  prevention?: string[];
  references?: SourceReference[];
}

export interface AnalysisRecord {
  id: string;
  createdAt: string;
  image?: string;
  cropId: string;
  crop: string;
  status: PredictionStatus;
  disease: string | null;
  confidence: number;
  modelLabel?: string;
  language?: 'en' | 'ur';
  advisoryDocumentId?: string;
  advisory?: AdvisoryContent;
  message?: string;
  symptoms?: string[];
  causes?: string[];
  treatment?: string[];
  prevention?: string[];
  references?: SourceReference[];
}
