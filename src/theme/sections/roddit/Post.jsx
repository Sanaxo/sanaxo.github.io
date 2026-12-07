/**
 * Ein einzelner Roddit-Post.
 * Das Markup ist für alle Skins gleich – das Aussehen kommt nur aus dem CSS.
 */
import Image from '../../snippets/Image.jsx';
import RichText from '../../snippets/RichText.jsx';
import VideoPlayer from '../../snippets/VideoPlayer.jsx';
import { t } from '../../lib/i18n.js';
import { cx } from '../../lib/helpers.js';
import { compactNumber, formatAge, colorFor, highlight } from './helpers.js';

export default function Post({ block, vote = 0, saved = false, searchWords = [], onVote, onSave, onShare, onOpenImage }) {
  const { username, avatar, flair, title, text, image, video, upvotes, comments, age_hours } = block.settings;
  const score = (Number(upvotes) || 0) + vote;

  return (
    <article className="roddit-post" id={`post-${block.id}`} {...block.attrs}>
      <div className="roddit-post__votes" aria-label={t('roddit.score', { n: score })}>
        <button
          className={cx('roddit-post__vote roddit-post__vote--up', vote === 1 && 'is-active')}
          onClick={() => onVote(vote === 1 ? 0 : 1)}
          aria-pressed={vote === 1}
          aria-label={t('roddit.upvote')}
        >
          <span aria-hidden="true">▲</span>
        </button>
        <span className="roddit-post__score">{compactNumber(score)}</span>
        <button
          className={cx('roddit-post__vote roddit-post__vote--down', vote === -1 && 'is-active')}
          onClick={() => onVote(vote === -1 ? 0 : -1)}
          aria-pressed={vote === -1}
          aria-label={t('roddit.downvote')}
        >
          <span aria-hidden="true">▼</span>
        </button>
      </div>

      <div className="roddit-post__body">
        <header className="roddit-post__meta">
          <span className="roddit-post__avatar" style={{ '--avatar-color': colorFor(username) }}>
            {avatar ? <Image src={avatar} alt="" /> : (username || '?').charAt(0).toUpperCase()}
          </span>
          <span className="roddit-post__user">u/{username}</span>
          <span className="roddit-post__dot" aria-hidden="true">
            •
          </span>
          <span className="roddit-post__age">{formatAge(age_hours)}</span>
          {flair && <span className="roddit-post__flair">{flair}</span>}
        </header>

        <h3 className="roddit-post__title">{highlight(title, searchWords)}</h3>
        <RichText html={text} className="roddit-post__text" />

        {image && !video && (
          <button className="roddit-post__media" onClick={() => onOpenImage(block)} aria-label={t('gallery.zoom', { title })}>
            <Image src={image} alt={title} />
          </button>
        )}
        {video && <VideoPlayer src={video} poster={image || undefined} className="roddit-post__video" />}

        <footer className="roddit-post__actions">
          <span className="roddit-post__action">
            <span aria-hidden="true">💬</span> {t('roddit.comments', { n: compactNumber(comments) })}
          </span>
          <button className="roddit-post__action" onClick={() => onShare(block)}>
            <span aria-hidden="true">↗</span> {t('roddit.share')}
          </button>
          <button className={cx('roddit-post__action', saved && 'is-active')} onClick={onSave} aria-pressed={saved}>
            <span aria-hidden="true">{saved ? '★' : '☆'}</span> {saved ? t('roddit.saved') : t('roddit.save')}
          </button>
        </footer>
      </div>
    </article>
  );
}
