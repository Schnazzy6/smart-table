const BASE_URL = 'https://webinars.webdev.education-services.ru/sp7-api';

async function getJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

export function initData(baseUrl = BASE_URL) {
  let indexesRequest;
  let lastQuery;
  let lastRequest;

  const getIndexes = async () => {
    if (!indexesRequest) {
      indexesRequest = Promise.all([
        getJson(`${baseUrl}/sellers`),
        getJson(`${baseUrl}/customers`),
      ])
        .then(([sellers, customers]) => ({ sellers, customers }))
        .catch((error) => {
          indexesRequest = undefined;
          throw error;
        });
    }

    return indexesRequest;
  };

  const getRecords = async (query = {}, isUpdated = false) => {
    const nextQuery = new URLSearchParams(query).toString();

    if (nextQuery === lastQuery && !isUpdated) {
      return lastRequest;
    }

    const request = Promise.all([
      getIndexes(),
      getJson(`${baseUrl}/records?${nextQuery}`),
    ]).then(([{ sellers, customers }, records]) => ({
      total: records.total,
      items: records.items.map((item) => ({
        id: item.receipt_id,
        date: item.date,
        seller: sellers[item.seller_id],
        customer: customers[item.customer_id],
        total: item.total_amount,
      })),
    }));

    lastQuery = nextQuery;
    lastRequest = request;

    try {
      return await request;
    } catch (error) {
      if (lastRequest === request) {
        lastQuery = undefined;
        lastRequest = undefined;
      }

      throw error;
    }
  };

  return { getIndexes, getRecords };
}
