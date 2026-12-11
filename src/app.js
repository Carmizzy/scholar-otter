import { subjects, topics, items } from './content.js';
import { newState, startSession, submitAnswer, advanceSession, useHint, itemView, stats, localDate } from './engine.js';
import { icon, subjectArt, bunting } from './art.js';
import { annotateLessonText } from './lesson-notes.js';
import { mathGuides, mathConceptSlides } from './math-guides.js';
import { DEFAULT_ACCENT, themeVars, normalizeColor, colorFromWheel, wheelFromColor } from './theme.js';
import { reader, loadReader, renderReader, setBook, setChapter, moveChapter, openPassage, searchReader } from './reader.js';

const app = document.querySelector('#app');
let bridge = window.scholar;
const browserMode = ['http:', 'https:'].includes(window.location.protocol);
const storagePlace = browserMode ? 'in this browser' : 'on this computer';
const subjectCopy = {
  math: {title: 'Mathematics', subtitle: 'Build confidence, one problem at a time.', detail: 'Make sense of numbers with clear examples, thoughtful practice, and room to work things out.'},
  'beginner-math': {title: 'Beginner Math', subtitle: 'Build your foundations in addition, subtraction, multiplication, and division.', detail: 'Start with addition, subtraction, multiplication, and division. Clear examples and short lessons help you build confidence with numbers.'},
  science: {title: 'Science', subtitle: 'Get curious about the world around you.', detail: 'Explore living things, everyday materials, and our planet. Small questions lead to bigger discoveries.'},
  english: {title: 'English', subtitle: 'Find the right words. Make yourself understood.', detail: 'Practice useful words, clear sentences, and reading for meaning. Start where you feel comfortable.'},
  tagalog: {title: 'Tagalog', subtitle: 'A new language. A closer connection.', detail: 'Meet the words of everyday life in the Philippines, from warm greetings to a shared meal.'},
  bible: {title: 'Bible Study', subtitle: 'Explore pre-history. Read and understand the stories that shaped our ancestors and the lessons that continue to shape us today', detail: 'Get to know the books, people, and teachings of the Bible through short guided studies and passage references.'},
  python: {title: 'Intro to Python', subtitle: 'Start thinking in code, one line at a time.', detail: 'Read small programs, predict what happens, and practice the building blocks of Python. No coding experience needed.'},
  language: {title: 'Language',subtitle:'Find your words. Build a connection.',detail:'Explore English and Tagalog, each with its own lessons, context, and character.'},
  coding: {title:'Coding',subtitle:'Build useful skills, one line at a time.',detail:'Explore programming languages and learn how code works. Start with Intro to Python.'},
  'early-childhood': {title:'Early Childhood',subtitle:'A place for little learners. Coming later.',planned:true},
};
const learningAreas=['math','science','language','bible','coding','early-childhood'];
const visibleLearningAreas=()=>learningAreas.filter(id=>id!=='early-childhood'||state.profile?.ageBand==='preschool');
const areaSubjects=id=>id==='language'?['english','tagalog']:id==='coding'?['python']:id==='beginner-math'?['math']:[id];
const areaStats=(report,id)=>areaSubjects(id).reduce((total,subject)=>{for(const key of ['due','practiced','mastered'])total[key]+=report.bySubject[subject]?.[key]||0;return total;},{due:0,practiced:0,mastered:0});
const ages = {
  preschool: {label: 'Ages 5 and under', description: 'Early discoveries with a grown-up nearby'},
  child: {label: 'Ages 6–12', description: 'Clear steps and familiar examples'},
  teen: {label: 'Ages 13–17', description: 'Practical challenges and growing independence'},
  adult: {label: 'Ages 18+', description: 'Everyday situations and straightforward guidance'},
};
let state = newState();
let account = {tier:'standard',tierName:'Standard',profileLimit:5,activeProfileId:null,activeColor:DEFAULT_ACCENT,profiles:[]};
let colorDraft = null;
let wheelDraft = null;
let page = 'home';
let currentSubject = 'math';
let mathSlide = 0;
let selected = null;
let warning = '';
let recoveryRequired = false;
let saving = false;
let storagePath = '';
let reportCards = null;
let reportError = '';
let toastTimer;

const escape = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const subjectTitle = id => subjectCopy[id]?.title || id;
const subjectTopics = id => topics.filter(t => areaSubjects(id).includes(t.subject));
const topicItems = id => items.filter(i => i.topicId === id);
const button = (text, action, extra = '', cls = '') => `<button type="button" class="button ${cls}" data-action="${action}" ${extra}>${text}</button>`;
const offline = `<span class="pill"><span class="dot"></span> ${browserMode ? 'Saved in this browser' : 'Offline & on your device'}</span>`;
const formatDay = value => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', {month:'short',day:'numeric'});
const info = () => stats(state, items, localDate());
const isOwner = () => !!account.activeProfileId && account.activeProfileId===account.profiles[0]?.id;

function applyTheme(color=account.activeColor) {
  for(const [key,value] of Object.entries(themeVars(color)))document.documentElement.style.setProperty(key,value);
}

function acceptLoaded(result) {
  state=result.state||newState();
  if(result.account)account=result.account;
  warning=result.warning||'';
  recoveryRequired=!!result.recoveryRequired;
  colorDraft=null;wheelDraft=null;
  reportCards=null;reportError='';
  applyTheme();
}

function toast(message, error = false) {
  const el = document.querySelector('#toast');
  el.textContent = message;
  el.className = error ? 'error' : '';
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, error ? 9000 : 4200);
}

async function persist(next,color=account.activeColor) {
  if (saving) return false;
  saving = true;
  document.querySelectorAll('button[data-mutation],button[type=submit]').forEach(b => { b.disabled = true; });
  try {
    const result = await bridge.save(next,account.activeProfileId,color);
    if (!result.ok) throw new Error(result.error || 'Progress could not be saved.');
    state = result.state||next;
    if(result.account)account=result.account;
    colorDraft=null;wheelDraft=null;
    applyTheme();
    warning = '';
    return true;
  } catch (error) {
    toast(`${error.message} Your previous progress is unchanged. Please try again.`, true);
    return false;
  } finally {
    saving = false;
    document.querySelectorAll('button[data-mutation],button[type=submit]').forEach(b => { b.disabled = false; });
  }
}

function sidebar() {
  const s = info();
  return `<aside class="sidebar">
    <button class="brand" data-action="home" aria-label="Scholar Otter home"><img src="assets/logo.png" alt=""><div><div class="brand-name"><span class="brand-initial">S</span>cholar<br><span class="brand-initial">O</span>tter</div><div class="brand-tag">No Grades, Just Learning</div></div></button>
    <div class="nav-label">YOUR SPACE</div>
    <nav class="nav" aria-label="Main navigation">
      <button data-action="home" class="${page === 'home' ? 'active' : ''}">${icon('home')}<span>Learning studio</span></button>
      <button data-action="${isOwner()?'reports':'progress'}" class="${page === 'progress'||page==='reports' ? 'active' : ''}">${icon('chart')}<span>${isOwner()?'Report cards':'Your progress'}</span></button>
      <button data-action="settings" class="${page === 'settings' ? 'active' : ''}">${icon('settings')}<span>Preferences</span></button>
    </nav>
    <div class="subject-nav"><div class="nav-label">EXPLORE SUBJECTS</div><nav class="nav" aria-label="Subjects">${visibleLearningAreas().map(id => `<button data-action="subject" data-subject="${id}" class="${((page === 'subject' || page === 'lesson') && (currentSubject === id || areaSubjects(id).includes(areaSubjects(currentSubject)[0]))) || (id==='bible' && page==='reader') ? 'active' : ''}">${icon(id)}<span>${subjectTitle(id)}</span>${areaStats(s,id).due ? `<span class="nav-count">${areaStats(s,id).due}</span>` : ''}</button>`).join('')}</nav></div>
    <div class="sidebar-bottom"><div class="sidebar-note"><strong>${icon('leaf')} A little, often.</strong>There’s no race here. A few thoughtful minutes count.</div>
    <button class="profile-mini" data-action="settings"><span class="avatar">${escape((state.profile.name || 'Learner').slice(0,1).toUpperCase())}</span><div><strong>${escape(state.profile.name || 'Your learning space')}</strong><span class="small">Saved profile · ${browserMode ? 'In this browser' : 'On this computer'}</span></div>${icon('settings')}</button></div>
  </aside>`;
}

