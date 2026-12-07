/**
 * Section: Text
 * Einfache Text-Section – das kleinste Beispiel, gut als Vorlage für eigene Sections.
 */
import RichText from '../snippets/RichText.jsx';
import Button from '../snippets/Button.jsx';
import { cx } from '../lib/helpers.js';
import './rich-text.scss';

export const schema = {
  name: 'Text',
  icon: '¶',
  description: 'Überschrift, Text und Button',
  settings: [
    { type: 'text', id: 'eyebrow', label: 'Überzeile' },
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Über mich' },
    { type: 'richtext', id: 'text', label: 'Text', default: 'Erzähl hier etwas über dich und deine Projekte.' },
    { type: 'text', id: 'button_label', label: 'Button-Text' },
    { type: 'link', id: 'button_link', label: 'Button-Link' },
    { type: 'header', content: 'Darstellung' },
    {
      type: 'radio',
      id: 'align',
      label: 'Ausrichtung',
      default: 'left',
      options: [
        { value: 'left', label: 'Links' },
        { value: 'center', label: 'Mitte' },
      ],
    },
    {
      type: 'select',
      id: 'width',
      label: 'Breite',
      default: 'narrow',
      options: [
        { value: 'narrow', label: 'Schmal (gut lesbar)' },
        { value: 'wide', label: 'Volle Breite' },
      ],
    },
    { type: 'checkbox', id: 'panel', label: 'Im Milchglas-Panel anzeigen', default: true },
  ],
};

export default function RichTextSection({ settings }) {
  return (
    <section className={cx('rich-text container', `rich-text--${settings.width}`, `rich-text--${settings.align}`)}>
      <div className={cx('rich-text__box', settings.panel && 'panel')}>
        {settings.eyebrow && <span className="eyebrow">{settings.eyebrow}</span>}
        {settings.heading && <h2>{settings.heading}</h2>}
        <RichText html={settings.text} />
        {settings.button_label && (
          <div className="rich-text__button">
            <Button link={settings.button_link} style="outline">
              {settings.button_label}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
