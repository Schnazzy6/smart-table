import { sortMap } from '../lib/sort.js';

export function initSorting(columns) {
  return (query, _state, action) => {
    if (action?.name === 'sort') {
      action.dataset.value = sortMap[action.dataset.value];
      columns.forEach((column) => {
        if (column !== action) {
          column.dataset.value = 'none';
        }
      });
    }

    const column = columns.find(({ dataset }) => dataset.value !== 'none');
    return column
      ? { ...query, sort: `${column.dataset.field}:${column.dataset.value}` }
      : query;
  };
}
