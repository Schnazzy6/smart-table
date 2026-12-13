import { getPages } from '../lib/utils.js';

export const initPagination = (
  { pages, fromRow, toRow, totalRows },
  createPage,
) => {
  const pageTemplate = pages.firstElementChild.cloneNode(true);
  pages.firstElementChild.remove();
  let pageCount = 1;

  const applyPagination = (query, state, action) => {
    const limit = state.rowsPerPage;
    let page = state.page;

    if (action?.name === 'prev') {
      page = Math.max(page - 1, 1);
    }
    if (action?.name === 'next') {
      page = Math.min(page + 1, pageCount);
    }
    if (action?.name === 'first') {
      page = 1;
    }
    if (action?.name === 'last') {
      page = pageCount;
    }

    return { ...query, limit, page: Math.max(1, page) };
  };

  const updatePagination = (total, { page, limit }) => {
    pageCount = Math.ceil(total / limit);
    const visiblePages = getPages(page, pageCount, 5);
    const pageButtons = visiblePages.map((pageNumber) => {
      const pageButton = pageTemplate.cloneNode(true);
      return createPage(pageButton, pageNumber, pageNumber === page);
    });
    pages.replaceChildren(...pageButtons);

    const firstRowIndex = (page - 1) * limit;
    totalRows.textContent = total;
    fromRow.textContent = total === 0 ? 0 : firstRowIndex + 1;
    toRow.textContent = Math.min(firstRowIndex + limit, total);
  };

  return { applyPagination, updatePagination };
};
