/**
 * 開場四格分鏡的文字。
 * 想改分鏡上的字，只要改這個檔案。
 */
export interface Scene {
  /** 場記板上的編號 */
  slate: string;
  year: string;
  place: string;
  title: string;
  line: string;
}

export const scenes: Scene[] = [
  {
    slate: 'SC.01',
    year: '1971',
    place: 'Seattle · Pike Place',
    title: '一間賣咖啡豆的小店',
    line: '故事從西雅圖派克市場的一家小店開始，一勺一勺地賣著新鮮烘焙的咖啡豆。',
  },
  {
    slate: 'SC.02',
    year: '1983',
    place: 'Milano',
    title: '咖啡吧裡的人情味',
    line: '在米蘭的義式咖啡吧，人們發現一杯咖啡，也能讓陌生人聊起天來。',
  },
  {
    slate: 'SC.03',
    year: 'THE THIRD PLACE',
    place: 'Home · Work · ☕',
    title: '家與學校之外的第三個地方',
    line: '一個可以放下包包、攤開筆記，暫時喘口氣的地方。',
  },
  {
    slate: 'SC.04',
    year: 'TODAY',
    place: 'Every cup · Every name',
    title: '每一杯，都寫著一個名字',
    line: '在每個人、每一杯、每個社區裡，滋潤人們的心。',
  },
];

/** 長鏡頭結束後浮現的句子（最後一句之後出現按鈕） */
export const finale = {
  lines: ['每一個熬夜的人', '每一杯咖啡', '每一段一起撐過的日子', '今天，讓我們為你調一杯。'],
  cta: '開始調配我的今天 →',
  /** 被咖啡倒滿的玻璃字母 */
  word: 'STARBUCKS',
};
