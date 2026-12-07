import { PriceBreakdown } from '../pricing';

interface PriceSummaryProps {
  breakdown: PriceBreakdown;
}

export function PriceSummary({ breakdown }: PriceSummaryProps) {
  if (breakdown.lineItems.length === 0) {
    return (
      <div className="price-card">
        <p className="price-empty">Draw a countertop shape to see pricing.</p>
      </div>
    );
  }

  return (
    <div className="price-card">
      <ul className="price-lines">
        {breakdown.lineItems.map((item, index) => (
          <li className="line-item" key={index}>
            <span>{item.label}</span>
            <span>${item.amount.toFixed(2)}</span>
          </li>
        ))}
      </ul>
      <div className="total-row">
        <span>Total</span>
        <span>${breakdown.total.toFixed(2)}</span>
      </div>
    </div>
  );
}
