import { errorResponse, json, readAdvisorRows, type Env } from './_lib';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const advisors = await readAdvisorRows(env.DB, true);
    return json(advisors.map(({ active: _active, canEditPhoto: _canEditPhoto, canEditBio: _canEditBio, ...advisor }) => advisor));
  } catch (error) {
    console.error('Unable to load public advisor directory', error);
    return errorResponse('No se pudo cargar el directorio de asesores.', 500);
  }
};
