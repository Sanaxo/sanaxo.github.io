/**
 * Section: Roddit
 * Ein fiktionales Forum mit eigenen Posts – zum Vorstellen von Web-Designs.
 * Dieselben Inhalte können in verschiedenen Skins gezeigt werden:
 *   Standard (modernes Forum), PS3 (Konsolen-Menü), Basic 2 (Heimcomputer), Win98.
 *
 * Aufbau (alles zu Roddit liegt zusammen):
 *   sections/roddit.jsx            ← diese Datei: Schema + App-Gerüst
 *   sections/roddit.scss           ← Grundlayout (für alle Skins)
 *   sections/roddit/Post.jsx       ← ein einzelner Post
 *   sections/roddit/helpers.js     ← Zahlen-/Zeitformat, Speicher-Hooks, Uhr
 *   sections/roddit/skins.js       ← Liste der Skins
 *   sections/roddit/skins/*.scss   ← ein Skin = eine Datei
 * (Dateien in Unterordnern werden NICHT als eigene Section erkannt.)
 *
 * Jeder Post ist ein Block. Stimmen, Merkliste, „Beitreten“ und die
 * ausgewürfelten Mitglieder-/Online-Zahlen werden nur im Browser der Besucher
 * gespeichert – es gibt keinen Server.
 *
 * Die Suche durchsucht ALLE Posts (auch die, die noch nicht nachgeladen wurden)
 * und zeigt nur die Treffer an.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Image from '../snippets/Image.jsx';
import RichText from '../snippets/RichText.jsx';
import Lightbox from '../snippets/Lightbox.jsx';
import Icon from '../snippets/Icon.jsx';
import Post from './roddit/Post.jsx';
import { SKINS } from './roddit/skins.js';
import {
  compactNumber,
  shuffle,
  useStoredState,
  useClock,
  useRandomStats,
  searchWords,
  matchesSearch,
} from './roddit/helpers.js';
import { useSite } from '../lib/site-context.js';
import { t } from '../lib/i18n.js';
import { cx } from '../lib/helpers.js';
import './roddit.scss';
import './roddit/skins/standard.scss';
import './roddit/skins/ps3.scss';
import './roddit/skins/basic2.scss';
import './roddit/skins/win98.scss';

const SORTS = ['hot', 'new', 'top'];

export const schema = {
  name: 'Roddit',
  icon: '🗨',
  description: 'Fiktives Forum mit eigenen Posts und umschaltbaren Designs',
  settings: [
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Roddit' },
    { type: 'richtext', id: 'text', label: 'Einleitung' },
    { type: 'header', content: 'Design' },
    { type: 'select', id: 'skin', label: 'Skin', default: 'standard', options: SKINS },
    { type: 'checkbox', id: 'allow_skin_switch', label: 'Besucher dürfen den Skin wechseln', default: true },
    {
      type: 'select',
      id: 'layout',
      label: 'Layout',
      default: 'fullscreen',
      options: [
        { value: 'fullscreen', label: 'Vollbild (ganze Fensterbreite & -höhe)' },
        { value: 'framed', label: 'Im Rahmen (wie andere Sections)' },
      ],
    },
    {
      type: 'range',
      id: 'height',
      label: 'Höhe des App-Fensters',
      min: 420,
      max: 1100,
      step: 20,
      unit: 'px',
      default: 780,
      info: 'Nur beim Layout „Im Rahmen“.',
    },
    { type: 'header', content: 'Community' },
    { type: 'text', id: 'community', label: 'Name (ohne r/)', default: 'roddit', translatable: false },
    { type: 'text', id: 'community_title', label: 'Titel', default: 'Roddit' },
    { type: 'textarea', id: 'community_description', label: 'Beschreibung' },
    { type: 'image', id: 'community_icon', label: 'Community-Bild' },
    {
      type: 'paragraph',
      content: 'Mitglieder und „online“ werden für jeden Besucher einmal zufällig gewählt und in seinem Browser gespeichert.',
    },
    { type: 'number', id: 'members_min', label: 'Mitglieder mindestens', default: 20000 },
    { type: 'number', id: 'members_max', label: 'Mitglieder höchstens', default: 90000 },
    { type: 'range', id: 'online_percent', label: 'Höchstens online', min: 0.5, max: 20, step: 0.5, unit: '%', default: 5 },
    { type: 'header', content: 'Feed' },
    {
      type: 'radio',
      id: 'sort',
      label: 'Sortierung beim Laden',
      default: 'hot',
      options: [
        { value: 'hot', label: 'Hot' },
        { value: 'new', label: 'Neu' },
        { value: 'top', label: 'Top' },
      ],
    },
    {
      type: 'select',
      id: 'order',
      label: 'Reihenfolge bei „Hot“',
      default: 'random',
      options: [
        { value: 'cms', label: 'Wie im CMS sortiert' },
        { value: 'random', label: 'Zufällig bei jedem Besuch' },
      ],
    },
    { type: 'range', id: 'batch', label: 'Posts pro Nachladen', min: 2, max: 20, step: 1, default: 5 },
  ],
  blocks: [
    {
      type: 'post',
      name: 'Post',
      settings: [
        { type: 'text', id: 'title', label: 'Titel', default: 'Neuer Post' },
        { type: 'richtext', id: 'text', label: 'Text' },
        { type: 'image', id: 'image', label: 'Bild' },
        { type: 'video', id: 'video', label: 'Video (statt Bild)' },
        { type: 'header', content: 'Absender' },
        { type: 'text', id: 'username', label: 'Benutzername (ohne u/)', default: 'anonymous', translatable: false },
        { type: 'image', id: 'avatar', label: 'Avatar (sonst Initiale)' },
        { type: 'text', id: 'flair', label: 'Flair / Kategorie' },
        { type: 'header', content: 'Zahlen' },
        { type: 'number', id: 'upvotes', label: 'Upvotes', default: 100 },
        { type: 'number', id: 'comments', label: 'Kommentare', default: 12 },
        { type: 'number', id: 'age_hours', label: 'Alter in Stunden', default: 3, info: 'Für „vor 3 Std.“ und die Sortierung „Neu“.' },
      ],
    },
  ],
  presets: [{ name: 'Roddit', blocks: [{ type: 'post' }, { type: 'post' }, { type: 'post' }] }],
};

export default function Roddit({ settings, blocks, section }) {
  const { editor } = useSite();
  const batch = Math.max(1, Number(settings.batch) || 5);

  const [skin, setSkin] = useState(settings.skin);
  const [skinAnim, setSkinAnim] = useState(false); // Überblendung beim Skin-Wechsel
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(settings.sort);
  const [order, setOrder] = useState(null); // gemischte Reihenfolge (nur im Browser)
  const [visible, setVisible] = useState(batch);
  const [lightbox, setLightbox] = useState(-1);
  const [toast, setToast] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const appRef = useRef(null);

  // Echtes Vollbild (wie F11, nur für die App) – Zustand kommt vom Browser
  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === appRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else appRef.current?.requestFullscreen?.();
  };

  const [votes, setVotes] = useStoredState(`roddit.votes.${section.id}`, {});
  const [saved, setSaved] = useStoredState(`roddit.saved.${section.id}`, {});
  const [joined, setJoined] = useStoredState(`roddit.joined.${section.id}`, false);
  const stats = useRandomStats(`roddit.stats.${section.id}`, settings.members_min, settings.members_max, settings.online_percent);
  const clock = useClock();

  const screenRef = useRef(null);
  const sentinelRef = useRef(null);

  // Änderungen im CMS sofort übernehmen
  useEffect(() => setSkin(settings.skin), [settings.skin]);
  useEffect(() => setSort(settings.sort), [settings.sort]);

  // Zufällige Reihenfolge erst im Browser (sonst passt das vorgerenderte HTML nicht)
  const ids = blocks.map((b) => b.id).join(',');
  useEffect(() => {
    setOrder(settings.order === 'random' && !editor ? shuffle(ids.split(',')) : null);
  }, [settings.order, ids, editor]);

  const sorted = useMemo(() => {
    if (sort === 'new') return [...blocks].sort((a, b) => (a.settings.age_hours || 0) - (b.settings.age_hours || 0));
    if (sort === 'top') return [...blocks].sort((a, b) => (b.settings.upvotes || 0) - (a.settings.upvotes || 0));
    if (!order) return blocks;
    const byId = new Map(blocks.map((b) => [b.id, b]));
    return [...order.map((id) => byId.get(id)).filter(Boolean), ...blocks.filter((b) => !order.includes(b.id))];
  }, [blocks, sort, order]);

  // Suche: über ALLE Posts, nicht nur die schon geladenen
  const words = searchWords(query);
  const filtered = useMemo(() => sorted.filter((block) => matchesSearch(block, words)), [sorted, query]);

  // Im Editor alle Posts zeigen (damit jeder Block anklickbar ist)
  const shown = editor ? filtered : filtered.slice(0, visible);
  const hasMore = !editor && visible < filtered.length;

  // Endlos-Scrollen: kommt das Ende des Feeds in Sicht, die nächsten Posts zeigen
  useEffect(() => {
    if (!hasMore || !sentinelRef.current || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setVisible((v) => v + batch),
      { root: screenRef.current, rootMargin: '0px 0px 300px 0px' },
    );
    io.observe(sentinelRef.current);
    return () => io.disconnect();
  }, [hasMore, batch, visible]);

  const backToTop = () => screenRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

  const changeSort = (next) => {
    setSort(next);
    setVisible(batch);
    backToTop();
  };

  const changeQuery = (next) => {
    setQuery(next);
    setVisible(batch); // Treffer wieder ab dem Anfang zeigen
  };

  // Skin wechseln: Klasse kurz entfernen und im nächsten Frame wieder setzen,
  // damit die CSS-Animation (roddit.scss → roddit-skin-in) jedes Mal neu startet
  const changeSkin = (next) => {
    if (next === skin) return;
    setSkin(next);
    setSkinAnim(false);
    requestAnimationFrame(() => setSkinAnim(true));
  };

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(''), 2200);
  };

  const share = (block) => {
    const url = `${window.location.href.split('#')[0]}#post-${block.id}`;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(() => showToast(t('roddit.link_copied')));
    else window.prompt(t('roddit.share'), url);
  };

  // Lightbox: alle angezeigten Posts mit Bild (ohne Video) in aktueller Reihenfolge
  const images = filtered.filter((b) => b.settings.image && !b.settings.video);
  const lightboxItems = images.map((b) => ({ src: b.settings.image, title: b.settings.title, caption: `u/${b.settings.username}` }));

  const community = settings.community || 'roddit';
  const skinLabel = SKINS.find((s) => s.value === skin)?.label || skin;

  const fullscreenLayout = settings.layout !== 'framed';

  return (
    <section className={cx('roddit', fullscreenLayout ? 'roddit--fullscreen' : 'container')}>
      {/* Überschrift + Skin-Auswahl: im Vollbild-Layout als kompakte Leiste */}
      <div className={cx('roddit__intro', fullscreenLayout && 'container')}>
      {(settings.heading || settings.text) && (
        <div className="section-heading">
          {settings.heading && <h2>{settings.heading}</h2>}
          <RichText html={settings.text} className="text-muted" />
        </div>
      )}

      {settings.allow_skin_switch && (
        <div className="roddit__skins" role="tablist" aria-label={t('roddit.design')}>
          <span className="roddit__skins-label">{t('roddit.design')}:</span>
          {SKINS.map((s) => (
            <button
              key={s.value}
              role="tab"
              aria-selected={skin === s.value}
              className={cx('roddit__skin', skin === s.value && 'is-active')}
              onClick={() => changeSkin(s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
      </div>

      <div
        ref={appRef}
        className={cx('roddit-app', `roddit-app--${skin}`, skinAnim && 'is-skin-changing', isFullscreen && 'is-fullscreen')}
        style={{ '--app-height': `${settings.height}px` }}
        onAnimationEnd={(e) => e.target === e.currentTarget && setSkinAnim(false)}
      >
        {/* Fensterleiste – nur im Win98-Skin sichtbar */}
        <div className="roddit-app__chrome" aria-hidden="true">
          <span className="roddit-app__chrome-title">
            <span className="roddit-logo__mark">r</span> Roddit Explorer – r/{community}
          </span>
          <span className="roddit-app__chrome-buttons">
            <span>_</span>
            <span>□</span>
            <span>×</span>
          </span>
        </div>

        <div className="roddit-app__screen" ref={screenRef}>
          {/* Startbildschirm – nur im Basic-2-Skin sichtbar */}
          <div className="roddit-app__boot" aria-hidden="true">
            <p>{t('roddit.basic.banner')}</p>
            <p>{t('roddit.basic.memory')}</p>
            <p>{t('roddit.basic.ready')}</p>
            <p>LOAD "R/{community.toUpperCase()}",8,1</p>
          </div>

          <header className="roddit-app__topbar">
            <span className="roddit-logo">
              <span className="roddit-logo__mark">r</span>
              <span className="roddit-logo__word">roddit</span>
            </span>
            <form className="roddit-app__search" role="search" onSubmit={(e) => e.preventDefault()}>
              <span className="roddit-app__search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => changeQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && changeQuery('')}
                placeholder={t('roddit.search', { community })}
                aria-label={t('roddit.search', { community })}
              />
              {query && (
                <button type="button" className="roddit-app__search-clear" onClick={() => changeQuery('')} aria-label={t('roddit.search_clear')}>
                  ×
                </button>
              )}
            </form>
            <span className="roddit-app__clock" aria-hidden="true">
              {clock}
            </span>
            <button
              type="button"
              className="roddit-app__fullscreen"
              onClick={toggleFullscreen}
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? t('roddit.exit_fullscreen') : t('roddit.fullscreen')}
              title={isFullscreen ? t('roddit.exit_fullscreen') : t('roddit.fullscreen')}
            >
              <Icon name={isFullscreen ? 'close' : 'fullscreen'} />
            </button>
          </header>

          <div className="roddit-app__banner">
            <span className="roddit-app__icon">
              {settings.community_icon ? <Image src={settings.community_icon} alt="" /> : 'r/'}
            </span>
            <div className="roddit-app__community">
              <strong>{settings.community_title}</strong>
              <span>r/{community}</span>
            </div>
            <button className={cx('roddit-app__join', joined && 'is-joined')} onClick={() => setJoined(!joined)} aria-pressed={joined}>
              {joined ? t('roddit.joined') : t('roddit.join')}
            </button>
          </div>

          <div className="roddit-app__layout">
            <div className="roddit-app__main">
              <nav className="roddit-app__sort" aria-label={t('roddit.sort')}>
                {SORTS.map((key) => (
                  <button key={key} className={cx(sort === key && 'is-active')} onClick={() => changeSort(key)} aria-pressed={sort === key}>
                    <span className="roddit-app__sort-icon" aria-hidden="true">
                      {key === 'hot' ? '🔥' : key === 'new' ? '✦' : '▲'}
                    </span>
                    {t(`roddit.sort_${key}`)}
                  </button>
                ))}
              </nav>

              {words.length > 0 && (
                <p className="roddit-app__results" role="status">
                  {filtered.length
                    ? t('roddit.search_results', { n: filtered.length, q: query.trim() })
                    : t('roddit.search_none', { q: query.trim() })}{' '}
                  <button onClick={() => changeQuery('')}>{t('roddit.search_clear')}</button>
                </p>
              )}

              <div className="roddit-app__feed">
                {shown.map((block) => (
                  <Post
                    key={block.id}
                    block={block}
                    searchWords={words}
                    vote={votes[block.id] || 0}
                    saved={!!saved[block.id]}
                    onVote={(v) => setVotes((all) => ({ ...all, [block.id]: v }))}
                    onSave={() => setSaved((all) => ({ ...all, [block.id]: !all[block.id] }))}
                    onShare={share}
                    onOpenImage={(b) => setLightbox(images.indexOf(b))}
                  />
                ))}
              </div>

              {hasMore ? (
                <div className="roddit-app__more" ref={sentinelRef}>
                  <button onClick={() => setVisible((v) => v + batch)}>{t('roddit.load_more')}</button>
                </div>
              ) : (
                shown.length > 0 && <p className="roddit-app__end">{t('roddit.end')}</p>
              )}
            </div>

            <aside className="roddit-app__aside">
              <div className="roddit-app__card">
                <h4>{t('roddit.about')}</h4>
                <RichText html={settings.community_description} />
                <div className="roddit-app__stats">
                  <span>
                    <strong>{stats ? compactNumber(stats.members) : '…'}</strong> {t('roddit.members')}
                  </span>
                  <span>
                    <strong>
                      <i className="roddit-app__online-dot" /> {stats ? compactNumber(stats.online) : '…'}
                    </strong>{' '}
                    {t('roddit.online')}
                  </span>
                </div>
              </div>
              <div className="roddit-app__card">
                <h4>{t('roddit.design')}</h4>
                <p>{t('roddit.skin_info', { skin: skinLabel })}</p>
              </div>
            </aside>
          </div>
        </div>

        {/* Taskleiste – nur im Win98-Skin sichtbar */}
        <div className="roddit-app__taskbar" aria-hidden="true">
          <span className="roddit-app__start">
            <span className="roddit-logo__mark">r</span> Start
          </span>
          <span className="roddit-app__task">Roddit Explorer</span>
          <span className="roddit-app__tray">{clock}</span>
        </div>

        {toast && (
          <div className="roddit-app__toast" role="status">
            {toast}
          </div>
        )}
      </div>

      <Lightbox items={lightboxItems} index={lightbox} onClose={() => setLightbox(-1)} onChange={setLightbox} />
    </section>
  );
}
