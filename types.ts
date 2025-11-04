

export enum ItemType {
  TEXT = 'Text Blocks',
  LINK = 'Links',
  EMAIL = 'Emails',
  PHONE = 'Numbers',
  CODE = 'Code',
  IMAGE = 'Images',
  FILE = 'Files',
  ADDRESS = 'Addresses',
}

export interface CustomCategory {
  id: string;
  name: string;
  color: string; // e.g., 'bg-blue-500'
  prompt: string;
}

export interface ClipboardItem {
  id: string;
  content: string;
  item_type: string;
  copied_at: Date;
  source: string;
  device_id: string;
  summary?: string;
  pinned_in?: string[];
  fileInfo?: { name: string; url: string };
  categoryColor?: string;
}

export enum Plan {
  FREE = 'FREE',
  PRO = 'PRO',
  ULTIMATE = 'ULTIMATE',
}

export interface SmartTip {
  id: string;
  text: string;
  trigger: 'multiple_items_added' | 'opened_ai_search' | 'used_ocr' | 'onboarding_complete';
  plan_level?: Plan;
}

export interface Device {
  id: string;
  name: string;
  last_seen: string;
}