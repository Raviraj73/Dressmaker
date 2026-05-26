import React, { useState, useEffect } from "react";
import { CreditCard, Calendar, Truck, PackageCheck, Map, ArrowRight, DollarSign, Ruler, AlertCircle, Sparkles, CheckCircle2 } from "lucide-react";
import { Order, Tailor, Measurements } from "../types";

interface OrderManagementProps {
  orders: Order[];
  tailors: Tailor[];
  savedMeasurements: Measurements | null;
  onUpdateStatus: (id: string, newStatus: Order["status"], paymentDetails?: Order["paymentDetails"]) => void;
  onAddOrder: (order: Partial<Order>) => void;
  isOrderFormOpen: boolean;
  setIsOrderFormOpen: (open: boolean) => void;
  selectedTailorForOrder: Tailor | null;
  initialOrderFields: { fabric: string; notes: string; measurements?: Measurements } | null;
}

export default function OrderManagement({
  orders,
  tailors,
  savedMeasurements,
  onUpdateStatus,
  onAddOrder,
  isOrderFormOpen,
  setIsOrderFormOpen,
  selectedTailorForOrder,
  initialOrderFields
}: OrderManagementProps) {
  // New Order Form States
  const [selectedTailorId, setSelectedTailorId] = useState<string>("");
  const [fabric, setFabric] = useState<string>("");
  const [designNotes, setDesignNotes] = useState<string>("");
  const [totalAmount, setTotalAmount] = useState<number>(350);

  // Active Payment Simulation state
  const [activePaymentOrder, setActivePaymentOrder] = useState<Order | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);
  const [paymentStep, setPaymentStep] = useState<number>(1); // 1: Invoice details, 2: Verification, 3: Completed
  const [paymentMethod, setPaymentMethod] = useState<"card" | "upi" | "netbanking">("card");
  
  // Custom interactive card state variables
  const [cardNumber, setCardNumber] = useState<string>("");
  const [cardName, setCardName] = useState<string>("");
  const [cardExpiry, setCardExpiry] = useState<string>("");
  const [cardCvv, setCardCvv] = useState<string>("");
  const [isCardFlipped, setIsCardFlipped] = useState<boolean>(false);
  
  // UPI payment state variables
  const [upiId, setUpiId] = useState<string>("");
  
  // Net banking state variables
  const [selectedBank, setSelectedBank] = useState<string>("sbi");

  // Validation feedback
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Delivery Tracking detailed focus states
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [simulatedProgress, setSimulatedProgress] = useState<number>(0);
  const [alertInfo, setAlertInfo] = useState<string | null>(null);

  useEffect(() => {
    if (alertInfo) {
      const timer = setTimeout(() => setAlertInfo(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [alertInfo]);

  // Sync initial fields if passed down from AI Extraction shortcut click
  useEffect(() => {
    if (selectedTailorForOrder) {
      setSelectedTailorId(selectedTailorForOrder.id);
    }
    if (initialOrderFields) {
      setFabric(initialOrderFields.fabric || "");
      setDesignNotes(initialOrderFields.notes || "");
    }
  }, [selectedTailorForOrder, initialOrderFields]);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTailorId || !designNotes || !fabric) {
      setAlertInfo("Please select a tailor, fill in fabric specs and custom design requirements.");
      return;
    }

    const t = tailors.find(tailor => tailor.id === selectedTailorId);
    
    // Create prefilled coordinates if needed
    const mockOrder: Partial<Order> = {
      customerName: "Ravi Sharma",
      tailorId: selectedTailorId,
      fabric: fabric,
      designNotes: designNotes,
      totalAmount: totalAmount,
      measurements: savedMeasurements || {}
    };

    onAddOrder(mockOrder);
    setIsOrderFormOpen(false);
    
    // Clean fields
    setFabric("");
    setDesignNotes("");
    setSelectedTailorId("");
    
    setAlertInfo("Bespoke Order registered! Proceed to Checkout to settle the payments.");
  };

  // Launch Razorpay Simulator Modal
  const openCheckoutSim = (order: Order) => {
    setActivePaymentOrder(order);
    setPaymentStep(1);
    setIsProcessingPayment(false);
    setPaymentError(null);
    setPaymentMethod("card");
    setCardNumber("");
    setCardName("Ravi Sharma");
    setCardExpiry("");
    setCardCvv("");
    setIsCardFlipped(false);
    setUpiId("");
  };

  const processMockPayment = () => {
    if (paymentMethod === "card") {
      const cleanNum = cardNumber.replace(/\s+/g, "");
      if (cleanNum.length < 15 || cleanNum.length > 16 || isNaN(Number(cleanNum))) {
        setPaymentError("Invalid Card: Must be a standard 15 or 16-digit number sequence.");
        return;
      }
      if (!cardName.trim()) {
        setPaymentError("Invalid Name: Please enter cardholder full name.");
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setPaymentError("Invalid Expiry: Use MM/YY format (e.g., 12/28).");
        return;
      }
      if (cardCvv.length < 3 || cardCvv.length > 4 || isNaN(Number(cardCvv))) {
        setPaymentError("Invalid CVV: Security code must be 3 or 4 digits.");
        return;
      }
    } else if (paymentMethod === "upi") {
      if (!upiId.trim() || !upiId.includes("@") || upiId.trim().length < 5) {
        setPaymentError("Invalid UPI address: Please supply identifier (e.g. user@okhdfc).");
        return;
      }
    }

    setPaymentError(null);
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setPaymentStep(2);
      
      // Simulate Razorpay HMAC SHA256 cryptographic verification delays
      setTimeout(() => {
        setPaymentStep(3);
        if (activePaymentOrder) {
          const transactionId = "pay_" + Math.random().toString(36).substring(2, 11);
          onUpdateStatus(activePaymentOrder.id, "PAYMENT_DONE", {
            transactionId,
            method: paymentMethod,
            paidAt: new Date().toISOString()
          });
        }
      }, 1800);
    }, 1500);
  };

  // Live Location Tracker animation loop inside browser canvas
  useEffect(() => {
    let trackingInterval: NodeJS.Timeout;
    if (trackingOrder && trackingOrder.status === "DISPATCHED") {
      trackingInterval = setInterval(() => {
        setSimulatedProgress(prev => {
          if (prev >= 100) {
            onUpdateStatus(trackingOrder.id, "DELIVERED");
            setTrackingOrder(null);
            setAlertInfo("Congratulations! Tailoring package arrived safely at your doorstep!");
            return 0;
          }
          return prev + 10;
        });
      }, 1500);
    }
    return () => clearInterval(trackingInterval);
  }, [trackingOrder]);

  return (
    <div id="order-dashboard" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Active Orders List left Side */}
      <div className="lg:col-span-8 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-widest font-mono">Bespoke Fitting Ledger</h3>
          <button
            onClick={() => setIsOrderFormOpen(true)}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-sans font-bold py-1.5 px-4 rounded-xl text-xs transition shadow-md shadow-amber-500/10 cursor-pointer"
          >
            Create New Custom Fit
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 p-12 text-center rounded-2xl">
            <PackageCheck className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <span className="text-xs text-slate-400">No active tailored design requests in this cabinet.</span>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              const activeTailor = tailors.find(t => t.id === order.tailorId) || tailors[0];
              const isDisp = order.status === "DISPATCHED";

              return (
                <div key={order.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                  {/* Ledger Header details */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono font-bold text-amber-500">{order.id}</span>
                      <h4 className="text-sm font-bold text-slate-200">{activeTailor?.name}</h4>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono font-bold text-slate-100">₹{order.totalAmount}</span>
                      
                      {/* Interactive Status Badges */}
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-sans font-semibold border ${
                        order.status === "PENDING" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                        order.status === "ACCEPTED" ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                        order.status === "PAYMENT_DONE" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                        order.status === "IN_PROGRESS" ? "bg-violet-500/10 text-violet-400 border-violet-500/20" :
                        order.status === "QUALITY_CHECK" ? "bg-pink-500/10 text-pink-400 border-pink-500/20" :
                        order.status === "DISPATCHED" ? "bg-orange-500/10 text-orange-400 border-orange-500/20" :
                        "bg-slate-800 text-slate-400 border-slate-700"
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Summary row */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                    <div className="md:col-span-8 space-y-1.5">
                      <span className="text-[9px] uppercase font-mono text-slate-500 tracking-wider block">Stitching Material & Styling:</span>
                      <p className="text-slate-300 font-medium">Fabric: {order.fabric}</p>
                      <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2">{order.designNotes}</p>
                    </div>

                    <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-slate-800/80 pt-3 md:pt-0 md:pl-4 space-y-2 flex flex-col justify-between">
                      <div className="flex items-center space-x-2 text-slate-400 text-[10px]">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Est: {order.deliveryDate}</span>
                      </div>

                      {order.measurements && (
                        <div className="flex items-center space-x-1">
                          <span className="text-[9px] font-mono bg-slate-950 text-slate-300 border border-slate-850 px-2 py-0.5 rounded">
                            Chest: {order.measurements.chest || "Ext"}
                          </span>
                          <span className="text-[9px] font-mono bg-slate-950 text-slate-300 border border-slate-850 px-2 py-0.5 rounded">
                            Waist: {order.measurements.waist || "Ext"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {order.paymentDetails && (
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850/60 flex items-center justify-between text-[10px] font-mono">
                      <div className="flex items-center space-x-2 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>SETTLED: via {order.paymentDetails.method.toUpperCase()}</span>
                      </div>
                      <span className="text-slate-500">Receipt Ref: {order.paymentDetails.transactionId}</span>
                    </div>
                  )}

                  {/* Interactions Buttons depending on state */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-850/60 justify-between items-center text-xs">
                    {order.status === "PENDING" && (
                      <div className="flex items-center space-x-1 text-amber-500 text-[10px] uppercase font-mono">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Awaiting accept by designer</span>
                      </div>
                    )}

                    {order.status === "ACCEPTED" && (
                      <button
                        onClick={() => openCheckoutSim(order)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Secure Checkout</span>
                      </button>
                    )}

                    {order.status === "PAYMENT_DONE" && (
                      <div className="flex items-center space-x-1 text-emerald-400 text-[10px] uppercase font-mono">
                        <PackageCheck className="w-3.5 h-3.5" />
                        <span>Fit Confirmed. Stitch begins shortly!</span>
                      </div>
                    )}

                    {order.status === "IN_PROGRESS" && (
                      <div className="flex items-center space-x-1.5 text-violet-400 text-[10px] font-mono">
                        <span className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-pulse" />
                        <span>Master tailor active on fabric shears</span>
                      </div>
                    )}

                    {order.status === "QUALITY_CHECK" && (
                      <div className="flex items-center space-x-1 text-pink-400 text-[10px] uppercase font-mono">
                        <PackageCheck className="w-3.5 h-3.5" />
                        <span>Garment checking sewing alignments</span>
                      </div>
                    )}

                    {isDisp && (
                      <button
                        onClick={() => {
                          setTrackingOrder(order);
                          setSimulatedProgress(0);
                        }}
                        className="bg-orange-500/10 text-orange-400 border border-orange-500/30 px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 font-bold hover:bg-orange-500/20 transition cursor-pointer"
                      >
                        <Truck className="w-4 h-4 animate-bounce" />
                        <span>Track Live Courier Map</span>
                      </button>
                    )}

                    {order.status === "DELIVERED" && (
                      <div className="flex items-center space-x-1 text-emerald-400 text-[10px] uppercase font-mono">
                        <PackageCheck className="w-3.5 h-3.5" />
                        <span>Arrived & Hand-fitted perfectly</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Delivery Tracker & Checkout modals on Right hand column */}
      <div className="lg:col-span-4 space-y-6">
        {/* RIGHT SIDE: PLACE NEW ORDER INLINE FORM */}
        {isOrderFormOpen && (
          <form onSubmit={handlePlaceOrder} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">Place Design Fitting</h4>
              <button
                type="button"
                onClick={() => setIsOrderFormOpen(false)}
                className="text-slate-500 hover:text-slate-300 text-xs focus:outline-none"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 block">Select Couture House</label>
                <select
                  value={selectedTailorId}
                  onChange={(e) => setSelectedTailorId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 outline-none focus:border-amber-500"
                >
                  <option value="">-- Choose Designer --</option>
                  {tailors.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 block">Identified Fabric specs</label>
                <input
                  type="text"
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  placeholder="e.g. Mulberry Silk, Egyptian Cotton Rib"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 block">Custom Design annotations & cuffs</label>
                <textarea
                  value={designNotes}
                  onChange={(e) => setDesignNotes(e.target.value)}
                  rows={3}
                  placeholder="Specify asymmetric cuts, neck configurations or specific wedding delivery thresholds..."
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 outline-none focus:border-amber-500 whitespace-pre-line"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 block">Total Budget Allocation (₹)</label>
                <input
                  type="number"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 outline-none focus:border-amber-500"
                />
              </div>

              {savedMeasurements && (
                <div className="bg-emerald-500/10 border border-emerald-500/15 p-3 rounded-lg flex justify-between items-center text-[10px]">
                  <span className="text-emerald-400 font-medium">Measurements Locked from scan:</span>
                  <span className="text-slate-200 font-mono">Bust: {savedMeasurements.chest} | Waist: {savedMeasurements.waist}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-sans font-bold py-2.5 rounded-xl shadow-lg transition flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <span>Settle Order to Ledger</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* SECURE PAYMENTS (RAZORPAY EMULATED HIGH FIDELITY POPUP WINDOW) */}
        {activePaymentOrder && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl relative space-y-4 animate-fade-in">
            <div className="flex items-center justify-between pb-2.5 border-b border-rose-500/20 text-rose-500">
              <div className="flex items-center space-x-2">
                <CreditCard className="w-4 h-4 animate-pulse" />
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider">Razorpay Secure Checkout</h4>
              </div>
              <button
                type="button"
                onClick={() => setActivePaymentOrder(null)}
                className="text-slate-500 hover:text-slate-300 text-xs font-mono select-none"
              >
                Close
              </button>
            </div>

            {paymentStep === 1 && (
              <div className="space-y-4 text-xs">
                {/* Invoice total metadata */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex justify-between items-center">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 block font-mono">Invoice Reference ID</span>
                    <strong className="text-slate-305 block text-[10.5px] font-mono">{activePaymentOrder.id}</strong>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-slate-500 block font-mono">Amount due</span>
                    <strong className="text-amber-500 text-md font-mono block font-bold">₹{activePaymentOrder.totalAmount}.00 INR</strong>
                  </div>
                </div>

                {/* Tab layout selectors */}
                <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-850">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("card");
                      setPaymentError(null);
                    }}
                    className={`p-1.5 rounded-lg text-center text-[10px] font-bold transition select-none cursor-pointer ${
                      paymentMethod === "card"
                        ? "bg-amber-500 text-slate-950"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Card fits
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("upi");
                      setPaymentError(null);
                    }}
                    className={`p-1.5 rounded-lg text-center text-[10px] font-bold transition select-none cursor-pointer ${
                      paymentMethod === "upi"
                        ? "bg-amber-500 text-slate-950"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    UPI Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("netbanking");
                      setPaymentError(null);
                    }}
                    className={`p-1.5 rounded-lg text-center text-[10px] font-bold transition select-none cursor-pointer ${
                      paymentMethod === "netbanking"
                        ? "bg-amber-500 text-slate-950"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Net Banking
                  </button>
                </div>

                {/* Payment Error banner if validated failed */}
                {paymentError && (
                  <div className="bg-red-500/10 border border-red-500/35 p-2.5 rounded-xl text-[10px] text-red-400 font-mono flex items-center space-x-2">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 animate-bounce" />
                    <span>{paymentError}</span>
                  </div>
                )}

                {/* Sub Tab Panel 1: Credit Debit Card (Highly Interactive representation) */}
                {paymentMethod === "card" && (
                  <div className="space-y-4">
                    {/* Visual Card Graphic Live Preview */}
                    <div className="relative w-full h-[140px] rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 select-none bg-gradient-to-tr from-slate-900 via-slate-800 to-amber-950/40 border border-slate-750 p-4 font-mono text-white">
                      {!isCardFlipped ? (
                        /* Front side representation */
                        <div className="h-full flex flex-col justify-between animate-fade-in">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Atelier Gold Credit</span>
                            {/* Visual Card Chip layout */}
                            <div className="w-8 h-6 bg-gradient-to-tr from-yellow-600 to-yellow-405 rounded-md border border-slate-950 shadow flex flex-col justify-around p-1">
                              <div className="border-t border-slate-900 w-full" />
                              <div className="border-t border-slate-900 w-full" />
                            </div>
                          </div>

                          {/* Account numbers log */}
                          <div className="text-sm md:text-base text-slate-100 tracking-[0.15em] font-medium py-1 text-center whitespace-pre font-mono">
                            {cardNumber || "•••• •••• •••• ••••"}
                          </div>

                          <div className="flex justify-between items-end text-[9px] uppercase">
                            <div className="space-y-0.5">
                              <span className="text-slate-500 block text-[7px]">Card Holder</span>
                              <span className="text-slate-200 tracking-wider font-semibold block truncate max-w-[130px]">{cardName || "RAVI SHARMA"}</span>
                            </div>
                            <div className="space-y-0.5 text-right">
                              <span className="text-slate-500 block text-[7px]">Expiry Date</span>
                              <span className="text-slate-200 tracking-wider font-semibold block">{cardExpiry || "••/••"}</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* Back side representation */
                        <div className="h-full flex flex-col justify-between py-1 uppercase text-slate-200 animate-fade-in">
                          {/* Magnetic tape */}
                          <div className="bg-slate-950 h-6 w-full -mx-4 shrink-0" />
                          
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-[8px] bg-slate-950 border border-slate-800 px-2 py-1.5 rounded">
                              <span className="text-slate-500 tracking-wider">Authorized Signature</span>
                              <span className="font-bold text-slate-200 font-mono tracking-widest bg-yellow-500/10 border border-yellow-500/20 px-1 py-0.5 rounded italic">
                                {cardCvv || "CVV"}
                              </span>
                            </div>
                            <p className="text-[6.5px] leading-normal text-slate-550 text-slate-500">
                              This test transaction aligns securely with simulated sandbox ledgers. Verification guarantees instant release.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Interactive Input form Fields */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="col-span-2 space-y-1">
                        <label className="text-slate-400 font-mono block">Digit Card Number</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => {
                            const val = e.target.value;
                            const clean = val.replace(/\D/g, "");
                            const formatted = clean.match(/.{1,4}/g)?.join(" ") || clean;
                            setCardNumber(formatted.substring(0, 19));
                          }}
                          placeholder="4111 2222 3333 4444"
                          className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2 font-mono outline-none focus:border-amber-500 text-xs"
                        />
                      </div>

                      <div className="col-span-2 space-y-1">
                        <label className="text-slate-400 font-mono block">Cardholder Name</label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value.substring(0, 30))}
                          placeholder="RAVI SHARMA"
                          className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2 outline-none focus:border-amber-500 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-slate-400 font-mono block text-[10px]">Expiry (MM/YY)</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => {
                            const val = e.target.value;
                            const clean = val.replace(/\D/g, "");
                            if (clean.length <= 2) {
                              setCardExpiry(clean);
                            } else {
                              setCardExpiry(`${clean.substring(0, 2)}/${clean.substring(2, 4)}`);
                            }
                          }}
                          placeholder="12/28"
                          maxLength={5}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2 font-mono text-center outline-none focus:border-amber-500 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-slate-400 font-mono block text-[10px]">Security Code (CVV)</label>
                        <input
                          type="password"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").substring(0, 4))}
                          onFocus={() => setIsCardFlipped(true)}
                          onBlur={() => setIsCardFlipped(false)}
                          placeholder="•••"
                          maxLength={4}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2 font-mono text-center outline-none focus:border-amber-500 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub Tab Panel 2: UPI (Integrated simulated QR or UPI address field) */}
                {paymentMethod === "upi" && (
                  <div className="space-y-3.5">
                    {/* Visual QR Code Generator */}
                    <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex flex-col items-center justify-center space-y-2">
                      <div className="w-[110px] h-[110px] border border-amber-500/25 p-1.5 bg-white rounded-lg relative overflow-hidden flex items-center justify-center">
                        {/* Static vector grid representing QR code */}
                        <div className="w-full h-full text-slate-950 font-semibold grid grid-cols-4 gap-2 opacity-90 p-1">
                          {[...Array(16)].map((_, i) => (
                            <div 
                              key={i} 
                              className={`rounded ${
                                i % 3 === 0 || i === 0 || i === 3 || i === 12 || i === 15
                                  ? "bg-slate-950 border-2 border-slate-950" 
                                  : "bg-slate-350 opacity-40 border-slate-800 border"
                              }`} 
                            />
                          ))}
                        </div>
                        {/* Laser line effect */}
                        <div className="absolute top-0 inset-x-0 h-[2px] bg-red-500 uppercase animate-pulse" />
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 leading-normal text-center">
                        Scan with GPay, PhonePe or Paytm to pay instantly
                      </span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-400 font-mono block">Pay via UPI Identifier Code</label>
                      <input
                        type="email"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="ravi.sharma@okicici"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 font-mono outline-none focus:border-amber-500 text-xs"
                      />
                    </div>
                  </div>
                )}

                {/* Sub Tab Panel 3: Net Banking India Selectors */}
                {paymentMethod === "netbanking" && (
                  <div className="space-y-3">
                    <span className="text-[9px] text-slate-500 uppercase font-mono tracking-wider">Select Bank Platform:</span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "sbi", label: "State Bank of India" },
                        { id: "hdfc", label: "HDFC Bank Ltd" },
                        { id: "icici", label: "ICICI Bank" },
                        { id: "axis", label: "Axis Bank" },
                        { id: "kotak", label: "Kotak Mahindra" }
                      ].map((bank) => (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBank(bank.id)}
                          className={`p-2.5 rounded-xl border text-left transition select-none cursor-pointer text-[10px] font-bold ${
                            selectedBank === bank.id
                              ? "border-amber-500 bg-amber-500/10 text-amber-500"
                              : "border-slate-850 bg-slate-950/40 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {bank.label}
                        </button>
                      ))}
                    </div>
                    <p className="text-[9.5px] leading-relaxed text-slate-500 pt-1 text-center font-mono">
                      You will be redirected securely to your banking institution to approve limits.
                    </p>
                  </div>
                )}

                <button
                  onClick={processMockPayment}
                  disabled={isProcessingPayment}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-slate-950 font-sans font-black py-3 px-4 rounded-xl shadow-lg flex items-center justify-center space-x-2 transition cursor-pointer text-xs uppercase"
                >
                  <span>{isProcessingPayment ? "Securing 256-bit Connection..." : "Authorize Sandbox Checkout (₹)"}</span>
                </button>
              </div>
            )}

            {paymentStep === 2 && (
              <div className="text-center py-8 space-y-4 animate-fade-in">
                <div className="relative w-12 h-12 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mx-auto flex items-center justify-center">
                  <div className="w-6 h-6 border-2 border-dashed border-teal-400/30 rounded-full animate-pulse" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-mono text-amber-500 font-bold block animate-pulse uppercase tracking-widest">
                    EXCHANGING HMAC-SHA256 SIGNATURE
                  </span>
                  <p className="text-[10.5px] text-slate-400 max-w-xs mx-auto leading-relaxed">
                    Razorpay Secure APIs validating token response... Syncing transaction nodes on Firestore live channels.
                  </p>
                </div>
              </div>
            )}

            {paymentStep === 3 && (
              <div className="text-center py-6 space-y-4 animate-fade-in">
                <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/5">
                  <PackageCheck className="w-6 h-6 animate-bounce" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-100 uppercase tracking-wide block">Stitching Payment Received Successfully!</span>
                  <p className="text-[10px] text-slate-400 leading-normal max-w-xs mx-auto">
                    Razorpay secured receipt: <strong className="text-emerald-400 font-mono font-medium">pay_lz5x2491a</strong> has been locked in database. Order status updated to PAID!
                  </p>
                </div>
                <button
                  onClick={() => setActivePaymentOrder(null)}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-[10px] uppercase font-mono tracking-widest px-4 py-1.5 rounded-lg transition select-none cursor-pointer focus:outline-none mt-2"
                >
                  Dismiss Receipt
                </button>
              </div>
            )}
          </div>
        )}

        {/* MAP EMBED LIVE ROUTE DISPLAY (Page 14 & 17 of the PDF) */}
        {trackingOrder && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="bg-slate-950 p-4 border-b border-orange-500/20 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Map className="w-4 h-4 text-orange-500" />
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">Google Maps Live Feed</h4>
              </div>
              <button
                onClick={() => setTrackingOrder(null)}
                className="text-slate-500 hover:text-slate-300 text-xs focus:outline-none"
              >
                Close
              </button>
            </div>

            {/* Simulated Live Vector Map Canvas with Coordinate Trace */}
            <div className="h-48 bg-slate-950/80 border-b border-slate-850 relative flex items-center justify-center overflow-hidden">
              {/* Grid map markers representing Delhi or Bombay outline */}
              <div className="absolute inset-0 opacity-10">
                <div className="w-full h-full border border-dashed border-cyan-500" />
                <div className="absolute top-1/4 left-1/4 w-32 h-32 border border-dashed border-cyan-500 rounded-full" />
              </div>

              {/* Path wire lines */}
              <svg className="absolute inset-0 w-full h-full stroke-orange-500/30 font-semibold fill-transparent stroke-2">
                <path d="M 40,150 Q 120,60 220,120 T 320,60" className="stroke-dasharray-4 text-orange-500" style={{ strokeDasharray: "5,5" }} />
              </svg>

              {/* Start Tailor Shop pin */}
              <div className="absolute top-[145px] left-[35px] text-center">
                <span className="w-2.5 h-2.5 bg-cyan-400 rounded-full block border border-slate-950 shadow-lg" />
                <span className="text-[8px] font-mono text-cyan-400 block mt-1 font-bold">Tailor Shop</span>
              </div>

              {/* End Customer Doorstep pin */}
              <div className="absolute top-[52px] left-[310px] text-center">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full block border border-slate-950 shadow-lg animate-ping" />
                <span className="text-[8px] font-mono text-emerald-500 block mt-1 font-bold">Your Doorstep</span>
              </div>

              {/* Moving Courier icon marker along path coordinates */}
              <div 
                className="absolute text-center z-10 transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${40 + (simulatedProgress / 100) * 270}px`,
                  top: `${150 - (simulatedProgress / 100) * 95}px`
                }}
              >
                <div className="bg-orange-500 border-2 border-slate-950 p-1.5 rounded-full shadow-lg text-slate-950 flex items-center justify-center scale-90">
                  <Truck className="w-4 h-4" />
                </div>
                <span className="text-[8px] bg-orange-500 text-slate-950 px-1.5 rounded font-mono font-extrabold shadow block mt-1 whitespace-nowrap">
                  ETA: 8 mins
                </span>
              </div>
            </div>

            <div className="p-4 space-y-3 bg-slate-950/40 text-[11px] leading-relaxed">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Order Ref:</span>
                <strong className="text-slate-250 font-mono text-xs">{trackingOrder.id}</strong>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Transit Status:</span>
                <span className="bg-orange-500/10 text-orange-400 font-bold border border-orange-500/20 px-2 py-0.5 rounded text-[10px]">
                  ON CARRIER ROUTE
                </span>
              </div>

              <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                <div className="bg-orange-500 h-full transition-all duration-300" style={{ width: `${simulatedProgress}%` }} />
              </div>

              <p className="text-[10px] text-slate-500 leading-normal text-center pt-2">
                Coords queried every 10 secs via Firestore Realtime Sync loops. Marker repositioning automatically active.
              </p>
            </div>
          </div>
        )}
      </div>
      {alertInfo && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-amber-500/40 text-slate-100 px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-3 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          <span className="text-xs font-semibold text-slate-200">{alertInfo}</span>
        </div>
      )}
    </div>
  );
}
