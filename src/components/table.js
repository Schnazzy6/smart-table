import { cloneTemplate } from '../lib/utils.js';

/**
 * Инициализирует таблицу и вызывает коллбэк при любых изменениях и нажатиях на кнопки
 *
 * @param {Object} settings
 * @param {(action: HTMLButtonElement | undefined) => void} onAction
 * @returns {{container: Node, elements: *, render: render}}
 */
export function initTable(settings, onAction) {
  const {
    tableTemplate,
    rowTemplate,
    before: beforeTemplates,
    after: afterTemplates,
  } = settings;
  const root = cloneTemplate(tableTemplate);

  afterTemplates.forEach((templateName) => {
    root[templateName] = cloneTemplate(templateName);
    root.container.append(root[templateName].container);
  });
  beforeTemplates.reverse().forEach((templateName) => {
    root[templateName] = cloneTemplate(templateName);
    root.container.prepend(root[templateName].container);
  });

  root.container.addEventListener('change', () => {
    onAction();
  });
  root.container.addEventListener('keydown', (event) => {
    if (
      event.key === 'Enter' &&
      !event.isComposing &&
      event.target.matches('input[type="text"]')
    ) {
      event.preventDefault();
      onAction();
    }
  });
  root.container.addEventListener('reset', () => {
    setTimeout(onAction);
  });
  root.container.addEventListener('submit', (event) => {
    event.preventDefault();
    onAction(event.submitter);
  });

  const render = (records) => {
    const nextRows = records.map((record) => {
      const row = cloneTemplate(rowTemplate);
      Object.entries(record).forEach(([field, value]) => {
        const cell = row.elements[field];
        if (cell) {
          cell.textContent = value;
        }
      });
      return row.container;
    });
    root.elements.rows.replaceChildren(...nextRows);
  };

  return { ...root, render };
}
