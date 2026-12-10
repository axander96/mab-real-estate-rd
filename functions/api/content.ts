import { errorResponse, json, readSiteContent, type Env } from './_lib';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    return json(await readSiteContent(env.DB));
  } catch (error) {
    console.error('Unable to load public site content', error);
    return errorResponse('No se pudo cargar el contenido del sitio.', 500);
  }
};