function render() {
  if (recoveryRequired) {
    app.innerHTML = `<div class="recovery panel"><img src="assets/logo.png" alt="" width="80"><h1>Let’s protect your progress.</h1><p>${escape(warning || (browserMode ? 'Your browser progress could not be read. The original record has been preserved.' : 'Your progress file could not be read. Your original file has been kept safely.'))}</p><p>You can restore a saved backup, or start fresh while keeping a copy of the original ${browserMode ? 'browser record' : 'file'}.</p><div class="flex">${button('Restore a backup','import', '', 'secondary')}${button('Start fresh','recover', '', 'danger')}</div></div>`;
    document.documentElement.dataset.ready = 'true';
    return;
  }
  if (!state.profile) {
    renderWelcome();
    document.documentElement.dataset.ready = 'true';
    return;
  }
  app.innerHTML = `<div class="shell">${sidebar()}<main class="main"><header class="topbar"><div class="topbar-actions"><span class="date-label">${new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</span>${offline}</div></header>
    <div class="page" id="page-content">${warning ? `<div class="notice" role="status">${escape(warning)}</div>` : ''}${({home:renderHome,subject:renderSubject,lesson:renderLesson,summary:renderSummary,progress:renderProgress,reports:renderReportCards,settings:renderSettings,reader:renderBibleReader}[page] || renderHome)()}</div></main></div>`;
  document.documentElement.dataset.ready = 'true';
  if(page==='settings')syncColorPicker();
  if (page === 'lesson' && state.active && !state.active.feedback && currentQuestion()?.mode === 'typed') document.querySelector('#typed-answer')?.focus();
}

function renderWelcome() {
  app.innerHTML = `<div class="onboarding"><section class="welcome-art"><div class="welcome-brand"><img src="assets/logo.png" alt=""><div class="welcome-wordmark"><div class="welcome-name"><span class="brand-initial">S</span>cholar <span class="brand-initial">O</span>tter</div><div class="brand-tag">No Grades, Just Learning</div></div></div><div class="welcome-illustration"><img src="assets/logo.png" alt="Scholar Otter in graduation robes with an open book"></div><div class="welcome-caption"><h1>Curiosity has<br>no age limit.</h1><p>A welcoming place to build skills, find confidence,<br>and discover what you can do next.</p></div><div class="welcome-bottom">Math · Science · Languages · Bible · Coding</div></section>
    <section class="welcome-form-wrap"><form id="welcome-form" class="welcome-form"><div class="eyebrow muted">YOUR OWN PACE. YOUR OWN PATH.</div><h2>Create your learning profile.</h2><p>Your profile, progress, and unfinished lessons save ${browserMode ? 'in this browser' : 'on this computer'} automatically. Pick up where you left off whenever you return.</p>
    ${warning ? `<div class="notice">${escape(warning)}</div>` : ''}
    <div class="field"><label for="learner-name">Profile name or nickname</label><input id="learner-name" name="name" maxlength="40" placeholder="Your first name or nickname" autocomplete="off" required></div>
    <fieldset class="age-fieldset"><legend>Which age range are you learning in?</legend><div class="age-options">${Object.entries(ages).map(([id,a]) => `<label class="age-option"><input type="radio" name="ageBand" value="${id}" required><span><strong>${a.label}</strong><small>${a.description}</small></span></label>`).join('')}</div></fieldset>
    <p class="small muted">Age shapes the examples, not what you’re allowed to learn. A helper can set this up for a younger learner.</p>
    <button class="button wide" type="submit">Create my profile ${icon('arrow')}</button><p class="privacy-line">${icon('lock')} ${browserMode ? 'Saved only in this browser. No online account or sync. Export a backup to keep a separate copy.' : 'Saved only on this computer. No account, ads, or internet needed.'}</p></form></section></div>`;
}

function renderHome() {
  const s = info();
  const next = state.active ? state.active.subject : Object.keys(subjectCopy).find(id => s.bySubject[id]?.due > 0) || 'math';
  return `<div class="greeting eyebrow">${state.sessions.length ? 'WELCOME BACK' : 'A FRESH PAGE'}</div><div class="hero"><div class="hero-copy"><div class="eyebrow">A little practice. A new possibility.</div><h1>${state.profile.name ? `Good to see you,<br>${escape(state.profile.name)}.` : 'There’s always<br>more to discover.'}</h1><p>${state.active ? 'Your lesson is right where you left it. Ready to pick it back up?' : 'A new skill starts with a small step. Choose something that sparks your curiosity today.'}</p>${button(`${state.active ? 'Continue your lesson' : s.due ? 'Review what you’ve learned' : 'Find your starting point'} ${icon('arrow')}`, state.active ? 'resume' : 'subject', `data-subject="${next}"`)}</div><div class="hero-art"><span class="orbit-symbol one">✦</span><span class="orbit-symbol two">a + b</span><span class="orbit-symbol three">?</span><img src="assets/logo.png" alt="Your otter study companion"></div></div>
  <div class="home-grid"><section><div class="section-heading"><h2>Where will you go today?</h2><span class="small">Choose a subject to explore</span></div><div class="subject-grid">${visibleLearningAreas().map(id => { const c=subjectCopy[id];
    const ss = areaStats(s,id);
    if(id==='bible')return `<article class="subject-card bible-home-card" data-subject="bible"><div class="subject-top"><button type="button" class="bible-card-reader" data-action="reader" aria-label="Open KJV Bible reader" title="Open KJV Bible reader">${subjectArt('bible')}</button><span class="lesson-count">${subjectTopics(id).length} starter lessons</span></div><button type="button" class="bible-card-lessons" data-action="subject" data-subject="bible"><h3>Bible Study</h3><p>${c.subtitle}</p><div class="subject-footer"><span>${ss.due?`${ss.due} ready to review`:ss.practiced?`${ss.practiced} items explored`:'Start with the foundations'}</span>${icon('arrow')}</div></button></article>`;
    return `<button class="subject-card" data-action="subject" data-subject="${id}"><div class="subject-top">${subjectArt(id)}<span class="lesson-count">${c.planned?'Coming later':`${subjectTopics(id).length} starter lessons`}</span></div><h3>${c.title}</h3><p>${c.subtitle}</p><div class="subject-footer"><span>${c.planned?'See what’s ahead':ss.due ? `${ss.due} ready to review` : ss.practiced ? `${ss.practiced} items explored` : 'Start with the foundations'}</span>${icon('arrow')}</div></button>`;
  }).join('')}</div><div class="home-footer">${icon('lock')} Your progress stays here. Your pace is always yours.</div></section><aside><div class="daily-panel"><div class="eyebrow">LITTLE STEPS ADD UP</div><h3>Your daily practice</h3>${goalRing(s.today)}<p>${s.today >= 10 ? 'You made time for learning today.' : 'A gentle goal. No pressure to be perfect.'}</p>${weekView()}<div class="tiny-stat">${icon('flame')} Practice streak <strong>${s.streak} ${s.streak === 1 ? 'day' : 'days'}</strong></div><div class="tiny-stat">${icon('refresh')} Ready to review <strong>${s.due}</strong></div></div><div class="learning-note">${icon('bulb')}<span>Practice gets a little more challenging as your confidence grows.</span></div></aside></div>`;
}

