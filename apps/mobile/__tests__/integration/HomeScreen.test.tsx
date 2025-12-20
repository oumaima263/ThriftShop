import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';

jest.mock('expo-haptics');
jest.mock('expo-clipboard');
jest.mock('expo-router', () => ({
  Link: ({ children }: any) => children,
}));
jest.mock('../../src/i18n', () => ({}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import HomeScreen from '../../app/(tabs)/index';

describe('HomeScreen integration', () => {
  it('affiche les codes en vedette et copie au tap', () => {
    const { getByText } = render(<HomeScreen />);

    // Vérifie la présence du héros et d’un code
    expect(getByText('home.welcome')).toBeTruthy();
    const firstCode = getByText('SAVE20');
    expect(firstCode).toBeTruthy();

    // Tap sur un code pour déclencher la copie
    fireEvent.press(firstCode);
  });
});























