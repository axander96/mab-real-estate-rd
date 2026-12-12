import type { AdminContextData } from '../_lib';

export function leadVisibilityScope(identity: AdminContextData['identity']) {
  return identity.role === 'admin'
    ? { clause: '1 = 1', bindings: [] as string[] }
    : {
      clause: `l.source = 'property'
        AND COALESCE(p.owner_email, json_extract(p.data_json, '$.advisorEmail')) COLLATE NOCASE = ?`,
      bindings: [identity.email],
    };
}
