import React, { useEffect, useRef, useState } from 'react';
import { performanceCategories, profile } from './profile.js';

// Viva la Vida — David Garrett
const backgroundMusic = 'viva-la-vida-100-422.m4a';

const events = [
  { title: 'Casamentos', bookingType: 'Casamento', image: 'casamento.webp', description: 'Violino na entrada do casal e nos momentos da cerimônia.' },
  { title: 'Recepções', bookingType: 'Jantar ou recepção', image: 'recepcao.webp', description: 'Música ao vivo para a chegada dos convidados, o jantar e o brinde.' },
  { title: 'Eventos corporativos', bookingType: 'Evento corporativo', image: 'corporativo.webp', description: 'Repertório instrumental para coquetéis, lançamentos e confraternizações.' },
  { title: 'Restaurantes', bookingType: 'Restaurante', image: 'evento-restaurante.jpg', description: 'Violino ao vivo para acompanhar o jantar e criar ambiente.' },
  { title: 'Funerais e homenagens', bookingType: 'Funeral ou homenagem', image: 'evento-homenagem.jpg', description: 'Música de despedida com discrição e respeito, conforme a escolha da família.' },
  { title: 'Noivados e pedidos', bookingType: 'Noivado ou pedido de casamento', image: 'apresentacao-cerimonia.webp', description: 'A música do casal para acompanhar o pedido ou o brinde.' },
  { title: 'Bodas e aniversários', bookingType: 'Bodas ou aniversário', image: 'apresentacao-jantar.webp', description: 'Músicas escolhidas para marcar a celebração e receber os convidados.' },
  { title: 'Formaturas', bookingType: 'Formatura', image: 'apresentacao-gala.webp', description: 'Violino na recepção, no jantar ou nos momentos de homenagem.' },
  { title: 'Batizados', bookingType: 'Batizado', image: 'evento-batizado.jpg', description: 'Repertório delicado para a cerimônia ou a recepção da família.' },
  { title: 'Galas e premiações', bookingType: 'Gala ou premiação', image: 'apresentacao-gala.webp', description: 'Apresentação no palco ou música para a abertura e a recepção.' },
];

function EventCard({ title, image, description, duplicate, onSelect }) {
  return (
    <article className="event-card" aria-hidden={duplicate || undefined}>
      <img src={media(image)} alt="" width="768" height="432" loading="lazy" />
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      {onSelect && <button type="button" className="event-card-select"
        aria-label={'Solicitar orçamento para ' + title} onClick={onSelect} />}
    </article>
  );
}

function EventsCarousel({ onSelectEvent }) {
  const trackRef = useRef(null);
  const eventsDialog = useRef(null);
  const resumeTimer = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setPlaying(!preference.matches);
    syncPreference();
    preference.addEventListener('change', syncPreference);
    return () => {
      preference.removeEventListener('change', syncPreference);
      window.clearTimeout(resumeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const track = trackRef.current;
    let frame;
    let lastTime;
    let position = track.scrollLeft;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(track);

    function advance(time) {
      if (visible && lastTime !== undefined && !eventsDialog.current.open && !track.matches(':hover, :focus-within')) {
        const cycle = track.children[events.length].offsetLeft - track.children[0].offsetLeft;
        if (cycle > 0) {
          position = (position + Math.min(time - lastTime, 50) * 0.028) % cycle;
          track.scrollLeft = position;
        }
      }
      lastTime = time;
      frame = window.requestAnimationFrame(advance);
    }
    frame = window.requestAnimationFrame(advance);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [playing]);

  function pauseWhileBrowsing() {
    setPlaying(false);
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => {
      setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, 5000);
  }

  function move(direction) {
    pauseWhileBrowsing();
    const track = trackRef.current;
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    const cycle = track.children[events.length].offsetLeft - track.children[0].offsetLeft;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';

    if (direction < 0 && track.scrollLeft < step) track.scrollLeft += cycle;
    if (direction > 0 && track.scrollLeft >= cycle) track.scrollLeft -= cycle;
    track.scrollBy({ left: direction * step, behavior });
  }

  return (
    <section id="eventos" data-reveal="right" className="events" aria-labelledby="eventos-title">
      <div className="section-heading">
        <h2 id="eventos-title">Violino para eventos</h2>
        <button type="button" className="event-options-button" aria-label="Ver todos os tipos de evento"
          aria-haspopup="dialog" onClick={() => eventsDialog.current.showModal()}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.6" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
        </button>
      </div>
      <div className="event-track" ref={trackRef} tabIndex={0} role="region" aria-label="Tipos de evento"
        onTouchStart={pauseWhileBrowsing}
        onTouchEnd={pauseWhileBrowsing}
        onWheel={pauseWhileBrowsing}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          move(event.key === 'ArrowRight' ? 1 : -1);
        }}>
        {[...events, ...events].map((event, index) => (
          <EventCard key={index} {...event} duplicate={index >= events.length} />
        ))}
      </div>
      <dialog ref={eventsDialog} className="sample-dialog event-options-dialog"
        aria-labelledby="event-options-title" onClick={closeOnBackdrop}>
        <div className="event-options-heading">
          <h2 id="event-options-title">Tipos de evento</h2>
          <form method="dialog">
            <button className="sample-button dialog-close" aria-label="Fechar">×</button>
          </form>
        </div>
        <div className="event-options-grid">
          {events.map((event) => (
            <EventCard key={event.title} {...event} onSelect={() => {
              eventsDialog.current.close();
              onSelectEvent(event.bookingType);
            }} />
          ))}
        </div>
      </dialog>
    </section>
  );
}

