export const AI_TONES = ['Standard', 'Professional', 'Casual', 'Academic', 'Creative'] as const;

export type AITone = (typeof AI_TONES)[number];

export interface EditorProps {
  initialText?: string;
}