function goalRing(count) {
  const dash = Math.min(1, count / 10) * 314;
  return `<div class="goal-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="#ebeee3" stroke-width="7"/><circle cx="60" cy="60" r="50" fill="none" stroke="#81986d" stroke-width="7" stroke-linecap="round" stroke-dasharray="${dash} 314"/></svg><span><strong>${count}<span class="muted small"> / 10</span></strong><small>questions practiced</small></span></div>`;
}

function weekView() {
  const today = localDate();
  return `<div class="week" aria-label="Practice over the last seven days">${Array.from({length:7},(_,i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    const date = localDate(d); const done = (state.daily[date] || 0) > 0;
    return `<div class="day ${done ? 'done' : ''} ${date === today ? 'current' : ''}" title="${escape(date)}: ${state.daily[date] || 0} answers"><span>${d.toLocaleDateString('en-US',{weekday:'narrow'})}</span><i>${done ? '✓' : '·'}</i></div>`;
  }).join('')}</div>`;
}

function renderBibleGallery(){
  return `<div class="bible-gallery" aria-label="Bible paintings"><figure class="bible-art"><img src="assets/bible/last-supper.png" alt="The Last Supper, showing Jesus and his disciples gathered at a table"><figcaption>The Last Supper</figcaption></figure><figure class="bible-art"><img src="assets/bible/creation-of-adam.jpg" alt="The Creation of Adam by Michelangelo, with Adam and God reaching toward each other"><figcaption>The Creation of Adam · Michelangelo</figcaption></figure></div>`;
}

function renderSubject() {
  if(currentSubject==='math')return renderMath();
  if(currentSubject==='language')return renderLanguage();
  if(currentSubject==='coding')return renderCoding();
  if(currentSubject==='early-childhood')return renderEarlyChildhood();
  const id = currentSubject==='beginner-math'?'math':currentSubject; const c = subjectCopy[currentSubject];const parent=currentSubject==='beginner-math'?'math':['english','tagalog'].includes(id)?'language':id==='python'?'coding':null;
  const intro=id==='bible'?renderBibleGallery():`<div class="subject-banner ${id} ${currentSubject==='beginner-math'?'beginner-banner':''}">${id==='tagalog'?bunting():''}<div><div class="eyebrow muted">FOLLOW YOUR CURIOSITY</div><h1>${c.title}</h1><p>${c.detail}</p></div>${subjectArt(id)}${currentSubject==='beginner-math'?renderMathSlideshow():''}</div>`;
  const heading=id==='bible'?`<div class="section-heading bible-study-heading"><div class="bible-title-reader"><h1>Bible Study</h1><button type="button" class="reader-launch bible-reader-button" data-action="reader" aria-label="Open KJV Bible reader" title="Open KJV Bible reader">${subjectArt('bible')}<span>KJV</span></button></div><span class="small">Every lesson is open to you</span></div>`:'<div class="section-heading"><h2>Start where you are.</h2><span class="small">Every lesson is open to you</span></div>';
  return `<button class="back-link" data-action="${parent?'subject':'home'}" data-subject="${parent||''}">${icon('back')} ${parent?subjectTitle(parent):'Your learning studio'}</button>${intro}${id==='bible'?'<div class="notice">Your priest study guide compares KJV with clearly labeled NRSVue, RSV–2CE, and Jerusalem Bible notes. ★ marks a connection to Christ; opening a note before answering counts as a hint.</div>':''}${heading}<div class="topic-list">${subjectTopics(id).map((topic,i) => {
    const group = topicItems(topic.id);const explored = group.filter(it => state.items[it.id]).length;
    return `<button class="topic-card" data-action="lesson" data-topic="${topic.id}" data-mutation><span class="topic-number">${String(i+1).padStart(2,'0')}</span><div class="topic-info"><h3>${escape(topic.title)}</h3><p>${escape(topic.description)}</p><div class="topic-meta"><span>${group.length} learning items</span><span>${explored ? `${explored} explored` : 'A fresh start'}</span><span>No time limit</span></div></div><span class="pill">${explored ? 'Practice again' : 'Begin lesson'}</span>${icon('arrow')}</button>`;
  }).join('')}</div><div class="learning-note">${icon('info')}<span>These are starter lessons. You can revisit any topic, and practice adapts as you learn.</span></div>`;
}

function renderMathSlideshow(){
  const slide=mathConceptSlides[mathSlide];
  return `<section class="math-slideshow" aria-label="Math concept slideshow" aria-roledescription="carousel"><div class="math-slide-tabs" aria-label="Choose a concept">${['Addition','Subtraction','Multiplication','Division','Reading equations'].map((name,i)=>`<button type="button" data-action="math-slide" data-slide="${i*2}" aria-pressed="${slide.concept===name}" aria-label="${name}">${['+','−','×','÷','='][i]}</button>`).join('')}</div><div class="math-slide-content" aria-live="polite" aria-atomic="true"><div class="eyebrow">${escape(slide.concept)}</div><h2>${escape(slide.title)}</h2><p>${escape(slide.body)}</p><div class="math-slide-equation">${escape(slide.equation)}${slide.fraction?`<span class="fraction-example"><span class="math-fraction" role="img" aria-label="12 over 3"><span>${slide.fraction.top}</span><span>${slide.fraction.bottom}</span></span><span> = 4</span></span>`:''}</div><p class="math-slide-symbols">${escape(slide.symbols)}</p></div><div class="math-slide-controls"><button type="button" data-action="math-slide" data-slide="${mathSlide-1}" aria-label="Previous concept slide" ${mathSlide===0?'disabled':''}>${icon('back')}</button><span>Slide ${mathSlide+1} of ${mathConceptSlides.length}</span><button type="button" data-action="math-slide" data-slide="${mathSlide+1}" aria-label="Next concept slide" ${mathSlide===mathConceptSlides.length-1?'disabled':''}>${icon('arrow')}</button></div></section>`;
}

function renderMath(){
  const s=info().bySubject.math;
  return `<button class="back-link" data-action="home">${icon('back')} Your learning studio</button><div class="subject-banner math"><div><div class="eyebrow muted">MAKE SENSE OF NUMBERS</div><h1>Mathematics</h1><p>${subjectCopy.math.detail}</p></div>${subjectArt('math')}</div><div class="section-heading"><h2>Choose your starting point.</h2></div><div class="subject-grid"><button class="subject-card math-option" data-action="subject" data-subject="beginner-math"><div class="subject-top">${subjectArt('math')}<span class="lesson-count">${subjectTopics('math').length} starter lessons</span></div><h3>Beginner Math</h3><p>${subjectCopy['beginner-math'].subtitle}</p><div class="subject-footer"><span>${s.due?`${s.due} ready to review`:s.practiced?`${s.practiced} items explored`:'Choose your next lesson'}</span>${icon('arrow')}</div></button></div>`;
}

function renderCoding(){
  const s=info().bySubject.python;
  return `<button class="back-link" data-action="home">${icon('back')} Your learning studio</button><div class="subject-banner coding"><div><div class="eyebrow muted">TURN CURIOSITY INTO CODE</div><h1>Coding</h1><p>${subjectCopy.coding.detail}</p></div>${subjectArt('coding')}</div><div class="section-heading"><h2>Choose your starting point.</h2></div><div class="subject-grid"><button class="subject-card coding-option" data-action="subject" data-subject="python"><div class="subject-top">${subjectArt('python')}<span class="lesson-count">${subjectTopics('python').length} starter lessons</span></div><h3>Intro to Python</h3><p>${subjectCopy.python.subtitle}</p><div class="subject-footer"><span>${s.due?`${s.due} ready to review`:s.practiced?`${s.practiced} items explored`:'No coding experience needed'}</span>${icon('arrow')}</div></button></div>`;
}

function renderBibleReader(){
  return `<button class="back-link" data-action="subject" data-subject="bible">${icon('back')} Bible Study</button>${renderReader()}`;
}

