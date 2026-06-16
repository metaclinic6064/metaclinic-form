import { useState } from "react";

const steps = [
  "اطلاعات پایه",
  "سابقه بیماری",
  "دارو و سابقه خانوادگی",
  "علائم فعلی",
  "تغذیه و فعالیت",
  "درخواست آزمایش",
];

const initialData = {
  name: "", age: "", gender: "", phone: "", height: "", weight: "", waist: "",
  diabetes: "", hypertension: "", thyroid: "", fatty_liver: "", gallstone: "",
  pancreatitis: "", pcos: "", other_diseases: "",
  current_meds: "", supplements: "", allergies: "",
  family_obesity: "", family_diabetes: "", family_heart: "",
  fatigue: "", constipation: "", bloating: "", reflux: "", appetite: "", sleep: "", mood: "",
  meals_per_day: "", water: "", fast_food: "", sweet: "", exercise: "", exercise_type: "", previous_diet: "", previous_result: "",
};

const baseTests = [
  "FBS / HbA1c", "CBC", "TSH", "AST, ALT, ALP",
  "بیلیروبین (Total / Direct / Indirect)", "آمیلاز، لیپاز",
  "لیپید پروفایل", "سونوگرافی تیروئید",
];

const extraTests = [
  { key: "insulin", label: "انسولین ناشتا + HOMA-IR" },
  { key: "vitd", label: "ویتامین D" },
  { key: "creatinine", label: "کراتینین / BUN" },
  { key: "uric", label: "اسید اوریک" },
  { key: "cortisol", label: "کورتیزول" },
  { key: "echo", label: "سونوگرافی شکم" },
  { key: "hormones", label: "هورمون‌های جنسی (LH, FSH, تستوسترون, پرولاکتین)" },
];

const SHEET_URL = "https://script.google.com/macros/s/AKfycby6OsdrYeWdIFHWv3lEQNIxmdaq-Qyj0vzgbZ62dLvBFzzuQoCYlkPMhuh0pH9V0EyM/exec";

// ── کامپوننت‌های مستقل (خارج از SpartinaForm) ──
function Field({ label, field, type = "text", placeholder = "", data, onChange }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <input
        style={styles.input}
        type={type}
        value={data[field]}
        placeholder={placeholder}
        onChange={(e) => onChange(field, e.target.value)}
      />
    </div>
  );
}

function TextArea({ label, field, placeholder = "", data, onChange }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <textarea
        style={styles.textarea}
        value={data[field]}
        placeholder={placeholder}
        onChange={(e) => onChange(field, e.target.value)}
      />
    </div>
  );
}

function Select({ label, field, options, data, onChange }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <select style={styles.input} value={data[field]} onChange={(e) => onChange(field, e.target.value)}>
        <option value="">انتخاب کنید</option>
        {options.map((o) => (
          <option key={o.v} value={o.v}>{o.l}</option>
        ))}
      </select>
    </div>
  );
}

function YesNo({ label, field, data, onChange }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <div style={styles.yesno}>
        {["بله", "خیر"].map((opt) => (
          <button
            key={opt}
            style={{ ...styles.yesnoBtn, ...(data[field] === opt ? styles.yesnoBtnActive : {}) }}
            onClick={() => onChange(field, opt)}
          >{opt}</button>
        ))}
      </div>
    </div>
  );
}

