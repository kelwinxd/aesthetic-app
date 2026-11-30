import { APP_NAME } from '@aesthetic/core';
import { render } from '@testing-library/react-native';

import { ThemedText } from '@/components/themed-text';

describe('<ThemedText />', () => {
  test('renderiza o texto recebido (nome do app vindo de @aesthetic/core)', async () => {
    const { getByText } = await render(<ThemedText type="title">{APP_NAME}</ThemedText>);
    getByText('Aesthetic Finder');
  });
});