const galleryExamples = events.slice(0, 3).map(({ image, title }) => ({ image, alt: title }));

const questions = [
  { question: 'O que preciso informar para pedir um orçamento?', answer: 'Informe a data, a cidade, o local, o tipo de evento e o horário previsto. Se souber, inclua a duração desejada.' },
  { question: 'Posso sugerir músicas para o evento?', answer: 'Inclua as músicas que você gostaria de ouvir no pedido de orçamento. Assim fica mais fácil alinhar o repertório para cada momento.' },
  { question: 'O que informar sobre a estrutura do local?', answer: 'Diga se o evento será em um espaço aberto ou fechado e se o local já oferece equipamento de som.' },
];

const media = (file) => import.meta.env.BASE_URL + file;

function closeOnBackdrop(event) {
  const dialog = event.currentTarget;
  if (event.target !== dialog) return;

  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
    dialog.close();
  }
}

function VideoDialog({ title, video, poster }) {
  return (
    <dialog className="sample-dialog video-dialog" aria-label={title} onClick={closeOnBackdrop}
      onClose={(event) => {
        const player = event.currentTarget.querySelector('video');
        player.pause();
        player.currentTime = 0;
      }}>
      <form method="dialog"><button className="sample-button dialog-close" aria-label="Fechar">×</button></form>
      <video controls playsInline preload="none" poster={poster && media(poster)} aria-label={title} src={media(video)}>
        <a href={media(video)}>Abrir vídeo</a>
      </video>
    </dialog>
  );
}

function openVideoDialog(event) {
  const dialog = event.currentTarget.nextElementSibling;
  dialog.showModal();
  dialog.querySelector('video').play().catch(() => {});
}

function StoryPhotoPage({ photos }) {
  const pageRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= 0.2);
    }, { threshold: 0.2 });
    observer.observe(pageRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <figure ref={pageRef} className="story-photo-page" aria-label="Fotos da trajetória" data-in-view={inView}>
      {photos.map(({ image, alt, position }) => (
        <div className="story-photo" key={image}>
          <img src={media(image)} alt={alt} loading="lazy" style={{ objectPosition: position }} />
        </div>
      ))}
    </figure>
  );
}

function PerformanceCard({ title, video, poster, posterPosition, direction }) {
  return (
    <article className="video-card" data-reveal={direction}>
      {video ? (
        <>
          <button type="button" className="media-preview" aria-label={'Ver vídeo: ' + title}
            onClick={openVideoDialog}>
            {poster && <img src={media(poster)} alt="" loading="lazy" style={{ objectPosition: posterPosition }} />}
            <span className="video-play-icon" aria-hidden="true" />
          </button>
          <VideoDialog title={title} video={video} poster={poster} />
        </>
      ) : (
        <div className="media-preview video-placeholder">
          <img src={media(poster)} alt="" loading="lazy" />
          <span className="media-overlay">Vídeo em breve</span>
        </div>
      )}
      <div>
        <h4>{title}</h4>
      </div>
    </article>
  );
}