function renderEarlyChildhood(){
  if(state.profile.ageBand!=='preschool')return `<section class="panel"><h1>Early Childhood</h1><p>This section is for profiles aged 5 and under. You can update an age range in Preferences.</p>${button('Back to your studio','home','','secondary')}</section>`;
  return `<button class="back-link" data-action="home">${icon('back')} Your learning studio</button><div class="subject-banner early-childhood"><div><div class="eyebrow muted">COMING LATER</div><h1>Early Childhood</h1><p>A gentle introduction to learning and everyday life, for little learners and the grown-ups beside them.</p></div>${subjectArt('early-childhood')}</div><section class="panel"><h2>Small discoveries. A strong beginning.</h2><p>This section is planned. We’ll build its lessons and age-appropriate activities together later.</p><p>Ideas to explore include letters and sounds, counting, colors and shapes, feelings, and everyday skills.</p><div class="notice" role="status">Lessons aren’t available here yet. There’s no practice to start or progress to track in this section.</div></section>`;
}

function renderLanguage(){
  const s=info();
  return `<button class="back-link" data-action="home">${icon('back')} Your learning studio</button><div class="subject-banner language"><div><div class="eyebrow muted">WORDS OPEN WORLDS</div><h1>Language</h1><p>Build your English. Begin a conversation in Tagalog. Choose a language and find your starting point.</p></div>${subjectArt('english')}</div><div class="section-heading"><h2>Which language will you explore?</h2><span class="small">Your progress stays separate</span></div><div class="subject-grid language-grid">${['english','tagalog'].map(id=>`<button class="subject-card language-option" data-action="subject" data-subject="${id}"><div class="subject-top">${subjectArt(id)}<span class="lesson-count">${subjectTopics(id).length} starter lessons</span></div><h3>${subjectTitle(id)}</h3><p>${subjectCopy[id].subtitle}</p><div class="subject-footer"><span>${s.bySubject[id].due?`${s.bySubject[id].due} ready to review`:'Choose your next lesson'}</span>${icon('arrow')}</div></button>`).join('')}</div><div class="learning-note">${icon('book')}<span>Each language has its own atmosphere and teaching examples. The Filipino classroom details belong to Tagalog.</span></div>`;
}

function currentQuestion() { return state.active?.queue[state.active.index]; }
function currentItem() { return items.find(it => it.id === currentQuestion()?.itemId); }
function compatibleSession() {
  const a=state.active;if(!a)return false;
  // An unfinished lesson from before the split keeps its mixed queue and feedback.
  if(a.subject==='math'&&a.topicId==='math-groups')return a.queue.every(q=>items.some(it=>it.id===q.itemId&&['math-multiplication','math-division'].includes(it.topicId)));
  if(a.topicId!==null && !topics.some(t=>t.id===a.topicId&&t.subject===a.subject))return false;
  return a.queue.every(q=>items.some(it=>it.id===q.itemId&&it.subject===a.subject&&(a.topicId===null||it.topicId===a.topicId)));
}

