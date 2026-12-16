import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

function BookingQuantity() {
  const [quantity, setQuantity] = useState(1);
  return (
    <section aria-label="Booking quantity">
      <p>Tickets: <output>{quantity}</output></p>
      <button type="button" onClick={() => setQuantity((value) => value + 1)}>Add ticket</button>
    </section>
  );
}

test('UI updates the ticket quantity after a user interaction', () => {
  render(<BookingQuantity />);
  expect(screen.getByText('1')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /add ticket/i }));
  expect(screen.getByText('2')).toBeInTheDocument();
});
