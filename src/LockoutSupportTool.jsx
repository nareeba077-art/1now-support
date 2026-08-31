
import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Phone,
  Car,
  CheckCircle2,
  Clock,
  RotateCcw,
  Loader2,
  KeyRound,
  Info,
  ClipboardList,
  Search,
  BadgeCheck,
} from "lucide-react";
 
// ---- Design tokens ---------------------------------------------------
const C = {
  bg: "#F4F5F7",
  card: "#FFFFFF",
  ink: "#161A21",
  slate: "#6B7280",
  slateLight: "#9CA3AF",
  border: "#E5E7EB",
  orange: "#FF5A1F",
  orangeDark: "#DB4712",
  orangeSoft: "#FFF1E9",
  emergency: "#DC2626",
  emergencySoft: "#FEF2F2",
  emergencyBorder: "#FECACA",
  high: "#B45309",
  highSoft: "#FFFBEB",
  highBorder: "#FDE68A",
  standard: "#15803D",
  standardSoft: "#F0FDF4",
  standardBorder: "#BBF7D0",
  medium: "#1D4ED8",
  mediumSoft: "#EFF6FF",
  mediumBorder: "#BFDBFE",
};
 
// ---- Mock booking database --------------------------------------------
const BOOKINGS = {
  "1NOW-1001": {
    renter: "Sarah Johnson",
    vehicle: "Tesla Model 3",
    status: "active",
    remoteUnlockAvailable: true,
  },
  "1NOW-1002": {
    renter: "Michael Brown",
    vehicle: "Toyota Corolla",
    status: "active",
    remoteUnlockAvailable: false,
  },
  "1NOW-1003": {
    renter: "Emily Davis",
    vehicle: "Honda Civic",
    status: "completed",
    remoteUnlockAvailable: null,
  },
};
 
const LOCKOUT_REASONS = [
  { value: "key_inside", label: "Key locked inside vehicle" },
  { value: "key_lost", label: "Key lost" },
  { value: "digital_key_failure", label: "Digital key not working" },
  { value: "no_access_code", label: "Access code not received" },
  { value: "battery_problem", label: "Battery problem" },
  { value: "other", label: "Other" },
];
 
const REQUIRED_FIELDS = [
  ["bookingNumber", "Enter the booking number to look up this rental."],
  ["renterName", "Enter the renter's name."],
  ["vehicle", "Enter the vehicle."],
  ["location", "Enter the renter's current location."],
  ["contact", "Enter a contact number so support can reach the renter."],
  ["safeLocation", "Let us know if the renter is in a safe location."],
  ["identityVerified", "Let us know if the renter's identity has been verified."],
  ["lockoutReason", "Select a lockout reason."],
  ["remoteUnlock", "Select whether remote unlock is available."],
];
 
const INITIAL_FORM = {
  bookingNumber: "",
  renterName: "",
  vehicle: "",
  location: "",
  contact: "",
  safeLocation: "",
  identityVerified: "",
  lockoutReason: "",
  remoteUnlock: "",
  details: "",
};
 
function genTicket() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `1NOW-SUP-${stamp}-${rand}`;
}
 
