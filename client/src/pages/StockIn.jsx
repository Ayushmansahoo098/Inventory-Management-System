import StockMovementPage from '../components/StockMovementPage.jsx';

export default function StockIn() {
  return (
    <StockMovementPage
      title="Stock In"
      subtitle="Receive goods and immediately update your inventory totals."
      endpoint="/stock/in"
      historyType="STOCK_IN"
      submitLabel="Record stock in"
      noteLabel="Receiving note"
      mode="increase"
      accent="green"
    />
  );
}

