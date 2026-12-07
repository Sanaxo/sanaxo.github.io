/**
 * Kleine Helfer und Hooks nur für Roddit.
 */
import { createElement, useEffect, useState } from 'react';
import { t, getLanguage } from '../../lib/i18n.js';

/** 12345 → "12K" (bzw. "12.345" → "12 Tsd." auf Deutsch) */
export function compactNumber(n) {
  const value = Number(n) || 0;
  try {
    return new Intl.NumberFormat(getLanguage(), { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  } catch {
    return String(value);
  }
}

/** Alter eines Posts in Stunden → "vor 5 Std." / "5h ago" */
export function formatAge(hours) {
  const h = Math.max(0, Number(hours) || 0);
  if (h < 1) return t('roddit.age_now');
  if (h < 24) return t('roddit.age_hours', { n: Math.round(h) });
  return t('roddit.age_days', { n: Math.round(h / 24) });
}

/** Immer gleiche Farbe für einen Benutzernamen (für Avatare ohne Bild). */
export function colorFor(name = '') {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return `hsl(${Math.abs(hash) % 360} 65% 52%)`;
}

/** Fisher-Yates-Mischen (gibt eine neue Liste zurück) */
export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** localStorage lesen/schreiben – im privaten Modus o.Ä. einfach ohne Speicher weiter */
export function readStored(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeStored(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* egal */
  }
}

const randomInt = (min, max) => Math.floor(min + Math.random() * (max - min + 1));

/**
 * Zufällige Community-Zahlen, die für jeden Besucher gleich bleiben:
 * Beim ersten Besuch werden Mitglieder & „online“ ausgewürfelt und gespeichert,
 * danach immer wieder dieselben Werte geladen. Liegen gespeicherte Werte nicht
 * mehr im eingestellten Bereich (im CMS geändert), wird neu gewürfelt.
 * Vor dem Laden (Vorrendern) ist der Wert null → Platzhalter anzeigen.
 */
export function useRandomStats(key, membersMin, membersMax, onlineMaxPercent) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const min = Math.max(0, Number(membersMin) || 0);
    const max = Math.max(min, Number(membersMax) || min);
    const maxPercent = Math.max(0.1, Number(onlineMaxPercent) || 5);
    let saved = readStored(key);
    const valid =
      saved &&
      Number.isFinite(saved.members) &&
      saved.members >= min &&
      saved.members <= max &&
      saved.online <= Math.ceil((saved.members * maxPercent) / 100);
    if (!valid) {
      const members = randomInt(min, max);
      // zwischen einem Fünftel und dem eingestellten Höchstanteil online
      const percent = maxPercent * (0.2 + Math.random() * 0.8);
      saved = { members, online: Math.max(1, Math.round((members * percent) / 100)) };
      writeStored(key, saved);
    }
    setStats(saved);
  }, [key, membersMin, membersMax, onlineMaxPercent]);

  return stats;
}

/**
 * Suchtext → einzelne Wörter (klein geschrieben). Ein Post passt, wenn ALLE
 * Wörter irgendwo in Titel, Text, Benutzername oder Flair vorkommen.
 */
export function searchWords(query) {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

const plainText = (value) => String(value || '').replace(/<[^>]+>/g, ' ').toLowerCase();

export function matchesSearch(block, words) {
  if (!words.length) return true;
  const { title, text, username, flair } = block.settings;
  const haystack = [title, text, username, flair].map(plainText).join(' ');
  return words.every((word) => haystack.includes(word));
}

/** Treffer im Titel hervorheben: Text → Liste aus Strings und <mark>-Elementen */
export function highlight(text, words) {
  if (!words.length || !text) return text;
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = String(text).split(new RegExp(`(${escaped.join('|')})`, 'gi'));
  // jedes zweite Stück ist ein Treffer (wegen der Klammern im RegExp)
  return parts.map((part, i) => (i % 2 === 1 ? createElement('mark', { key: i }, part) : part));
}

/**
 * useState, das im Browser (localStorage) gespeichert wird.
 * Beim Vorrendern gibt es noch keinen Speicher → erst nach dem Laden einlesen,
 * damit Server- und Browser-HTML gleich sind.
 */
export function useStoredState(key, initial) {
  const [value, setValue] = useState(initial);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved != null) setValue(JSON.parse(saved));
    } catch {
      /* privater Modus o.Ä. */
    }
  }, [key]);

  const update = (next) => {
    setValue((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        /* egal */
      }
      return resolved;
    });
  };

  return [value, update];
}

/** Uhrzeit "14:05" – erst im Browser, damit das Vorrendern stabil bleibt. */
export function useClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleTimeString(getLanguage(), { hour: '2-digit', minute: '2-digit' }));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return time;
}
