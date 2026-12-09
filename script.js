const body = document.body;
const langBtn = document.getElementById('langBtn');
const themeBtn = document.getElementById('themeBtn');
const themeIcon = document.getElementById('themeIcon');
const nav = document.getElementById('nav');
let language = 'en';

function applyLanguage(nextLanguage) {
  language = nextLanguage;
  document.documentElement.lang = language;
  body.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-en]').forEach((el) => {
    const value = el.dataset[language];
    if (value !== undefined) el.innerHTML = value;
  });
  document.querySelectorAll('[data-placeholder-en]').forEach((el) => {
    el.placeholder = el.dataset[`placeholder${language === 'ar' ? 'Ar' : 'En'}`] || '';
  });
  document.getElementById('languageLabel').textContent = language === 'en' ? 'عربي' : 'English';
  document.getElementById('languageFlag').textContent = language === 'en' ? '🇪🇬' : '🇬🇧';
  document.title = language === 'en' ? 'Moaz Dawood | Portfolio' : 'معاذ داود | الملف الشخصي';
}

langBtn.addEventListener('click', () => applyLanguage(language === 'en' ? 'ar' : 'en'));
// Switch between the two supported themes: light and dark.
const themeOrder = ['light', 'dark'];
let currentTheme = 'light';
themeBtn.setAttribute('aria-label', 'Switch between light and dark themes');
function applyTheme(theme) {
  currentTheme = theme;
  body.classList.remove('dark');
  if (theme === 'dark') body.classList.add('dark');
  themeIcon.textContent = theme === 'light' ? '☾' : '☀';
  themeBtn.title = theme === 'light' ? 'Light theme' : 'Dark theme';
}
themeBtn.addEventListener('click', () => {
  const next = themeOrder[(themeOrder.indexOf(currentTheme) + 1) % themeOrder.length];
  applyTheme(next);
});
document.getElementById('menuBtn').addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => nav.classList.remove('open')));
document.getElementById('year').textContent = new Date().getFullYear();

// The assistant is intentionally silent: no speech synthesis, audio, or talk controls.
const assistantCharacter = document.getElementById('assistantCharacter');
const assistantMessage = document.getElementById('assistantMessage');
const assistantLines = {
  en: ["Hi! I'm Moaz. Welcome to my portfolio!", "Have a look around, and feel free to contact me!", "Thanks for visiting. Tell me about your idea below!"] ,
  ar: ["أهلاً! أنا معاذ. نورت البورتفوليو بتاعي!", "اتفرج على الموقع، ولو عندك طلب هتلاقي الفورم تحت!", "شكراً لزيارتك! مستني أعرف فكرتك."]
};
let assistantLine = 0;
assistantCharacter.addEventListener('click', () => {
  assistantLine = (assistantLine + 1) % assistantLines[language].length;
  assistantMessage.textContent = assistantLines[language][assistantLine];
});

// A static portfolio has no server to store form submissions. Prepare the request in WhatsApp instead.
const requestForm = document.getElementById('requestForm');
requestForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!requestForm.reportValidity()) return;
  const data = new FormData(requestForm);
  const isArabic = language === 'ar';
  const labels = isArabic
    ? { title: 'طلب جديد من Portfolio معاذ داود', name: 'الاسم', email: 'البريد الإلكتروني', phone: 'رقم واتساب', service: 'نوع الطلب', details: 'تفاصيل الطلب' }
    : { title: 'New request from Moaz Dawood Portfolio', name: 'Name', email: 'Email', phone: 'WhatsApp', service: 'Service', details: 'Project details' };
  const lines = [
    labels.title,
    `${labels.name}: ${data.get('name')}`,
    `${labels.email}: ${data.get('email')}`,
    data.get('phone') ? `${labels.phone}: ${data.get('phone')}` : null,
    `${labels.service}: ${data.get('service')}`,
    `${labels.details}: ${data.get('details')}`
  ].filter(Boolean);
  const url = `https://wa.me/201067324970?text=${encodeURIComponent(lines.join('\n'))}`;
  const feedback = document.getElementById('formFeedback');
  feedback.textContent = isArabic ? 'واتساب هيفتح برسالتك جاهزة. راجعها واضغط إرسال.' : 'WhatsApp is opening with your request. Review it and press Send.';
  window.open(url, '_blank', 'noopener,noreferrer');
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));


// Silent animated assistant: swaps pre-drawn frames (mouth + hands), then waves goodbye. No audio.
(function () {
  const root = document.getElementById('moazAssistant');
  const frames = [...document.querySelectorAll('#assistantFrames img')];
  if (!root || !frames.length) return;
  const show = (names) => frames.forEach((img) => img.classList.toggle('on', names.includes(img.dataset.f)));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { show(['A0']); return; }

  const talk = ['A0', 'A1', 'A0', 'A1', 'B1', 'A0', 'B1', 'A1', 'A0', 'A1', 'B1', 'A1'];
  const byeLines = { en: 'Bye for now! Thanks for visiting 👋', ar: 'مع السلامة! نورتنا 👋' };
  let i = 0, talkUntil = performance.now() + 7000;

  function startWave() {
    root.classList.add('is-waving');
    show(['WB', 'WH']);
    assistantMessage.textContent = byeLines[language];
    setTimeout(() => {
      root.classList.remove('is-waving');
      assistantMessage.textContent = assistantLines[language][assistantLine];
      talkUntil = performance.now() + 7000;
      step();
    }, 3200);
  }
  function step() {
    if (document.hidden) { setTimeout(step, 600); return; }
    if (performance.now() > talkUntil) { startWave(); return; }
    show([talk[i++ % talk.length]]);
    setTimeout(step, 210 + Math.random() * 170);
  }
  step();
})();
