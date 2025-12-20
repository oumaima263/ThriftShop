import React from 'react';
import { render, waitFor } from '@testing-library/react-native';

jest.mock('expo-haptics');
jest.mock('expo-clipboard');
jest.mock('expo-router', () => ({
  Link: ({ children }: any) => children,
}));
jest.mock('../../src/i18n', () => ({}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('../../src/services/api', () => ({
  fetchFeaturedCodes: jest.fn().mockResolvedValue({
    codes: [
      {
        id: '1',
        code: 'REALCODE',
        merchantId: 'm1',
        merchant: {
          id: 'm1',
          name: 'Zalando',
          slug: 'zalando',
          domain: 'zalando.com',
          logo: 'https://logo.clearbit.com/zalando.com',
          categoryId: 'c1',
          countries: ['FR'],
          isActive: true,
          createdAt: '',
          updatedAt: '',
        },
        discountType: 'PERCENTAGE',
        discountValue: 10,
        isActive: true,
        source: 'YOUTUBE',
        verificationStatus: 'VERIFIED',
        successCount: 10,
        failCount: 1,
        successRate: 0.9,
        isExclusive: false,
        isStackable: false,
        description: '10% off',
        createdAt: '',
        updatedAt: '',
      },
    ],
  }),
}));

import HomeScreen from '../../app/(tabs)/index';

describe('HomeScreen fetch codes', () => {
  it('charge et affiche des codes depuis l’API', async () => {
    const { getByText } = render(<HomeScreen />);

    await waitFor(() => {
      expect(getByText('REALCODE')).toBeTruthy();
    });
  });
});






















