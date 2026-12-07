/**
 * Section: Bild mit Text
 */
import Image from '../snippets/Image.jsx';
import RichText from '../snippets/RichText.jsx';
import Button from '../snippets/Button.jsx';
import { cx } from '../lib/helpers.js';
import './image-with-text.scss';

export const schema = {
  name: 'Bild mit Text',
  icon: '◧',
  description: 'Bild neben einem Textblock',
  settings: [
    { type: 'image', id: 'image', label: 'Bild' },
    {
      type: 'radio',
      id: 'image_position',
      label: 'Bildposition',
      default: 'left',
      options: [
        { value: 'left', label: 'Links' },
        { value: 'right', label: 'Rechts' },
      ],
    },
    { type: 'checkbox', id: 'contain', label: 'Bild komplett zeigen (nicht zuschneiden)', default: false },
    { type: 'header', content: 'Text' },
    { type: 'text', id: 'eyebrow', label: 'Überzeile' },
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Bild mit Text' },
    { type: 'richtext', id: 'text', label: 'Text', default: 'Beschreibe hier dein Projekt.' },
    { type: 'text', id: 'button_label', label: 'Button-Text' },
    { type: 'link', id: 'button_link', label: 'Button-Link' },
  ],
};

export default function ImageWithText({ settings }) {
  return (
    <section className={cx('image-with-text container', `image-with-text--${settings.image_position}`)}>
      <div className={cx('image-with-text__media', settings.contain && 'is-contain')}>
        <Image src={settings.image} alt={settings.heading} />
      </div>
      <div className="image-with-text__content panel">
        {settings.eyebrow && <span className="eyebrow">{settings.eyebrow}</span>}
        {settings.heading && <h2>{settings.heading}</h2>}
        <RichText html={settings.text} />
        {settings.button_label && (
          <Button link={settings.button_link} style="primary" className="image-with-text__button">
            {settings.button_label}
          </Button>
        )}
      </div>
    </section>
  );
}
