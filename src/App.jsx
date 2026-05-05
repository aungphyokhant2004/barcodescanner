import "bootstrap/dist/css/bootstrap.min.css";
import BarcodeScanner from "./components/BarCodeScanner";

function App() {
  return (
    <div className="min-vh-100 bg-light">
      <BarcodeScanner />
    </div>
  );
}

export default App;