function evaluate(form) {
  const key = form.bookingNumber.trim().toUpperCase();
  const booking = BOOKINGS[key];
  const ticket = genTicket();
  const timestamp = new Date();
 
  if (!booking) {
    return {
      ticket,
      timestamp,
      level: "error",
      priority: "N/A",
      status: "Invalid Booking Number",
      action: "Unable to process this request",
      explanation:
        "The booking number entered doesn't match any record in the system. Confirm the booking number with the renter — it should look like 1NOW-1001 — and try again.",
      booking: null,
      bookingKey: key,
    };
  }
 
  if (booking.status === "completed") {
    return {
      ticket,
      timestamp,
      level: "error",
      priority: "N/A",
      status: "Booking Not Active",
      action: "Do not process this lockout request",
      explanation: `Booking ${key} is marked as completed, not active. Lockout support only applies to active rentals — confirm the renter's booking status before taking any further action.`,
      booking,
      bookingKey: key,
    };
  }
 
  if (form.safeLocation === "no") {
    return {
      ticket,
      timestamp,
      level: "emergency",
      priority: "Emergency",
      status: "Escalated — Immediate Contact Required",
      action: "Contact the renter immediately and escalate to the on-call support lead",
      explanation:
        "The renter has indicated they are not in a safe location. Renter safety always takes priority over the lockout itself — escalate immediately, regardless of the lockout cause or unlock options.",
      booking,
      bookingKey: key,
    };
  }
 
  if (form.identityVerified === "no") {
    return {
      ticket,
      timestamp,
      level: "high",
      priority: "High",
      status: "Escalated — Identity Verification Required",
      action: "Do not approve an unlock. Verify identity and escalate to support",
      explanation:
        "The renter's identity has not been verified. Unlocking a vehicle for an unconfirmed individual is a security risk, so no unlock can be approved until identity is verified.",
      booking,
      bookingKey: key,
    };
  }
 
  if (form.remoteUnlock === "yes") {
    return {
      ticket,
      timestamp,
      level: "standard",
      priority: "Standard",
      status: "Ready for Authorized Review",
      action: "Remote unlock request ready for authorized review",
      explanation:
        "The renter is safe, identity is verified, and remote unlock is available for this vehicle. The request can move to an authorized reviewer for final unlock approval.",
      booking,
      bookingKey: key,
    };
  }
 
  if (form.remoteUnlock === "no") {
    return {
      ticket,
      timestamp,
      level: "medium",
      priority: "Medium",
      status: "Pending — Dispatch Required",
      action: "Recommend roadside assistance or replacement-key delivery",
      explanation:
        "Remote unlock isn't available for this vehicle. The fastest safe resolution is dispatching roadside assistance or arranging replacement-key delivery to the renter's location.",
      booking,
      bookingKey: key,
    };
  }
 
  // remoteUnlock === "unknown"
  return {
    ticket,
    timestamp,
    level: "high",
    priority: "High",
    status: "Pending — Manual Review",
    action: "Escalate for manual review of remote unlock availability",
    explanation:
      "Remote unlock availability for this vehicle isn't known. This needs manual review by support before any recommendation can be finalized.",
    booking,
    bookingKey: key,
  };
}
 
const LEVEL_STYLES = {
  error: { color: C.slate, soft: "#F3F4F6", border: C.border, Icon: AlertTriangle },
  emergency: { color: C.emergency, soft: C.emergencySoft, border: C.emergencyBorder, Icon: ShieldAlert },
  high: { color: C.high, soft: C.highSoft, border: C.highBorder, Icon: AlertTriangle },
  standard: { color: C.standard, soft: C.standardSoft, border: C.standardBorder, Icon: CheckCircle2 },
  medium: { color: C.medium, soft: C.mediumSoft, border: C.mediumBorder, Icon: KeyRound },
};
 
// ---- Small building blocks --------------------------------------------
 
function SectionLabel({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon size={16} style={{ color: C.orange }} />
      <h3 className="text-sm font-semibold tracking-wide uppercase" style={{ color: C.ink, letterSpacing: "0.04em" }}>
        {children}
      </h3>
    </div>
  );
}
 
function Field({ label, error, children, hint }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium" style={{ color: C.ink }}>
        {label}
      </label>
      {children}
      {hint && !error ? (
        <span className="text-xs" style={{ color: C.slateLight }}>
          {hint}
        </span>
      ) : null}
      {error ? (
        <span className="text-xs font-medium" style={{ color: C.emergency }}>
          {error}
        </span>
      ) : null}
    </div>
  );
}
 
function TextInput({ value, onChange, onBlur, placeholder, error }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
      className="w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-colors"
      style={{
        border: `1.5px solid ${error ? C.emergency : C.border}`,
        color: C.ink,
        backgroundColor: "#FFFFFF",
      }}
      onFocus={(e) => (e.target.style.borderColor = error ? C.emergency : C.orange)}
    />
  );
}
 
