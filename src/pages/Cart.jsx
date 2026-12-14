import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/data";
import { useSeo } from "../hooks";

export default function Cart() {
  const cart = useCart();
  useSeo("Your cart");

  if (!cart.count) {
    return <div className="state"><h1>Your cart is empty</h1><Link className="button" to="/food">Browse restaurants</Link></div>;
  }
  return (
    <div className="container narrow">
      <h1>Cart: {cart.name}</h1>
      <ul className="menu panel">
        {cart.lines.map((l) => (
          <li key={l.name}>
            <span>{l.name}</span>
            <div className="row">
              <button className="icon-button" onClick={() => cart.setQty(l.name, l.qty - 1)} aria-label={`One less ${l.name}`}>−</button>
              <output>{l.qty}</output>
              <button className="icon-button" onClick={() => cart.setQty(l.name, l.qty + 1)} aria-label={`One more ${l.name}`}>+</button>
            </div>
            <strong>₹{l.qty * l.price}</strong>
          </li>
        ))}
      </ul>
      <p className="row between total"><span>Subtotal</span><strong>₹{cart.subtotal}</strong></p>
      <p className="hint">Delivery fee ₹40 (free for Premium members).</p>
      <div className="row between">
        <button className="button ghost" onClick={cart.clear}>Clear cart</button>
        <Link className="button" to={`/book/${cart.itemId}`}>Checkout</Link>
      </div>
    </div>
  );
}
