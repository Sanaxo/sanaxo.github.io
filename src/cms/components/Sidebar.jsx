/**
 * Linke Spalte: Header-, Seiten- und Footer-Sections mit ihren Blocks.
 * Sortieren per Drag & Drop, Ein-/Ausblenden, Hinzufügen.
 */
import { useState } from 'react';
import { useEditor, useEdit, useLang } from '../context.js';
import { GROUPS, ops } from '../state.js';
import Icon from './Icons.jsx';

const LABEL_KEYS = ['heading', 'title', 'label', 'logo_text', 'name'];

/**
 * Kurzer Name für Sections/Blocks in der Liste (aus Überschrift, Titel, …).
 * L = Übersetzer aus useLang(), pages = alle Seiten (für Blocks, die auf eine Seite zeigen).
 */
export function itemLabel(item, fallback, L = (v) => v, pages = {}) {
  for (const key of LABEL_KEYS) {
    const v = L(item?.settings?.[key]);
    if (typeof v === 'string' && v.trim()) return v.replace(/<[^>]+>/g, '').slice(0, 40);
  }
  // z.B. Menüpunkt „Seite“ ohne eigene Beschriftung → Name der verlinkten Seite
  const linked = pages[item?.settings?.page];
  if (linked) return L(linked.navLabel) || L(linked.title) || item.settings.page;
  return fallback;
}

/** Mini-Drag&Drop: merkt sich, was gezogen wird und wo es landen soll. */
function useDragSort(onMove) {
  const [drag, setDrag] = useState(null); // { list, from, over }
  const props = (list, index) => ({
    draggable: true,
    onDragStart: (e) => {
      e.stopPropagation();
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', '');
      setDrag({ list, from: index, over: index });
    },
    onDragOver: (e) => {
      if (!drag || drag.list !== list) return;
      e.preventDefault();
      e.stopPropagation();
      if (drag.over !== index) setDrag({ ...drag, over: index });
    },
    onDrop: (e) => {
      if (!drag || drag.list !== list) return;
      e.preventDefault();
      e.stopPropagation();
      if (drag.from !== drag.over) onMove(list, drag.from, drag.over);
      setDrag(null);
    },
    onDragEnd: () => setDrag(null),
    'data-drop':
      drag && drag.list === list && drag.over === index && drag.from !== index
        ? drag.from < index
          ? 'after'
          : 'before'
        : undefined,
  });
  return props;
}

