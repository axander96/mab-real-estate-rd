import { errorResponse, json, readMortgageLinks, type Env } from './_lib';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    return json(await readMortgageLinks(env.DB));
  } catch (error) {
    console.error('Unable to load public mortgage bank links', error);
    return errorResponse('No se pudieron cargar los enlaces bancarios.', 500);
  }
};
