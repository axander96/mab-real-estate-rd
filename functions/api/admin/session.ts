import { json, type AdminContextData, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = ({ data }) => json(data.identity);
