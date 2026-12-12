const {useEffect,useMemo,useState}=React;
const blankEvent={code:'',name:'',venue:'',category:'concert',startsAt:'',ticketPrice:'',seatsAvailable:''};
const api=async(path,opt={})=>{const response=await fetch('/api'+path,{...opt,headers:{'content-type':'application/json',...(localStorage.token?{authorization:'Bearer '+localStorage.token}:{}),...(opt.headers||{})},body:opt.body&&JSON.stringify(opt.body)});const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.error||'Request failed');return data};
const dateLabel=value=>new Date(value).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
const posterClass=event=>({
  'INDIA-LIVE-01':'poster-goa','INDIA-LIVE-02':'poster-incubyte','INDIA-LIVE-03':'poster-mumbai','INDIA-LIVE-04':'poster-delhi',
  'BENGALURU-MUN-01':'poster-mun','AI-LIVE-01':'poster-ai','INDIA-MUSIC-01':'poster-qawwali','INDIA-MUSIC-02':'poster-melody',
  'INDIA-MUSIC-03':'poster-sufi','INDIA-COMEDY-01':'poster-comedy','INDIA-LEARN-01':'poster-design'
}[event.code]||'poster');

function Auth({onLogin}){const[mode,setMode]=useState('login'),[form,setForm]=useState({}),[error,setError]=useState('');const set=(key,value)=>setForm({...form,[key]:value});const submit=async event=>{event.preventDefault();setError('');try{const data=await api('/auth/'+mode,{method:'POST',body:form});localStorage.token=data.token;localStorage.user=JSON.stringify(data.user);onLogin(data.user)}catch(error){setError(error.message)}};return <div className="max-w-md mx-auto rounded-2xl bg-[#f5f0dc] text-[#11110f] p-8 shadow-2xl"><p className="text-xs font-bold tracking-[.3em] uppercase">Join the crowd</p><h2 className="display text-5xl mt-2">{mode==='login'?'SIGN IN':'CREATE ACCOUNT'}</h2>{error&&<p className="mt-4 rounded-lg bg-[#ff4f9a] p-3 font-bold">{error}</p>}<form onSubmit={submit} className="mt-6 space-y-3">{mode==='register'&&<input required placeholder="Full name" className="focus-ring w-full rounded-lg p-3" onChange={e=>set('name',e.target.value)}/>}<input required type="email" placeholder="Email" className="focus-ring w-full rounded-lg p-3" onChange={e=>set('email',e.target.value)}/><input required minLength="8" type="password" placeholder="Password (8+ characters)" className="focus-ring w-full rounded-lg p-3" onChange={e=>set('password',e.target.value)}/>{mode==='register'&&<input placeholder="Admin code (optional)" className="focus-ring w-full rounded-lg p-3" onChange={e=>set('admin_code',e.target.value)}/>}<button className="w-full rounded-lg bg-[#11110f] py-3 font-bold text-[#d9ff38]">{mode==='login'?'ENTER BOOKMYSEAT':'CREATE ACCOUNT'}</button></form><button className="mt-5 font-bold underline" onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Need an account? Register':'Already registered? Sign in'}</button></div>}

const locations=['Ahmedabad','Bengaluru','Goa','Mumbai','Delhi','Hyderabad'];
function Filters({filters,setFilters}){const set=(key,value)=>setFilters({...filters,[key]:value});const clear=()=>setFilters({q:'',venue:'',category:'',from:'',to:'',min_price:'',max_price:''});return <div className="space-y-3"><div className="grid gap-3 md:grid-cols-8"><input className="focus-ring rounded-lg bg-[#f6f7f2] p-3 font-bold text-[#17324d] placeholder:text-[#17324d]/70 md:col-span-2" placeholder="Search events, venues, or categories" aria-label="Search events" value={filters.q} onChange={e=>set('q',e.target.value)}/><select className="focus-ring rounded-lg bg-[#f6f7f2] p-3 font-bold text-[#17324d] placeholder:text-[#17324d]/70" aria-label="Filter by location" value={filters.venue} onChange={e=>set('venue',e.target.value)}><option value="">All locations</option>{locations.map(location=><option key={location} value={location}>{location}</option>)}</select><select className="focus-ring rounded-lg bg-[#f6f7f2] p-3 font-bold text-[#17324d] placeholder:text-[#17324d]/70" aria-label="Filter by category" value={filters.category} onChange={e=>set('category',e.target.value)}><option value="">All categories</option><option value="concert">Concerts</option><option value="conference">Conferences</option><option value="sports">Sports</option><option value="theatre">Theatre</option></select><input className="focus-ring rounded-lg bg-[#f6f7f2] p-3 font-bold text-[#17324d] placeholder:text-[#17324d]/70" type="date" aria-label="Events from date" value={filters.from} onChange={e=>set('from',e.target.value)}/><input className="focus-ring rounded-lg bg-[#f6f7f2] p-3 font-bold text-[#17324d] placeholder:text-[#17324d]/70" type="date" aria-label="Events to date" value={filters.to} onChange={e=>set('to',e.target.value)}/><input className="focus-ring rounded-lg bg-[#f6f7f2] p-3 font-bold text-[#17324d] placeholder:text-[#17324d]/70" type="number" min="0" placeholder="Min ₹" aria-label="Minimum ticket price" value={filters.min_price} onChange={e=>set('min_price',e.target.value)}/><input className="focus-ring rounded-lg bg-[#f6f7f2] p-3 font-bold text-[#17324d] placeholder:text-[#17324d]/70" type="number" min="0" placeholder="Max ₹" aria-label="Maximum ticket price" value={filters.max_price} onChange={e=>set('max_price',e.target.value)}/></div><button type="button" className="text-sm font-bold text-[#d9ff38] underline" onClick={clear}>Clear all filters</button></div>}

function AdminConsole({events,onChange,notify}){const[form,setForm]=useState(blankEvent),[editing,setEditing]=useState(null),[seats,setSeats]=useState('');const update=(key,value)=>setForm({...form,[key]:value});const submit=async e=>{e.preventDefault();try{const path=editing?'/events/'+editing:'/events';await api(path,{method:editing?'PUT':'POST',body:{...form,ticketPrice:Number(form.ticketPrice),seatsAvailable:Number(form.seatsAvailable)}});notify(editing?'Event updated':'Event published');setForm(blankEvent);setEditing(null);onChange()}catch(error){notify(error.message)}};const edit=event=>{setEditing(event.id);setForm({...event,ticketPrice:event.ticketPrice,seatsAvailable:event.seatsAvailable,startsAt:event.startsAt.slice(0,16)})};const remove=async id=>{if(!confirm('Delete this event?'))return;try{await api('/events/'+id,{method:'DELETE'});notify('Event deleted');onChange()}catch(error){notify(error.message)}};const addSeats=async id=>{try{await api('/events/'+id+'/add-seats',{method:'POST',body:{seats:Number(seats)}});setSeats('');notify('Seats added');onChange()}catch(error){notify(error.message)}};return <section className="mt-16 rounded-3xl border line bg-[#1b1b18] p-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[#d9ff38] text-xs font-bold tracking-[.3em]">BACKSTAGE</p><h2 className="display text-5xl">ADMIN CONSOLE</h2></div>{editing&&<button className="text-sm underline" onClick={()=>{setEditing(null);setForm(blankEvent)}}>Cancel edit</button>}</div><form onSubmit={submit} className="mt-6 grid gap-3 md:grid-cols-4"><input required className="rounded-lg p-3" placeholder="Event code e.g. RL-2026" value={form.code} onChange={e=>update('code',e.target.value)}/><input required className="rounded-lg p-3 md:col-span-2" placeholder="Event name" value={form.name} onChange={e=>update('name',e.target.value)}/><input required className="rounded-lg p-3" placeholder="Venue" value={form.venue} onChange={e=>update('venue',e.target.value)}/><select className="rounded-lg p-3" value={form.category} onChange={e=>update('category',e.target.value)}><option>concert</option><option>conference</option><option>sports</option><option>theatre</option></select><input required className="rounded-lg p-3" type="datetime-local" value={form.startsAt} onChange={e=>update('startsAt',e.target.value)}/><input required className="rounded-lg p-3" type="number" min="0" step="0.01" placeholder="Ticket price" value={form.ticketPrice} onChange={e=>update('ticketPrice',e.target.value)}/><input required className="rounded-lg p-3" type="number" min="0" placeholder="Seats" value={form.seatsAvailable} onChange={e=>update('seatsAvailable',e.target.value)}/><button className="rounded-lg bg-[#d9ff38] p-3 font-black text-[#11110f] md:col-span-4">{editing?'SAVE EVENT':'PUBLISH EVENT'}</button></form><div className="mt-8 divide-y divide-white/10">{events.map(event=><div key={event.id} className="grid gap-3 py-4 md:grid-cols-[1fr_auto_auto_auto] md:items-center"><div><b>{event.name}</b><p className="text-sm text-white/50">{event.code} · {event.seatsAvailable} seats · ₹{event.ticketPrice}</p></div><button className="rounded-lg border border-[#d9ff38] px-3 py-2 text-[#d9ff38]" onClick={()=>edit(event)}>Edit</button><button className="rounded-lg border border-[#ff4f9a] px-3 py-2 text-[#ff4f9a]" onClick={()=>remove(event.id)}>Delete</button><div className="flex gap-2"><input className="w-24 rounded-lg p-2" type="number" min="1" placeholder="+ seats" value={seats} onChange={e=>setSeats(e.target.value)}/><button className="rounded-lg bg-[#ff7138] px-3 py-2 font-bold" onClick={()=>addSeats(event.id)}>Add</button></div></div>)}</div></section>}

function SimpleAdminConsole({events,onChange,notify}){const[form,setForm]=useState(blankEvent),[formOpen,setFormOpen]=useState(false),[search,setSearch]=useState('');const update=(key,value)=>setForm({...form,[key]:value});const reset=()=>{setForm(blankEvent);setFormOpen(false)};const submit=async event=>{event.preventDefault();try{const path=form.id?'/events/'+form.id:'/events';await api(path,{method:form.id?'PUT':'POST',body:{...form,ticketPrice:Number(form.ticketPrice),seatsAvailable:Number(form.seatsAvailable)}});notify(form.id?'Event updated':'Event published');reset();onChange()}catch(error){notify(error.message)}};const edit=event=>{setForm({...event,startsAt:event.startsAt.slice(0,16)});setFormOpen(true);window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'})};const remove=async id=>{if(!confirm('Delete this event?'))return;try{await api('/events/'+id,{method:'DELETE'});notify('Event deleted');onChange()}catch(error){notify(error.message)}};const addSeats=async event=>{const amount=window.prompt('How many seats should be added?','100');if(!amount)return;try{await api('/events/'+event.id+'/add-seats',{method:'POST',body:{seats:Number(amount)}});notify('Seats added');onChange()}catch(error){notify(error.message)}};const visible=events.filter(event=>[event.name,event.venue,event.code].join(' ').toLowerCase().includes(search.toLowerCase()));return <section className="mt-24 border-t line pt-16"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-bold tracking-[.25em] text-[#d9ff38]">FOR ADMINS</p><h2 className="display text-5xl md:text-6xl">MANAGE EVENTS</h2><p className="mt-3 max-w-xl text-white/55">Keep your event list tidy. Search an event, then choose one simple action.</p></div><button onClick={()=>{setForm(blankEvent);setFormOpen(!formOpen)}} className="rounded-lg bg-[#d9ff38] px-5 py-3 font-black text-[#11110f]">{formOpen?'Close':'＋ Add event'}</button></div>{formOpen&&<form onSubmit={submit} className="mt-8 rounded-2xl border line bg-[#1b1b18] p-5"><div className="mb-4 flex items-center justify-between"><h3 className="display text-2xl">{form.id?'Edit event':'Add an event'}</h3><button type="button" className="text-sm underline" onClick={reset}>Cancel</button></div><div className="grid gap-3 md:grid-cols-2"><input required className="rounded-lg p-3" placeholder="Event code" value={form.code} onChange={e=>update('code',e.target.value)}/><input required className="rounded-lg p-3" placeholder="Event name" value={form.name} onChange={e=>update('name',e.target.value)}/><input required className="rounded-lg p-3" placeholder="Venue" value={form.venue} onChange={e=>update('venue',e.target.value)}/><select className="rounded-lg p-3" value={form.category} onChange={e=>update('category',e.target.value)}><option>concert</option><option>conference</option><option>sports</option><option>theatre</option></select><input required className="rounded-lg p-3" type="datetime-local" value={form.startsAt} onChange={e=>update('startsAt',e.target.value)}/><input required className="rounded-lg p-3" type="number" min="0" step="0.01" placeholder="Ticket price" value={form.ticketPrice} onChange={e=>update('ticketPrice',e.target.value)}/><input required className="rounded-lg p-3" type="number" min="1" placeholder="Tickets available" value={form.seatsAvailable} onChange={e=>update('seatsAvailable',e.target.value)}/><button className="rounded-lg bg-[#d9ff38] p-3 font-black text-[#11110f]">{form.id?'Save changes':'Publish event'}</button></div></form>}<div className="mt-8 rounded-2xl border line bg-[#1b1b18] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="display text-2xl">Your events <span className="text-base text-white/45">({visible.length})</span></h3><input className="w-full rounded-lg p-3 md:w-72" placeholder="Search your events" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="mt-4 space-y-3">{visible.map(event=><div key={event.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-4"><div className="min-w-[240px] flex-1"><p className="text-xs font-bold tracking-wider text-white/45">{event.code}</p><b className="text-lg">{event.name}</b><p className="text-sm text-white/55">{event.venue} · {dateLabel(event.startsAt)}</p><p className="mt-1 text-sm text-[#d9ff38]">{event.seatsAvailable} tickets left · ₹{Number(event.ticketPrice).toFixed(2)}</p></div><div className="flex flex-wrap gap-2"><button className="rounded-lg border border-[#d9ff38] px-3 py-2 text-[#d9ff38]" onClick={()=>edit(event)}>Edit</button><button className="rounded-lg border border-[#ff7138] px-3 py-2 text-[#ff7138]" onClick={()=>addSeats(event)}>Add seats</button><button className="rounded-lg border border-[#ff4f9a] px-3 py-2 text-[#ff4f9a]" onClick={()=>remove(event.id)}>Delete</button></div></div>)}{!visible.length&&<p className="py-6 text-center text-white/50">No matching events.</p>}</div></div></section>}

const eventDetails = event => {
  if (event.name.includes('Incubyte')) return {
    about: 'A practical forum for developers, product teams, and curious builders who want to learn how strong teams turn ideas into useful software.',
    highlights: ['Engineering talks', 'Practical case studies', 'Live demonstrations', 'Open Q&A'],
    reviews: [['Aditi', 'Clear sessions, useful examples, and a welcoming atmosphere.'], ['Rohan', 'I liked that the discussions were practical instead of only theoretical.']]
  };
  if (event.name.includes('Karan Aujla')) return {
    about: 'A live Punjabi music experience with a high-energy set, crowd favourites, and a full evening of music in Goa.',
    highlights: ['Live concert set', 'Goa venue experience', 'Food and beverage zones', 'Entry for all ages'],
    reviews: [['Simran', 'The atmosphere was electric and the sound was great.'], ['Kabir', 'A memorable night with friends.']]
  };
  if (event.name.includes('Nusrat')) return {
    about: 'An evening of soulful qawwali and timeless poetry inspired by the legacy of Nusrat Fateh Ali Khan.',
    highlights: ['Qawwali performances', 'Classic compositions', 'Cultural storytelling', 'Seated venue'],
    reviews: [['Farah', 'Beautiful music and a very respectful presentation.'], ['Imran', 'The tribute felt thoughtful and immersive.']]
  };
  if (event.name.includes('Arijit')) return {
    about: 'A melodic evening celebrating the songs and live performance style associated with Arijit Singh.',
    highlights: ['Live tribute performance', 'Acoustic moments', 'Large stadium setup', 'Food and beverage zones'],
    reviews: [['Neha', 'A warm, emotional evening with great musicians.'], ['Aditya', 'The setlist made the whole crowd sing along.']]
  };
  if (event.name.includes('Samay')) return {
    about: 'A relaxed comedy weekend with sharp observations, live crowd work, and plenty of reasons to leave smiling.',
    highlights: ['Live stand-up', 'Weekend showtimes', 'Audience interaction', 'Comfortable seating'],
    reviews: [['Maya', 'Funny, quick, and easy to enjoy with friends.'], ['Vivek', 'The crowd work was the highlight of the evening.']]
  };
  if (event.category === 'sports') return {
    about: 'A live match-day experience with stadium energy, competitive action, and an atmosphere best enjoyed from the stands.',
    highlights: ['Live match action', 'Stadium seating', 'Food and beverage zones', 'Fan activities'],
    reviews: [['Arjun', 'The stadium atmosphere made the match unforgettable.'], ['Priya', 'A great day out for anyone who enjoys live sport.']]
  };
  return {
    about: 'A curated event bringing together people, ideas, and experiences in a welcoming venue.',
    highlights: ['Featured sessions', 'Live conversations', 'Community networking', 'Audience Q&A'],
    reviews: [['Ananya', 'Well organised and easy to enjoy.'], ['Dev', 'A useful and comfortable experience.']]
  };
};

const movieInfo = movie => ({
  Dhurandhar: {about:'A high-energy Hindi action story built around loyalty, conflict, and a determined lead.', details:'Action · Hindi', highlights:['Action drama','Hindi language','Cinematic experience','Preview listing'], reviews:[['Riya','The action and scale make this a strong big-screen watch.'],['Kunal','The trailer-style energy really comes through.']]},
  Chhaava: {about:'A historical drama inspired by courage, leadership, and the battles that shaped an era.', details:'Historical drama · Hindi', highlights:['Historical setting','Period drama','Hindi language','Preview listing'], reviews:[['Ananya','The period setting and performances feel powerful.'],['Siddharth','A serious, visually rich historical story.']]},
  Ramayana: {about:'An epic retelling built around family, duty, and the journey of its central characters.', details:'Epic · Hindi', highlights:['Mythological story','Large-scale world','Hindi language','Preview listing'], reviews:[['Meera','The story has a strong emotional centre.'],['Arjun','The scale and visual world are exciting.']]},
  Eethaa: {about:'A musical drama filled with emotion, culture, and the energy of a live celebration.', details:'Drama · Musical', highlights:['Musical drama','Cultural setting','Emotional story','Preview listing'], reviews:[['Nisha','The music and atmosphere are the highlights.'],['Vikram','A colourful film with a warm emotional tone.']]}
}[movie.name] || {about:'A recommended movie preview from BookMySeat.', details:movie.meta, highlights:['Feature film','Preview listing'], reviews:[['BookMySeat user','Looks like an enjoyable watch.']]});

function MovieDetails({movie,onBack}) {
  const info = movieInfo(movie);
  return <div className="mx-auto max-w-7xl px-6 py-10">
    <button onClick={onBack} className="font-bold text-[#d9ff38]">← Back to recommendations</button>
    <div className="mt-6 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
      <img src={movie.image} alt={movie.name+' thumbnail'} className="max-h-[520px] w-full rounded-3xl border line object-cover"/>
      <div className="flex flex-col justify-center">
        <p className="text-sm font-bold uppercase tracking-[.25em] text-[#ff7138]">MOVIE PREVIEW</p>
        <h1 className="display mt-3 text-5xl leading-none text-[#f5f0dc] md:text-7xl">{movie.name}</h1>
        <p className="mt-5 text-lg text-white/75">{info.details}</p>
        <p className="mt-2 text-white/50">Recommended on BookMySeat · Preview only</p>
      </div>
    </div>
    <section className="mt-14">
      <p className="text-sm font-bold uppercase tracking-[.25em] text-[#ff4f9a]">ABOUT THE MOVIE</p>
      <h2 className="display mt-2 text-4xl">What to expect</h2>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-white/70">{info.about}</p>
      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{info.highlights.map(highlight=><div key={highlight} className="rounded-xl border line bg-[#1b1b18] p-4 font-bold">{highlight}</div>)}</div>
    </section>
    <section className="mt-14 border-t line pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[.25em] text-[#ff7138]">AUDIENCE FEEDBACK</p><h2 className="display mt-2 text-4xl">Reviews</h2></div><span className="text-[#d9ff38]">★★★★☆ 4.6/5 · Demo reviews</span></div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">{info.reviews.map(([name,review])=><article key={name} className="rounded-2xl border line bg-[#1b1b18] p-6"><div className="flex items-center justify-between"><b>{name}</b><span className="text-[#d9ff38]">★★★★★</span></div><p className="mt-4 leading-7 text-white/70">“{review}”</p></article>)}</div>
    </section>
  </div>;
}

function RecommendedMovies({onSelect}) {
  const movies = [
    {name:'Dhurandhar', meta:'Action · Hindi', image:'/images/dhurandhar.png'},
    {name:'Chhaava', meta:'Historical drama · Hindi', image:'/images/chhaava.png'},
    {name:'Ramayana', meta:'Epic · Hindi', image:'/images/ramayana.png'},
    {name:'Eethaa', meta:'Drama · Musical', image:'/images/eethaa.png'}
  ];
  return <section id="movies" className="mt-20 border-t line pt-14">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-bold uppercase tracking-[.25em] text-[#ff4f9a]">MOVIES</p><h2 className="display mt-2 text-5xl">Recommended</h2></div>
      <span className="text-sm text-white/50">Preview picks · event booking remains below</span>
    </div>
    <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {movies.map(movie=><article key={movie.name} onClick={()=>onSelect(movie)} className="cursor-pointer overflow-hidden rounded-2xl border line bg-[#1b1b18]">
        <div className="relative h-48"><img src={movie.image} alt={movie.name+' thumbnail'} className="h-full w-full object-cover"/><div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#11110f]/90 to-transparent p-4"><h3 className="display text-3xl">{movie.name}</h3></div></div>
        <div className="flex items-center justify-between p-4"><span className="text-sm text-white/60">{movie.meta}</span><span className="text-xs font-bold uppercase text-[#d9ff38]">Preview</span></div>
      </article>)}
    </div>
  </section>
}


function RecommendedSports() {
  const sports = [
    {name:'Football Night', meta:'Football · Live match', image:'/images/football-match.png'},
    {name:'Hockey League', meta:'Hockey · Arena action', image:'/images/hockey-match.png'},
    {name:'Basketball Showdown', meta:'Basketball · Live game', image:'/images/basketball-match.png'},
    {name:'Mumbai Championship', meta:'Cricket · Wankhede', image:'/images/mumbai-championship.png'}
  ];
  return <section id="sports" className="mt-20 border-t line pt-14">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-bold uppercase tracking-[.25em] text-[#d9ff38]">SPORTS</p><h2 className="display mt-2 text-5xl">Recommended Sports</h2></div>
      <span className="text-sm text-white/50">Live games and match-day experiences</span>
    </div>
    <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {sports.map(game=><article key={game.name} className="overflow-hidden rounded-2xl border line bg-[#1b1b18]">
        <div className="relative h-48"><img src={game.image} alt={game.name+' thumbnail'} className="h-full w-full object-cover"/><div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#11110f]/90 to-transparent p-4"><h3 className="display text-2xl">{game.name}</h3></div></div>
        <p className="p-4 text-sm text-white/60">{game.meta}</p>
      </article>)}
    </div>
  </section>
}

function EventDetails({event,onBack,onBook}) {
  const info = eventDetails(event);
  return <div className="mx-auto max-w-7xl px-6 py-10">
    <button onClick={onBack} className="font-bold text-[#d9ff38]">← Back to events</button>
    <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_.95fr]">
      <div className={'min-h-[360px] rounded-3xl border line '+posterClass(event)}/>
      <div className="flex flex-col justify-center">
        <p className="text-sm font-bold uppercase tracking-[.25em] text-[#ff7138]">{event.category}</p>
        <h1 className="display mt-3 text-5xl leading-none text-[#f5f0dc] md:text-7xl">{event.name}</h1>
        <p className="mt-5 text-lg text-white/75">{event.venue}</p>
        <p className="mt-2 text-[#d9ff38]">{dateLabel(event.startsAt)}</p>
        <div className="mt-7 flex flex-wrap items-center gap-5 border-y line py-5">
          <div><b className="text-2xl">₹{Number(event.ticketPrice).toFixed(2)}</b><span className="ml-2 text-white/50">per ticket</span></div>
          <div className="text-white/65">{event.seatsAvailable} seats available</div>
        </div>
        <button disabled={!event.seatsAvailable||new Date(event.startsAt)<=new Date()} onClick={()=>onBook(event)} className="mt-7 w-full rounded-xl bg-[#d9ff38] px-5 py-4 text-lg font-black text-[#11110f] disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/40">{new Date(event.startsAt)<=new Date()?'Event started':'Book tickets'}</button>
      </div>
    </div>
    <section className="mt-14 grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
      <div>
        <p className="text-sm font-bold uppercase tracking-[.25em] text-[#ff4f9a]">ABOUT THE EVENT</p>
        <h2 className="display mt-2 text-4xl">What to expect</h2>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-white/70">{info.about}</p>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">{info.highlights.map(highlight=><div key={highlight} className="rounded-xl border line bg-[#1b1b18] p-4 font-bold">{highlight}</div>)}</div>
      </div>
      <div className="rounded-2xl border line bg-[#1b1b18] p-6">
        <p className="text-sm font-bold uppercase tracking-[.25em] text-[#d9ff38]">QUICK INFO</p>
        <p className="mt-4 text-white/70">Event code <b className="ml-2 text-white">{event.code}</b></p>
        <p className="mt-2 text-white/70">Tickets left <b className="ml-2 text-white">{event.seatsAvailable}</b></p>
        <p className="mt-2 text-white/70">Cancel before the event starts</p>
      </div>
    </section>
    <section className="mt-14 border-t line pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[.25em] text-[#ff7138]">ATTENDEE FEEDBACK</p><h2 className="display mt-2 text-4xl">Reviews</h2></div><span className="text-[#d9ff38]">★★★★☆ 4.7/5 · Demo reviews</span></div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">{info.reviews.map(([name,review])=><article key={name} className="rounded-2xl border line bg-[#1b1b18] p-6"><div className="flex items-center justify-between"><b>{name}</b><span className="text-[#d9ff38]">★★★★★</span></div><p className="mt-4 leading-7 text-white/70">“{review}”</p></article>)}</div>
    </section>
  </div>;
}

function EventCarousel({events}) {
  const [active, setActive] = useState(0);
  const slides = events.slice(0, 5);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => {
      setActive(current => (current + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [events.length]);

  if (!slides.length) return null;
  const event = slides[active % slides.length];

  return <section className="mt-8 overflow-hidden rounded-3xl border line bg-[#1b1b18]">
    <div className={'relative min-h-[280px] '+posterClass(event)}>
      <div className="absolute inset-0 bg-gradient-to-r from-[#11110f]/90 via-[#11110f]/55 to-transparent"/>
      <div className="relative flex min-h-[280px] flex-col justify-between p-7 md:p-10">
        <div className="flex items-center justify-between gap-4">
          <span className="rounded-full bg-[#d9ff38] px-3 py-1 text-xs font-black uppercase text-[#11110f]">Featured event</span>
          <span className="text-sm text-white/60">Auto-slides every 5 seconds</span>
        </div>
        <div className="max-w-xl">
          <p className="text-sm font-bold tracking-[.25em] text-[#d9ff38]">{event.category}</p>
          <h3 className="display mt-3 text-5xl leading-none text-[#f5f0dc] md:text-7xl">{event.name}</h3>
          <p className="mt-4 text-white/70">{event.venue} · {dateLabel(event.startsAt)}</p>
          <a href="#event-list" className="mt-6 inline-block rounded-lg bg-[#f5f0dc] px-4 py-2 font-black text-[#11110f]">See event</a>
        </div>
        <div className="flex gap-2">
          {slides.map((slide, index) => <button key={slide.id} aria-label={'Show '+slide.name} onClick={() => setActive(index)} className={'h-2 rounded-full transition-all '+(index===active?'w-10 bg-[#d9ff38]':'w-2 bg-white/40')}/>)}
        </div>
      </div>
    </div>
  </section>
}

function EventSection({id,eyebrow,title,events,onSelect,onBook}) {
  return <section id={id} className="mt-16">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-bold uppercase tracking-[.25em] text-[#ff7138]">{eyebrow}</p><h2 className="display mt-2 text-5xl">{title}</h2></div>
      <span className="text-sm text-white/50">{events.length} available</span>
    </div>
    {events.length?<div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{events.map((event,index)=><article key={event.id} onClick={()=>onSelect(event)} className="group cursor-pointer overflow-hidden rounded-xl border line bg-[#1b1b18] shadow-lg shadow-black/10">
      <div className={'relative h-40 '+posterClass(event)}><div className="absolute inset-0 p-5"><span className="rounded-full bg-[#11110f] px-3 py-1 text-xs font-bold uppercase">{event.category}</span><span className="absolute bottom-5 right-5 display text-6xl text-white/80">{String(index+1).padStart(2,'0')}</span></div></div>
      <div className="p-5"><div className="flex justify-between gap-3"><h3 className="display text-3xl leading-none">{event.name}</h3><span className="text-xs text-white/40">{event.code}</span></div><p className="mt-3 text-white/60">{event.venue}</p><p className="mt-2 text-sm text-[#d9ff38]">{dateLabel(event.startsAt)}</p><div className="mt-6 flex items-end justify-between border-t line pt-4"><div><b className="text-xl">₹{Number(event.ticketPrice).toFixed(2)}</b><small className="block text-white/40">{event.seatsAvailable} seats left</small></div><button disabled={!event.seatsAvailable||new Date(event.startsAt)<=new Date()} onClick={click=>{click.stopPropagation();onBook(event)}} className="rounded-lg bg-[#d9ff38] px-4 py-2 font-black text-[#11110f] disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/40">{new Date(event.startsAt)<=new Date()?'Started':'Book now'}</button></div></div>
    </article>)}</div>:<div className="mt-7 border line py-12 text-center text-white/50">No recommendations in this section yet.</div>}
  </section>
}

function App(){const[user,setUser]=useState(JSON.parse(localStorage.user||'null')), [events,setEvents]=useState([]),[selectedEvent,setSelectedEvent]=useState(null),[selectedMovie,setSelectedMovie]=useState(null),[bookings,setBookings]=useState([]),[filters,setFilters]=useState({q:'',venue:'',category:'',from:'',to:'',min_price:'',max_price:''}),[notice,setNotice]=useState('');const load=()=>{const query=new URLSearchParams(Object.entries(filters).filter(([,value])=>value));return api('/events/search?'+query).then(data=>{setEvents(data.events);setNotice('')}).catch(error=>setNotice(error.message))};useEffect(()=>{if(user){load()}else{setEvents([]);setNotice('')}},[filters,user]);useEffect(()=>{if(user)api('/bookings/me').then(data=>setBookings(data.bookings)).catch(()=>{})},[user]);const logout=()=>{localStorage.clear();setUser(null);setBookings([])};const bookEvent=event=>{const tickets=prompt('Number of tickets','1');if(tickets)api('/events/'+event.id+'/book',{method:'POST',body:{tickets:Number(tickets)}}).then(()=>{setNotice('Booking confirmed');load();api('/bookings/me').then(data=>setBookings(data.bookings))}).catch(error=>setNotice(error.message))};const educationalEvents=events.filter(event=>event.category==='conference');const recommendedEvents=events.filter(event=>!['conference','sports'].includes(event.category));return <div className="noise min-h-screen"><header className="border-b border-[#17324d]/10 bg-[#f4f6f5] text-[#17324d]"><nav className="mx-auto flex max-w-7xl justify-between px-6 py-6"><div className="flex items-center gap-3"><img className="h-9 w-20 object-contain" src="/images/bookmyseat-ticket.svg" alt="BookMySeat ticket"/><span className="brand-word text-2xl">BOOKMYSEAT</span></div><div className="hidden items-center gap-6 text-sm font-semibold text-[#17324d]/80 md:flex"><a className="transition hover:text-white" href="#movies">Movies</a><a className="transition hover:text-white" href="#event-list">Events</a><a className="transition hover:text-white" href="#event-list">Plays</a><a className="transition hover:text-white" href="#sports">Sports</a></div>{user&&<div className="flex items-center gap-5 text-sm"><span className="hidden text-[#17324d]/65 sm:inline">{user.name} · {user.role}</span><button className="underline" onClick={logout}>Sign out</button></div>}</nav><div className="mx-auto max-w-7xl px-6 pb-8 pt-6 md:pb-10 md:pt-8"><EventCarousel events={events}/></div></header><main id="explore" className="mx-auto max-w-7xl px-6 py-16">{notice&&<div className="mb-6 rounded-lg border border-[#d9ff38] bg-[#d9ff38] p-4 font-bold text-[#11110f]">{notice}</div>}{!user?<Auth onLogin={setUser}/>:<>{selectedEvent?<EventDetails event={selectedEvent} onBack={()=>setSelectedEvent(null)} onBook={bookEvent}/>:selectedMovie?<MovieDetails movie={selectedMovie} onBack={()=>setSelectedMovie(null)}/>:<><div className="mb-6">
  <p className="text-sm font-bold tracking-[.25em] text-[#ff7138]">DISCOVER</p>
  <h2 className="display mt-2 text-5xl md:text-6xl">Find your next experience</h2>
</div><Filters filters={filters} setFilters={setFilters}/><EventSection id="education" eyebrow="LEARNING & EDUCATION" title="Recommended Educational Events" events={educationalEvents} onSelect={setSelectedEvent} onBook={bookEvent}/><RecommendedMovies onSelect={setSelectedMovie}/><RecommendedSports/><EventSection id="event-list" eyebrow="LIVE EXPERIENCES" title="Recommended Events" events={recommendedEvents} onSelect={setSelectedEvent} onBook={bookEvent}/><section className="mt-24 border-t line pt-16"><p className="text-sm font-bold tracking-[.25em] text-[#ff4f9a]">YOUR PASSES</p><h2 className="display text-6xl">MY BOOKINGS</h2><div className="mt-5 space-y-3">{bookings.length?bookings.map(booking=><div key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border line bg-[#1b1b18] p-5"><div><b className="text-lg">{booking.name}</b><p className="text-sm text-white/50">{booking.tickets} ticket(s) · ₹{Number(booking.totalPrice).toFixed(2)} · {booking.status}</p></div>{booking.status==='confirmed'&&<button className="font-bold text-[#ff4f9a] underline" onClick={()=>api('/bookings/'+booking.id+'/cancel',{method:'POST'}).then(()=>{setNotice('Booking cancelled');load();api('/bookings/me').then(data=>setBookings(data.bookings))}).catch(error=>setNotice(error.message))}>Cancel</button>}</div>):<p className="text-white/50">Your passes will show here after your first booking.</p>}</div></section>{user.role==='admin'&&<SimpleAdminConsole events={events} onChange={load} notify={setNotice}/>}</>}</>}</main><footer className="mx-auto max-w-7xl border-t line px-6 py-8 text-sm text-white/40">BOOKMYSEAT // EVENT TICKET BOOKING · Built for the Event Ticket Booking kata</footer></div>}
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
