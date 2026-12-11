import { errorResponse, json, type AdminContextData, type Env } from '../../_lib';

export const onRequestDelete: PagesFunction<Env, 'id', AdminContextData> = async ({ env, data, params }) => {
  if (data.identity.role !== 'admin') return errorResponse('Solo administración puede eliminar contactos.', 403);

  const id = typeof params.id === 'string' ? params.id.trim() : '';
  if (!id || id.length > 100) return errorResponse('El contacto no existe.', 404);
  try {
    const result = await env.DB.prepare('DELETE FROM leads WHERE id = ?').bind(id).run();
    if (!result.meta.changes) return errorResponse('El contacto no existe.', 404);
    return json({ message: 'Contacto eliminado.' });
  } catch (error) {
    console.error('Unable to delete contact request', error);
    return errorResponse('No se pudo eliminar el contacto.', 500);
  }
};