function renderLesson() {
  if (!state.active) return renderSummary();
  const a = state.active;const q = currentQuestion();const item = currentItem();
  if (!item || !q || !compatibleSession()) return `<div class="notice error">This saved lesson doesn’t match the current collection. Your earlier answers are safe. End this session to choose a current lesson.${button('End unavailable session','end-unavailable','data-mutation','secondary')}</div>`;
  const view = itemView(item, state.profile.ageBand);const topic = topics.find(t => t.id === item.topicId);
  const feedback = a.feedback;
  const text = value => annotateLessonText(value,a.subject==='bible'?item.christConnection:null);
  const order = choiceOrder(item.choices, a.id, a.index);
  const guide=a.subject==='math'?mathGuides[item.topicId]:null;
  return `<div class="lesson-top"><div><div class="eyebrow">${subjectTitle(a.subject)} <span aria-hidden="true"> / </span> YOUR CLASSROOM</div><h1>${escape(a.topicId==='math-groups'?'Equal groups · saved lesson':topic?.title || 'Your practice')}</h1></div>${button(`${icon('close')} Save & leave`, 'home', '', 'text')}</div><div class="lesson-meter"><progress max="${a.queue.length}" value="${a.index}" aria-label="Lesson progress"></progress><span>Question ${a.index + 1} of ${a.queue.length}</span></div>
    ${guide?`<details class="math-concept"><summary>${icon('book')} ${escape(guide.title)}</summary><div><p>${escape(guide.explanation)}</p><p class="concept-equation">${escape(guide.equation)}</p><p>${escape(guide.example)}</p></div></details>`:''}
    <section class="board ${a.subject}" aria-labelledby="question-prompt">${a.subject === 'tagalog' ? bunting() : ''}<div class="board-tag"><span class="eyebrow">${q.retry ? 'ANOTHER LOOK' : a.subject==='bible' ? 'WITH YOUR PRIEST STUDY GUIDE' : 'LET’S WORK IT OUT'}</span><span class="pill">${icon(q.mode === 'typed' ? 'book' : 'bulb')} ${q.mode === 'typed' ? 'Recall practice' : 'Build your foundations'}</span></div><h2 id="question-prompt">${text(a.subject==='math'?view.example:view.prompt)}</h2>${view.code ? `<pre class="code-sample"><code>${escape(view.code)}</code></pre>` : ''}${view.example ? `<p class="board-example"><strong>${a.subject==='math'?'In everyday terms':a.subject==='bible'?'Passage context':'A little context'}</strong><br>${text(a.subject==='math'?view.prompt:view.example)}</p>` : ''}<div class="chalk-line" aria-hidden="true"></div></section>
    <div class="guidance">${icon('bulb')}<p>${a.hintUsed ? text(view.hint) : q.mode === 'typed' ? 'You’ve practiced this before. Try recalling the answer in your own time.' : 'Take your time. Choose the answer that fits, then check your thinking.'}</p>${!a.hintUsed && !feedback ? '<button data-action="hint" data-mutation>Show a hint</button>' : ''}</div>
    <form id="answer-form" class="workzone"><div class="workzone-head"><span class="eyebrow">YOUR WORKZONE</span><span class="small">${q.mode === 'typed' ? 'Recall it, then write it' : 'Choose one answer'}</span></div>
      ${q.mode === 'typed' ? `<div class="answer-field"><label for="typed-answer">Your answer</label><input id="typed-answer" name="answer" type="text" maxlength="250" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer here…" ${feedback ? 'disabled' : 'required'} value="${escape(feedback ? selected : '')}"></div>` : `<div class="choices" role="group" aria-label="Answer choices">${order.map((choice,i) => `<button type="button" data-action="choice" data-index="${i}" aria-pressed="${selected === choice}" class="choice ${selected === choice ? 'selected' : ''} ${feedback && choice === item.answer ? 'correct' : ''} ${feedback && selected === choice && !feedback.correct ? 'wrong' : ''}" ${feedback ? 'disabled' : ''}><span class="choice-key">${String.fromCharCode(65+i)}</span><span>${escape(choice)}</span></button>`).join('')}</div>`}
      <div class="answer-actions"><span class="small">${feedback ? 'Your progress is saved.' : q.mode === 'typed' ? a.subject === 'python' ? 'Python is precise: check spelling, capitalization, and symbols.' : 'Capitalization and extra spaces won’t count against you.' : 'Tip: use keys A–D to select, then Enter to check.'}</span>${feedback ? button(`${a.index + 1 >= a.queue.length ? 'See your progress' : 'Continue'} ${icon('arrow')}`,'next','data-mutation','purple') : '<button type="submit" class="button purple">Check answer '+icon('check')+'</button>'}</div></form>
      ${feedback ? `<div class="feedback ${feedback.correct ? '' : 'error'}" role="status">${icon(feedback.correct ? 'check' : 'bulb')}<div><h3>${feedback.correct ? feedback.assisted ? 'That’s it. The hint helped you get there.' : 'That’s right. Keep building on it.' : 'A useful mistake. Let’s look at it.'}</h3>${!feedback.correct ? `<p>The answer is <strong>${text(feedback.expected)}</strong>.</p>` : ''}<p>${text(view.explanation || feedback.explanation)}</p>${!feedback.correct ? '<p>You’ll get another chance to practice this.</p>' : ''}</div></div>` : '<div class="pitfall"><strong>A NOTE ABOUT MISTAKES</strong>Getting stuck is part of learning. We’ll explain the answer and help you practice it again.</div>'}
    ${a.subject==='bible'&&(feedback||a.hintUsed)?renderBibleNotes(item,text):''}
    <div class="lesson-bottom"><span>${icon('lock')} Saved ${browserMode ? 'in this browser' : 'on this computer'}</span><span>${a.hintUsed ? 'Hints support learning; unassisted answers build recall.' : 'No timer. Room to think.'}</span></div>`;
}

function renderBibleNotes(item,text) {
  const connection=item.christConnection;
  return `<section class="priest-notes panel"><div class="eyebrow muted">PRIEST’S STUDY NOTES</div><h2>Read closely. Keep the context.</h2>${(item.translationNotes||[]).map(note=>`<div class="translation-note"><span class="pill">${escape(note.version)}</span><strong>${escape(note.reference)}</strong><p>${text(note.note)}</p>${note.version==='KJV'?button('Read this passage in the KJV '+icon('arrow'),'read-passage',`data-reference="${escape(note.reference)}"`,'text'):''}</div>`).join('')}${connection?`<div class="christ-connection" id="christ-note" tabindex="-1"><h3>★ ${escape(connection.title)}</h3><span class="small">${escape({prophecy:'Messianic prophecy',type:'A figure that foreshadows Christ',christophany:'An appearance interpreted as Christ'}[connection.kind]||'Connection to Christ')}</span><p>${text(connection.note)}</p><p class="connection-refs">${escape(connection.oldTestament)} → ${escape(connection.newTestament)}</p></div>`:''}<p class="source-note">Your priest guide is an authored teaching character. Notes are original explanations, with translation labels identifying the reading discussed; they aren’t quotations or an endorsement by a particular priest.</p></section>`;
}

function choiceOrder(choices, sessionId, index) {
  let seed = [...`${sessionId}-${index}`].reduce((n,c) => ((n * 31) + c.charCodeAt(0)) >>> 0, 7);
  const result = [...choices];
  for (let i=result.length-1;i>0;i--) { seed = (Math.imul(seed,1664525)+1013904223)>>>0; const j=seed%(i+1);[result[i],result[j]]=[result[j],result[i]]; }
  return result;
}

function renderSummary() {
  const s = state.lastSummary;
  if (!s) return renderHome();
  return `<section class="summary"><img src="assets/logo.png" alt="Your otter study companion"><div class="eyebrow muted">A LITTLE FURTHER THAN BEFORE</div><h1>That’s time well spent.</h1><p>You made space for ${escape(subjectTitle(s.subject).toLowerCase())} today.<br>Every attempt gives you something to build on.</p><div class="summary-stats"><div class="summary-stat"><strong>${s.answered}</strong><span>answers practiced</span></div><div class="summary-stat"><strong>${s.correct}</strong><span>correct answers</span></div><div class="summary-stat"><strong>${s.promoted}</strong><span>ready for typed recall</span></div></div><div class="summary-note">${s.promoted ? 'You’re ready to try recalling some answers without choices. Those items will switch to typed practice automatically.' : 'We’ll bring back the things that need practice. After several unassisted correct answers across completed lessons, choices give way to typed recall.'}</div><div class="flex wrap">${button('Back to my studio '+icon('arrow'),'home')}${button('Explore more lessons','subject',`data-subject="${s.subject}"`,'secondary')}</div></section>`;
}

async function openReportCards(){
  if(!isOwner()){toast('Switch to the account owner profile to view report cards.');return;}
  const ownerId=account.activeProfileId;
  reportCards=null;reportError='';navigate('reports');
  try{
    const result=await bridge.reportCards(ownerId);
    if(page!=='reports'||account.activeProfileId!==ownerId)return;
    if(!result.ok)throw new Error(result.error||'Report cards could not be opened.');
    reportCards=result;
  }catch(error){if(page==='reports'&&account.activeProfileId===ownerId)reportError=error.message;}
  if(page==='reports'&&account.activeProfileId===ownerId)render();
}

function renderReportCards(){
  if(!isOwner())return '<section class="panel"><h1>Account owner report cards</h1><p>Switch to the account owner profile in Preferences to view these reports.</p></section>';
  const heading=`<div class="page-heading"><div><div class="eyebrow muted">ACCOUNT OWNER VIEW</div><h1>Report cards</h1><p>See how the other learners on your account are getting on.</p></div>${button('Your own progress','progress','','secondary')}</div>`;
  if(reportError)return `${heading}<section class="panel notice error" role="alert">${escape(reportError)} ${button('Try again','reports','','secondary')}</section>`;
  if(!reportCards)return `${heading}<section class="panel" role="status">Opening saved report cards…</section>`;
  return `${heading}${reportCards.learners.length?reportCards.learners.map(learner=>`<section class="panel learner-report" data-report-profile="${escape(learner.id)}"><div class="flex between wrap"><div><h2>${escape(learner.name)}</h2><p>${escape(ages[learner.ageBand]?.label||'')} · ${learner.lastPracticed?`Last practiced ${formatDay(learner.lastPracticed)}`:'No practice recorded yet'}</p></div><span class="pill">${learner.report.completedSessions} completed ${learner.report.completedSessions===1?'lesson':'lessons'}</span></div><div class="report-metrics">${[[learner.answersPracticed,'answers practiced'],[learner.report.practiced,'items explored'],[learner.report.mastered,'items strengthened'],[learner.practiceAccuracy===null?'—':`${learner.practiceAccuracy}%`,'correct practice answers']].map(([value,label])=>`<div><strong>${value}</strong><span>${label}</span></div>`).join('')}</div><table class="report-table"><caption class="sr-only">${escape(learner.name)}: practice by subject</caption><thead><tr><th scope="col">Subject</th><th scope="col">Explored</th><th scope="col">Strengthened</th><th scope="col">Ready to review</th></tr></thead><tbody>${learningAreas.filter(id=>!subjectCopy[id].planned).map(id=>{const s=areaStats(learner.report,id);return `<tr><th scope="row">${subjectTitle(id)}</th><td>${s.practiced}</td><td>${s.mastered}</td><td>${s.due}</td></tr>`;}).join('')}</tbody></table>${learner.unfinished?`<p class="report-session">Saved lesson in ${escape(subjectTitle(learner.unfinished.subject))} · ${learner.unfinished.answered} answers practiced so far</p>`:''}${learner.ageBand==='preschool'?'<p class="report-session">Early Childhood lessons are coming later. This report includes any practice in the available subjects.</p>':''}</section>`).join(''):`<section class="panel"><h2>A place for each learner.</h2><p>Create another profile in Preferences to see its report card here.</p>${button('Manage profiles','settings','','secondary')}</section>`}<div class="learning-note">${icon('info')}<span>These reports describe saved practice, including repeated attempts. They are not school grades or assessments. “Strengthened” means an item has reached typed recall and a review interval of at least three days.</span></div>`;
}

function renderProgress() {
  const s = info();
  return `<div class="page-heading"><div><div class="eyebrow muted">YOUR EFFORT, MADE VISIBLE</div><h1>Your progress</h1><p>Small steps are still steps. Here’s what you’ve been exploring.</p></div></div><div class="progress-stats">${[[s.completedSessions,'completed lessons'],[s.practiced,'items explored'],[s.mastered,'items strengthened'],[s.today,'answers today']].map(([n,t])=>`<div class="progress-tile"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div><div class="settings-layout"><section class="panel"><h2>A world of learning</h2>${learningAreas.filter(id=>!subjectCopy[id].planned).map(id => `<div class="progress-subject">${subjectArt(id)}<div><h3>${subjectTitle(id)}</h3><p>${areaStats(s,id).practiced} explored · ${areaStats(s,id).due} due for review</p></div>${button('Practice','subject',`data-subject="${id}"`,'secondary')}</div>`).join('')}</section><section class="panel"><h2>Recent practice</h2>${state.sessions.length ? [...state.sessions].reverse().slice(0,8).map(session => `<div class="session-row"><div>${escape(subjectTitle(session.subject))}<br><small>${formatDay(session.date)}</small></div><span>${session.answered} answers</span></div>`).join('') : '<div class="empty-state">Your first lesson is a good place to start. Your practice will appear here.</div>'}</section></div><div class="learning-note">${icon('info')}<span>“Strengthened” means an item has reached typed recall and has been reviewed successfully at least twice. It’s a practice milestone, not a test score.</span></div>`;
}

function renderSettings() {
  return `<div class="page-heading"><div><div class="eyebrow muted">MAKE THIS SPACE YOURS</div><h1>Learning preferences</h1><p>A shared studio. A learning path of your own.</p></div></div>${renderProfiles()}<div class="settings-layout"><form id="settings-form" class="panel settings-form"><h2>Your saved profile</h2><p>Changes here apply to ${escape(state.profile.name||'this learner')}. Progress and unfinished lessons stay with this profile.</p><div class="field"><label for="settings-name">Name or nickname</label><input id="settings-name" name="name" maxlength="60" value="${escape(state.profile.name)}" autocomplete="off" required></div><div class="field"><label for="settings-age">Age range</label><select id="settings-age" name="ageBand">${Object.entries(ages).map(([id,a])=>`<option value="${id}" ${state.profile.ageBand === id ? 'selected' : ''}>${a.label}</option>`).join('')}</select><span class="small">No topic is locked by age. Changing this won’t reset your progress.</span></div>${renderColorPicker()}<button class="button" type="submit">Save preferences ${icon('check')}</button></form><section class="panel"><h2>Keep everyone’s progress</h2><p>Export a single backup containing all profiles, saved colors, progress, and unfinished lessons.</p><div class="backup-actions">${button(icon('download')+' Export account backup','export','','secondary')}${button(icon('upload')+' Restore a backup','import','','secondary')}</div><div class="eyebrow muted">${browserMode ? 'SAVED IN YOUR BROWSER' : 'SAVED ON YOUR COMPUTER'}</div><div class="path-label">${escape(storagePath || (browserMode ? 'Browser storage · Scholar Otter' : 'Windows application data · Scholar Otter'))}</div><p class="small muted">Account backups replace all profiles after validation. Older single-profile backups add a learner if space is available. A copy of the previous account is kept.</p></section></div><section class="panel about"><h2>A studio that stays with you.</h2><p>Scholar Otter 0.3.5 · Standard includes five local learner profiles. ${browserMode ? 'Progress stays in this browser without an online account or sync. The website needs a connection to load. Clearing site data removes saved profiles; export a backup to keep them.' : 'No AI, online account, tracking, or internet connection needed.'}</p><p>Lessons adapt through saved practice rules and prewritten content. This first collection builds foundations; it isn’t a complete curriculum or a reading assessment.</p></section>`;
}

function renderProfiles() {
  const full=account.profiles.length>=account.profileLimit;
  return `<section class="panel profiles-panel"><div class="flex between wrap"><h2>Profiles ${storagePlace}</h2><span class="pill profile-usage">${escape(account.tierName)} · ${account.profiles.length} / ${account.profileLimit} profiles</span></div><p>Everyone keeps their own lessons, review schedule, and progress. The first profile is the account owner and can view other learners’ report cards. Profiles switch freely ${storagePlace}.</p><div class="profile-list">${account.profiles.map(p=>`<div class="profile-row" data-profile-id="${escape(p.id)}"><svg class="profile-avatar" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${escape(p.color)}"/><text x="20" y="25" text-anchor="middle" fill="${escape(themeVars(p.color)['--accent-ink'])}">${escape((p.name||'Learner').slice(0,1).toUpperCase())}</text></svg><div class="profile-row-info"><strong>${escape(p.name||'Learner')}${p.id===account.profiles[0]?.id?' <span class="owner-label">Account owner</span>':''}</strong><span>${escape(ages[p.ageBand]?.label||'')} · ${p.completedSessions} completed ${p.completedSessions===1?'lesson':'lessons'} · ${p.answered} answers</span></div>${p.id===account.activeProfileId?'<span class="pill active-profile">'+icon('check')+' Learning now</span>':button('Switch profile','switch-profile',`data-profile="${escape(p.id)}" data-mutation`,'secondary')}</div>`).join('')}</div><div class="flex between wrap"><button class="button secondary" data-action="new-profile" ${full?'disabled':''}>+ Create new profile</button><span class="profile-limit-note">${full?'All five Standard profile spaces are in use.':'Your current profile stays saved when you create another.'}</span></div></section>`;
}

function renderColorPicker(){
  const color=colorDraft||account.activeColor||DEFAULT_ACCENT;
  const location=wheelDraft||wheelFromColor(color);
  return `<fieldset class="theme-fieldset"><legend>Your accent color</legend><p class="small muted">Pick a color for your profile. Preview it here, then save your preferences.</p><div class="color-picker"><div class="color-wheel" tabindex="0" role="slider" aria-label="Accent hue and saturation" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0" aria-valuetext="${escape(color)}"><span class="wheel-shade"></span><span class="wheel-thumb"></span></div><div class="color-controls"><label for="theme-native">Color picker</label><input id="theme-native" type="color" value="${escape(color)}" aria-label="Choose a profile accent color"><label for="theme-hex">Hex color</label><input id="theme-hex" value="${escape(color)}" maxlength="7" autocomplete="off" spellcheck="false" aria-describedby="color-format"><span id="color-format" class="small muted">#RRGGBB</span><button type="button" class="button text" data-action="reset-color">Reset to River Blue</button></div></div><div class="color-brightness"><label for="theme-brightness">Brightness</label><input id="theme-brightness" type="range" min="0" max="100" value="${Math.round(location.value*100)}"></div><input type="hidden" name="color" id="profile-color" value="${escape(color)}"></fieldset>`;
}

function syncColorPicker(){
  const color=colorDraft||account.activeColor||DEFAULT_ACCENT;
  const wheel=document.querySelector('.color-wheel');if(!wheel)return;
  const location=wheelDraft||wheelFromColor(color);
  wheel.querySelector('.wheel-thumb').style.left=`${50+location.x*50}%`;
  wheel.querySelector('.wheel-thumb').style.top=`${50+location.y*50}%`;
  wheel.querySelector('.wheel-shade').style.opacity=String(1-location.value);
  wheel.setAttribute('aria-valuetext',color);
  const angle=((Math.atan2(location.x,-location.y)*180/Math.PI)+360)%360;
  wheel.setAttribute('aria-valuenow',String(Math.round(angle)));
  document.querySelector('#theme-native').value=color;
  document.querySelector('#profile-color').value=color;
  document.querySelector('#theme-brightness').value=String(Math.round(location.value*100));
  if(document.activeElement?.id!=='theme-hex')document.querySelector('#theme-hex').value=color;
}

function previewColor(value,location){
  const color=normalizeColor(value);if(!color)return false;
  colorDraft=color;wheelDraft=location||wheelFromColor(color);applyTheme(color);syncColorPicker();return true;
}

function newProfileDialog(){
  if(account.profiles.length>=account.profileLimit){toast('Standard includes up to five profiles.');return;}
  const previous=document.activeElement;
  const overlay=document.createElement('div');overlay.className='modal-overlay';
  overlay.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="profile-dialog-title"><form id="new-profile-form"><h2 id="profile-dialog-title">A fresh learning path.</h2><p>Create a separate profile. Everyone else’s saved progress stays right where it is.</p><div class="field"><label for="new-profile-name">Profile name or nickname</label><input id="new-profile-name" name="name" maxlength="40" autocomplete="off" required></div><div class="field"><label for="new-profile-age">Age range</label><select id="new-profile-age" name="ageBand" required><option value="">Choose an age range</option>${Object.entries(ages).map(([id,a])=>`<option value="${id}">${a.label}</option>`).join('')}</select></div><div class="profile-form-error" role="alert" hidden></div><div class="flex"><button type="button" class="button secondary" data-cancel-profile>Cancel</button><button type="submit" class="button">Create profile</button></div></form></div>`;
  const close=()=>{if(saving)return;overlay.remove();previous?.focus();};
  overlay.querySelector('[data-cancel-profile]').addEventListener('click',close);
  overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close();}if(event.key==='Tab'){const fields=[...overlay.querySelectorAll('input,select,button')].filter(e=>!e.disabled);if(event.shiftKey&&document.activeElement===fields[0]){event.preventDefault();fields.at(-1)?.focus();}else if(!event.shiftKey&&document.activeElement===fields.at(-1)){event.preventDefault();fields[0]?.focus();}}});
  overlay.querySelector('form').addEventListener('submit',async event=>{
    event.preventDefault();if(saving)return;
    const data=new FormData(event.target);const name=String(data.get('name')||'').trim();
    if(!name){overlay.querySelector('#new-profile-name').focus();return;}
    saving=true;overlay.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{
      const result=await bridge.createProfile({name,ageBand:data.get('ageBand'),color:DEFAULT_ACCENT});
      if(!result.ok)throw Error(result.error||'The profile could not be created.');
      acceptLoaded(result);selected=null;page='settings';overlay.remove();render();toast(`${name} has a learning space of their own.`);
    }catch(error){const message=overlay.querySelector('.profile-form-error');message.textContent=error.message;message.hidden=false;}
    finally{saving=false;overlay.querySelectorAll('button').forEach(b=>b.disabled=false);}
  });
  document.body.append(overlay);overlay.querySelector('input').focus();
}

async function switchLearner(id){
  if(saving||id===account.activeProfileId)return;
  saving=true;
  try{
    const result=await bridge.switchProfile(id);if(!result.ok)throw Error(result.error||'The profile could not be opened.');
    acceptLoaded(result);selected=null;page='settings';render();toast(`You’re learning as ${state.profile.name}.`);
  }catch(error){toast(error.message,true);}
  finally{saving=false;}
}

function navigate(next, subject) {
  if (saving) return;
  colorDraft=null;wheelDraft=null;applyTheme();
  if (subject && subjectCopy[subject]) currentSubject = subject;
  page = next;
  selected = null;
  render();
  window.scrollTo(0,0);
}

function confirmDialog(title, description, label, action) {
  const previous = document.activeElement;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><h2 id="dialog-title">${escape(title)}</h2><p>${escape(description)}</p><div class="flex">${button('Cancel','dismiss','','secondary')}${button(escape(label),'confirm')}</div></div>`;
  const close=()=>{overlay.remove();previous?.focus();};
  overlay.addEventListener('click',async event=>{const b=event.target.closest('button');if(!b)return;if(b.dataset.action==='dismiss')close();if(b.dataset.action==='confirm'){close();await action();}});
  overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}if(event.key==='Tab'){const list=[...overlay.querySelectorAll('button')];if(event.shiftKey&&document.activeElement===list[0]){event.preventDefault();list.at(-1).focus();}else if(!event.shiftKey&&document.activeElement===list.at(-1)){event.preventDefault();list[0].focus();}}});
  document.body.append(overlay);
  overlay.querySelector('button').focus();
}

