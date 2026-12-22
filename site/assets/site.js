const isChinese = document.documentElement.lang.startsWith('zh');
const text = (en, zh) => isChinese ? zh : en;
const menu = document.querySelector('.menu-toggle');
document.querySelector('.main-nav')?.classList.add('is-enhanced');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  document.querySelector('.main-nav')?.classList.toggle('is-open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
    menu.click(); menu.focus();
  }
});
const service = document.querySelector('#reading-service');
const language = document.querySelector('#reading-language');
const message = document.querySelector('#enquiry-message');
if (service && language && message) {
  const requested = new URLSearchParams(location.search).get('service');
  if ([...service.options].some(option => option.value === requested)) service.value = requested;
  const names = {general:['choosing a reading','选择解读方法'],tarot:['Tarot','塔罗'],lenormand:['Lenormand','雷诺曼'],rune:['Runes','符文'],mix:['a Tarot Mix Reading','塔罗综合解读'],zwds:['Zi Wei Dou Shu','紫微斗数'],iching:['I Ching / Oracle','易经／问卦']};
  const payload = {tarot:'website_tarot',lenormand:'website_lenormand',rune:'website_rune'};
  const update = () => {
    const zh = language.value === 'zh';
    message.value = zh ? `你好 Vanessa，我想咨询${names[service.value][1]}。我希望使用中文。请先说明解读范围、费用、交付时间与需要准备的资料。` : `Hi Vanessa, I would like to enquire about ${names[service.value][0]}. I prefer English. Please confirm the scope, price, delivery time and what I should prepare before booking.`;
    document.querySelector('#telegram-enquiry').href = `https://t.me/MysticsMagicTarotBot?start=${payload[service.value] || 'website_booking'}`;
    document.querySelector('#enquiry-status').textContent = '';
  };
  service.addEventListener('change', update); language.addEventListener('change', update); update();
  document.querySelector('#copy-enquiry').addEventListener('click', async () => {
    const status = document.querySelector('#enquiry-status');
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = text('Copied. Open Telegram and paste when you are ready.','已复制。打开 Telegram 后，可自行粘贴发送。');
    } catch {
      message.focus(); message.select();
      status.textContent = text('Copy is unavailable here. The message is selected; copy it using your keyboard or device menu.','此处无法自动复制。已选中信息，请使用键盘或设备菜单复制。');
    }
  });
}
const preparePrint = () => document.querySelectorAll('.worksheet-field').forEach(field => {
  field.querySelector('.print-answer').textContent = field.querySelector('textarea').value;
});
document.querySelector('#print-worksheet')?.addEventListener('click', () => { preparePrint(); window.print(); });
window.addEventListener('beforeprint', preparePrint);
