import { errorResponse, json, readPropertyRows, type Env } from './_lib';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const properties = await readPropertyRows(env.DB, 'published');
    return json(properties.map(({ status: _status, ownerEmail: _ownerEmail, ...property }) => property));
  } catch (error) {
    console.error('Unable to load public property catalog', error);
    return errorResponse('No se pudo cargar el catálogo de propiedades.', 500);
  }
};
