import Pagination from './Pagination.vue';

export { Pagination };
export type { PaginationProps, PaginationEmits } from './types';
export {
  paginationProps,
  buildPagerSegments,
  clampPage,
  totalPagesOf,
} from './types';