function ToggleGroup({ options, value, onChange }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            type="button"
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
            style={{
              border: `1.5px solid ${active ? C.orange : C.border}`,
              backgroundColor: active ? C.orangeSoft : "#FFFFFF",
              color: active ? C.orangeDark : C.slate,
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
 
function ProgressBar({ step }) {
  const steps = ["Request Details", "Checking Situation", "Recommendation"];
  const activeIndex = step === "form" ? 0 : step === "processing" ? 1 : 2;
  return (
    <div className="flex items-center w-full mb-2">
      {steps.map((label, i) => (
        <React.Fragment key={label}>
          <div className="flex flex-col items-center" style={{ minWidth: 0 }}>
            <div
              className="flex items-center justify-center rounded-full text-xs font-bold transition-colors"
              style={{
                width: 28,
                height: 28,
                backgroundColor: i <= activeIndex ? C.orange : "#FFFFFF",
                color: i <= activeIndex ? "#FFFFFF" : C.slateLight,
                border: `1.5px solid ${i <= activeIndex ? C.orange : C.border}`,
              }}
            >
              {i < activeIndex ? <CheckCircle2 size={16} /> : i + 1}
            </div>
            <span
              className="text-[11px] mt-1 text-center font-medium hidden sm:block"
              style={{ color: i <= activeIndex ? C.ink : C.slateLight, maxWidth: 90 }}
            >
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className="flex-1 h-[2px] mx-2 rounded"
              style={{ backgroundColor: i < activeIndex ? C.orange : C.border }}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
 
// ---- Main component -----------------------------------------------------
 
export default function LockoutSupportTool() {
  const [step, setStep] = useState("form");
  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [result, setResult] = useState(null);
  const [bookingPreview, setBookingPreview] = useState(null);
 
  useEffect(() => {
    const key = form.bookingNumber.trim().toUpperCase();
    if (BOOKINGS[key]) {
      setBookingPreview({ key, ...BOOKINGS[key] });
    } else {
      setBookingPreview(null);
    }
  }, [form.bookingNumber]);
 
  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const markTouched = (key) => setTouched((t) => ({ ...t, [key]: true }));
 
  const validate = () => {
    const errs = {};
    REQUIRED_FIELDS.forEach(([key, msg]) => {
      if (!form[key] || !form[key].toString().trim()) errs[key] = msg;
    });
    return errs;
  };
 
  const errors = validate();
  const [submitError, setSubmitError] = useState("");
 
  const fillSample = (key) => {
    const b = BOOKINGS[key];
    setForm((f) => ({ ...f, bookingNumber: key, renterName: b.renter, vehicle: b.vehicle }));
  };
 
  // Plain click handler (not a native form submit) so the button always
  // responds — no dependency on <form onSubmit>/preventDefault semantics,
  // which can silently no-op inside a sandboxed iframe.
  const handleSubmit = () => {
    try {
      setSubmitError("");
      const errs = validate();
      setTouched(Object.fromEntries(REQUIRED_FIELDS.map(([k]) => [k, true])));
 
      if (Object.keys(errs).length > 0) {
        const firstKey = REQUIRED_FIELDS.find(([k]) => errs[k])?.[0];
        requestAnimationFrame(() => {
          const el = document.getElementById(`field-${firstKey}`);
          if (el && el.scrollIntoView) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        });
        return;
      }
 
      setStep("processing");
      setTimeout(() => {
        try {
          const r = evaluate(form);
          setResult(r);
          setStep("result");
        } catch (err) {
          console.error("Lockout Support: failed to evaluate request", err);
          setSubmitError("Something went wrong while checking this request. Please try again.");
          setStep("form");
        }
      }, 900);
    } catch (err) {
      console.error("Lockout Support: submit failed", err);
      setSubmitError("Something went wrong submitting this request. Please try again.");
    }
  };
 
  const handleReset = () => {
    setForm(INITIAL_FORM);
    setTouched({});
    setResult(null);
    setBookingPreview(null);
    setStep("form");
  };
 
  return (
    <div className="w-full min-h-full" style={{ backgroundColor: C.bg, fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div className="max-w-3xl mx-auto px-4 py-6 sm:py-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-1">
          <div
            className="flex items-center justify-center rounded-xl"
            style={{ width: 40, height: 40, backgroundColor: C.orange }}
          >
            <KeyRound size={20} color="#FFFFFF" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight" style={{ color: C.ink }}>
              1Now Lockout Support
            </h1>
            <p className="text-sm" style={{ color: C.slate }}>
              Operator console for active-rental lockout requests
            </p>
          </div>
        </div>
 
        {/* Safety notice */}
        <div
          className="flex items-start gap-2.5 rounded-lg px-3.5 py-3 mt-4 mb-6"
          style={{ backgroundColor: C.orangeSoft, border: `1px solid #FFD9C2` }}
        >
          <Info size={16} style={{ color: C.orangeDark, marginTop: 2, flexShrink: 0 }} />
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: C.orangeDark }}>
            This prototype simulates support triage only. It does not connect to a real vehicle or authorize an
            actual unlock.
          </p>
        </div>
 
        {/* Progress */}
        <div className="rounded-xl px-4 sm:px-6 py-4 mb-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <ProgressBar step={step} />
        </div>
 
        {/* FORM STEP */}
        {step === "form" && (
          <div className="flex flex-col gap-5">
            {/* Sample booking chips */}
            <div className="rounded-xl p-4" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <div className="flex items-center gap-2 mb-3">
                <Search size={15} style={{ color: C.slate }} />
                <span className="text-xs font-semibold" style={{ color: C.slate }}>
                  Quick-fill a sample booking to test
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(BOOKINGS).map(([key, b]) => (
                  <button
                    type="button"
                    key={key}
                    onClick={() => fillSample(key)}
                    className="text-xs font-medium px-3 py-2 rounded-lg transition-colors"
                    style={{ border: `1px solid ${C.border}`, color: C.ink, backgroundColor: "#FAFAFA" }}
                  >
                    <span className="font-mono" style={{ color: C.orangeDark }}>
                      {key}
                    </span>{" "}
                    · {b.renter} · {b.status === "completed" ? "Completed booking" : `Remote unlock ${b.remoteUnlockAvailable ? "available" : "unavailable"}`}
                  </button>
                ))}
              </div>
            </div>
 
            {/* Booking & renter details */}
            <div className="rounded-xl p-4 sm:p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <SectionLabel icon={ClipboardList}>Booking &amp; Renter</SectionLabel>
              <div className="grid sm:grid-cols-2 gap-4">
                <div id="field-bookingNumber">
                  <Field label="Booking number" error={touched.bookingNumber && errors.bookingNumber}>
                    <TextInput
                      value={form.bookingNumber}
                      onChange={(v) => setField("bookingNumber", v)}
                      onBlur={() => markTouched("bookingNumber")}
                      placeholder="e.g. 1NOW-1001"
                      error={touched.bookingNumber && errors.bookingNumber}
                    />
                  </Field>
                  {bookingPreview && (
                    <div
                      className="mt-2 flex items-center gap-2 text-xs rounded-lg px-2.5 py-2"
                      style={{ backgroundColor: C.standardSoft, border: `1px solid ${C.standardBorder}`, color: C.standard }}
                    >
                      <BadgeCheck size={14} />
                      Found: {bookingPreview.renter} · {bookingPreview.vehicle} ·{" "}
                      {bookingPreview.status === "completed" ? "Completed booking" : "Active booking"}
                    </div>
                  )}
                </div>
                <div id="field-renterName">
                  <Field label="Renter's name" error={touched.renterName && errors.renterName}>
                    <TextInput
                      value={form.renterName}
                      onChange={(v) => setField("renterName", v)}
                      onBlur={() => markTouched("renterName")}
                      placeholder="e.g. Sarah Johnson"
                      error={touched.renterName && errors.renterName}
                    />
                  </Field>
                </div>
                <div id="field-vehicle">
                  <Field label="Vehicle" error={touched.vehicle && errors.vehicle}>
                    <TextInput
                      value={form.vehicle}
                      onChange={(v) => setField("vehicle", v)}
                      onBlur={() => markTouched("vehicle")}
                      placeholder="e.g. Tesla Model 3"
                      error={touched.vehicle && errors.vehicle}
                    />
                  </Field>
                </div>
                <div id="field-location">
                  <Field label="Current location" error={touched.location && errors.location}>
                    <TextInput
                      value={form.location}
                      onChange={(v) => setField("location", v)}
                      onBlur={() => markTouched("location")}
                      placeholder="e.g. Downtown parking garage, Level 2"
                      error={touched.location && errors.location}
                    />
                  </Field>
                </div>
                <div id="field-contact">
                  <Field label="Contact number" error={touched.contact && errors.contact}>
                    <TextInput
                      value={form.contact}
                      onChange={(v) => setField("contact", v)}
                      onBlur={() => markTouched("contact")}
                      placeholder="e.g. (555) 123-4567"
                      error={touched.contact && errors.contact}
                    />
                  </Field>
                </div>
              </div>
            </div>
 
            {/* Situation */}
            <div className="rounded-xl p-4 sm:p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <SectionLabel icon={ShieldAlert}>Situation</SectionLabel>
              <div className="flex flex-col gap-4">
                <div id="field-safeLocation">
                  <Field label="Is the renter in a safe location?" error={touched.safeLocation && errors.safeLocation}>
                    <ToggleGroup
                      options={[
                        { value: "yes", label: "Yes, safe" },
                        { value: "no", label: "No, unsafe" },
                      ]}
                      value={form.safeLocation}
                      onChange={(v) => {
                        setField("safeLocation", v);
                        markTouched("safeLocation");
                      }}
                    />
                  </Field>
                </div>
                <div id="field-identityVerified">
                  <Field
                    label="Has the renter's identity been verified?"
                    error={touched.identityVerified && errors.identityVerified}
                  >
                    <ToggleGroup
                      options={[
                        { value: "yes", label: "Yes, verified" },
                        { value: "no", label: "Not verified" },
                      ]}
                      value={form.identityVerified}
                      onChange={(v) => {
                        setField("identityVerified", v);
                        markTouched("identityVerified");
                      }}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div id="field-lockoutReason">
                    <Field label="Lockout reason" error={touched.lockoutReason && errors.lockoutReason}>
                      <select
                        value={form.lockoutReason}
                        onChange={(e) => setField("lockoutReason", e.target.value)}
                        onBlur={() => markTouched("lockoutReason")}
                        className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
                        style={{
                          border: `1.5px solid ${touched.lockoutReason && errors.lockoutReason ? C.emergency : C.border}`,
                          color: form.lockoutReason ? C.ink : C.slateLight,
                          backgroundColor: "#FFFFFF",
                        }}
                      >
                        <option value="">Select a reason…</option>
                        {LOCKOUT_REASONS.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <div id="field-remoteUnlock">
                    <Field label="Remote unlocking available?" error={touched.remoteUnlock && errors.remoteUnlock}>
                      <ToggleGroup
                        options={[
                          { value: "yes", label: "Yes" },
                          { value: "no", label: "No" },
                          { value: "unknown", label: "Unknown" },
                        ]}
                        value={form.remoteUnlock}
                        onChange={(v) => {
                          setField("remoteUnlock", v);
                          markTouched("remoteUnlock");
                        }}
                      />
                    </Field>
                  </div>
                </div>
                <Field label="Additional details (optional)">
                  <textarea
                    value={form.details}
                    onChange={(e) => setField("details", e.target.value)}
                    placeholder="Anything else the renter shared — what they've already tried, weather conditions, etc."
                    rows={3}
                    className="w-full rounded-lg px-3 py-2.5 text-sm outline-none resize-none"
                    style={{ border: `1.5px solid ${C.border}`, color: C.ink, backgroundColor: "#FFFFFF" }}
                  />
                </Field>
              </div>
            </div>
 
            {submitError ? (
              <div
                className="flex items-center gap-2 rounded-lg px-3.5 py-3 text-sm font-medium"
                style={{ backgroundColor: C.emergencySoft, border: `1px solid ${C.emergencyBorder}`, color: C.emergency }}
              >
                <AlertTriangle size={15} />
                {submitError}
              </div>
            ) : null}
 
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full sm:w-auto self-end px-6 py-3 rounded-lg text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer"
              style={{ backgroundColor: C.orange, color: "#FFFFFF" }}
            >
              Check Situation &amp; Get Recommendation
            </button>
          </div>
        )}
 
        {/* PROCESSING STEP */}
        {step === "processing" && (
          <div
            className="rounded-xl flex flex-col items-center justify-center gap-3 py-16"
            style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
          >
            <Loader2 size={28} className="animate-spin" style={{ color: C.orange }} />
            <p className="text-sm font-medium" style={{ color: C.ink }}>
              Checking situation…
            </p>
            <p className="text-xs" style={{ color: C.slate }}>
              Verifying booking status and evaluating urgency
            </p>
          </div>
        )}
 
        {/* RESULT STEP */}
        {step === "result" && result && (
          <ResultCard result={result} form={form} onReset={handleReset} />
        )}
 
        <p className="text-center text-xs mt-8" style={{ color: C.slateLight }}>
          Internal prototype — Client Success &amp; Support hiring assessment
        </p>
      </div>
    </div>
  );
}
 
function ResultCard({ result, form, onReset }) {
  const style = LEVEL_STYLES[result.level];
  const Icon = style.Icon;
  const lockoutLabel =
    LOCKOUT_REASONS.find((r) => r.value === form.lockoutReason)?.label || form.lockoutReason;
 
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
    >
      <div style={{ borderLeft: `5px solid ${style.color}` }} className="p-4 sm:p-6">
        {/* Top row: ticket + priority */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: C.slateLight }}>
              Support ticket
            </span>
            <div className="font-mono text-sm sm:text-base font-bold" style={{ color: C.ink }}>
              {result.ticket}
            </div>
          </div>
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide"
            style={{ backgroundColor: style.soft, color: style.color, border: `1px solid ${style.border}` }}
          >
            <Icon size={14} />
            {result.priority} Priority
          </div>
        </div>
 
        {/* Recommended action */}
        <div className="rounded-lg p-4 mb-5" style={{ backgroundColor: style.soft, border: `1px solid ${style.border}` }}>
          <div className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: style.color }}>
            Recommended action
          </div>
          <div className="text-sm sm:text-base font-semibold mb-2" style={{ color: C.ink }}>
            {result.action}
          </div>
          <p className="text-sm leading-relaxed" style={{ color: C.slate }}>
            {result.explanation}
          </p>
        </div>
 
        {/* Booking & vehicle info */}
        <div className="grid sm:grid-cols-2 gap-3 mb-5">
          <InfoRow icon={ClipboardList} label="Booking number" value={result.bookingKey || "—"} />
          <InfoRow
            icon={Car}
            label="Vehicle"
            value={result.booking ? result.booking.vehicle : form.vehicle || "—"}
          />
          <InfoRow
            icon={ShieldCheck}
            label="Renter"
            value={result.booking ? result.booking.renter : form.renterName || "—"}
          />
          <InfoRow icon={MapPin} label="Current location" value={form.location || "—"} />
          <InfoRow icon={Phone} label="Contact number" value={form.contact || "—"} />
          <InfoRow icon={KeyRound} label="Lockout reason" value={lockoutLabel || "—"} />
        </div>
 
        {/* Status + timestamp */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4" style={{ borderTop: `1px solid ${C.border}` }}>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: C.slateLight }}>
              Case status
            </span>
            <div className="text-sm font-semibold" style={{ color: C.ink }}>
              {result.status}
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: C.slate }}>
            <Clock size={13} />
            {result.timestamp.toLocaleString()}
          </div>
        </div>
      </div>
 
      <div className="px-4 sm:px-6 pb-5">
        <button
          onClick={onReset}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
          style={{ backgroundColor: "#FFFFFF", color: C.orangeDark, border: `1.5px solid ${C.orange}` }}
        >
          <RotateCcw size={15} />
          Start New Request
        </button>
      </div>
    </div>
  );
}
 
function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <div
        className="flex items-center justify-center rounded-md mt-0.5"
        style={{ width: 26, height: 26, backgroundColor: "#F4F5F7", flexShrink: 0 }}
      >
        <Icon size={13} style={{ color: "#6B7280" }} />
      </div>
      <div>
        <div className="text-xs" style={{ color: "#9CA3AF" }}>
          {label}
        </div>
        <div className="text-sm font-medium" style={{ color: "#161A21" }}>
          {value}
        </div>
      </div>
    </div>
  );
}
 
