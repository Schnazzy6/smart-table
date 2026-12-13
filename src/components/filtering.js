const dateMask = '****-**-**';
const datePrefix = /^[\d*]{4}(?:-[\d*]{0,2}|-[\d*]{2}-[\d*]{0,2})?$/;
const monthDayPattern = /^\d{2}-\d{2}$/;

function formatDateFilter(value) {
  // API принимает неполную дату в формате YYYY-MM-DD со звёздочками.
  if (monthDayPattern.test(value)) {
    return `****-${value}`;
  }

  return datePrefix.test(value) ? value + dateMask.slice(value.length) : value;
}

export function initFiltering(elements) {
  const updateIndexes = (filterElements, indexes) => {
    Object.entries(indexes).forEach(([elementName, index]) => {
      const options = Object.values(index).map((name) => {
        const option = document.createElement('option');
        option.textContent = name;
        option.value = name;
        return option;
      });
      filterElements[elementName].append(...options);
    });
  };

  const applyFiltering = (query, state, action) => {
    const clearedField = action?.name === 'clear' ? action.dataset.field : '';
    if (clearedField) {
      const input = action.parentElement.querySelector('input');
      input.value = '';
    }

    const filter = {};
    for (const element of Object.values(elements)) {
      if (
        !['INPUT', 'SELECT'].includes(element.tagName) ||
        element.name === clearedField
      ) {
        continue;
      }

      const value = state[element.name]?.trim();
      if (value) {
        filter[`filter[${element.name}]`] =
          element.name === 'date' ? formatDateFilter(value) : value;
      }
    }

    return { ...query, ...filter };
  };

  return { applyFiltering, updateIndexes };
}
