export interface FilterConfig<T> {
  field: keyof T;
  operator: 'equals' | 'contains' | 'greaterThan' | 'lessThan' | 'between' | 'in' | 'notIn';
  value: any;
  secondaryValue?: any; // For 'between' operator
}

export interface SortConfig<T> {
  field: keyof T;
  direction: 'asc' | 'desc';
}

export interface FilterOptions<T> {
  filters: FilterConfig<T>[];
  sort?: SortConfig<T>;
  page?: number;
  pageSize?: number;
}

export function applyFilters<T>(data: T[], options: FilterOptions<T>): T[] {
  let filteredData = [...data];

  // Apply filters
  for (const filter of options.filters) {
    filteredData = filteredData.filter(item => {
      const value = item[filter.field];

      switch (filter.operator) {
        case 'equals':
          return value === filter.value;
        
        case 'contains':
          return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
        
        case 'greaterThan':
          return value > filter.value;
        
        case 'lessThan':
          return value < filter.value;
        
        case 'between':
          return value >= filter.value && value <= (filter.secondaryValue ?? filter.value);
        
        case 'in':
          return Array.isArray(filter.value) && filter.value.includes(value);
        
        case 'notIn':
          return Array.isArray(filter.value) && !filter.value.includes(value);
        
        default:
          return true;
      }
    });
  }

  // Apply sorting
  if (options.sort) {
    filteredData.sort((a, b) => {
      const aValue = a[options.sort!.field];
      const bValue = b[options.sort!.field];
      
      if (aValue < bValue) return options.sort!.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return options.sort!.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Apply pagination
  if (options.page !== undefined && options.pageSize) {
    const start = options.page * options.pageSize;
    filteredData = filteredData.slice(start, start + options.pageSize);
  }

  return filteredData;
}

export function createFilterConfig<T>(
  field: keyof T,
  operator: FilterConfig<T>['operator'],
  value: any,
  secondaryValue?: any
): FilterConfig<T> {
  return {
    field,
    operator,
    value,
    secondaryValue
  };
}

export function createSortConfig<T>(
  field: keyof T,
  direction: 'asc' | 'desc' = 'asc'
): SortConfig<T> {
  return {
    field,
    direction
  };
}