async function importProgress() {
  try {
    const result = await bridge.importProgress();
    if (!result.ok) throw new Error(result.error || 'The backup could not be restored.');
    if (result.canceled || result.cancelled) return;
    const loaded = await bridge.load();
    if (!loaded.ok) throw new Error(loaded.error || 'The restored progress could not be opened.');
    acceptLoaded(loaded);
    page='home';selected=null;render();toast('Your backup has been restored.');
  } catch(error) { toast(error.message,true); }
}

app.addEventListener('click', async event => {
  const el=event.target.closest('[data-action]');
  if(!el || saving)return;
  const action=el.dataset.action;
  if(action==='math-slide'){
    const index=Number(el.dataset.slide);if(!Number.isInteger(index)||index<0||index>=mathConceptSlides.length)return;
    const container=document.querySelector('.math-slideshow');if(!container)return;
    mathSlide=index;
    const template=document.createElement('template');template.innerHTML=renderMathSlideshow();
    // Keep the live region and controls mounted so announcements and keyboard focus survive.
    container.querySelector('.math-slide-content').innerHTML=template.content.querySelector('.math-slide-content').innerHTML;
    const updatedButtons=template.content.querySelectorAll('button');
    container.querySelectorAll('button').forEach((button,i)=>{
      for(const attribute of ['data-slide','aria-pressed','disabled']){
        const value=updatedButtons[i].getAttribute(attribute);
        if(value===null)button.removeAttribute(attribute);else button.setAttribute(attribute,value);
      }
    });
    container.querySelector('.math-slide-controls>span').textContent=`Slide ${mathSlide+1} of ${mathConceptSlides.length}`;
    if(el.disabled)container.querySelector('.math-slide-controls button:not(:disabled)')?.focus();
    return;
  }
  if(action==='new-profile'){newProfileDialog();return;}
  if(action==='switch-profile'){await switchLearner(el.dataset.profile);return;}
  if(action==='reset-color'){previewColor(DEFAULT_ACCENT);document.querySelector('#theme-hex').value=DEFAULT_ACCENT;return;}
  if(action==='reports'){await openReportCards();return;}
  if(['home','progress','settings'].includes(action)) return navigate(action);
  if(action==='subject')return navigate('subject',el.dataset.subject);
  if(action==='reader'||action==='read-passage'){
    const reference=el.dataset.reference;currentSubject='bible';page='reader';render();window.scrollTo(0,0);await loadReader();if(reference&&reader.data&&!openPassage(reference))toast('Choose the book and chapter below to read this passage.');if(page==='reader'){render();if(reader.verse)document.querySelector(`#verse-${reader.verse}`)?.scrollIntoView({block:'center'});}return;
  }
  if(action==='reader-prev'||action==='reader-next'){moveChapter(action==='reader-prev'?-1:1);render();window.scrollTo(0,0);return;}
  if(action==='reader-clear'){reader.query='';reader.results=[];render();return;}
  if(action==='reader-result'){setBook(el.dataset.book);setChapter(Number(el.dataset.chapter));reader.verse=Number(el.dataset.verse);render();document.querySelector(`#verse-${reader.verse}`)?.scrollIntoView({block:'center'});return;}
  if(action==='end-unavailable'){if(await persist({...state,active:null}))navigate('home');return;}
  if(action==='resume'){currentSubject=state.active?.subject||currentSubject;page='lesson';selected=null;render();return;}
  if(action==='lesson'){
    if(state.active && state.active.topicId!==el.dataset.topic){
      confirmDialog('A lesson is in progress.','You can return to that lesson from home. Starting this lesson will end the unfinished session; the answers you already practiced stay saved.','Start this lesson',async()=>{const next=startSession({...state,active:null},items,{subject:areaSubjects(currentSubject)[0],topicId:el.dataset.topic,date:localDate()});if(await persist(next))navigate('lesson');});
      return;
    }
    const next=startSession(state,items,{subject:areaSubjects(currentSubject)[0],topicId:el.dataset.topic,date:localDate()});
    if(await persist(next))navigate('lesson');
    return;
  }
  if(action==='choice'){
    if(state.active?.feedback)return;
    const item=currentItem();selected=choiceOrder(item.choices,state.active.id,state.active.index)[Number(el.dataset.index)];
    document.querySelectorAll('.choice').forEach(b=>{const on=b===el;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
    return;
  }
  if(action==='hint'){
    const typed = document.querySelector('#typed-answer')?.value;
    if(await persist(useHint(state))){render();if(typed!==undefined)document.querySelector('#typed-answer').value=typed;}
    return;
  }
  if(action==='christ-note'){
    const typed=document.querySelector('#typed-answer')?.value;
    if(!state.active.feedback&&!state.active.hintUsed){if(!await persist(useHint(state)))return;render();if(typed!==undefined)document.querySelector('#typed-answer').value=typed;}
    document.querySelector('#christ-note')?.scrollIntoView({behavior:'smooth',block:'center'});document.querySelector('#christ-note')?.focus({preventScroll:true});return;
  }
  if(action==='next'){
    const next=advanceSession(state,{date:localDate()});if(await persist(next)){selected=null;page=next.active?'lesson':'summary';render();if(next.active?.queue[next.active.index]?.mode!=='typed')document.querySelector('.choice')?.focus();}
    return;
  }
  if(action==='export'){
    try{const result=await bridge.exportProgress();if(!result.ok)throw new Error(result.error);if(!result.canceled&&!result.cancelled)toast('Your progress backup has been exported.');}catch(error){toast(error.message,true);}return;
  }
  if(action==='import'){
    confirmDialog('Restore a backup?','An account backup replaces all current profiles. An older single-profile backup adds a learner if a space is available. A copy of your current account will be kept.','Choose backup',importProgress);return;
  }
  if(action==='recover'){
    confirmDialog('Start a fresh learning space?',browserMode ? 'Your unreadable progress record will be preserved separately in this browser. You can try restoring it later.' : 'Your unreadable progress file will be preserved separately. You can try restoring it later.','Start fresh',async()=>{const result=await bridge.recover();if(result.ok){acceptLoaded(result);page='home';render();}else toast(result.error,true);});
  }
});

app.addEventListener('submit', async event=>{
  event.preventDefault();if(saving)return;
  const form=event.target;
  if(form.id==='reader-search'){searchReader(new FormData(form).get('query'));render();return;}
  if(form.id==='welcome-form'||form.id==='settings-form'){
    const data=new FormData(form);const ageBand=data.get('ageBand');if(!ages[ageBand])return;
    const name=String(data.get('name')||'').trim();if(!name){toast('Choose a profile name or nickname.');return;}
    const color=form.id==='settings-form'?normalizeColor(document.querySelector('#theme-hex').value):DEFAULT_ACCENT;
    if(!color){toast('Choose a valid color, such as #38AFCD.');document.querySelector('#theme-hex')?.focus();return;}
    const next={...state,profile:{name,ageBand}};
    if(await persist(next,color)){page=form.id==='welcome-form'?'home':'settings';render();if(form.id==='settings-form')toast('Your profile preferences are saved.');}
    return;
  }
  if(form.id==='answer-form'){
    if(!state.active||state.active.feedback)return;
    const q=currentQuestion();const answer=q.mode==='typed'?new FormData(form).get('answer'):selected;
    if(answer===null||!String(answer).trim()){toast('Choose an answer, or use a hint if you’d like some help.');return;}
    const next=submitAnswer(state,items,String(answer),{date:localDate()});
    if(await persist(next)){selected=String(answer);render();document.querySelector('[data-action=next]')?.focus();}
  }
});

app.addEventListener('change',event=>{
  if(event.target.id==='reader-book'){setBook(event.target.value);render();}
  if(event.target.id==='reader-chapter'){setChapter(Number(event.target.value));render();}
});

app.addEventListener('input',event=>{
  if(saving)return;
  if(event.target.id==='theme-native')previewColor(event.target.value);
  if(event.target.id==='theme-hex')previewColor(event.target.value);
  if(event.target.id==='theme-brightness'){
    const location=wheelDraft||wheelFromColor(colorDraft||account.activeColor||DEFAULT_ACCENT);
    const value=Number(event.target.value)/100;
    previewColor(colorFromWheel(location.x,location.y,value),{...location,value});
  }
});

function chooseWheelColor(event,wheel){
  const bounds=wheel.getBoundingClientRect();
  const x=(event.clientX-bounds.left-bounds.width/2)/(bounds.width/2);
  const y=(event.clientY-bounds.top-bounds.height/2)/(bounds.height/2);
  const value=Number(document.querySelector('#theme-brightness').value)/100;
  const radius=Math.max(1,Math.hypot(x,y));
  const location={x:x/radius,y:y/radius,value};
  previewColor(colorFromWheel(location.x,location.y,value),location);
}
app.addEventListener('pointerdown',event=>{
  const wheel=event.target.closest('.color-wheel');if(!wheel||saving)return;
  event.preventDefault();wheel.focus();wheel.setPointerCapture(event.pointerId);chooseWheelColor(event,wheel);
});
app.addEventListener('pointermove',event=>{
  const wheel=event.target.closest('.color-wheel');if(wheel?.hasPointerCapture(event.pointerId)&&event.buttons===1&&!saving)chooseWheelColor(event,wheel);
});
app.addEventListener('keydown',event=>{
  const wheel=event.target.closest('.color-wheel');if(!wheel||saving)return;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key))return;
  event.preventDefault();
  if(event.key==='Home'){previewColor(DEFAULT_ACCENT);return;}
  const location=wheelDraft||wheelFromColor(colorDraft||account.activeColor||DEFAULT_ACCENT);
  let radius=Math.hypot(location.x,location.y);let angle=Math.atan2(location.x,-location.y);
  if(event.key==='ArrowLeft')angle-=Math.PI/60;
  if(event.key==='ArrowRight')angle+=Math.PI/60;
  if(event.key==='ArrowUp')radius=Math.min(1,radius+.04);
  if(event.key==='ArrowDown')radius=Math.max(0,radius-.04);
  const next={x:Math.sin(angle)*radius,y:-Math.cos(angle)*radius,value:location.value};
  previewColor(colorFromWheel(next.x,next.y,next.value),next);
});

