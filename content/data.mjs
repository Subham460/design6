// Single source of truth for every fact, date, price and identifier on the site.
// Replace these demo values with the pharmacy's real, verified record before launch.
// Dates are ISO (YYYY-MM-DD); formatting for English and Hindi happens in scripts/helpers.mjs.

export const site = {
  // Canonical public record URL. The QR code, posters, PDFs and previews all derive from this.
  origin: 'https://subham460.github.io',
  basePath: '/design6',
  canonicalRecordUrl: 'https://subham460.github.io/design6/',
  repoUrl: 'https://github.com/Subham460/design6',
  orderReferenceUrl: 'https://github.com/Subham460/up-pharmacy-requirements',
  demoMode: true,
  demoLabel: 'Demonstration record / sample data',
};

export const pharmacy = {
  name: 'Awadh Hospital Pharmacy',
  holder: 'Smt. Meera Srivastava',
  premises:
    'Shop No. G-04, Ground Floor, Awadh Multispeciality Hospital, Sector 14, Gomti Nagar, Lucknow, Uttar Pradesh 226010',
  shortLocation: 'Gomti Nagar, Lucknow 226010',
  licences: [
    { form: 'Form 20', number: 'LKO/20/2026/01847' },
    { form: 'Form 21', number: 'LKO/21/2026/01848' },
    { form: 'Form 20F', number: 'LKO/20F/2026/01849' },
  ],
};

export const contact = {
  phoneDisplay: '+91 90000 00000',
  phoneHref: 'tel:+919000000000',
  whatsappUrl: 'https://wa.me/919000000000',
  email: 'records@awadhpharmacy.in',
  hours: {
    en: 'Monday–Saturday · 9:00 am – 6:00 pm',
    hi: 'सोमवार–शनिवार · सुबह 9:00 – शाम 6:00',
  },
};

export const dates = {
  stockUpdated: '2026-12-28',
  stockNextRefresh: '2027-01-04',
  priceEffective: '2026-12-28',
  priceReviewed: '2026-12-28',
  posterVersion: '2026-12-28',
};

export const pharmacists = [
  {
    id: 'ananya',
    name: 'Dr. Ananya Tripathi',
    roleKey: 'incharge',
    registration: 'UP/SPC/2014/04821',
    consentDate: '2026-08-14',
    photo: 'assets/img/pharmacist-ananya.webp',
    photoSource: 'https://unsplash.com/photos/1559839734-2b71ea197ec2',
    photoAlt: {
      en: 'Illustrative stock portrait of a smiling pharmacist in a white coat — placeholder for Dr. Ananya Tripathi, Pharmacist-in-charge',
      hi: 'सफ़ेद कोट में मुस्कुराती फार्मासिस्ट का प्रदर्शन हेतु स्टॉक चित्र — प्रभारी फार्मासिस्ट Dr. Ananya Tripathi के लिए प्लेसहोल्डर',
    },
  },
  {
    id: 'rohan',
    name: 'Rohan Srivastava',
    roleKey: 'hospital',
    registration: 'UP/SPC/2018/11276',
    consentDate: '2026-09-02',
    photo: 'assets/img/pharmacist-rohan.webp',
    photoSource: 'https://unsplash.com/photos/1612349317150-e413f6a5b16d',
    photoAlt: {
      en: 'Illustrative stock portrait of a pharmacist in glasses and a white coat — placeholder for Rohan Srivastava, Hospital Pharmacist',
      hi: 'चश्मे और सफ़ेद कोट में फार्मासिस्ट का प्रदर्शन हेतु स्टॉक चित्र — अस्पताल फार्मासिस्ट Rohan Srivastava के लिए प्लेसहोल्डर',
    },
  },
];

