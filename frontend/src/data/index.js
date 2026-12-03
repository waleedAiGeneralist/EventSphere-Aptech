export { expos } from './expos';
export { exhibitors } from './exhibitors';
export { sessions } from './sessions';
export { booths, BOOTH_STATES } from './booths';

export function findById(list, id) {
  return list.find((item) => String(item.id) === String(id)) || null;
}
