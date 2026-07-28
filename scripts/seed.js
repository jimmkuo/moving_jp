// Run: node scripts/seed.js
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const envContent = readFileSync('.env', 'utf8');
const getEnv = (key) => envContent.match(new RegExp(`^${key}=(.+)$`, 'm'))?.[1];

const supabase = createClient(getEnv('VITE_SUPABASE_URL'), getEnv('VITE_SUPABASE_ANON_KEY'));

const seed = [
  { name: '微波爐',        category: '大型家具家電', comment: '日本買較划算、注意日文介面' },
  { name: '冰箱',          category: '大型家具家電', comment: '單身 150~250L、先確認搬入路徑' },
  { name: '洗衣機',         category: '大型家具家電', comment: '5~6kg 適合單身、注意防水盤及排水方式' },
  { name: '床架',          category: '大型家具家電', comment: '日本單人 97x195cm、IKEA/Nitori 都有' },
  { name: '床墊',          category: '大型家具家電', comment: '配合床架尺寸' },
  { name: '書桌',          category: '大型家具家電', comment: '配合房間大小' },
  { name: '辦公椅',         category: '大型家具家電', comment: '在家工作必備' },
  { name: '電視',          category: '大型家具家電', comment: 'BicCamera/Yodobashi、100V' },
  { name: '沙發',          category: '大型家具家電', comment: '二手 Sayonara Sale、無印良品/Nitori' },
  { name: '餐桌',          category: '大型家具家電', comment: '窄空間可用摺疊式' },
  { name: '衣櫃/收納櫃',     category: '大型家具家電', comment: '先確認房間是否有內建收納' },
  { name: '窗簾',          category: '大型家具家電', comment: '日本窗戶尺寸跟香港不同、需先量好' },
  { name: '燈具',          category: '大型家具家電', comment: '日本租屋大多沒有附、要自己買' },
  { name: '冷暖氣機',       category: '大型家具家電', comment: '很多租屋已附、確認後再看需不需要買' },
  { name: '電子鍋',         category: '生活必須', comment: '3合 size、日本電子鍋品質好' },
  { name: '快煮壺',         category: '生活必須', comment: 'T-fal/象印' },
  { name: '小烤箱',         category: '生活必須', comment: '日本小烤箱很普遍、烤魚/年糕也可用' },
  { name: '吸塵器',         category: '生活必須', comment: '直立式適合小空間、¥10,000 起' },
  { name: '吹風機',         category: '生活必須', comment: '香港電壓不同建議日本買、Panasonic 主流' },
  { name: '熨斗/蒸氣機',     category: '生活必須', comment: 'Panasonic 手持式流行' },
  { name: '碗盤餐具',        category: '生活必須', comment: '100円店/Daiso/Nitori 基本可搞定' },
  { name: '鍋具(炒鍋+湯鍋)',  category: '生活必須', comment: 'Nitori/IKEA' },
  { name: '刀具+砧板',       category: '生活必須', comment: '菜切包丁' },
  { name: '垃圾桶',          category: '生活必須', comment: '日本垃圾分類嚴格、需要多個' },
  { name: '浴室收納架',       category: '生活必須', comment: '日本浴室通常很小' },
  { name: '毛巾/浴巾',        category: '生活必須', comment: 'Nitori/無印良品' },
  { name: '枕頭+棉被',       category: '生活必須', comment: '日本 size 不同（掛け布団/敷き布団）' },
  { name: '檯燈',            category: '生活必須', comment: '集中照明讀書用' },
  { name: '無線路由器',       category: '生活必須', comment: '光回線 + Wi-Fi' },
  { name: '延長線',          category: '生活必須', comment: '日本 100V、A 型插頭' },
  { name: '電腦桌',          category: '生活必須', comment: '配合書桌或獨立使用' },
  { name: '咖啡機',          category: '之後再買', comment: '看咖啡習慣' },
  { name: '空氣清淨機',       category: '之後再買', comment: '花粉症對策、Daikin/Sharp' },
  { name: '加濕器',          category: '之後再買', comment: '冬天乾燥' },
  { name: '除濕機',          category: '之後再買', comment: '梅雨對策' },
  { name: '棉被乾燥機',       category: '之後再買', comment: '不能曬被時替代方案' },
  { name: '免治馬桶座',       category: '之後再買', comment: 'TOTO 大牌子、要合馬桶 size' },
  { name: '體重計',          category: '之後再買', comment: '基本健康管理' },
  { name: '全身鏡',          category: '之後再買', comment: '實用但非緊急' },
  { name: '裝飾/掛畫',        category: '之後再買', comment: '慢慢來' },
  { name: '植物',            category: '之後再買', comment: 'IKEA/通販' },
  { name: '防災包',          category: '之後再買', comment: '日本必備（地震）、home center 有賣' },
  { name: '腳踏車',          category: '之後再買', comment: '看地區是否需要、要登錄防犯' },
];

const { error } = await supabase.from('items').insert(seed);
if (error) {
  console.error('Seed failed:', error);
  process.exit(1);
}
console.log(`Seeded ${seed.length} items.`);
