import { HttpResponse, http } from 'msw';
import { API_BASE_URL } from '../constants/api';
import { Banner } from '@/models/banner.model';

const bannerData: Banner[] = [
  {
    id: 1,
    title: '신간 출시: 아주 작은 습관의 힘',
    description: '더 나은 습관으로 삶을 바꿔보세요. 지금 시작하세요.',
    image: '/images/banners/banner-1.svg',
    url: 'http://some.url',
    target: '_blank',
  },
  {
    id: 2,
    title: '무라카미 하루키 신작',
    description: '무라카미의 몽환적인 세계를 지금 바로 경험해보세요.',
    image: '/images/banners/banner-2.svg',
    url: 'http://some.url',
    target: '_self',
  },
  {
    id: 3,
    title: '봄맞이 도서 할인!',
    description: '선택된 소설 최대 40% 할인. 기간 한정!',
    image: '/images/banners/banner-3.svg',
    url: 'http://some.url',
    target: '_blank',
  },
];

export const banners = http.get(`${API_BASE_URL}/banners`, () => {
  return HttpResponse.json(bannerData, {
    status: 200,
  });
});
