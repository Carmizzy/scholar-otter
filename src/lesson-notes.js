const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escapePattern=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

// A marker is an authored interpretive annotation, never an automatic claim
// that an arbitrary name or passage must be a reference to Christ.
export function annotateLessonText(value, connection) {
  const source=String(value??'');
  const markers=[...new Set(connection?.markers||[])].filter(m=>typeof m==='string'&&m.length).sort((a,b)=>b.length-a.length);
  if(!markers.length)return escape(source);
  const pattern=new RegExp(`(?<![\\p{L}\\p{N}])(?:${markers.map(escapePattern).join('|')})(?![\\p{L}\\p{N}])`,'giu');
  let html='';let start=0;
  for(const match of source.matchAll(pattern)){
    html+=escape(source.slice(start,match.index))+escape(match[0])+'<button type="button" class="christ-marker" data-action="christ-note" aria-label="See the connection to Christ" title="Connection to Christ">★</button>';
    start=match.index+match[0].length;
  }
  return html+escape(source.slice(start));
}
