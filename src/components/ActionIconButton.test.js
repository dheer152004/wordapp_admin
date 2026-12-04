import React from 'react';
import { render, screen } from '@testing-library/react';
import { Pencil } from 'lucide-react';
import ActionIconButton from './ActionIconButton';

test('exposes its action name to assistive technology and on hover', () => {
  render(<ActionIconButton icon={Pencil} label="Edit word" onClick={() => {}} />);

  const button = screen.getByRole('button', { name: 'Edit word' });
  expect(button).toHaveAttribute('title', 'Edit word');
  expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
});