const eventOptions = [...new Set([
  'Casamento', 'Noivado', 'Pedido de casamento', 'Bodas', 'Aniversário',
  'Festa de 15 anos', 'Formatura', 'Batizado', 'Jantar ou recepção',
  'Coquetel corporativo', 'Confraternização', 'Inauguração ou lançamento',
  'Gala ou premiação', 'Restaurante', 'Funeral ou homenagem',
  ...events.map(({ bookingType }) => bookingType),
  'Outro evento',
])];

const momentOptions = [
  'A definir', 'Cerimônia', 'Entrada do casal', 'Recepção dos convidados',
  'Jantar ou coquetel', 'Brinde ou homenagem', 'Abertura do evento',
  'Apresentação no palco', 'Mais de um momento',
];

const socialPaths = {
  Instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.25-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z',
  YouTube: 'M23 7.1a3 3 0 0 0-2.1-2.2C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12c0 1.7.2 3.3.5 4.9a3 3 0 0 0 2.1 2.2c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.2 31 31 0 0 0 .5-4.9c0-1.7-.2-3.3-.5-4.9ZM9.7 15.4V8.6l6 3.4-6 3.4Z',
  TikTok: 'M16.6 2c.3 2.6 1.8 4 4.4 4.2V10a8.7 8.7 0 0 1-4.4-1.4v6.9a6.5 6.5 0 1 1-6.5-6.5c.4 0 .8 0 1.2.1V13a2.8 2.8 0 1 0 1.5 2.5V2Z',
};

function SocialIcon({ label }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d={socialPaths[label]} />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.47-2.4-1.49-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.25-.58-.5-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.09 4.5.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35M12.04 2a9.92 9.92 0 0 0-8.59 14.88L2 22l5.27-1.38A9.94 9.94 0 1 0 12.04 2m0 18.2c-1.48 0-2.93-.4-4.2-1.16l-.3-.18-3.12.82.83-3.04-.2-.31a8.25 8.25 0 1 1 6.99 3.87"/>
    </svg>
  );
}

function openWhatsApp(event) {
  event.preventDefault();
  const form = event.currentTarget;
  for (const name of ['name', 'city']) {
    const field = form.elements.namedItem(name);
    field.value = field.value.trim();
  }
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const date = String(data.get('date')).split('-').reverse().join('/');
  const details = String(data.get('details')).trim();
  const message = [
    'Olá, Assuero! Gostaria de solicitar um orçamento de violino ao vivo.',
    '',
    'Nome: ' + String(data.get('name')).trim(),
    'Tipo de evento: ' + data.get('event'),
    'Data: ' + date,
    'Cidade: ' + String(data.get('city')).trim(),
    'Horário: ' + (data.get('time') || 'A definir'),
    'Local: ' + (String(data.get('venue')).trim() || 'A definir'),
    'Momento da apresentação: ' + data.get('moment'),
    ...(details ? ['Observações: ' + details] : []),
  ].join('\n');

  window.location.assign('https://wa.me/' + profile.whatsapp + '?text=' + encodeURIComponent(message));
}