document.addEventListener('keydown',event=>{
  if(page!=='lesson'||!state.active||saving||document.querySelector('.modal-overlay')||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.target.matches('input,textarea,select'))return;
  if(!state.active.feedback&&currentQuestion()?.mode==='choice'&&/^[a-d1-4]$/i.test(event.key)){event.preventDefault();const index=/^[1-4]$/.test(event.key)?Number(event.key)-1:event.key.toUpperCase().charCodeAt(0)-65;document.querySelectorAll('.choice')[index]?.click();}
  if(event.key==='Enter'&&event.target.matches('.choice')&&selected!==null){event.preventDefault();document.querySelector('#answer-form')?.requestSubmit();return;}
  if(event.key==='Enter'&&!event.target.matches('button')){event.preventDefault();if(state.active.feedback)document.querySelector('[data-action=next]')?.click();else document.querySelector('#answer-form')?.requestSubmit();}
});

async function init(){
  applyTheme(DEFAULT_ACCENT);
  try{
    if(browserMode&&!bridge)bridge=(await import('./browser-store.js')).createBrowserBridge();
    if(!bridge){app.innerHTML='<div class="recovery panel"><h1>Open Scholar Otter on your desktop.</h1><p>Launch Scholar Otter.exe from the app folder. The desktop app keeps lessons and progress available without a browser service.</p></div>';return;}
    const result=await bridge.load();if(!result.ok)throw new Error(result.error||'Your learning space could not be opened.');
    acceptLoaded(result);
    const path=await bridge.dataPath();storagePath=path.ok?path.path:'';
    render();
  }catch(error){app.innerHTML=`<div class="recovery panel"><h1>We couldn’t open your learning space.</h1><p>${escape(error.message)}</p><p>Please ${browserMode ? 'reload this page' : 'close the app'} and try again. Your saved ${browserMode ? 'browser records' : 'files'} have not been reset.</p></div>`;document.documentElement.dataset.ready='true';}
}
init();







