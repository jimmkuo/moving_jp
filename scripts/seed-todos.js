// Run: node scripts/seed-todos.js
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const envContent = readFileSync('.env', 'utf8');
const getEnv = (key) => envContent.match(new RegExp(`^${key}=(.+)$`, 'm'))?.[1];

const supabase = createClient(getEnv('VITE_SUPABASE_URL'), getEnv('VITE_SUPABASE_ANON_KEY'));

const seed = [
  { name: '預約瓦斯開栓立會', due_date: '2026-08-08', notes: '都市瓦斯/丙烷必須專人到場，沒預約入住前無熱水' },
  { name: '申請資格外活動許可申請書', due_date: '2026-08-08', notes: '如有打工，事先下載印出填妥' },
  { name: '準備別送品申告書一式兩份', due_date: '2026-08-08', notes: '提前填好兩份紙本' },
  { name: '準備印章', due_date: '2026-08-08', notes: '12mm 圓形木頭印章，姓氏/全名皆可，不可橡皮章' },
  { name: '準備現金 10~20 萬日幣', due_date: '2026-08-08', notes: '開戶前無法轉帳，初期許多地方只收現金' },
  { name: '買好 7~14 天日本網卡', due_date: '2026-08-08', notes: 'eSIM 或 SIM 卡，過渡期網路' },
  { name: '領取在留卡 & 確認打工許可章', due_date: '2026-08-22', notes: '通過入國審查，出示護照與簽證，當場領取在留卡。如有打工，確認在留卡背面已蓋許可章' },
  { name: '海關走人工通道蓋別送品申告書', due_date: '2026-08-22', notes: '領完行李走「有工作人員」通道，遞交兩份申告書' },
  { name: '取回蓋有海關章的申告書正本', due_date: '2026-08-22', notes: '務必拿回 1 份蓋有海關章的正本，妥善保存，未來收國際包裹免稅用' },
  { name: '確認房間燈具水電', due_date: '2026-08-23', notes: '部分日本租屋無頂燈，若無請當天去家電賣場或 Nitori 購買' },
  { name: '拉上窗簾', due_date: '2026-08-23', notes: '事先量好尺寸，確保隱私' },
  { name: '瓦斯專人開栓', due_date: '2026-08-23', notes: '配合事先預約時間，等候瓦斯公司人員前來開通熱水' },
  { name: '前往區役所：住民登錄', due_date: '2026-08-23', due_time: '09:00', notes: '最重要一步！官員在在留卡背面列印日本住址。有了地址才能辦手機。' },
  { name: '申辦國民健康保險與年金', due_date: '2026-08-23', due_time: '09:00', notes: '同場地申請，發健康保險證（或後續郵寄）' },
  { name: '申請 2~3 份住民票', due_date: '2026-08-23', due_time: '09:00', notes: '現場自費列印住民票（戶籍謄本），後續開戶/簽約/工作合約常需用到' },
  { name: '申辦日本手機門號', due_date: '2026-08-24', notes: 'ahamo/LINEMO/UQ Mobile/Y!mobile/樂天。必備：護照+已打地址的在留卡。取得 070/080/090 號碼，才能辦銀行開戶。' },
  { name: '郵局銀行開戶 (ゆうちょ銀行)', due_date: '2026-08-25', notes: '必備：在留卡+日本電話號碼+印章+學生證/工作證明。外籍未滿 6 個月傳統大銀行通常拒絕，ゆうちょ最友善。' },
  { name: '申請家用寬頻網路', due_date: '2026-08-27', notes: '光回線需 2~4 週，完成開戶後立刻預約。急用可先辦 5G Home Router（docomo home 5G / SoftBank Air）。' },
  { name: '採購家具與大型家電', due_date: '2026-08-27', notes: 'Nitori/Bic Camera/Yodobashi（新生活套裝）/ Jimoty（二手）。必要：冰箱、洗衣機、微波爐、吹風機。' },
  { name: '綁定 Mobile Suica / PASMO', due_date: '2026-08-27', notes: '在手機 Wallet 綁定交通卡' },
  { name: '下載 PayPay 並綁定郵局帳戶', due_date: '2026-08-27', notes: '實名認證綁定剛開好的郵局帳戶' },
  { name: '確認垃圾分類與投放時間', due_date: '2026-08-30', notes: '依區役所發放的「垃圾曆」（ゴミカレンダー），購買該區指定垃圾袋，確認可燃/不可燃/資源回收時間' },
  { name: '申請 My Number Card 實體卡', due_date: '2026-08-30', notes: '收到郵寄通知書後，可線上申請實體卡。日後超商印住民票、各項行政極方便。' },
  { name: '通知海外家人寄送別送品包裹', due_date: '2026-08-30', notes: '外箱大字註明「別送品」，妥善保管機場蓋章的申告書' },
  { name: '保管機場蓋章的申告書備用', due_date: '2026-08-30', notes: '等海關通知時提出' },
];

const { error } = await supabase.from('todos').insert(seed);
if (error) {
  console.error('Seed failed:', error);
  process.exit(1);
}
console.log(`Seeded ${seed.length} todos.`);
