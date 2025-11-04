import { SmartTip, Plan } from '../types';

export const smartTips: SmartTip[] = [
  {
    id: 'filter_tip',
    trigger: 'multiple_items_added',
    text: '💡 Getting crowded? Use the category filters to quickly find what you\'re looking for.',
  },
  {
    id: 'ai_search_tip',
    trigger: 'opened_ai_search',
    text: '✨ Try searching for concepts, not just keywords. For example: "that recipe for cookies I copied yesterday".',
    plan_level: Plan.PRO,
  },
  {
    id: 'ai_search_tip_ultimate',
    trigger: 'opened_ai_search',
    text: '✨ Try searching for concepts, not just keywords. For example: "that recipe for cookies I copied yesterday".',
    plan_level: Plan.ULTIMATE,
  },
  {
    id: 'ocr_tip',
    trigger: 'used_ocr',
    text: '📷 You can also paste an image directly into the "Add Item" window to extract text without using the camera.',
    plan_level: Plan.PRO,
  },
  {
    id: 'ocr_tip_ultimate',
    trigger: 'used_ocr',
    text: '📷 You can also paste an image directly into the "Add Item" window to extract text without using the camera.',
    plan_level: Plan.ULTIMATE,
  },
  {
    id: 'welcome_sync_tip',
    trigger: 'onboarding_complete',
    text: '🌐 Your clipboard is now synced! Download Clipboard AI on your other devices to see the magic.',
  },
];
