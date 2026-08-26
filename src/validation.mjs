import { invalidInput } from './errors.mjs';

export function requiredText(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw invalidInput(`${label} is required`);
  return value.trim();
}

export function disclosureClass(value) {
  const result = requiredText(value, 'disclosure class');
  const allowed = ['contractual', 'regulatory', 'operational'];
  if (!allowed.includes(result)) throw invalidInput('disclosure class is invalid');
  return result;
}

export function actorFromHeaders(headers) {
  return {
    id: headers['x-actor-id'],
    role: headers['x-actor-role']
  };
}
