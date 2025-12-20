import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { CouponCard } from '../../src/components/CouponCard';

jest.mock('expo-clipboard');
jest.mock('expo-haptics');
jest.mock('../../src/services/affiliateService', () => ({
  openShopLink: jest.fn().mockResolvedValue(undefined),
  supportsCouponInUrl: jest.fn().mockReturnValue(false),
}));

describe('CouponCard', () => {
  it('affiche le code et le badge de réduction', () => {
    const { getByText } = render(
      <CouponCard
        id="c1"
        code="SAVE20"
        merchant={{ name: 'Zalando', domain: 'zalando.com' }}
        discountType="PERCENTAGE"
        discountValue={20}
        description="20% off"
      />
    );

    expect(getByText('SAVE20')).toBeTruthy();
    expect(getByText('20%')).toBeTruthy();
    expect(getByText('20% off')).toBeTruthy();
  });

  it('copie le code et affiche ✓', async () => {
    jest.useFakeTimers();
    const { getByText } = render(
      <CouponCard
        id="c1"
        code="SAVE20"
        merchant={{ name: 'Zalando', domain: 'zalando.com' }}
        discountType="PERCENTAGE"
        discountValue={20}
        description="20% off"
      />
    );

    const copyBtn = getByText('📋');
    fireEvent.press(copyBtn);

    await waitFor(() => expect(getByText('✓')).toBeTruthy());

    jest.runAllTimers();
    jest.useRealTimers();
  });

  it('affiche une alerte si le code n’est pas dans l’URL', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { getByText } = render(
      <CouponCard
        id="c1"
        code="SAVE20"
        merchant={{ name: 'Zalando', domain: 'zalando.com' }}
        discountType="PERCENTAGE"
        discountValue={20}
        description="20% off"
      />
    );

    fireEvent.press(getByText('🛒 Shop Now'));
    await waitFor(() => expect(alertSpy).toHaveBeenCalled());
    alertSpy.mockRestore();
  });
});























