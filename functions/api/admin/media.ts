import { errorResponse, json, type Env } from '../_lib';

const imageTypes = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse('No se pudo leer el archivo enviado.', 400);
  }

  const file = form.get('file');
  if (!(file instanceof File)) return errorResponse('Selecciona una imagen para subir.', 400);
  const extension = imageTypes.get(file.type);
  if (!extension) return errorResponse('Solo se permiten imágenes JPG, PNG o WebP.', 415);
  if (file.size === 0 || file.size > 10 * 1024 * 1024) {
    return errorResponse('La imagen debe pesar menos de 10 MB.', 413);
  }

  const key = `${crypto.randomUUID()}.${extension}`;
  try {
    await env.PROPERTY_IMAGES.put(key, file.stream(), {
      httpMetadata: {
        contentType: file.type,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });
    return json({ url: `/api/media/${key}` }, 201);
  } catch (error) {
    console.error('Unable to upload property image to R2', error);
    return errorResponse('No se pudo guardar la imagen en el almacenamiento.', 500);
  }
};
