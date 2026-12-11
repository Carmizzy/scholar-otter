import { icon } from './art.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,'');
export const reader={data:null,book:0,chapter:1,verse:null,query:'',results:[],matchCount:0,loading:false,error:''};

export async function loadReader(){
  if(reader.data||reader.loading)return;
  reader.loading=true;reader.error='';
  try{
    const module=await import('../assets/bible/kjv.json',{with:{type:'json'}});
    if(!Array.isArray(module.default.books)||!module.default.books.length)throw new Error('The local Bible text could not be read.');
    reader.data=module.default;
  }catch(error){reader.error=`The local Bible reader could not open: ${error.message}`;}
  finally{reader.loading=false;}
}

export function setBook(id){
  const index=reader.data?.books.findIndex(b=>b.id===id);
  if(index===undefined||index<0)return;
  reader.book=index;reader.chapter=1;reader.verse=null;reader.query='';reader.results=[];
}
export function setChapter(number){
  const book=reader.data?.books[reader.book];
  if(book&&Number.isInteger(Number(number))&&Number(number)>=1&&Number(number)<=book.chapters.length){reader.chapter=Number(number);reader.verse=null;reader.query='';reader.results=[];}
}
export function moveChapter(delta){
  const book=reader.data?.books[reader.book];if(!book)return;
  const next=reader.chapter+delta;
  if(next<1&&reader.book>0){reader.book--;reader.chapter=reader.data.books[reader.book].chapters.length;}
  else if(next>book.chapters.length&&reader.book<reader.data.books.length-1){reader.book++;reader.chapter=1;}
  else if(next>=1&&next<=book.chapters.length)reader.chapter=next;
  reader.verse=null;reader.query='';reader.results=[];
}
export function openPassage(reference){
  const match=String(reference).match(/^\s*([1-3]?\s*[A-Za-z]+(?:\s+[A-Za-z]+)*?)\s+(\d+)(?::(\d+))?/);
  if(!match||!reader.data)return false;
  const name=clean(match[1]);
  const index=reader.data.books.findIndex(b=>clean(b.name)===name||clean(b.id)===name);
  if(index<0)return false;
  reader.book=index;reader.chapter=1;setChapter(Number(match[2]));reader.verse=match[3]?Number(match[3]):null;
  return true;
}
export function searchReader(query){
  reader.query=String(query).trim().slice(0,100);reader.results=[];reader.matchCount=0;
  if(reader.query.length<2||!reader.data)return;
  const needle=reader.query.toLowerCase();
  for(const book of reader.data.books)for(const chapter of book.chapters)for(const verse of chapter.verses||[]){
    if(verse.text.toLowerCase().includes(needle)){
      reader.matchCount++;
      if(reader.results.length<80)reader.results.push({book:book.id,name:book.name,chapter:chapter.number,verse:verse.number,text:verse.text});
    }
  }
}

export function renderReader(){
  if(reader.error)return `<section class="panel"><h1>The Bible reader needs attention.</h1><p>${escape(reader.error)}</p><p>The rest of your learning and progress is available.</p></section>`;
  if(!reader.data)return '<div class="panel"><h2>Opening your Bible…</h2><p>Loading the text stored with the app.</p></div>';
  const books=reader.data.books;const book=books[reader.book];const chapter=book.chapters[reader.chapter-1];
  return `<div class="reader-heading"><div><div class="eyebrow muted">YOUR OFFLINE BIBLE</div><h1>Read. Reflect. Return.</h1><p>King James Version · Supplied edition</p></div><span class="pill">${icon('book')} KJV</span></div>
    <section class="reader-controls panel"><div class="reader-selects"><div class="field"><label for="reader-book">Book</label><select id="reader-book">${books.map((b,i)=>`<option value="${escape(b.id)}" ${i===reader.book?'selected':''}>${escape(b.name)}</option>`).join('')}</select></div><div class="field"><label for="reader-chapter">Chapter</label><select id="reader-chapter">${book.chapters.map(c=>`<option value="${c.number}" ${c.number===reader.chapter?'selected':''}>${c.number}</option>`).join('')}</select></div></div><form id="reader-search" class="reader-search"><label for="bible-query">Find a word or phrase in the KJV</label><div class="flex"><input id="bible-query" name="query" minlength="2" maxlength="100" value="${escape(reader.query)}" placeholder="e.g. love thy neighbour" required><button type="submit" class="button secondary">Find</button></div></form></section>
    ${reader.query?renderSearch():`<article class="reading-page"><div class="reading-title"><div class="eyebrow muted">KING JAMES VERSION</div><h2>${escape(book.name)} <span>${chapter.number}</span></h2></div><div class="verses">${chapter.verses?.map(v=>`${(chapter.headings||[]).filter(h=>h.beforeVerse===v.number).map(h=>`<p class="verse-heading">${escape(h.text)}</p>`).join('')}<p id="verse-${v.number}" class="verse ${v.number===reader.verse?'selected-verse':''}"><sup>${v.number}</sup>${escape(v.text)}</p>`).join('')||`<p>${escape(chapter.text)}</p>`}</div><div class="reading-navigation"><button class="button secondary" data-action="reader-prev" ${reader.book===0&&reader.chapter===1?'disabled':''}>${icon('back')} Previous chapter</button><span>${escape(book.name)} ${chapter.number}</span><button class="button secondary" data-action="reader-next" ${reader.book===books.length-1&&reader.chapter===book.chapters.length?'disabled':''}>Next chapter ${icon('arrow')}</button></div></article>`}
    <p class="reader-footnote">The reader displays KJV text from your supplied PDF. Priest’s study notes separately label NRSVue, RSV–2CE, and Jerusalem Bible readings; those notes don’t replace or silently alter this text.</p>`;
}
function renderSearch(){
  return `<section class="reader-results panel"><div class="flex between"><h2>${reader.matchCount} matching ${reader.matchCount===1?'verse':'verses'}</h2><button type="button" class="button text" data-action="reader-clear">Back to reading</button></div><p class="small muted">${reader.matchCount>80?'Showing the first 80 results. Use a more specific phrase to narrow the search.':'Exact phrase search, ignoring capitalization.'}</p>${reader.results.map(result=>`<button class="verse-result" data-action="reader-result" data-book="${escape(result.book)}" data-chapter="${result.chapter}" data-verse="${result.verse}"><strong>${escape(result.name)} ${result.chapter}:${result.verse}</strong><span>${escape(result.text)}</span>${icon('arrow')}</button>`).join('')}${!reader.matchCount?'<div class="empty-state">Try a shorter phrase or a different spelling. KJV uses some older English forms.</div>':''}</section>`;
}
