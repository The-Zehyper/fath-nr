'use client';

import dynamic from 'next/dynamic';

export const WorldBackground = dynamic(() => import('@/components/WorldBackground').then((m) => m.WorldBackground), { ssr: false });
