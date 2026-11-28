import { getPages } from '../lib/utils.js';

export const initPagination = (
  { pages, fromRow, toRow, totalRows },
  createPage,
) => {
  // @todo: #2.3 — подготовить шаблон кнопки для страницы и очистить контейнер
  const pageTemplate = pages.firstElementChild.cloneNode(true);
  pages.firstElementChild.remove();
  return (data, state, action) => {
    // @todo: #2.1 — посчитать количество страниц, объявить переменные и константы
    const rowsPerPage = state.rowsPerPage;
    const pageCount = Math.ceil(data.length / rowsPerPage);
    let page = state.page;
    // @todo: #2.6 — обработать действия
    if (action && action.name === 'prev') {
      page = Math.max(page - 1, 1);
    }
    if (action && action.name === 'next') {
      page = Math.min(page + 1, pageCount);
    }
    if (action && action.name === 'first') {
      page = 1;
    }
    if (action && action.name === 'last') {
      page = pageCount;
    }
    page = Math.max(1, Math.min(page, pageCount));
    // @todo: #2.4 — получить список видимых страниц и вывести их
    const visiblePages = getPages(page, pageCount, 5);
    const pageButtons = visiblePages.map((pageNumber) => {
      const el = pageTemplate.cloneNode(true);
      return createPage(el, pageNumber, pageNumber === page);
    });
    pages.replaceChildren(...pageButtons);

    // @todo: #2.5 — обновить статус пагинации
    totalRows.textContent = data.length;
    const start = (page - 1) * rowsPerPage;
    fromRow.textContent = data.length === 0 ? 0 : start + 1;
    toRow.textContent = Math.min(start + rowsPerPage, data.length);
    // @todo: #2.2 — посчитать сколько строк нужно пропустить и получить срез данных
    return data.slice(start, start + rowsPerPage);
  };
};
