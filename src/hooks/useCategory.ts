import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { fetchCategory } from '../api/category.api';
import { Category } from '../models/category.model';
import { queryKeys } from '@/api/queryKeys';
import { QUERYSTRING } from '../constants/querystring';

export const useCategory = () => {
  const location = useLocation();
  const { data } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: fetchCategory,
    staleTime: 5 * 60 * 1000, // 카테고리는 거의 바뀌지 않는다
  });

  const category = useMemo<Category[]>(() => {
    if (!data) return [];

    const activeId = new URLSearchParams(location.search).get(
      QUERYSTRING.CATEGORY_ID
    );
    return [{ id: null, name: '전체' }, ...data].map((item) => ({
      ...item,
      isActive: !!activeId && item.id === Number(activeId),
    }));
  }, [data, location.search]);

  return { category };
};
