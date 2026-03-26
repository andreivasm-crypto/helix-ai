export const PEPTIDE_SEED_DATA = [
  {
    name: 'BPC-157',
    slug: 'bpc-157',
    category: 'Healing & Recovery',
    description: 'Body Protection Compound-157 is a partial sequence of body protection compound (BPC) that is discovered in and isolated from human gastric juice. It demonstrates regenerative and healing properties in various tissues.',
    benefits: ['Accelerated tendon and ligament healing', 'Gut and GI tract repair', 'Reduced inflammation', 'Neuroprotection', 'Muscle healing'],
    dosing_range: '200–500 mcg/day (literature range)',
    half_life: '~4 hours (subcutaneous)',
    injection_sites: ['Subcutaneous (abdomen)', 'Intramuscular (near injury site)'],
    reconstitution_guide: 'Add 2ml bacteriostatic water to 5mg vial. Each 0.1ml = 250mcg. Store at 2–8°C after reconstitution.',
    stacking_notes: 'Often stacked with TB-500 for synergistic healing. Compatible with most peptides.',
    references: [
      { title: 'BPC 157 and tendon healing', pmid: '22031157', year: 2011 },
      { title: 'Gastric pentadecapeptide BPC 157 as an anti-ulcer rescue therapy', pmid: '16765338', year: 2006 },
      { title: 'Wound healing effects of BPC 157', pmid: '21827251', year: 2011 }
    ],
    image_url: null
  },
  {
    name: 'TB-500',
    slug: 'tb-500',
    category: 'Healing & Recovery',
    description: 'Thymosin Beta-4 (TB-500) is a naturally occurring peptide present in almost all animal and human cells. It promotes actin polymerisation and plays a key role in cell migration, proliferation, and survival.',
    benefits: ['Accelerated wound healing', 'Reduced inflammation', 'Improved flexibility', 'Muscle repair', 'Hair growth (limited evidence)'],
    dosing_range: '2–2.5mg twice weekly (loading), 2mg weekly (maintenance)',
    half_life: 'Long-acting (~days)',
    injection_sites: ['Subcutaneous (abdomen, thigh)', 'Intramuscular'],
    reconstitution_guide: 'Add 2ml bacteriostatic water to 5mg vial. Each 0.4ml = 1mg. Refrigerate after reconstitution.',
    stacking_notes: 'Synergistic with BPC-157 for healing protocols. Widely used in the "holy trinity" stack.',
    references: [
      { title: 'Thymosin beta4 promotes angiogenesis', pmid: '11606456', year: 2001 },
      { title: 'Thymosin beta4 in healing', pmid: '16873767', year: 2006 }
    ],
    image_url: null
  },
  {
    name: 'CJC-1295 + Ipamorelin',
    slug: 'cjc-1295-ipamorelin',
    category: 'Growth Hormone',
    description: 'A synergistic combination: CJC-1295 is a GHRH analogue extending the half-life of GH pulses, while Ipamorelin is a selective GH secretagogue with minimal side effects. Together they produce a strong, sustained GH pulse.',
    benefits: ['Increased growth hormone secretion', 'Improved body composition', 'Enhanced recovery', 'Better sleep quality', 'Anti-aging effects'],
    dosing_range: 'CJC-1295: 100–300 mcg; Ipamorelin: 200–300 mcg — combined, 2–3× per week (literature ranges)',
    half_life: 'CJC-1295 (DAC): ~8 days; Ipamorelin: ~2 hours',
    injection_sites: ['Subcutaneous (abdomen)'],
    reconstitution_guide: 'Reconstitute each separately with 1ml BW per vial. Can be combined in same syringe for injection.',
    stacking_notes: 'Classic GH-boosting stack. Some add GHRP-2 or MK-677 for additional GH secretion.',
    references: [
      { title: 'CJC-1295 and GH release in humans', pmid: '16822960', year: 2006 },
      { title: 'Ipamorelin growth hormone release', pmid: '9849822', year: 1998 }
    ],
    image_url: null
  },
  {
    name: 'Semaglutide',
    slug: 'semaglutide',
    category: 'Metabolic & Weight Loss',
    description: 'A GLP-1 receptor agonist originally developed for type 2 diabetes (Ozempic) and later approved for weight management (Wegovy). Reduces appetite and food intake through central and peripheral mechanisms.',
    benefits: ['Significant weight reduction', 'Improved glycaemic control', 'Cardiovascular risk reduction', 'Reduced appetite', 'Potential neuroprotective effects'],
    dosing_range: 'Starting 0.25mg/week escalating to 1–2.4mg/week over 16–20 weeks (FDA-approved range)',
    half_life: '~7 days',
    injection_sites: ['Subcutaneous (abdomen, thigh, upper arm)'],
    reconstitution_guide: 'Available as pre-filled pen (pharmaceutical) or lyophilised powder. Powder: add sterile water per manufacturer dosing guide.',
    stacking_notes: 'May be combined with tirzepatide protocols are being studied. Not typically stacked with other peptides.',
    references: [
      { title: 'Once-weekly semaglutide in adults with overweight or obesity (STEP 1)', pmid: '33567185', year: 2021 },
      { title: 'Semaglutide cardiovascular outcomes', pmid: '34608126', year: 2021 }
    ],
    image_url: null
  },
  {
    name: 'Tirzepatide',
    slug: 'tirzepatide',
    category: 'Metabolic & Weight Loss',
    description: 'A dual GIP/GLP-1 receptor agonist (Mounjaro/Zepbound). Acts on both glucose-dependent insulinotropic polypeptide and glucagon-like peptide-1 receptors for superior weight reduction compared to semaglutide alone.',
    benefits: ['Greater weight loss than GLP-1 mono-agonists', 'Improved insulin sensitivity', 'Cardiovascular benefits', 'Appetite suppression', 'Improved lipid profile'],
    dosing_range: '2.5mg/week starting dose, escalating to 5–15mg/week over 20+ weeks',
    half_life: '~5 days',
    injection_sites: ['Subcutaneous (abdomen, thigh, upper arm)'],
    reconstitution_guide: 'Pharmaceutical product comes as pre-filled pen. Research grade: reconstitute per supplier instructions with bacteriostatic water.',
    stacking_notes: 'Generally used alone. Combination with BPC-157 is being explored anecdotally for GI side effect mitigation.',
    references: [
      { title: 'Tirzepatide vs semaglutide for weight loss (SURMOUNT-5)', pmid: '38727598', year: 2024 },
      { title: 'Tirzepatide in type 2 diabetes (SURPASS-2)', pmid: '34170647', year: 2021 }
    ],
    image_url: null
  },
  {
    name: 'Semax',
    slug: 'semax',
    category: 'Nootropic & CNS',
    description: 'A synthetic peptide derived from ACTH(4-7) developed in Russia. Acts as a nootropic, neuroprotective and anxiolytic agent. Increases BDNF and other neurotrophins.',
    benefits: ['Enhanced cognitive function', 'Neuroprotection', 'Reduced anxiety', 'BDNF upregulation', 'Stroke recovery support'],
    dosing_range: '200–900 mcg/day intranasally or subcutaneously',
    half_life: '~20 minutes (intranasal bioavailability varies)',
    injection_sites: ['Intranasal (most common)', 'Subcutaneous'],
    reconstitution_guide: 'Available as nasal drop solution (0.1%). If lyophilised: reconstitute with saline for injection use.',
    stacking_notes: 'Often stacked with Selank for balanced cognitive + anxiolytic effects.',
    references: [
      { title: 'Semax and BDNF in rat models', pmid: '17609059', year: 2007 },
      { title: 'Neuroprotective effects of Semax', pmid: '23603201', year: 2013 }
    ],
    image_url: null
  },
  {
    name: 'Selank',
    slug: 'selank',
    category: 'Nootropic & CNS',
    description: 'A synthetic peptide analogue of tuftsin (Thr-Lys-Pro-Arg) developed by the Institute of Molecular Genetics in Russia. Exhibits anxiolytic, nootropic, and antidepressant-like properties without sedation.',
    benefits: ['Anxiety reduction', 'Cognitive enhancement', 'Stable mood', 'Anti-inflammatory (CNS)', 'No sedation or dependence'],
    dosing_range: '250–3000 mcg/day intranasally',
    half_life: '~1–2 minutes (rapidly metabolised, but effects persist)',
    injection_sites: ['Intranasal', 'Subcutaneous'],
    reconstitution_guide: '0.15% nasal solution commonly used. 1 drop = ~50 mcg. Refrigerate.',
    stacking_notes: 'Synergistic with Semax for cognitive + anxiety balance. Can be used alongside healing peptides.',
    references: [
      { title: 'Selank anxiolytic effects in clinical study', pmid: '18368713', year: 2008 },
      { title: 'Selank anti-anxiety properties', pmid: '21120577', year: 2010 }
    ],
    image_url: null
  },
  {
    name: 'GHK-Cu',
    slug: 'ghk-cu',
    category: 'Anti-Aging & Skin',
    description: 'Copper peptide GHK-Cu (Glycyl-L-Histidyl-L-Lysine copper complex) is a naturally occurring human plasma peptide that declines with age. It promotes wound healing, stimulates collagen and elastin synthesis, and has potent antioxidant effects.',
    benefits: ['Collagen and elastin production', 'Skin tightening and anti-aging', 'Wound healing', 'Hair follicle growth', 'Anti-inflammatory', 'DNA repair modulation'],
    dosing_range: '200–600 mcg/day subcutaneous; topical 1–3% formulations',
    half_life: 'Short (~minutes) — tissue uptake rapid',
    injection_sites: ['Subcutaneous', 'Topical (skin/scalp)'],
    reconstitution_guide: 'Add 2ml BW to 2mg vial. 0.1ml = 100mcg. Also widely available in topical serums.',
    stacking_notes: 'Complements BPC-157 for wound healing. Popular in anti-aging stacks with epithalon.',
    references: [
      { title: 'GHK-Cu and skin aging', pmid: '25998407', year: 2015 },
      { title: 'Copper peptide gene regulation', pmid: '22781186', year: 2012 }
    ],
    image_url: null
  },
  {
    name: 'Thymosin Alpha-1',
    slug: 'thymosin-alpha-1',
    category: 'Immune Support',
    description: 'Thymosin Alpha-1 (Tα1) is a 28 amino acid peptide derived from thymosin fraction 5. It is a potent immunomodulator that enhances T-cell function and has antiviral, antibacterial, and antifungal properties. Approved in 40+ countries for hepatitis B/C.',
    benefits: ['Immune system modulation', 'Enhanced T-cell activity', 'Antiviral properties', 'Anti-tumor activity', 'Reduced post-COVID symptoms (emerging data)'],
    dosing_range: '1.6mg twice weekly (clinical protocols)',
    half_life: '~2 hours',
    injection_sites: ['Subcutaneous'],
    reconstitution_guide: 'Add 1ml BW to 1.6mg vial. Full vial = one dose. Refrigerate, use within 24h of reconstitution.',
    stacking_notes: 'Often used alongside BPC-157 in immune support + healing protocols. Compatible with most peptides.',
    references: [
      { title: 'Thymosin alpha 1 in hepatitis B treatment', pmid: '17918243', year: 2007 },
      { title: 'Tα1 immunomodulatory effects overview', pmid: '21884792', year: 2011 }
    ],
    image_url: null
  },
  {
    name: 'Epithalon',
    slug: 'epithalon',
    category: 'Anti-Aging & Longevity',
    description: 'Epithalon (Epitalon) is a synthetic tetrapeptide (Ala-Glu-Asp-Gly) based on the natural polypeptide Epithalamin extracted from the pineal gland. It is one of the most researched longevity peptides, known for its telomerase-activating properties.',
    benefits: ['Telomerase activation and telomere elongation', 'Improved sleep quality (melatonin regulation)', 'Anti-tumor properties', 'Antioxidant effects', 'Circadian rhythm normalisation'],
    dosing_range: '5–10mg/day for 10–20 day cycle, 1–2 cycles/year',
    half_life: 'Short (~minutes) — effects are genomic',
    injection_sites: ['Subcutaneous', 'Intramuscular'],
    reconstitution_guide: 'Add 2ml BW to 10mg vial. 0.1ml = 500mcg. Run full 10–20 day cycles for best results.',
    stacking_notes: 'Stacked with GHK-Cu in longevity protocols. Some use with Thymalin for comprehensive anti-aging.',
    references: [
      { title: 'Epitalon and telomerase activation', pmid: '12808900', year: 2003 },
      { title: 'Epithalamin effect on life span', pmid: '15047192', year: 2004 }
    ],
    image_url: null
  }
]