function BlockList({ group, section, schema }) {
  const { state, dispatch } = useEditor();
  const edit = useEdit();
  const { L } = useLang();
  const [menu, setMenu] = useState(false);
  const sel = state.ui.selection;
  const blocks = section.blocks || [];
  const dragProps = useDragSort((_, from, to) => edit(ops.moveBlock(group, section.id, from, to)));

  const canAdd = !schema.max_blocks || blocks.length < schema.max_blocks;
  const addable = schema.blocks.filter((b) => !b.limit || blocks.filter((x) => x.type === b.type).length < b.limit);

  const add = (type) => {
    edit(ops.addBlock(group, section.id, type, schema));
    setMenu(false);
  };

  return (
    <ul className="tree__blocks">
      {blocks.map((block, i) => {
        const blockSchema = schema.blocks.find((b) => b.type === block.type);
        const active = sel?.blockId === block.id;
        return (
          <li
            key={block.id}
            className={`tree__row tree__row--block ${active ? 'is-active' : ''} ${block.disabled ? 'is-disabled' : ''}`}
            {...dragProps(`blocks-${section.id}`, i)}
            onClick={() => dispatch({ type: 'SELECT', selection: { group, sectionId: section.id, blockId: block.id }, scroll: true })}
          >
            <span className="tree__drag">
              <Icon name="drag" size={14} />
            </span>
            <Icon name="block" size={14} className="tree__icon" />
            <span className="tree__name">{itemLabel(block, blockSchema?.name || block.type, L, state.content.pages)}</span>
            <button
              className="tree__action"
              title={block.disabled ? 'Einblenden' : 'Ausblenden'}
              onClick={(e) => {
                e.stopPropagation();
                edit(ops.toggleBlock(group, section.id, block.id));
              }}
            >
              <Icon name={block.disabled ? 'eyeOff' : 'eye'} size={14} />
            </button>
          </li>
        );
      })}
      {schema.blocks.length > 0 && canAdd && addable.length > 0 && (
        <li className="tree__add-wrap">
          {addable.length === 1 ? (
            <button className="tree__add tree__add--block" onClick={() => add(addable[0].type)}>
              <Icon name="plus" size={14} /> {addable[0].name} hinzufügen
            </button>
          ) : (
            <>
              <button className="tree__add tree__add--block" onClick={() => setMenu(!menu)}>
                <Icon name="plus" size={14} /> Block hinzufügen
              </button>
              {menu && (
                <div className="dropdown dropdown--inline">
                  {addable.map((b) => (
                    <button key={b.type} className="dropdown__item" onClick={() => add(b.type)}>
                      {b.name}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </li>
      )}
    </ul>
  );
}

function SectionGroupTree({ group }) {
  const { state, dispatch } = useEditor();
  const edit = useEdit();
  const [collapsed, setCollapsed] = useState({});
  const { L } = useLang();
  const { content, ui, schemas } = state;
  const list =
    group.id === 'page' ? content.pages[ui.pageHandle]?.sections || [] : content.settings.layout?.[group.id] || [];
  const dragProps = useDragSort((_, from, to) => edit(ops.moveSection(group.id, from, to)));

  return (
    <div className="tree">
      <div className="tree__group-head">
        <span>{group.label}</span>
        <small>{group.hint}</small>
      </div>
      <ul className="tree__list">
        {list.map((section, i) => {
          const schema = schemas?.[section.type];
          const active = ui.selection?.sectionId === section.id && !ui.selection?.blockId;
          const open = !collapsed[section.id];
          const hasBlocks = schema && schema.blocks.length > 0;
          return (
            <li key={section.id} className="tree__item" {...dragProps(group.id, i)}>
              <div
                className={`tree__row ${active ? 'is-active' : ''} ${section.disabled ? 'is-disabled' : ''} ${!schema ? 'is-missing' : ''}`}
                onClick={() => dispatch({ type: 'SELECT', selection: { group: group.id, sectionId: section.id }, scroll: true })}
              >
                <span className="tree__drag">
                  <Icon name="drag" size={14} />
                </span>
                <button
                  className={`tree__toggle ${hasBlocks ? '' : 'is-hidden'}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCollapsed({ ...collapsed, [section.id]: open });
                  }}
                >
                  <Icon name={open ? 'chevronDown' : 'chevronRight'} size={14} />
                </button>
                <span className="tree__glyph">{schema?.icon || '?'}</span>
                <span className="tree__name">
                  {schema?.name || section.type}
                  <small>{itemLabel(section, '', L)}</small>
                </span>
                <button
                  className="tree__action"
                  title={section.disabled ? 'Einblenden' : 'Ausblenden'}
                  onClick={(e) => {
                    e.stopPropagation();
                    edit(ops.toggleSection(group.id, section.id));
                  }}
                >
                  <Icon name={section.disabled ? 'eyeOff' : 'eye'} size={14} />
                </button>
              </div>
              {hasBlocks && open && <BlockList group={group.id} section={section} schema={schema} />}
            </li>
          );
        })}
      </ul>
      <button
        className="tree__add"
        disabled={!schemas}
        onClick={() => dispatch({ type: 'UI', patch: { modal: { type: 'add-section', group: group.id } } })}
      >
        <Icon name="plus" size={14} /> Section hinzufügen
      </button>
    </div>
  );
}

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="panel-title">Sections</div>
      <div className="sidebar__scroll">
        {GROUPS.map((group) => (
          <SectionGroupTree key={group.id} group={group} />
        ))}
      </div>
      <div className="sidebar__hint">
        Tipp: Klick in die Vorschau wählt eine Section aus. <kbd>Strg</kbd>+Klick folgt einem Link.
      </div>
    </aside>
  );
}