export default function SpartinaForm() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(initialData);
  const [extras, setExtras] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const toggleExtra = (k) => setExtras((e) => ({ ...e, [k]: !e[k] }));

  const handleSubmit = async () => {
    setSending(true);
    setError("");
    const selectedExtras = extraTests.filter(t => extras[t.key]).map(t => t.label).join(" | ");
    const payload = {
      ...data,
      extra_tests: selectedExtras || "ندارد",
      date: new Date().toLocaleDateString("fa-IR"),
    };
    try {
      const params = Object.entries(payload)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v || "")}`)
        .join("&");
      const img = new Image();
      img.src = `${SHEET_URL}?${params}`;
      img.onload = () => {};
      img.onerror = () => {};
      setTimeout(() => {
        setSubmitted(true);
        setSending(false);
      }, 2000);
    } catch (err) {
      setError("خطا در ارسال. لطفاً دوباره امتحان کنید.");
      setSending(false);
    }
  };

  const progress = (step / (steps.length - 1)) * 100;

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <>
            <Field label="نام و نام خانوادگی" field="name" placeholder="نام کامل" data={data} onChange={set} />
            <Field label="سن" field="age" type="number" placeholder="سال" data={data} onChange={set} />
            <Select label="جنسیت" field="gender" options={[{ v: "زن", l: "زن" }, { v: "مرد", l: "مرد" }]} data={data} onChange={set} />
            <Field label="شماره موبایل" field="phone" type="tel" placeholder="09..." data={data} onChange={set} />
            <div style={styles.row}>
              <div style={{ flex: 1 }}>
                <Field label="قد (cm)" field="height" type="number" placeholder="cm" data={data} onChange={set} />
              </div>
              <div style={{ flex: 1 }}>
                <Field label="وزن (kg)" field="weight" type="number" placeholder="kg" data={data} onChange={set} />
              </div>
            </div>
            <Field label="دور کمر (cm)" field="waist" type="number" placeholder="cm" data={data} onChange={set} />
          </>
        );
      case 1:
        return (
          <>
            <YesNo label="دیابت" field="diabetes" data={data} onChange={set} />
            <YesNo label="فشار خون بالا" field="hypertension" data={data} onChange={set} />
            <YesNo label="مشکل تیروئید" field="thyroid" data={data} onChange={set} />
            <YesNo label="کبد چرب" field="fatty_liver" data={data} onChange={set} />
            <YesNo label="سنگ کیسه صفرا" field="gallstone" data={data} onChange={set} />
            <YesNo label="پانکراتیت" field="pancreatitis" data={data} onChange={set} />
            <YesNo label="PCOS (برای خانم‌ها)" field="pcos" data={data} onChange={set} />
            <TextArea label="سایر بیماری‌ها" field="other_diseases" placeholder="در صورت وجود بنویسید..." data={data} onChange={set} />
          </>
        );
      case 2:
        return (
          <>
            <TextArea label="داروهای فعلی" field="current_meds" placeholder="نام دارو و دوز..." data={data} onChange={set} />
            <TextArea label="مکمل‌ها" field="supplements" placeholder="ویتامین، پروتئین، ..." data={data} onChange={set} />
            <Field label="حساسیت دارویی" field="allergies" placeholder="در صورت وجود بنویسید" data={data} onChange={set} />
            <YesNo label="سابقه چاقی در خانواده" field="family_obesity" data={data} onChange={set} />
            <YesNo label="سابقه دیابت در خانواده" field="family_diabetes" data={data} onChange={set} />
            <YesNo label="سابقه بیماری قلبی در خانواده" field="family_heart" data={data} onChange={set} />
          </>
        );
      case 3:
        return (
          <>
            <Select label="خستگی" field="fatigue" options={[
              { v: "ندارم", l: "ندارم" }, { v: "خفیف", l: "خفیف" }, { v: "متوسط", l: "متوسط" }, { v: "شدید", l: "شدید" }
            ]} data={data} onChange={set} />
            <Select label="یبوست" field="constipation" options={[
              { v: "ندارم", l: "ندارم" }, { v: "گاهی", l: "گاهی" }, { v: "مزمن", l: "مزمن" }
            ]} data={data} onChange={set} />
            <Select label="نفخ" field="bloating" options={[
              { v: "ندارم", l: "ندارم" }, { v: "گاهی", l: "گاهی" }, { v: "مکرر", l: "مکرر" }
            ]} data={data} onChange={set} />
            <Select label="رفلاکس / سوزش معده" field="reflux" options={[
              { v: "ندارم", l: "ندارم" }, { v: "گاهی", l: "گاهی" }, { v: "مکرر", l: "مکرر" }
            ]} data={data} onChange={set} />
            <Select label="اشتها" field="appetite" options={[
              { v: "طبیعی", l: "طبیعی" }, { v: "زیاد", l: "زیاد" }, { v: "خیلی زیاد", l: "خیلی زیاد" }, { v: "کم", l: "کم" }
            ]} data={data} onChange={set} />
            <Select label="کیفیت خواب" field="sleep" options={[
              { v: "خوب", l: "خوب" }, { v: "متوسط", l: "متوسط" }, { v: "بد", l: "بد" }
            ]} data={data} onChange={set} />
            <Select label="خلق و خو" field="mood" options={[
              { v: "خوب", l: "خوب" }, { v: "استرس زیاد", l: "استرس زیاد" }, { v: "افسردگی", l: "افسردگی" }
            ]} data={data} onChange={set} />
          </>
        );
      case 4:
        return (
          <>
            <Select label="تعداد وعده غذایی در روز" field="meals_per_day" options={[
              { v: "۱-۲", l: "۱-۲ وعده" }, { v: "۳", l: "۳ وعده" }, { v: "بیشتر از ۳", l: "بیشتر از ۳ وعده" }
            ]} data={data} onChange={set} />
            <Select label="مصرف آب روزانه" field="water" options={[
              { v: "کمتر از ۱ لیتر", l: "کمتر از ۱ لیتر" }, { v: "۱-۲ لیتر", l: "۱-۲ لیتر" }, { v: "بیشتر از ۲ لیتر", l: "بیشتر از ۲ لیتر" }
            ]} data={data} onChange={set} />
            <Select label="مصرف فست‌فود / غذای آماده" field="fast_food" options={[
              { v: "نادر", l: "نادر" }, { v: "هفته‌ای ۱-۲ بار", l: "هفته‌ای ۱-۲ بار" }, { v: "روزانه", l: "روزانه" }
            ]} data={data} onChange={set} />
            <Select label="مصرف شیرینی و قند" field="sweet" options={[
              { v: "کم", l: "کم" }, { v: "متوسط", l: "متوسط" }, { v: "زیاد", l: "زیاد" }
            ]} data={data} onChange={set} />
            <Select label="فعالیت بدنی" field="exercise" options={[
              { v: "ندارم", l: "ندارم" }, { v: "گاهی", l: "گاهی (کمتر از ۳ بار در هفته)" }, { v: "منظم", l: "منظم (۳ بار یا بیشتر)" }
            ]} data={data} onChange={set} />
            <Field label="نوع ورزش" field="exercise_type" placeholder="پیاده‌روی، باشگاه، ..." data={data} onChange={set} />
            <YesNo label="آیا قبلاً رژیم یا درمان چاقی داشتید؟" field="previous_diet" data={data} onChange={set} />
            {data.previous_diet === "بله" && (
              <TextArea label="نتیجه درمان قبلی" field="previous_result" placeholder="چه درمانی بود؟ نتیجه چطور بود؟" data={data} onChange={set} />
            )}
          </>
        );
      case 5:
        return (
          <>
            <div style={styles.testSection}>
              <div style={styles.testTitle}>🔬 آزمایش‌های پایه (برای همه)</div>
              {baseTests.map((t, i) => (
                <div key={i} style={styles.testItem}>
                  <span style={styles.checkIcon}>✓</span>
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <div style={styles.testSection}>
              <div style={styles.testTitle}>➕ آزمایش‌های تکمیلی (به تشخیص پزشک)</div>
              {extraTests.map((t) => (
                <div key={t.key} style={styles.testExtra} onClick={() => toggleExtra(t.key)}>
                  <div style={{ ...styles.checkbox, ...(extras[t.key] ? styles.checkboxActive : {}) }}>
                    {extras[t.key] && "✓"}
                  </div>
                  <span style={{ color: extras[t.key] ? "#1a6b3c" : "#444" }}>{t.label}</span>
                </div>
              ))}
            </div>
            <div style={styles.noteBox}>
              <strong>📋 توجه:</strong> لطفاً نتایج آزمایش‌ها را همراه داشته باشید و برای معاینه اولیه و تزریق اول مراجعه فرمایید.
            </div>
          </>
        );
      default:
        return null;
    }
  };

  if (submitted) {
    const bmi = data.height && data.weight
      ? (data.weight / ((data.height / 100) ** 2)).toFixed(1)
      : null;
    return (
      <div style={styles.container}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>✅</div>
          <h2 style={styles.successTitle}>فرم ثبت شد</h2>
          <p style={styles.successSub}>اطلاعات شما با موفقیت دریافت شد</p>
          {bmi && (
            <div style={styles.bmiBox}>
              <span style={styles.bmiLabel}>BMI شما</span>
              <span style={styles.bmiValue}>{bmi}</span>
              <span style={styles.bmiCat}>
                {bmi < 18.5 ? "کم‌وزن" : bmi < 25 ? "طبیعی" : bmi < 30 ? "اضافه‌وزن" : "چاق"}
              </span>
            </div>
          )}
          <div style={styles.summaryBox}>
            <div style={styles.summaryTitle}>آزمایش‌های درخواستی</div>
            {baseTests.map((t, i) => (
              <div key={i} style={styles.summaryItem}>✓ {t}</div>
            ))}
            {extraTests.filter((t) => extras[t.key]).map((t) => (
              <div key={t.key} style={{ ...styles.summaryItem, color: "#1a6b3c", fontWeight: "600" }}>
                ✓ {t.label}
              </div>
            ))}
          </div>
          <p style={{ textAlign: "center", color: "#666", fontSize: "14px", marginTop: "16px" }}>
            لطفاً نتایج را همراه داشته باشید و برای وقت حضوری تماس بگیرید.
          </p>
          <button
            style={styles.btnNext}
            onClick={() => { setSubmitted(false); setStep(0); setData(initialData); setExtras({}); }}
          >
            ثبت بیمار جدید +
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}>🌿</div>
          <h1 style={styles.title}>فرم ثبت‌نام اسپارتینا</h1>
          <p style={styles.subtitle}>مدیریت وزن و چاقی</p>
        </div>
        <div style={styles.progressWrap}>
          <div style={styles.progressBar}>
            <div style={{ ...styles.progressFill, width: `${progress}%` }} />
          </div>
          <div style={styles.stepLabel}>{steps[step]} — مرحله {step + 1} از {steps.length}</div>
        </div>
        <div style={styles.content}>
          <h2 style={styles.stepTitle}>{steps[step]}</h2>
          {renderStep()}
        </div>
        <div style={styles.nav}>
          {step > 0 && (
            <button style={styles.btnBack} onClick={() => setStep((s) => s - 1)}>← قبلی</button>
          )}
          {step < steps.length - 1 ? (
            <button style={styles.btnNext} onClick={() => setStep((s) => s + 1)}>بعدی ←</button>
          ) : (
            <button style={styles.btnSubmit} onClick={handleSubmit} disabled={sending}>
              {sending ? "در حال ارسال..." : "ارسال فرم ✓"}
            </button>
          )}
        </div>
        {error && <div style={styles.errorBox}>{error}</div>}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #e8f5e9 0%, #f1f8e9 50%, #e0f2f1 100%)",
    display: "flex", justifyContent: "center", alignItems: "flex-start",
    padding: "16px", fontFamily: "'Tahoma', 'Vazir', sans-serif", direction: "rtl",
  },
  card: {
    background: "#fff", borderRadius: "20px", boxShadow: "0 8px 40px rgba(0,0,0,0.10)",
    width: "100%", maxWidth: "480px", overflow: "hidden",
  },
  header: {
    background: "linear-gradient(135deg, #2e7d32, #388e3c)",
    padding: "28px 24px 20px", textAlign: "center", color: "#fff",
  },
  logo: { fontSize: "36px", marginBottom: "8px" },
  title: { margin: 0, fontSize: "20px", fontWeight: "700" },
  subtitle: { margin: "4px 0 0", fontSize: "13px", opacity: 0.85 },
  progressWrap: { padding: "16px 20px 8px", background: "#fafafa", borderBottom: "1px solid #eee" },
  progressBar: { height: "6px", background: "#e0e0e0", borderRadius: "3px", overflow: "hidden" },
  progressFill: { height: "100%", background: "linear-gradient(90deg, #2e7d32, #66bb6a)", borderRadius: "3px", transition: "width 0.4s ease" },
  stepLabel: { fontSize: "12px", color: "#888", marginTop: "6px", textAlign: "center" },
  content: { padding: "20px 20px 8px" },
  stepTitle: { fontSize: "16px", color: "#2e7d32", fontWeight: "700", marginBottom: "16px", marginTop: 0 },
  field: { marginBottom: "14px" },
  label: { display: "block", fontSize: "13px", color: "#555", marginBottom: "5px", fontWeight: "600" },
  input: {
    width: "100%", padding: "10px 12px", border: "1.5px solid #ddd", borderRadius: "10px",
    fontSize: "14px", color: "#333", background: "#fafafa", boxSizing: "border-box",
    direction: "rtl", outline: "none",
  },
  textarea: {
    width: "100%", padding: "10px 12px", border: "1.5px solid #ddd", borderRadius: "10px",
    fontSize: "14px", color: "#333", background: "#fafafa", boxSizing: "border-box",
    direction: "rtl", outline: "none", minHeight: "70px", resize: "vertical",
  },
  row: { display: "flex", gap: "12px" },
  yesno: { display: "flex", gap: "10px" },
  yesnoBtn: {
    flex: 1, padding: "9px", border: "1.5px solid #ddd", borderRadius: "10px",
    background: "#fafafa", fontSize: "14px", cursor: "pointer", color: "#555",
  },
  yesnoBtnActive: { background: "#e8f5e9", border: "1.5px solid #2e7d32", color: "#2e7d32", fontWeight: "700" },
  testSection: { background: "#f9f9f9", borderRadius: "12px", padding: "14px", marginBottom: "14px" },
  testTitle: { fontSize: "13px", fontWeight: "700", color: "#2e7d32", marginBottom: "10px" },
  testItem: { display: "flex", alignItems: "center", gap: "8px", padding: "5px 0", fontSize: "13px", color: "#444", borderBottom: "1px solid #eee" },
  checkIcon: { color: "#2e7d32", fontWeight: "700", fontSize: "15px" },
  testExtra: {
    display: "flex", alignItems: "center", gap: "10px", padding: "8px 0",
    cursor: "pointer", borderBottom: "1px solid #eee", fontSize: "13px",
  },
  checkbox: {
    width: "22px", height: "22px", border: "2px solid #bbb", borderRadius: "6px",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "13px", color: "#fff", flexShrink: 0,
  },
  checkboxActive: { background: "#2e7d32", border: "2px solid #2e7d32" },
  noteBox: {
    background: "#fff8e1", border: "1px solid #ffe082", borderRadius: "10px",
    padding: "12px", fontSize: "12px", color: "#555", lineHeight: "1.8",
  },
  nav: {
    display: "flex", justifyContent: "space-between", padding: "16px 20px 20px",
    borderTop: "1px solid #f0f0f0", gap: "12px",
  },
  btnBack: {
    flex: 1, padding: "12px", border: "1.5px solid #ddd", borderRadius: "12px",
    background: "#fff", fontSize: "14px", cursor: "pointer", color: "#666",
  },
  btnNext: {
    flex: 2, padding: "12px", border: "none", borderRadius: "12px",
    background: "linear-gradient(135deg, #2e7d32, #43a047)", color: "#fff",
    fontSize: "15px", fontWeight: "700", cursor: "pointer",
  },
  btnSubmit: {
    flex: 2, padding: "12px", border: "none", borderRadius: "12px",
    background: "linear-gradient(135deg, #1b5e20, #2e7d32)", color: "#fff",
    fontSize: "15px", fontWeight: "700", cursor: "pointer",
  },
  successCard: { padding: "32px 24px", textAlign: "center" },
  successIcon: { fontSize: "52px", marginBottom: "12px" },
  successTitle: { fontSize: "22px", color: "#2e7d32", margin: "0 0 6px" },
  successSub: { color: "#888", fontSize: "14px", marginBottom: "20px" },
  bmiBox: {
    background: "linear-gradient(135deg, #e8f5e9, #f1f8e9)", borderRadius: "14px",
    padding: "16px", marginBottom: "20px", display: "flex", flexDirection: "column", alignItems: "center",
  },
  bmiLabel: { fontSize: "12px", color: "#888" },
  bmiValue: { fontSize: "40px", fontWeight: "700", color: "#2e7d32" },
  bmiCat: { fontSize: "14px", color: "#555", marginTop: "2px" },
  summaryBox: { background: "#f9f9f9", borderRadius: "12px", padding: "14px", textAlign: "right" },
  summaryTitle: { fontSize: "13px", fontWeight: "700", color: "#2e7d32", marginBottom: "8px" },
  summaryItem: { fontSize: "13px", color: "#555", padding: "3px 0" },
  errorBox: { background: "#ffebee", color: "#c62828", fontSize: "13px", textAlign: "center", padding: "10px 20px 16px", borderTop: "1px solid #ffcdd2" },
};
