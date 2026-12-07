/**
 * Ein Eingabefeld für eine Einstellung aus einem Schema.
 *
 * Unterstützte Typen:
 *   text, textarea, richtext, number, range, checkbox, select, radio,
 *   color, image, video, link, url, page, header, paragraph
 */
import { useEditor, useLang } from '../context.js';
import { pageList } from '../../theme/lib/content.js';
import Icon from './Icons.jsx';

const media = (path) => (!path ? '' : /^(https?:)?\/\//.test(path) ? path : path);

function MediaField({ setting, value, onChange, kind }) {
  const { dispatch } = useEditor();
  const pick = () =>
    dispatch({ type: 'UI', patch: { modal: { type: 'media', kind, current: value, onSelect: (p) => onChange(p) } } });

  return (
    <div className="media-field">
      <button className="media-field__preview" onClick={pick} title="Aus Mediathek wählen">
        {value ? (
          kind === 'video' ? (
            <video src={media(value)} muted preload="metadata" />
          ) : (
            <img src={media(value)} alt="" />
          )
        ) : (
          <span className="media-field__empty">
            <Icon name={kind === 'video' ? 'video' : 'image'} size={22} />
            {kind === 'video' ? 'Video wählen' : 'Bild wählen'}
          </span>
        )}
      </button>
      <div className="media-field__actions">
        <button className="btn btn--small" onClick={pick}>
          {value ? 'Ändern' : 'Auswählen'}
        </button>
        {value && (
          <button className="btn btn--small btn--ghost" onClick={() => onChange('')}>
            Entfernen
          </button>
        )}
      </div>
      {(kind === 'video' || setting.allow_url) && (
        <input
          className="input input--small"
          placeholder="… oder URL einfügen"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

function LinkField({ value = '', onChange }) {
  const { state } = useEditor();
  const { L } = useLang();
  const pages = pageList(state.content.pages);
  const isPage = value.startsWith('page:');
  const mode = isPage ? 'page' : value === '' ? 'none' : 'url';

  return (
    <div className="link-field">
      <select
        className="input"
        value={isPage ? value : mode}
        onChange={(e) => {
          const v = e.target.value;
          if (v === 'none') onChange('');
          else if (v === 'url') onChange(isPage || !value ? 'https://' : value);
          else onChange(v);
        }}
      >
        <option value="none">— kein Link —</option>
        <optgroup label="Seiten">
          {pages.map((p) => (
            <option key={p.handle} value={`page:${p.handle}`}>
              {L(p.title)}
            </option>
          ))}
        </optgroup>
        <option value="url">Externe URL / Anker …</option>
      </select>
      {mode === 'url' && (
        <input className="input" value={value} placeholder="https://… oder #anker" onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

export default function SettingField({ setting, value, onChange, badge }) {
  const { state } = useEditor();
  const { L } = useLang();
  const { type, id, label, info } = setting;
  const fieldId = `f-${id}`;

  if (type === 'header') return <div className="field-header">{setting.content}</div>;
  if (type === 'paragraph') return <p className="field-paragraph">{setting.content}</p>;

  let control;
  switch (type) {
    case 'textarea':
    case 'richtext':
      control = (
        <textarea
          id={fieldId}
          className="input input--area"
          rows={type === 'richtext' ? 5 : 3}
          value={value ?? ''}
          placeholder={setting.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;

    case 'number':
      control = (
        <input
          id={fieldId}
          className="input"
          type="number"
          min={setting.min}
          max={setting.max}
          step={setting.step}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        />
      );
      break;

    case 'range':
      control = (
        <div className="range">
          <input
            id={fieldId}
            type="range"
            min={setting.min}
            max={setting.max}
            step={setting.step || 1}
            value={value ?? setting.min ?? 0}
            onChange={(e) => onChange(Number(e.target.value))}
          />
          <span className="range__value">
            {value}
            {setting.unit}
          </span>
        </div>
      );
      break;

    case 'checkbox':
      return (
        <label className="field field--check">
          <span className="switch">
            <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
            <span />
          </span>
          <span>{label}</span>
          {info && <small className="field__info">{info}</small>}
        </label>
      );

    case 'select':
      control = (
        <select id={fieldId} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {(setting.options || []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;

    case 'radio':
      control = (
        <div className="segmented segmented--field">
          {(setting.options || []).map((o) => (
            <button key={o.value} className={value === o.value ? 'is-active' : ''} onClick={() => onChange(o.value)}>
              {o.label}
            </button>
          ))}
        </div>
      );
      break;

    case 'color':
      control = (
        <div className="color-field">
          <input type="color" value={value || '#000000'} onChange={(e) => onChange(e.target.value)} />
          <input className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
        </div>
      );
      break;

    case 'image':
    case 'video':
      control = <MediaField setting={setting} value={value} onChange={onChange} kind={type} />;
      break;

    case 'link':
      control = <LinkField value={value || ''} onChange={onChange} />;
      break;

    case 'page':
      control = (
        <select id={fieldId} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">— keine —</option>
          {pageList(state.content.pages).map((p) => (
            <option key={p.handle} value={p.handle}>
              {L(p.title)}
            </option>
          ))}
        </select>
      );
      break;

    default: // text, url
      control = (
        <input
          id={fieldId}
          className="input"
          type={type === 'url' ? 'url' : 'text'}
          value={value ?? ''}
          placeholder={setting.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }

  return (
    <div className="field">
      {label && (
        <label className="field__label" htmlFor={fieldId}>
          {label}
          {badge && (
            <span className="field__badge" title="Übersetzbares Feld – du bearbeitest gerade diese Sprache">
              {badge}
            </span>
          )}
        </label>
      )}
      {control}
      {type === 'richtext' && !info && <small className="field__info">Leerzeile = neuer Absatz. Einfaches HTML erlaubt.</small>}
      {info && <small className="field__info">{info}</small>}
    </div>
  );
}