function BookingDialog({ dialogRef }) {
  return (
    <dialog className="sample-dialog booking-dialog" onClick={closeOnBackdrop} ref={dialogRef} aria-labelledby="booking-title">
      <form className="dialog-close" method="dialog">
        <button className="sample-button" aria-label="Fechar formulário">Fechar ×</button>
      </form>
      <h2 id="booking-title">Solicitar orçamento</h2>
      <p>Preencha os dados para abrir uma mensagem pronta no WhatsApp.</p>
      <form className="booking-form" onSubmit={openWhatsApp}>
        <label>Seu nome <input name="name" autoComplete="name" placeholder="Ex.: Maria Silva" maxLength={100} required /></label>
        <label>Tipo de evento
          <select name="event" required defaultValue="">
            <option value="" disabled>Selecione um tipo</option>
            {eventOptions.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label>Data do evento <input type="date" name="date" required /></label>
        <label>Cidade <input name="city" autoComplete="address-level2" placeholder="Ex.: Recife, PE" maxLength={100} required /></label>
        <label>Horário (opcional) <input type="time" name="time" /></label>
        <label>Local (opcional) <input name="venue" placeholder="Ex.: nome do salão ou igreja" maxLength={150} /></label>
        <label className="form-wide">Momento da apresentação
          <select name="moment" defaultValue="A definir">
            {momentOptions.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label className="form-wide">Observações (opcional) <textarea name="details" rows="3" placeholder="Ex.: músicas desejadas ou duração da apresentação" maxLength={500} /></label>
        <button className="button form-wide" type="submit">Abrir no WhatsApp <span aria-hidden="true">↗</span></button>
      </form>
    </dialog>
  );
}

export function App() {
  const { name, city, bio, performances, resumeUrl, whatsapp, email } = profile;
  const bookingDialog = useRef(null);
  const galleryDialog = useRef(null);
  const [galleryIndex, setGalleryIndex] = useState(0);

  function moveGallery(direction) {
    setGalleryIndex((index) => (index + direction + gallery.length) % gallery.length);
  }
  const mainRef = useRef(null);
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [presentationsOpen, setPresentationsOpen] = useState(true);
  const [openVideoGroups, setOpenVideoGroups] = useState({});
  const musicRef = useRef(null);
  const [musicPlaying, setMusicPlaying] = useState(false);

  useEffect(() => {
    const music = musicRef.current;
    music.volume = 0.2;

    function clearStartupListeners() {
      document.removeEventListener('click', startOnInteraction, true);
      document.removeEventListener('keydown', startOnInteraction, true);
      music.removeEventListener('playing', clearStartupListeners);
    }

    function startOnInteraction(event) {
      if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
      clearStartupListeners();
      if (event.target instanceof Element && event.target.closest('.floating-music')) return;
      music.play().catch(() => {});
    }

    document.addEventListener('click', startOnInteraction, true);
    document.addEventListener('keydown', startOnInteraction, true);
    music.addEventListener('playing', clearStartupListeners);
    music.play().catch(() => {});
    return clearStartupListeners;
  }, []);

  function toggleMusic() {
    const music = musicRef.current;
    if (music.paused) music.play().catch(() => {});
    else music.pause();
  }

  useEffect(() => {
    const header = headerRef.current;
    const rootStyle = document.documentElement.style;
    const updateHeaderHeight = () => rootStyle.setProperty('--header-height', header.offsetHeight + 'px');
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      rootStyle.removeProperty('--header-height');
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-revealed', '');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -6% 0px' });

    for (const section of mainRef.current.querySelectorAll('[data-reveal]')) {
      observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);
  const showBooking = () => bookingDialog.current.showModal();
  const bookEvent = (eventType) => {
    const form = bookingDialog.current.querySelector('.booking-form');
    form.elements.event.value = eventType;
    showBooking();
    form.elements.namedItem('name').focus();
  };
  const gallery = profile.gallery.length ? profile.gallery : galleryExamples;
  const galleryPhoto = gallery[galleryIndex];
  const questionsLink = 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent('Olá, Assuero! Tenho uma dúvida sobre violino ao vivo para eventos.');

  return (
    <>
      <header className="header" ref={headerRef} onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false);
          menuButtonRef.current.focus();
        }
      }}>
        <a className="wordmark header-brand" href="#inicio" aria-label={name + ' — início'} onClick={() => setMenuOpen(false)}>
          <img src={media('assuero-logo.png')} alt="" width="40" height="40" />
          <span className="brand-type" aria-hidden="true">
            {Array.from('ssuero', (letter, index) => (
              <span key={index} style={{ '--letter-delay': (220 + index * 110) + 'ms' }}>{letter}</span>
            ))}
          </span>
        </a>
        <button ref={menuButtonRef} className="menu-toggle" type="button"
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(!menuOpen)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={menuOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
        <nav id="main-nav" aria-label="Navegação principal" data-open={menuOpen}
          onClick={(event) => { if (event.target.closest('a')) setMenuOpen(false); }}>
          <a href="#eventos">Eventos</a>
          <a href="#gravacoes">Vídeo</a>
          <a href="#historia">Minha história</a>
          <a href="#galeria">Galeria</a>
          {profile.testimonials.length > 0 && <a href="#depoimentos">Depoimentos</a>}
          <a href="#duvidas">Dúvidas</a>
          <a href="#gravacoes">Apresentações</a>
        </nav>
        <button className="nav-booking" type="button" onClick={() => {
          setMenuOpen(false);
          showBooking();
        }}>Pedir orçamento <span aria-hidden="true">↗</span></button>
      </header>
      <main id="inicio" ref={mainRef}
        onPlayCapture={(event) => {
          if (event.target.tagName === 'VIDEO') musicRef.current.pause();
        }}>
        <audio ref={musicRef} hidden autoPlay loop preload="none" src={media(backgroundMusic)}
          onPlaying={() => setMusicPlaying(true)} onPause={() => setMusicPlaying(false)} />
        <section className={profile.heroPhoto ? 'hero hero-portrait' : 'hero'} aria-labelledby="artist">
          <div className="hero-visual">
            <img src={media(profile.heroPhoto || 'capa.webp')} alt={profile.heroPhoto ? name + ' tocando violino' : ''} fetchPriority="high" />
          </div>
          <div className="hero-content" data-reveal="left">
            <p className="eyebrow">{name} · Violinista para eventos{city && ' · ' + city}</p>
            <h1 id="artist">Violino ao vivo<br />para eventos</h1>
            <p className="hero-description">Casamentos, recepções e eventos corporativos{city ? ' em ' + city : ''}.</p>
            <div className="hero-actions">
              <button className="button" type="button" onClick={showBooking}>Solicitar orçamento <span aria-hidden="true">↗</span></button>
              <a className="hero-link" href="#gravacoes"><span aria-hidden="true">▷</span> Ver apresentações</a>
            </div>
          </div>
        </section>

        <div className="content">
          <EventsCarousel onSelectEvent={bookEvent} />

          <section id="gravacoes" className="videos" aria-labelledby="videos-title">
            <div className="section-heading">
              <h2 id="videos-title" data-reveal="left">
                <span className="performance-title">Apresentações</span>
                <button type="button" className="performance-toggle presentations-toggle"
                  aria-expanded={presentationsOpen} aria-controls="performance-groups"
                  onClick={() => setPresentationsOpen((open) => !open)}>
                  Apresentações
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg>
                </button>
              </h2>
            </div>
            <div className="performance-groups" id="performance-groups" data-open={presentationsOpen}>
              {performanceCategories.map(({ id, title, covers }) => {
                const items = performances.filter((performance) => performance.category === id);
                const placeholders = Array.from({ length: Math.max(0, 5 - items.length) }, (_, index) => ({
                  title,
                  poster: covers[index % covers.length],
                }));

                const cards = [
                  ...items.filter((performance) => !performance.showLast),
                  ...placeholders,
                  ...items.filter((performance) => performance.showLast),
                ];

                return (
                  <section className="performance-group" key={id} aria-labelledby={id + '-title'} data-open={!!openVideoGroups[id]}>
                    <h3 id={id + '-title'} data-reveal="left">
                      <span className="performance-title">{title}</span>
                      <button type="button" className="performance-toggle" aria-expanded={!!openVideoGroups[id]}
                        aria-controls={id + '-videos'}
                        onClick={() => setOpenVideoGroups((groups) => ({ ...groups, [id]: !groups[id] }))}>
                        {title}
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg>
                      </button>
                    </h3>
                    <div className="video-grid" id={id + '-videos'}>
                      {cards.map((performance, index) => (
                        <PerformanceCard key={performance.video || performance.url || index}
                          {...performance} direction={index % 2 ? 'right' : 'left'} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </section>

          <section id="historia" className="story" aria-labelledby="story-title">
            <StoryPhotoPage photos={profile.storyPhotos} />
            <div className="story-copy" data-reveal="right">
              <p className="eyebrow">{name} · Violinista</p>
              <h2 id="story-title">Minha história</h2>
              {bio ? <p className="story-bio">{bio}</p> : <p>Em breve, vou compartilhar como comecei no violino e os momentos que marcaram meu caminho na música.</p>}
              {resumeUrl && <a href={resumeUrl}>Abrir currículo em PDF</a>}
            </div>
          </section>

          <section id="galeria" data-reveal="right" className="gallery" aria-labelledby="gallery-title">
            <div className="section-heading">
              <h2 id="gallery-title">Galeria de fotos</h2>
            </div>
            {profile.socials.Instagram && <a className="gallery-instagram" href={profile.socials.Instagram}><SocialIcon label="Instagram" /> Ver fotos no Instagram <span aria-hidden="true">↗</span></a>}
            <div className="gallery-grid">
              {gallery.map(({ image, video, alt, adjustTone, position }, index) => (
                <div className={['gallery-photo', adjustTone && 'gallery-photo-tone', video && 'gallery-photo-with-video'].filter(Boolean).join(' ')} key={image}>
                  <button type="button" className="media-preview" aria-label={'Ver foto: ' + alt}
                    onClick={() => {
                      setGalleryIndex(index);
                      galleryDialog.current.showModal();
                    }}>
                    <img src={media(image)} alt={alt} loading="lazy" style={{ objectPosition: position }} />
                    <span className="media-overlay" aria-hidden="true">Ver foto</span>
                  </button>
                  {video && (
                    <>
                      <button type="button" className="gallery-video-action" aria-label={'Ver vídeo: ' + alt} onClick={openVideoDialog}><span className="video-play-icon" aria-hidden="true" /></button>
                      <VideoDialog title={alt} video={video} poster={image} />
                    </>
                  )}
                </div>
              ))}
            </div>
            <dialog ref={galleryDialog} className="sample-dialog gallery-dialog"
              onClick={closeOnBackdrop} aria-label="Galeria de fotos"
              onKeyDown={(event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                event.preventDefault();
                moveGallery(event.key === 'ArrowLeft' ? -1 : 1);
              }}>
              <form method="dialog"><button className="sample-button dialog-close" aria-label="Fechar">×</button></form>
              <div className="gallery-dialog-frame">
                <button type="button" className="gallery-arrow gallery-arrow-prev" aria-label="Foto anterior" onClick={() => moveGallery(-1)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
                </button>
                <img src={media(galleryPhoto.image)} alt={galleryPhoto.alt} loading="lazy" />
                <button type="button" className="gallery-arrow gallery-arrow-next" aria-label="Próxima foto" onClick={() => moveGallery(1)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
                </button>
              </div>
            </dialog>
          </section>

          {profile.testimonials.length > 0 && (
            <section id="depoimentos" data-reveal="left" className="testimonials" aria-labelledby="testimonials-title">
              <div className="section-heading">
                <h2 id="testimonials-title">Depoimentos</h2>
                <p className="note">Relatos de contratantes</p>
              </div>
              <div className="event-grid">
                {profile.testimonials.map(({ quote, author, event, avatar, time }) => (
                  <figure className="chat" key={quote}>
                    <figcaption>
                      {avatar && <img className="chat-avatar" src={media(avatar)} width="48" height="48" loading="lazy" alt="" />}
                      <div><strong>{author}</strong><span>{event}</span></div>
                    </figcaption>
                    <div className="chat-body">
                      <blockquote>
                        <p>{quote}</p>
                        {time && <time>{time}</time>}
                      </blockquote>
                    </div>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <section id="duvidas" data-reveal="left" className="faq" aria-labelledby="faq-title">
            <div>
              <h2 id="faq-title">Dúvidas frequentes</h2>
              <p>Toque em uma pergunta para ver a resposta.</p>
            </div>
            <div>
              {questions.map(({ question, answer }, index) => (
                <details key={question} open={index === 0}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section id="contato" data-reveal="right" className="booking">
            <h2>Vamos falar sobre seu evento?</h2>
            <p>Tenha em mãos a data, a cidade, o local e o tipo de evento para consultar disponibilidade e valores.</p>
            <button className="button" type="button" onClick={showBooking}>Solicitar orçamento <span aria-hidden="true">↗</span></button>
            <p className="contact-email">E-mail <a href={'mailto:' + email}>{email}</a></p>
            <div className="social-links" aria-labelledby="social-title">
              <h3 id="social-title">Redes sociais</h3>
              <ul>
                {Object.entries(profile.socials).map(([label, url]) => (
                  <li key={label}>
                    {url ? (
                      <a href={url}><SocialIcon label={label} /> {label} <span aria-hidden="true">↗</span></a>
                    ) : (
                      <span><SocialIcon label={label} /> {label} <small>Em breve</small></span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </main>
      <BookingDialog dialogRef={bookingDialog} />
      <div className="floating-music" role="group" aria-label="Trilha sonora">
        <button type="button" onClick={toggleMusic}
          aria-label={musicPlaying ? 'Pausar música' : 'Reproduzir música'}
          title={musicPlaying ? 'Pausar música' : 'Reproduzir música'}>
          <span aria-hidden="true">{musicPlaying ? 'Ⅱ' : '▶'}</span>
        </button>
      </div>
      <a className="floating-help" href={questionsLink} aria-label="Tirar dúvidas pelo WhatsApp">
        <WhatsAppIcon /> <span>Dúvidas</span>
      </a>
      <footer><a className="wordmark" href="#inicio">{name}</a><a href="#inicio">Voltar ao início ↑</a></footer>
    </>
  );
}