// 28 demo medicines: 20 in stock, 6 low stock, 2 out of stock.
// Medicine names stay in official Latin-script form in both languages; form and category labels are localised via copy.mjs.
export const stock = [
  { id: 's01', name: 'Paracetamol 650 mg', formKey: 'tab15', categoryKey: 'pain', status: 'in' },
  { id: 's02', name: 'Paracetamol 500 mg', formKey: 'tab15', categoryKey: 'pain', status: 'in' },
  { id: 's03', name: 'Ibuprofen 400 mg', formKey: 'tab10', categoryKey: 'pain', status: 'low' },
  { id: 's04', name: 'Aceclofenac 100 mg + Paracetamol 325 mg', formKey: 'tab10', categoryKey: 'pain', status: 'low' },
  { id: 's05', name: 'Diclofenac gel 1% w/w', formKey: 'gel30', categoryKey: 'pain', status: 'in' },
  { id: 's06', name: 'Azithromycin 500 mg', formKey: 'tab5', categoryKey: 'antibiotic', status: 'in' },
  { id: 's07', name: 'Amoxicillin 500 mg', formKey: 'cap10', categoryKey: 'antibiotic', status: 'in' },
  { id: 's08', name: 'Amoxicillin 500 mg + Clavulanic acid 125 mg', formKey: 'tab6', categoryKey: 'antibiotic', status: 'low' },
  { id: 's09', name: 'Cefixime 200 mg', formKey: 'tab10', categoryKey: 'antibiotic', status: 'in' },
  { id: 's10', name: 'Ceftriaxone 1 g', formKey: 'vial1', categoryKey: 'antibiotic', status: 'out' },
  { id: 's11', name: 'Pantoprazole 40 mg', formKey: 'tab15', categoryKey: 'gastro', status: 'in' },
  { id: 's12', name: 'Omeprazole 20 mg', formKey: 'cap15', categoryKey: 'gastro', status: 'in' },
  { id: 's13', name: 'Domperidone 10 mg', formKey: 'tab10', categoryKey: 'gastro', status: 'in' },
  { id: 's14', name: 'Ondansetron 4 mg', formKey: 'tab10', categoryKey: 'gastro', status: 'low' },
  { id: 's15', name: 'Metformin 500 mg', formKey: 'tab15', categoryKey: 'diabetes', status: 'in' },
  { id: 's16', name: 'Glimepiride 2 mg', formKey: 'tab15', categoryKey: 'diabetes', status: 'in' },
  { id: 's17', name: 'Insulin Glargine 100 IU/mL', formKey: 'pen3', categoryKey: 'diabetes', status: 'low' },
  { id: 's18', name: 'Atorvastatin 10 mg', formKey: 'tab15', categoryKey: 'heart', status: 'in' },
  { id: 's19', name: 'Telmisartan 40 mg', formKey: 'tab15', categoryKey: 'heart', status: 'in' },
  { id: 's20', name: 'Amlodipine 5 mg', formKey: 'tab15', categoryKey: 'heart', status: 'in' },
  { id: 's21', name: 'Aspirin 75 mg', formKey: 'tab14', categoryKey: 'heart', status: 'low' },
  { id: 's22', name: 'Montelukast 10 mg + Levocetirizine 5 mg', formKey: 'tab10', categoryKey: 'respiratory', status: 'in' },
  { id: 's23', name: 'Salbutamol inhaler 100 mcg/dose', formKey: 'inhaler200', categoryKey: 'respiratory', status: 'in' },
  { id: 's24', name: 'Budesonide 200 mcg inhaler', formKey: 'inhaler200', categoryKey: 'respiratory', status: 'in' },
  { id: 's25', name: 'Cetirizine 10 mg', formKey: 'tab10', categoryKey: 'allergy', status: 'in' },
  { id: 's26', name: 'ORS 21.8 g sachet', formKey: 'sachet', categoryKey: 'hydration', status: 'in' },
  { id: 's27', name: 'Zinc 20 mg dispersible tablet', formKey: 'tab14', categoryKey: 'paediatric', status: 'out' },
  { id: 's28', name: 'Paracetamol 250 mg/5 mL suspension', formKey: 'bottle60', categoryKey: 'paediatric', status: 'in' },
];

