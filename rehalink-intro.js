/* RehaLink intro + animations. Load AFTER the survey's own script. */
(function () {
const css = `
body,button,input,textarea{font-family:"Readex Pro",system-ui,Tahoma,sans-serif}
body.locked{overflow:hidden}
.intro{position:fixed;inset:0;z-index:50;display:flex;overflow:auto;padding:24px;text-align:center;color:#fff;background:#0b4f49;clip-path:circle(150% at 50% 50%);transition:clip-path .85s cubic-bezier(.7,0,.2,1)}
.intro.leaving{clip-path:circle(0 at 50% 82%);pointer-events:none}
.intro-inner{margin:auto;width:min(560px,100%);display:grid;justify-items:center;gap:14px}
.intro .mark{width:76px;height:76px;border-radius:24px;font-size:36px;background:#fff;color:var(--brand);animation:land .8s cubic-bezier(.2,1.4,.4,1) .1s both}
.intro h2{margin:0;font-size:clamp(38px,11vw,68px);line-height:1.2;direction:ltr;animation:rise .8s ease .45s both}
.intro p{margin:0;color:#cfe9e2;font-size:16px;animation:rise .8s ease .7s both}
.journey{width:100%;overflow:visible}
.journey path{fill:none;stroke:#8fd3c3;stroke-width:4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 2s cubic-bezier(.45,0,.25,1) .8s forwards}
.journey circle{fill:#ffc86b;transform-box:fill-box;transform-origin:center;animation:land .5s cubic-bezier(.2,1.6,.4,1) both}
.intro button{margin-top:8px;border:0;border-radius:99px;padding:15px 38px;font-size:16px;font-weight:700;background:#fff;color:#0b4f49;cursor:pointer;animation:rise .7s ease 2.1s both}
.intro button:hover{background:#ffe7bd}
button:focus-visible{outline:3px solid #ffc86b;outline-offset:3px}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes land{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
@keyframes rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
.entered .brand,.entered .hero,.entered #formArea{animation:rise .7s ease .25s backwards}
.entered .hero{animation-delay:.38s}.entered #formArea{animation-delay:.52s}
.question.slide-out-next,.question.slide-out-prev{animation:none}
.choice{border:1px solid transparent;animation:rise .4s ease backwards;transition:background .2s,border-color .2s,transform .2s}
.choice:nth-child(2){animation-delay:.05s}.choice:nth-child(3){animation-delay:.1s}.choice:nth-child(4){animation-delay:.15s}.choice:nth-child(n+5){animation-delay:.2s}
.choice:hover{transform:translateX(-4px)}
.choice:has(input:checked){background:var(--soft);border-color:#0f766e66;font-weight:600}
.track i{transition:width .6s cubic-bezier(.2,.8,.2,1)}
.visual-art img,.visual-bottom.swap{animation:rise .55s ease both}
.success:not(.hidden){animation:rise .6s ease both}
.success:not(.hidden) .check{animation:land .7s cubic-bezier(.2,1.6,.4,1) .3s both}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-delay:0s!important;transition-duration:.01ms!important}}`;

document.head.insertAdjacentHTML('beforeend',
  '<link href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@300;400;600;700&display=swap" rel="stylesheet"><style>' + css + '</style>');

document.body.insertAdjacentHTML('afterbegin', `
<div class="intro" id="intro" role="dialog" aria-modal="true" aria-labelledby="introTitle"><div class="intro-inner">
<div class="mark">R</div><h2 id="introTitle">RehaLink</h2><p>نرافقكم نحو دعم أفضل، خطوة بخطوة</p>
<svg class="journey" viewBox="0 0 400 90" aria-hidden="true"><path pathLength="1" d="M385 70C330 70 320 25 265 30S195 80 140 60S70 15 15 22"/><circle cx="385" cy="70" r="7" style="animation-delay:.8s"/><circle cx="265" cy="30" r="7" style="animation-delay:1.4s"/><circle cx="140" cy="60" r="7" style="animation-delay:2s"/><circle cx="15" cy="22" r="11" style="animation-delay:2.7s"/></svg>
<p>استبيان الأولياء، من 3 إلى 4 دقائق</p><button type="button" id="start">ابدأ الاستبيان</button>
</div></div>`);

const main = document.querySelector('main'), start = document.getElementById('start');
document.body.classList.add('locked');
main.inert = true;
start.focus({ preventScroll: true });
start.addEventListener('click', () => {
  const intro = document.getElementById('intro');
  intro.classList.add('leaving');
  document.body.classList.replace('locked', 'entered');
  main.inert = false;
  setTimeout(() => intro.remove(), 900);
});

// Replay the side-panel text animation on each new question.
const panel = document.querySelector('.visual-bottom');
new MutationObserver(() => {
  panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
}).observe(document.getElementById('visualTitle'), { childList: true });
})();

// Your page calls validate() on submit but never defines it.
function validate(a) {
  if (!document.getElementById('consent').checked) return 'يرجى الموافقة على المشاركة قبل الإرسال.';
  const i = FORM.questions.findIndex((q, i) => q.required && !a[i].length);
  return i < 0 ? '' : 'يرجى إكمال السؤال رقم ' + (i + 1) + '.';
}
