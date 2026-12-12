import { errorResponse, json, type AdminContextData, type Env } from '../_lib';
import type { PropertyLocationOption } from '../../../src/types';

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = async ({ env }) => {
  try {
    const { results } = await env.DB.prepare(
      "SELECT DISTINCT json_extract(data_json, '$.province') AS province, json_extract(data_json, '$.location') AS location FROM properties",
    ).all<{ province: unknown; location: unknown }>();
    const locations: PropertyLocationOption[] = results.flatMap(({ province, location }) => {
      if (typeof province !== 'string' || typeof location !== 'string') return [];
      const cleanProvince = province.trim();
      const cleanLocation = location.trim();
      return cleanProvince && cleanLocation
        ? [{ province: cleanProvince, location: cleanLocation }]
        : [];
    });

    return json(locations);
  } catch (error) {
    console.error('Unable to load shared property locations', error);
    return errorResponse('No se pudieron cargar los municipios existentes.', 500);
  }
};
