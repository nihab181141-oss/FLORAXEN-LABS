import type { SelectField } from '@puckeditor/core';

export const surfaceField: SelectField = {
  type: 'select',
  label: 'Section Surface',
  options: [
    { label: 'Pure White (#FFFFFF)', value: 'white' },
    { label: 'Ice Mist (#F4F9FD)', value: 'mist' },
    { label: 'Sky Horizon Gradient', value: 'sky-hero' },
    { label: 'Compact Sky Header', value: 'sky-compact' },
    { label: 'Ocean Cobalt (#0284C7)', value: 'cobalt' },
    { label: 'Obsidian Dark (#050C17)', value: 'dark' },
    { label: 'Acid Lime Tint', value: 'lime-tint' },
  ],
};

export const spacingField: SelectField = {
  type: 'select',
  label: 'Vertical Spacing',
  options: [
    { label: 'Compact', value: 'compact' },
    { label: 'Balanced (Default)', value: 'normal' },
    { label: 'Relaxed', value: 'relaxed' },
  ],
};

export const alignmentField: SelectField = {
  type: 'select',
  label: 'Text Alignment',
  options: [
    { label: 'Left', value: 'left' },
    { label: 'Center', value: 'center' },
    { label: 'Right', value: 'right' },
  ],
};

export const iconField: SelectField = {
  type: 'select',
  label: 'Icon',
  options: [
    { label: 'AI Bot', value: 'bot' },
    { label: 'Messaging / Chat', value: 'message' },
    { label: 'Workflow / Zap', value: 'workflow' },
    { label: 'AI Engine / CPU', value: 'cpu' },
    { label: 'Full Studio Layers', value: 'layers' },
    { label: 'Calendar / Booking', value: 'calendar' },
    { label: 'CRM / Users', value: 'users' },
    { label: 'Email / Nurture', value: 'mail' },
    { label: 'Sparkles / AI', value: 'sparkles' },
    { label: 'Security Shield', value: 'shield' },
    { label: 'Growth Trend', value: 'trending' },
  ],
};

export const cardToneField: SelectField = {
  type: 'select',
  label: 'Card Tone',
  options: [
    { label: 'Crisp White', value: 'white' },
    { label: 'Sky Cobalt Gradient', value: 'cobalt' },
    { label: 'Acid Lime (#CEFB3D)', value: 'lime' },
    { label: 'Ice Sky (#E0F2FE)', value: 'mist' },
    { label: 'Deep Coastal Slate (#075985)', value: 'slate' },
  ],
};
