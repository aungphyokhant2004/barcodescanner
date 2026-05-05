import React, { useState, useEffect, useRef } from "react";
import { BrowserMultiFormatReader } from "@zxing/library";
import { Trash2, Search, Power, PowerOff, ArrowRight, QrCode, Printer, X, Check } from "lucide-react";

export default function BarcodePOS() {
  const [masterData] = useState([
    { BarcodeId: "100001", ItemsName: "Coca-Cola 330ml", Price: 1500 },
    { BarcodeId: "100002", ItemsName: "Pepsi 330ml", Price: 1400 },
    { BarcodeId: "100003", ItemsName: "Sprite 330ml", Price: 1400 },
    { BarcodeId: "100004", ItemsName: "Sunkist Orange", Price: 1600 },
    { BarcodeId: "100050", ItemsName: "Dish Soap Liquid", Price: 2500 },
  ]);

  const videoRef = useRef(null);
  const codeReader = useRef(new BrowserMultiFormatReader());

  const [isScanning, setIsScanning] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredItems, setFilteredItems] = useState([]);
  const [cartList, setCartList] = useState([]);
  const [step, setStep] = useState("idle"); // idle, confirming, paid
  const [paymentType, setPaymentType] = useState("");
  const [purchaseTime, setPurchaseTime] = useState("");

  useEffect(() => {
    if (isScanning && videoRef.current) {
      codeReader.current.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
        if (result) setSearchQuery(result.getText());
      });
    } else {
      codeReader.current.reset();
    }
    return () => codeReader.current.reset();
  }, [isScanning]);

  useEffect(() => {
    if (searchQuery.length > 0) {
      const results = masterData.filter((item) => item.BarcodeId.includes(searchQuery));
      setFilteredItems(results);
    } else {
      setFilteredItems([]);
    }
  }, [searchQuery]);

  const handleAddToCart = (item) => {
    const existingItem = cartList.find((i) => i.BarcodeId === item.BarcodeId);
    if (existingItem) {
      setCartList(cartList.map((i) => (i.BarcodeId === item.BarcodeId ? { ...i, qty: i.qty + 1 } : i)));
    } else {
      setCartList([...cartList, { ...item, qty: 1, cartId: Date.now() }]);
    }
    setSearchQuery("");
  };

  const removeItem = (id) => setCartList(cartList.filter((i) => i.cartId !== id));
  const totalPrice = cartList.reduce((sum, item) => sum + item.Price * item.qty, 0);

  // Payment Logic
  const onConfirmCheckout = () => setStep("confirming");
  const onCancelPayment = () => {
    setStep("idle");
    setPaymentType("");
  };
  const onAcceptPayment = () => {
    setPurchaseTime(new Date().toLocaleString());
    setStep("paid");
  };

  return (
    <div className="container-fluid py-4 bg-light min-vh-100">
      <style>{`
        @media print {
          .d-print-none { display: none !important; }
          .d-print-block { display: block !important; }
          body { background: white; }
          .receipt-paper { 
            width: 80mm; 
            margin: 0 auto; 
            padding: 5mm; 
            font-family: 'Courier New', monospace; 
            font-size: 12px;
            line-height: 1.4;
          }
          .dashed-line { border-bottom: 1px dashed #000; margin: 8px 0; }
        }
      `}</style>

      <div className="row g-4 d-print-none justify-content-center">
        {/* Control Panel */}
        <div className="col-md-5">
          <div className="card shadow-sm border-0 mb-3 rounded-4">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold m-0">SCANNER / INPUT</h6>
                <button
                  className={`btn btn-sm ${isScanning ? "btn-success" : "btn-danger"} rounded-pill px-3`}
                  onClick={() => setIsScanning(!isScanning)}>
                  {isScanning ? "Scanner On" : "Scanner Off"}
                </button>
              </div>

              <div className="bg-dark rounded-3 mb-3 " style={{ height: "200px" }}>
                <video ref={videoRef} className="w-100 h-100 object-cover" />
              </div>

              <div className="input-group mb-3 shadow-sm rounded-3 overflow-hidden">
                <span className="input-group-text bg-white border-0">
                  <Search size={18} />
                </span>
                <input
                  type="text"
                  className="form-control border-0"
                  placeholder="Barcode ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && filteredItems.length > 0 && handleAddToCart(filteredItems[0])}
                />
              </div>

              <div className="list-group border-0 shadow-sm">
                {filteredItems.map((item) => (
                  <button
                    key={item.BarcodeId}
                    className="list-group-item list-group-item-action d-flex justify-content-between border-0 py-3"
                    onClick={() => handleAddToCart(item)}>
                    <span className="fw-bold">{item.ItemsName}</span>
                    <span className="text-primary font-monospace">{item.Price} MMK</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Payment UI */}
          {step === "confirming" && (
            <div className="card shadow-sm border-0 p-4 rounded-4 animate__animated animate__fadeInUp">
              <h5 className="fw-bold text-center mb-4">CHOOSE PAYMENT</h5>
              <div className="d-flex gap-3 mb-4">
                <button
                  className={`btn w-100 py-3 rounded-3 fw-bold ${paymentType === "kpay" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => setPaymentType("kpay")}>
                  K-Pay
                </button>
                <button
                  className={`btn w-100 py-3 rounded-3 fw-bold ${paymentType === "wave" ? "btn-warning text-white" : "btn-outline-warning"}`}
                  onClick={() => setPaymentType("wave")}>
                  WavePay
                </button>
              </div>

              {paymentType && (
                <div className="text-center">
                  <div className="p-4 bg-light rounded-4 mb-4 border-dashed">
                    <QrCode size={140} className={`mx-auto ${paymentType === "kpay" ? "text-primary" : "text-danger"}`} />
                    <p className="mt-3 fw-bold mb-0 text-uppercase">{paymentType} SCAN TO PAY</p>
                  </div>
                  <div className="d-flex gap-2">
                    <button className="btn btn-outline-secondary w-100 py-2 rounded-3" onClick={onCancelPayment}>
                      <X size={18} /> CANCEL
                    </button>
                    <button className="btn btn-success w-100 py-2 rounded-3 fw-bold" onClick={onAcceptPayment}>
                      <Check size={18} /> ACCEPT
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Receipt Preview */}
        <div className="col-md-6">
          <div className="card shadow-sm border-0 rounded-4 overflow-hidden h-100">
            <div className="card-header bg-white py-3 border-0">
              <h6 className="fw-bold mb-0 text-primary">CUSTOMER LIST</h6>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive" style={{ minHeight: "350px" }}>
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small">
                    <tr>
                      <th className="ps-4">ITEM</th>
                      <th className="text-center">QTY</th>
                      <th className="text-end">AMOUNT</th>
                      <th className="text-center">#</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartList.map((item) => (
                      <tr key={item.cartId}>
                        <td className="ps-4 font-monospace small">{item.ItemsName}</td>
                        <td className="text-center fw-bold">{item.qty}</td>
                        <td className="text-end font-monospace">{(item.Price * item.qty).toLocaleString()}</td>
                        <td className="text-center">
                          <button className="btn btn-sm text-danger" onClick={() => removeItem(item.cartId)}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="card-footer bg-white p-4 border-0">
              <div className="d-flex justify-content-between mb-4 border-top pt-3">
                <span className="h5 fw-bold text-muted">TOTAL</span>
                <span className="h3 fw-bold text-primary">{totalPrice.toLocaleString()} MMK</span>
              </div>
              {step === "idle" && (
                <button className="btn btn-primary w-100 py-3 rounded-3 fw-bold shadow" onClick={onConfirmCheckout} disabled={cartList.length === 0}>
                  CONFIRM CHECKOUT <ArrowRight size={18} />
                </button>
              )}
              {step === "paid" && (
                <div className="d-flex gap-3 animate__animated animate__fadeIn">
                  <button
                    className="btn btn-outline-dark w-100 py-3 fw-bold"
                    onClick={() => {
                      setCartList([]);
                      setStep("idle");
                      setPaymentType("");
                    }}>
                    NEW SALE
                  </button>
                  <button className="btn btn-dark w-100 py-3 fw-bold" onClick={() => window.print()}>
                    <Printer size={18} className="me-2" /> PRINT RECEIPT
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* --- SUPERMARKET RECEIPT (80mm) --- */}
      <div className="d-none d-print-block receipt-paper">
        <div className="text-center">
          <h4 style={{ margin: "0" }}>HARLAN RESTAURANT</h4>
          <p style={{ margin: "5px 0" }}>Yangon, Myanmar</p>
          <div className="dashed-line"></div>
        </div>

        <div style={{ fontSize: "11px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold" }}>
            <span>DESCRIPTION</span>
            <span>AMT</span>
          </div>
          <div className="dashed-line"></div>
          {cartList.map((item) => (
            <div key={item.cartId} style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
              <span>
                {item.ItemsName} x{item.qty}
              </span>
              <span>{(item.Price * item.qty).toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div className="dashed-line"></div>
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: "13px" }}>
          <span>TOTAL:</span>
          <span>{totalPrice.toLocaleString()} MMK</span>
        </div>
        <div className="dashed-line"></div>

        <div className="text-center" style={{ marginTop: "15px" }}>
          <p style={{ margin: "0", fontWeight: "bold" }}>PAYMENT: {paymentType.toUpperCase()} SUCCESS ✅</p>
          <p style={{ margin: "5px 0", fontSize: "10px" }}>Time: {purchaseTime}</p>
          <p style={{ marginTop: "10px" }}>ဝယ်ယူအားပေးမှုကို အထူးကျေးဇူးတင်ပါသည်။</p>
          <p style={{ margin: "0" }}>နောက်တစ်ခါလည်း လာခဲ့ပါဦးနော်။</p>
          <p style={{ marginTop: "10px", fontSize: "10px" }}>--- THANK YOU ---</p>
        </div>
      </div>
    </div>
  );
}