// 20 fictional hospital price-list rows. PTR/PTC are numbers in INR per pack.
export const prices = [
  { id: 'p01', manufacturer: 'Arogya Labs Pvt. Ltd.', brand: 'Arogya-P 650', generic: 'Paracetamol 650 mg tablet', ptr: 18.4, ptc: 24.5 },
  { id: 'p02', manufacturer: 'Arogya Labs Pvt. Ltd.', brand: 'Arogya-P 500', generic: 'Paracetamol 500 mg tablet', ptr: 14.2, ptc: 18.9 },
  { id: 'p03', manufacturer: 'Nirmal Pharma Works', brand: 'Nirmal-IB 400', generic: 'Ibuprofen 400 mg tablet', ptr: 27.6, ptc: 36.0 },
  { id: 'p04', manufacturer: 'Nirmal Pharma Works', brand: 'Nirmal-AC', generic: 'Aceclofenac 100 mg + Paracetamol 325 mg tablet', ptr: 58.0, ptc: 74.5 },
  { id: 'p05', manufacturer: 'Nirmal Pharma Works', brand: 'Nirmal-Gel', generic: 'Diclofenac 1% w/w topical gel', ptr: 82.0, ptc: 104.0 },
  { id: 'p06', manufacturer: 'Sahyog Remedies Ltd.', brand: 'Sahyog-A 500', generic: 'Azithromycin 500 mg tablet', ptr: 92.5, ptc: 118.0 },
  { id: 'p07', manufacturer: 'Sahyog Remedies Ltd.', brand: 'Sahyog-AM 500', generic: 'Amoxicillin 500 mg capsule', ptr: 68.0, ptc: 86.0 },
  { id: 'p08', manufacturer: 'Sahyog Remedies Ltd.', brand: 'Sahyog-AMC 625', generic: 'Amoxicillin 500 mg + Clavulanic acid 125 mg tablet', ptr: 146.0, ptc: 182.0 },
  { id: 'p09', manufacturer: 'Sahyog Remedies Ltd.', brand: 'Sahyog-C 200', generic: 'Cefixime 200 mg tablet', ptr: 164.0, ptc: 205.0 },
  { id: 'p10', manufacturer: 'Sahyog Remedies Ltd.', brand: 'Sahyog-X 1 g', generic: 'Ceftriaxone 1 g injection', ptr: 210.0, ptc: 262.0 },
  { id: 'p11', manufacturer: 'Kalp Pharma Pvt. Ltd.', brand: 'Kalp-P 40', generic: 'Pantoprazole 40 mg tablet', ptr: 72.0, ptc: 90.0 },
  { id: 'p12', manufacturer: 'Kalp Pharma Pvt. Ltd.', brand: 'Kalp-O 20', generic: 'Omeprazole 20 mg capsule', ptr: 54.0, ptc: 68.0 },
  { id: 'p13', manufacturer: 'Kalp Pharma Pvt. Ltd.', brand: 'Kalp-D 10', generic: 'Domperidone 10 mg tablet', ptr: 34.0, ptc: 43.0 },
  { id: 'p14', manufacturer: 'Kalp Pharma Pvt. Ltd.', brand: 'Kalp-ON 4', generic: 'Ondansetron 4 mg tablet', ptr: 39.0, ptc: 49.5 },
  { id: 'p15', manufacturer: 'Madhur Life Sciences', brand: 'Madhur-M 500', generic: 'Metformin 500 mg tablet', ptr: 31.0, ptc: 39.0 },
  { id: 'p16', manufacturer: 'Madhur Life Sciences', brand: 'Madhur-G 2', generic: 'Glimepiride 2 mg tablet', ptr: 48.0, ptc: 60.0 },
  { id: 'p17', manufacturer: 'Madhur Life Sciences', brand: 'Madhur-Insulin Glargine', generic: 'Insulin Glargine 100 IU/mL injection pen', ptr: 1285.0, ptc: 1560.0 },
  { id: 'p18', manufacturer: 'Hriday Care Labs', brand: 'Hriday-A 10', generic: 'Atorvastatin 10 mg tablet', ptr: 96.0, ptc: 120.0 },
  { id: 'p19', manufacturer: 'Hriday Care Labs', brand: 'Hriday-T 40', generic: 'Telmisartan 40 mg tablet', ptr: 64.0, ptc: 80.0 },
  { id: 'p20', manufacturer: 'Hriday Care Labs', brand: 'Hriday-AM 5', generic: 'Amlodipine 5 mg tablet', ptr: 28.0, ptc: 35.0 },
];

export const stockCounts = stock.reduce(
  (counts, item) => {
    counts[item.status] += 1;
    counts.all += 1;
    return counts;
  },
  { all: 0, in: 0, low: 0, out: 0 },
);
