import './fonts/ys-display/fonts.css';
import './style.css';

import { initData } from './data.js';
import { processFormData } from './lib/utils.js';
import { initTable } from './components/table.js';
import { initPagination } from './components/pagination.js';
import { initFiltering } from './components/filtering.js';
import { initSearching } from './components/searching.js';
import { initSorting } from './components/sorting.js';

const api = initData();
let latestRender = 0;
let indexesLoaded = false;

function collectState() {
  const state = processFormData(new FormData(sampleTable.container));

  return {
    ...state,
    rowsPerPage: Number(state.rowsPerPage),
    page: Number(state.page ?? 1),
  };
}

async function render(action) {
  const renderId = ++latestRender;
  const state = collectState();
  let query = applySearching({}, state);
  query = applyFiltering(query, state, action);
  query = applySorting(query, action);
  query = applyPagination(query, state, action);

  try {
    if (!indexesLoaded) {
      await init();
      if (renderId !== latestRender) {
        return;
      }
    }

    let { total, items } = await api.getRecords(query);

    while (renderId === latestRender && total > 0) {
      const lastPage = Math.ceil(total / query.limit);
      if (query.page <= lastPage) {
        break;
      }

      query = { ...query, page: lastPage };
      ({ total, items } = await api.getRecords(query));
    }

    if (renderId === latestRender) {
      updatePagination(total, query);
      sampleTable.render(items);
      requestError.hidden = true;
    }
  } catch {
    if (renderId === latestRender) {
      requestError.hidden = false;
    }
  }
}

const sampleTable = initTable(
  {
    tableTemplate: 'table',
    rowTemplate: 'row',
    before: ['search', 'header', 'filter'],
    after: ['pagination'],
  },
  render,
);

const { applyPagination, updatePagination } = initPagination(
  sampleTable.pagination.elements,
  (pageButton, page, isCurrent) => {
    const input = pageButton.querySelector('input');
    input.value = page;
    input.checked = isCurrent;
    const label = pageButton.querySelector('span');
    label.textContent = page;
    pageButton.setAttribute('aria-label', `Goto page ${page}`);
    return pageButton;
  },
);
const { applyFiltering, updateIndexes } = initFiltering(
  sampleTable.filter.elements,
);
const applySearching = initSearching('search');
const applySorting = initSorting([
  sampleTable.header.elements.sortByDate,
  sampleTable.header.elements.sortByTotal,
]);

const appRoot = document.querySelector('#app');
const requestError = appRoot.querySelector('.table-error');
appRoot.appendChild(sampleTable.container);

async function init() {
  const { sellers } = await api.getIndexes();
  if (!indexesLoaded) {
    updateIndexes(sampleTable.filter.elements, { searchBySeller: sellers });
    indexesLoaded = true;
  }
}

render();
