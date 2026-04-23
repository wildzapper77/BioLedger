import { useState, useEffect, useRef, useMemo } from "react";

/* ── Storage ── */
async function ld(k,fb){try{const r=await window.storage.get(k);return r?JSON.parse(r.value):fb}catch{return fb}}
async function sv(k,v){try{await window.storage.set(k,JSON.stringify(v))}catch{}}
const SK={p:"bl3-p",i:"bl3-i",l:"bl3-l",u:"bl3-u",pr:"bl3-pr",th:"bl3-th",ld:"bl3-ld",j:"bl3-j"};
function gid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function today(){return new Date().toISOString().slice(0,10)}
function fmt(d){const[y,m,dy]=(d||"").split("-").map(Number);if(!y)return"";return new Date(y,m-1,dy).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
function dsince(d){const[y,m,dy]=(d||"").split("-").map(Number);if(!y)return 0;return Math.floor((new Date()-new Date(y,m-1,dy))/864e5)}

/* Resolve compound name from DB or custom protocol names */
function compName(pid,protos){
  const db=DB.find(x=>x.id===pid);
  if(db)return db.nm;
  if(protos){for(const p of protos){if(p.customNames&&p.customNames[pid])return p.customNames[pid]}}
  return pid;
}

/* ══ COMPOUND DB ══ */
const DB=[
{id:"bpc157",nm:"BPC-157",cat:"Healing",desc:"Body Protection Compound. Tissue repair, gut healing, tendon/ligament recovery, neuroprotection.",dose:"250-500mcg",rt:"SubQ / Oral",hl:"~4hrs",rec:"2mL BAC water per 5mg vial",fm:["Injectable","Oral Capsule","Raw Powder"]},
{id:"tb500",nm:"TB-500",cat:"Healing",desc:"Thymosin Beta-4 fragment. Wound healing, inflammation reduction, flexibility.",dose:"2-5mg",rt:"SubQ",hl:"~2hrs",rec:"2mL BAC water per 5mg vial",fm:["Injectable","Raw Powder"]},
{id:"wolverine",nm:"Wolverine Stack (BPC+TB)",cat:"Healing",desc:"Synergistic BPC-157 + TB-500 for accelerated healing and recovery.",dose:"BPC 500mcg + TB 2.5mg",rt:"SubQ",hl:"Varies",rec:"Per vial instructions",fm:["Injectable","Blend Vial"],parts:["BPC-157","TB-500"]},
{id:"pnc27",nm:"PNC-27",cat:"Healing",desc:"Anti-neoplastic peptide targeting HDM2 protein for cell membrane disruption.",dose:"Research-dependent",rt:"SubQ",hl:"~4hrs",rec:"1mL BAC water per vial",fm:["Injectable","Raw Powder"]},
{id:"cjcipa",nm:"CJC-1295 no DAC / Ipamorelin",cat:"Growth Hormone",desc:"Gold standard GH combo. CJC (mod GRF 1-29) + Ipa for clean GH pulses.",dose:"100-300mcg each",rt:"SubQ",hl:"CJC ~30min / Ipa ~2hrs",rec:"2mL BAC water per vial",fm:["Injectable","Blend Vial"],parts:["CJC-1295 no DAC","Ipamorelin"]},
{id:"cjcdac",nm:"CJC-1295 with DAC",cat:"Growth Hormone",desc:"Drug Affinity Complex extends half-life for sustained GH elevation.",dose:"1-2mg",rt:"SubQ",hl:"~8 days",rec:"2mL BAC water per 2mg vial",fm:["Injectable"]},
{id:"ipa",nm:"Ipamorelin",cat:"Growth Hormone",desc:"Selective GH secretagogue. Clean GH pulse without cortisol or prolactin.",dose:"100-300mcg",rt:"SubQ",hl:"~2hrs",rec:"2mL BAC water per 5mg vial",fm:["Injectable","Raw Powder"]},
{id:"tesa",nm:"Tesamorelin",cat:"Growth Hormone",desc:"GHRH analog. Potent GH releaser for body composition and visceral fat reduction.",dose:"1-2mg",rt:"SubQ",hl:"26-38min",rec:"2mL BAC water per 2mg vial",fm:["Injectable"]},
{id:"tesaipa",nm:"Tesamorelin / Ipamorelin",cat:"Growth Hormone",desc:"Tesamorelin GHRH + Ipamorelin GHSR blend for synergistic GH output.",dose:"Tesa 1mg + Ipa 200mcg",rt:"SubQ",hl:"Varies",rec:"Per blend instructions",fm:["Injectable","Blend Vial"],parts:["Tesamorelin","Ipamorelin"]},
{id:"serm",nm:"Sermorelin",cat:"Growth Hormone",desc:"GHRH analog (GRF 1-29). Entry-level GH secretagogue.",dose:"200-500mcg",rt:"SubQ",hl:"10-20min",rec:"2mL BAC water per 2mg vial",fm:["Injectable","Nasal Spray","Raw Powder"]},
{id:"hex",nm:"Hexarelin",cat:"Growth Hormone",desc:"Potent GHSR agonist with cardioprotective properties.",dose:"100-200mcg",rt:"SubQ",hl:"~70min",rec:"2mL BAC water per 5mg vial",fm:["Injectable","Raw Powder"]},
{id:"ghrp2",nm:"GHRP-2",cat:"Growth Hormone",desc:"Growth Hormone Releasing Peptide-2. Strong GH release, moderate hunger.",dose:"100-300mcg",rt:"SubQ",hl:"~25min",rec:"2mL BAC water per 5mg vial",fm:["Injectable","Nasal Spray","Raw Powder"]},
{id:"ghrp6",nm:"GHRP-6",cat:"Growth Hormone",desc:"Strong GH release with pronounced appetite stimulation via ghrelin.",dose:"100-300mcg",rt:"SubQ",hl:"~20min",rec:"2mL BAC water per 5mg vial",fm:["Injectable","Raw Powder"]},
{id:"igf1",nm:"IGF-1 LR3",cat:"Growth Hormone",desc:"Long-acting IGF-1 variant for muscle growth and recovery.",dose:"20-80mcg",rt:"SubQ / IM",hl:"20-30hrs",rec:"Acetic acid per 1mg vial",fm:["Injectable","Raw Powder"]},
{id:"mgf",nm:"MGF",cat:"Growth Hormone",desc:"Mechano Growth Factor. IGF-1 splice variant for satellite cell proliferation.",dose:"200-400mcg",rt:"IM (local)",hl:"~5-7min",rec:"1mL BAC water per 2mg vial",fm:["Injectable","Raw Powder"]},
{id:"pegmgf",nm:"PEG-MGF",cat:"Growth Hormone",desc:"PEGylated MGF with extended half-life for systemic recovery.",dose:"200mcg",rt:"SubQ / IM",hl:"Several days",rec:"1mL BAC water per 2mg vial",fm:["Injectable","Raw Powder"]},
{id:"hgh",nm:"HGH (Somatropin)",cat:"Growth Hormone",desc:"Recombinant Human Growth Hormone for body composition and recovery.",dose:"1-4 IU",rt:"SubQ",hl:"~3.8hrs",rec:"Per manufacturer",fm:["Injectable"]},
{id:"aod",nm:"AOD-9604",cat:"Growth Hormone",desc:"Modified HGH fragment (176-191). Fat metabolism without GH sides.",dose:"250-500mcg",rt:"SubQ / Oral",hl:"~1hr",rec:"2mL BAC water per 5mg vial",fm:["Injectable","Oral Capsule","Raw Powder"]},
{id:"sema",nm:"Semaglutide",cat:"Metabolic",desc:"GLP-1 receptor agonist for metabolic regulation and appetite control.",dose:"0.25-2.4mg",rt:"SubQ",hl:"~7 days",rec:"Per compounding instructions",fm:["Injectable","Oral Tablet"]},
{id:"tirz",nm:"Tirzepatide",cat:"Metabolic",desc:"Dual GIP/GLP-1 receptor agonist for superior metabolic outcomes.",dose:"2.5-15mg",rt:"SubQ",hl:"~5 days",rec:"Per compounding instructions",fm:["Injectable"]},
{id:"reta",nm:"Retatrutide",cat:"Metabolic",desc:"Triple agonist (GIP/GLP-1/Glucagon). Next-gen metabolic compound.",dose:"1-12mg",rt:"SubQ",hl:"~6 days",rec:"Per compounding instructions",fm:["Injectable"]},
{id:"cagri",nm:"Cagrilintide",cat:"Metabolic",desc:"Long-acting amylin analog for appetite suppression.",dose:"0.3-4.5mg",rt:"SubQ",hl:"~7 days",rec:"Pre-filled or per instructions",fm:["Injectable"]},
{id:"motsc",nm:"MOTS-c",cat:"Metabolic",desc:"Mitochondrial-derived peptide. Exercise mimetic, insulin sensitization.",dose:"5-10mg",rt:"SubQ",hl:"~4hrs",rec:"2mL BAC water per 10mg vial",fm:["Injectable","Oral Capsule","Raw Powder"]},
{id:"5ainj",nm:"5-Amino-1MQ (Injectable)",cat:"Metabolic",desc:"NNMT inhibitor. Fat metabolism and energy production research.",dose:"50-100mg",rt:"SubQ",hl:"~2-4hrs",rec:"Per compounding instructions",fm:["Injectable"]},
{id:"5aoral",nm:"5-Amino-1MQ (Oral Capsule)",cat:"Metabolic",desc:"Oral NNMT inhibitor for convenient daily metabolic research.",dose:"100-200mg",rt:"Oral",hl:"~4-6hrs",rec:"N/A",fm:["Oral Capsule"]},
{id:"5alipo",nm:"5-Amino-1MQ (Lipalized Powder)",cat:"Metabolic",desc:"Liposomal powder for enhanced bioavailability. Sublingual or oral.",dose:"100-150mg",rt:"Oral / Sublingual",hl:"~4-6hrs",rec:"Mix with liquid",fm:["Lipalized Powder","Raw Powder"]},
{id:"5anasal",nm:"5-Amino-1MQ (Nasal Spray)",cat:"Metabolic",desc:"Intranasal delivery for rapid absorption and CNS-proximal effects.",dose:"50-100mg",rt:"Nasal",hl:"~2-4hrs",rec:"N/A",fm:["Nasal Spray"]},
{id:"lipoc",nm:"Lipo-C",cat:"Metabolic",desc:"MIC + B12 lipotropic. Methionine, Inositol, Choline for fat metabolism.",dose:"1mL",rt:"SubQ / IM",hl:"Varies",rec:"Pre-mixed",fm:["Injectable"]},
{id:"lcar",nm:"L-Carnitine",cat:"Metabolic",desc:"Amino acid for fatty acid transport. Energy production, fat oxidation.",dose:"200-500mg",rt:"SubQ / IM / Oral",hl:"~2-4hrs",rec:"Pre-mixed or oral",fm:["Injectable","Oral Capsule","Oral Liquid","Raw Powder"]},
{id:"lemon",nm:"Lemon Bottle",cat:"Metabolic",desc:"Lipolysis solution with riboflavin, lecithin, bromelain for body contouring.",dose:"Per area",rt:"SubQ (mesotherapy)",hl:"Varies",rec:"Pre-mixed",fm:["Injectable"]},
{id:"insulin",nm:"Insulin",cat:"Metabolic",desc:"Peptide hormone for glucose regulation. Various forms for research.",dose:"Variable",rt:"SubQ",hl:"Varies by type",rec:"Pre-mixed",fm:["Injectable"]},
{id:"ghkcu",nm:"GHK-Cu",cat:"Anti-Aging",desc:"Copper tripeptide. Collagen synthesis, skin remodeling, wound healing, hair growth.",dose:"1-2mg",rt:"SubQ / Topical",hl:"~12hrs",rec:"1mL BAC water per 5mg vial",fm:["Injectable","Topical","Raw Powder"]},
{id:"ahkcu",nm:"AHK-Cu",cat:"Anti-Aging",desc:"Copper peptide variant for hair follicle stimulation and dermal papilla.",dose:"1-2mg",rt:"SubQ / Topical",hl:"~8-12hrs",rec:"1mL BAC water per vial",fm:["Injectable","Topical","Raw Powder"]},
{id:"epit",nm:"Epitalon (Epithalon)",cat:"Anti-Aging",desc:"Telomerase-activating tetrapeptide. Longevity, circadian rhythm, melatonin.",dose:"5-10mg",rt:"SubQ",hl:"~4hrs",rec:"2mL BAC water per 10mg vial",fm:["Injectable","Nasal Spray","Oral Capsule","Raw Powder"]},
{id:"ss31",nm:"SS-31 (Elamipretide)",cat:"Anti-Aging",desc:"Mitochondrial-targeted peptide. Cardiolipin stabilization, cellular energy.",dose:"5-50mg",rt:"SubQ",hl:"~4hrs",rec:"2mL BAC water per 50mg vial",fm:["Injectable","Raw Powder"]},
{id:"nad",nm:"NAD+",cat:"Anti-Aging",desc:"Essential coenzyme for cellular energy, DNA repair, sirtuin activation, longevity.",dose:"100-750mg",rt:"IV / SubQ / Nasal",hl:"~2-4hrs",rec:"Pre-mixed or nasal spray",fm:["Injectable","Nasal Spray","Oral Capsule","IV Drip"]},
{id:"foxo4",nm:"FOXO4-DRI",cat:"Anti-Aging",desc:"Senolytic peptide. Induces apoptosis in senescent cells via FOXO4-p53.",dose:"Research-dependent",rt:"SubQ",hl:"~4-8hrs",rec:"Per protocol",fm:["Injectable","Raw Powder"]},
{id:"snap8",nm:"Snap-8",cat:"Anti-Aging",desc:"Acetyl octapeptide-3. Topical anti-wrinkle peptide mimicking botox.",dose:"3-10%",rt:"Topical",hl:"Topical",rec:"N/A",fm:["Topical","Raw Powder"]},
{id:"beauty",nm:"Beauty Blend (GHK-Cu/KPV)",cat:"Anti-Aging",desc:"GHK-Cu collagen + KPV anti-inflammatory blend for skin.",dose:"GHK 1mg + KPV 500mcg",rt:"SubQ / Topical",hl:"Varies",rec:"Per blend instructions",fm:["Injectable","Topical","Blend Vial"],parts:["GHK-Cu","KPV"]},
{id:"klow",nm:"KLOW",cat:"Anti-Aging",desc:"Proprietary healing and rejuvenation blend with GHK-Cu, BPC-157, TB-500, and KPV.",dose:"GHK-Cu 1-3.75mg + BPC 200-750mcg + TB 200-750mcg + KPV 200-750mcg",rt:"SubQ / Topical",hl:"Varies",rec:"Per instructions",fm:["Injectable","Topical","Blend Vial"],parts:["GHK-Cu","BPC-157","TB-500","KPV"]},
{id:"glow",nm:"GLOW",cat:"Anti-Aging",desc:"Proprietary skin and healing blend with GHK-Cu, BPC-157, and TB-500.",dose:"GHK-Cu 1-3.75mg + BPC 200-750mcg + TB 200-750mcg",rt:"SubQ / Topical",hl:"Varies",rec:"Per instructions",fm:["Injectable","Topical","Blend Vial"],parts:["GHK-Cu","BPC-157","TB-500"]},
{id:"ll37",nm:"LL-37",cat:"Immune",desc:"Cathelicidin antimicrobial peptide. Innate immune defense, biofilm disruption.",dose:"50-100mcg",rt:"SubQ",hl:"~4hrs",rec:"1mL BAC water per 5mg vial",fm:["Injectable","Raw Powder"]},
{id:"ta1",nm:"Thymosin Alpha-1",cat:"Immune",desc:"T-cell enhancement, dendritic cell maturation, adaptive immunity.",dose:"1.6mg",rt:"SubQ",hl:"~2hrs",rec:"1mL BAC water per 3mg vial",fm:["Injectable","Raw Powder"]},
{id:"kpv",nm:"KPV",cat:"Immune",desc:"Alpha-MSH fragment. Anti-inflammatory tripeptide for gut, IBD, skin.",dose:"200-500mcg",rt:"SubQ / Oral / Topical",hl:"~2hrs",rec:"1mL BAC water per 5mg vial",fm:["Injectable","Oral Capsule","Topical","Raw Powder"]},
{id:"vip",nm:"VIP",cat:"Immune",desc:"Vasoactive Intestinal Peptide. Immunomodulatory for CIRS, mold, respiratory.",dose:"50-100mcg",rt:"Nasal / SubQ",hl:"~1-2min",rec:"Nasal spray compounding",fm:["Nasal Spray","Injectable","Raw Powder"]},
{id:"glut",nm:"Glutathione",cat:"Immune",desc:"Master antioxidant. Detoxification, oxidative stress, immune, skin brightening.",dose:"200-600mg",rt:"IV / SubQ / Oral",hl:"~1.6hrs",rec:"Pre-mixed or oral",fm:["Injectable","IV Drip","Oral Capsule","Nasal Spray","Raw Powder"]},
{id:"pt141",nm:"PT-141 (Bremelanotide)",cat:"Sexual Health",desc:"Melanocortin agonist. Central-acting for sexual dysfunction.",dose:"1-2mg",rt:"SubQ",hl:"~4hrs",rec:"2mL BAC water per 10mg vial",fm:["Injectable","Nasal Spray","Raw Powder"]},
{id:"mt1",nm:"Melanotan I",cat:"Sexual Health",desc:"Alpha-MSH analog. Melanogenesis for tanning without UV.",dose:"0.5-1mg",rt:"SubQ",hl:"~30min",rec:"2mL BAC water per 10mg vial",fm:["Injectable","Nasal Spray","Raw Powder"]},
{id:"mt2",nm:"Melanotan II",cat:"Sexual Health",desc:"Non-selective melanocortin agonist. Tanning, libido, appetite suppression.",dose:"0.25-0.5mg",rt:"SubQ",hl:"~33min",rec:"2mL BAC water per 10mg vial",fm:["Injectable","Nasal Spray","Raw Powder"]},
{id:"kiss",nm:"Kisspeptin",cat:"Sexual Health",desc:"HPG axis regulator. GnRH stimulation, fertility, reproductive research.",dose:"1-10mcg/kg",rt:"SubQ / IV",hl:"~28min",rec:"1mL BAC water per vial",fm:["Injectable","Raw Powder"]},
{id:"oxy",nm:"Oxytocin",cat:"Sexual Health",desc:"Social bonding neuropeptide. Trust, sexual function, behavioral research.",dose:"10-24 IU",rt:"Nasal / SubQ",hl:"~3-5min",rec:"Nasal spray or injectable",fm:["Nasal Spray","Injectable"]},
{id:"selank",nm:"Selank",cat:"Cognitive",desc:"Synthetic tuftsin analog. Anxiolytic, nootropic, GABA modulation, BDNF.",dose:"250-500mcg",rt:"Nasal / SubQ",hl:"Active metabolites hrs",rec:"Nasal spray or BAC water",fm:["Nasal Spray","Injectable","Raw Powder"]},
{id:"semax",nm:"Semax",cat:"Cognitive",desc:"ACTH(4-10) analog. Cognitive enhancement, neuroprotection, BDNF/NGF.",dose:"200-600mcg",rt:"Nasal",hl:"Active metabolites hrs",rec:"Nasal spray",fm:["Nasal Spray","Injectable","Raw Powder"]},
{id:"adamax",nm:"Adamax (N-Acetyl Semax)",cat:"Cognitive",desc:"Enhanced Semax with improved BBB penetration. Advanced nootropic.",dose:"100-300mcg",rt:"Nasal",hl:"Extended vs Semax",rec:"Nasal spray",fm:["Nasal Spray","Raw Powder"]},
{id:"cereb",nm:"Cerebrolysin",cat:"Cognitive",desc:"Porcine brain-derived peptides for TBI, stroke recovery, neurodegeneration.",dose:"5-30mL",rt:"IV / IM",hl:"~1hr",rec:"Pre-mixed ampoules",fm:["Injectable"]},
{id:"pin",nm:"Pinealon",cat:"Cognitive",desc:"Tripeptide bioregulator. Pineal gland, neuroprotection, circadian regulation.",dose:"10-20mg",rt:"Oral / SubQ",hl:"Short",rec:"Capsule or SubQ",fm:["Oral Capsule","Injectable","Raw Powder"]},
{id:"pda",nm:"PDA",cat:"Cognitive",desc:"Pituitary-derived peptide complex for HPA axis modulation.",dose:"Research-dependent",rt:"SubQ",hl:"Varies",rec:"Per protocol",fm:["Injectable","Raw Powder"]},
{id:"dsip",nm:"DSIP",cat:"Cognitive",desc:"Delta Sleep-Inducing Peptide. Delta wave sleep, stress, circadian rhythm.",dose:"100-300mcg",rt:"SubQ / Nasal",hl:"~15min",rec:"1mL BAC water per vial",fm:["Injectable","Nasal Spray","Raw Powder"]},
{id:"hcg",nm:"HCG",cat:"Fertility",desc:"Human Chorionic Gonadotropin. LH-mimetic, testosterone, fertility, PCT.",dose:"250-5000 IU",rt:"SubQ / IM",hl:"~24-36hrs",rec:"BAC water per manufacturer",fm:["Injectable"]},
{id:"hmg",nm:"HMG",cat:"Fertility",desc:"Human Menopausal Gonadotropin. FSH + LH for gonadal stimulation.",dose:"75-150 IU",rt:"SubQ / IM",hl:"~24hrs",rec:"Per manufacturer",fm:["Injectable"]},
{id:"gona",nm:"Gonadorelin",cat:"Fertility",desc:"Synthetic GnRH. Pulsatile LH/FSH stimulation, fertility, TRT adjunct.",dose:"100-200mcg",rt:"SubQ",hl:"~4min",rec:"1mL BAC water per vial",fm:["Injectable","Nasal Spray","Raw Powder"]},
{id:"cardio",nm:"Cardiogen",cat:"Bioregulator",desc:"Tetrapeptide bioregulator for cardiac tissue and cardiovascular function.",dose:"10-20mg",rt:"Oral / SubQ",hl:"Short",rec:"Capsule or SubQ",fm:["Oral Capsule","Injectable","Raw Powder"]},
{id:"carta",nm:"Cartalax",cat:"Bioregulator",desc:"Tripeptide bioregulator for cartilage and musculoskeletal support.",dose:"10-20mg",rt:"Oral / SubQ",hl:"Short",rec:"Capsule or SubQ",fm:["Oral Capsule","Injectable","Raw Powder"]},
{id:"testa",nm:"Testagen",cat:"Bioregulator",desc:"Tetrapeptide for testicular function and testosterone production.",dose:"10-20mg",rt:"Oral / SubQ",hl:"Short",rec:"Capsule or SubQ",fm:["Oral Capsule","Injectable","Raw Powder"]},
{id:"prosta",nm:"Prostamax",cat:"Bioregulator",desc:"Tetrapeptide for prostate gland function and urogenital health.",dose:"10-20mg",rt:"Oral / SubQ",hl:"Short",rec:"Capsule or SubQ",fm:["Oral Capsule","Injectable","Raw Powder"]},
{id:"slupp",nm:"SL-UPP-332",cat:"Bioregulator",desc:"ERR agonist. Exercise mimetic, mitochondrial biogenesis, endurance.",dose:"Research-dependent",rt:"Oral",hl:"Varies",rec:"N/A",fm:["Oral Capsule","Raw Powder"]},
{id:"pe22",nm:"PE-22-28",cat:"Bioregulator",desc:"Spadin analog. TREK-1 blocker with rapid antidepressant-like effects.",dose:"Research-dependent",rt:"SubQ / Nasal",hl:"Varies",rec:"Per protocol",fm:["Injectable","Nasal Spray","Raw Powder"]},
{id:"ara",nm:"ARA-290",cat:"Bioregulator",desc:"EPO-derived peptide. Innate repair receptor for neuropathy and tissue repair.",dose:"1-4mg",rt:"SubQ",hl:"~2min",rec:"1mL BAC water per vial",fm:["Injectable","Raw Powder"]},
{id:"b12",nm:"Vitamin B12",cat:"Supportive",desc:"Essential vitamin for nerve function, red blood cells, DNA, energy.",dose:"1000-5000mcg",rt:"SubQ / IM / Oral",hl:"~6 days",rec:"Pre-mixed",fm:["Injectable","Oral Capsule","Sublingual"]},
];

const CATS=["All","Healing","Growth Hormone","Metabolic","Anti-Aging","Immune","Sexual Health","Cognitive","Fertility","Bioregulator","Supportive"];
const FMS=["All Forms","Injectable","Oral Capsule","Nasal Spray","Topical","Raw Powder","Blend Vial","IV Drip","Lipalized Powder"];

const TPLS=[
{n:"Wolverine Healing",ps:["bpc157","tb500"],dur:"6 weeks",fr:"Daily",ds:"BPC+TB synergy for accelerated tissue repair."},
{n:"GH Optimization",ps:["cjcipa"],dur:"12 weeks",fr:"Nightly",ds:"CJC/Ipa combo for clean growth hormone pulses."},
{n:"Advanced GH",ps:["tesa","ipa"],dur:"12 weeks",fr:"Nightly",ds:"Tesamorelin + Ipa for superior GH output."},
{n:"Longevity Stack",ps:["epit","ghkcu","ss31","nad"],dur:"10 days on/20 off",fr:"Daily",ds:"Telomeres, mitochondria, skin, NAD+."},
{n:"Cognitive",ps:["selank","semax","adamax"],dur:"30 days",fr:"Daily",ds:"Nootropic stack for focus and neuroprotection."},
{n:"Metabolic Reset",ps:["sema","motsc","5aoral"],dur:"12 weeks",fr:"Varies",ds:"GLP-1 + NNMT inhibitor metabolic protocol."},
{n:"Beauty & Skin",ps:["ghkcu","kpv","snap8"],dur:"8 weeks",fr:"Daily",ds:"Collagen + anti-inflammatory skin protocol."},
{n:"Immune Fortification",ps:["ta1","ll37","glut"],dur:"6 weeks",fr:"Daily/EOD",ds:"Antimicrobial + T-cell + antioxidant."},
{n:"Sleep & Recovery",ps:["dsip","ipa","pin"],dur:"4 weeks",fr:"Nightly",ds:"Delta sleep + GH + pineal bioregulation."},
{n:"Triple Agonist Fat Loss",ps:["reta","lcar","lipoc"],dur:"12 weeks",fr:"Weekly/Daily",ds:"Next-gen triple agonist + lipotropic."},
];

const EDU=[
{id:"e1",t:"Peptide Fundamentals",s:"What peptides are and how they work",pr:false,d:"5 min",ic:"🧬",b:"Peptides are short amino acid chains (2-50 residues) acting as signaling molecules. They bind specific receptors to trigger targeted biological responses. Key concepts: bioavailability, receptor affinity, half-life, structure-activity relationships."},
{id:"e2",t:"Reconstitution Guide",s:"Preparing lyophilized peptides",pr:false,d:"8 min",ic:"💉",b:"Add bacteriostatic water to freeze-dried peptide powder. Wipe vial tops with alcohol, draw BAC water slowly, inject along vial wall (never on powder), swirl gently, store at 2-8°C."},
{id:"e3",t:"SubQ Injection Technique",s:"Best practices for subcutaneous delivery",pr:false,d:"6 min",ic:"🎯",b:"Use insulin syringes (29-31g). Sites: lower abdomen, thigh, upper arm. Rotate sites. Pinch skin, insert at 45-90°, inject slowly, hold 5-10 seconds."},
{id:"e4",t:"Half-Life & Timing",s:"Pharmacokinetics for protocol design",pr:true,d:"7 min",ic:"⏱️",b:"Half-life determines dosing frequency. Short (minutes) = frequent dosing. Long (days) = weekly. Timing relative to meals, sleep, and exercise affects outcomes."},
{id:"e5",t:"Stacking Protocols",s:"Combining peptides synergistically",pr:true,d:"10 min",ic:"📊",b:"Consider receptor competition, timing windows, complementary mechanisms (GHRH + GHRP), safety profiles. Start simple, add compounds one at a time."},
{id:"e6",t:"Storage & Stability",s:"Maximizing shelf life",pr:true,d:"6 min",ic:"❄️",b:"Lyophilized: -20°C for years. Reconstituted: 2-8°C, use within 30 days. Avoid freeze-thaw. Protect from light. Label with reconstitution date."},
{id:"e7",t:"Biomarker Monitoring",s:"Lab work and markers to track",pr:true,d:"12 min",ic:"🔬",b:"Key panels: IGF-1, CRP/ESR, fasting insulin/HbA1c, liver enzymes, kidney function, lipid panel, CBC. Track trends quarterly."},
{id:"e8",t:"Dosage Calculations",s:"From vial to syringe",pr:true,d:"9 min",ic:"🧮",b:"Formula: (Peptide amount / Water volume) x Draw volume. Example: 5mg in 2mL = 2500mcg/mL. For 250mcg, draw 0.1mL = 10 units on insulin syringe."},
{id:"e9",t:"Nasal Spray Protocols",s:"Intranasal delivery guide",pr:true,d:"7 min",ic:"👃",b:"Rapid absorption near BBB. Common: Selank, Semax, NAD+, PT-141. Use calibrated bottles. Prime before use. Alternate nostrils. Don't blow nose 15 min."},
{id:"e10",t:"Bioregulator Peptides",s:"Khavinson peptides & organ support",pr:true,d:"10 min",ic:"🔑",b:"Short peptides (2-4 amino acids) targeting organ gene expression. Cardiogen (heart), Cartalax (cartilage), Testagen (testes), Pinealon (brain). Cycle 10-20 days."},
];

/* ══ ICONS ══ */
const X={
Home:()=><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
Doc:()=><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
Bk:()=><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>,
Box:()=><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M21 16V8l-9-5-9 5v8l9 5 9-5z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>,
Edu:()=><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
Pl:()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
Ok:()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
Ar:()=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>,
Lk:()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>,
Cr:()=><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M2 20h20v2H2zM4 18l2-12 4 4 2-6 2 6 4-4 2 12z"/></svg>,
Se:()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
Us:()=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
Tr:()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>,
Cv:()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>,
Su:()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
Mo:()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>,
Sy:()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
Ac:()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
Cl:()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
Go:()=><svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>,
Ap:()=><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>,
Vi:()=><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="8" y="2" width="8" height="5" rx="1"/><path d="M8 7v12a3 3 0 003 3h2a3 3 0 003-3V7"/><line x1="8" y1="14" x2="16" y2="14"/></svg>,
Dna:({size=34})=><img src="data:image/png;base64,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" alt="BioLedger" style={{width:size,height:size*0.667,objectFit:'contain'}}/>,
DnaSmall:()=><img src="data:image/png;base64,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" alt="" style={{width:40,height:28,objectFit:'contain'}}/>,
Cal:()=><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
Pen:()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
ChL:()=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>,
ChR:()=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 6 15 12 9 18"/></svg>,
};

/* ══ THEME CSS ══ */
function mkCSS(m){
const d=m==="dark";
return `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=Playfair+Display:wght@400;500;600;700&display=swap');
:root{
--b0:${d?'#04091a':'#f4f6fb'};--b1:${d?'#091230':'#ffffff'};--b2:${d?'#0d1733':'#edf1f8'};--b3:${d?'#132044':'#e0e6f2'};--bh:${d?'#182850':'#d4dced'};
--bd:${d?'#1e3466':'#b8c6df'};--bs:${d?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)'};
--t1:${d?'#edf2f9':'#0f1b33'};--t2:${d?'#8eaac8':'#3d5575'};--t3:${d?'#5a7fa8':'#6b84a3'};
--ac:${d?'#2979e6':'#1a5fc2'};--ad:${d?'rgba(41,121,230,.12)':'rgba(26,95,194,.1)'};--ag:${d?'rgba(41,121,230,.28)':'rgba(26,95,194,.2)'};
--ac2:${d?'#64b5f6':'#4a9ee0'};
--go:${d?'#f5b731':'#d49b0e'};--gd:${d?'rgba(245,183,49,.12)':'rgba(212,155,14,.1)'};--gg:${d?'rgba(245,183,49,.28)':'rgba(212,155,14,.2)'};
--go2:${d?'#ffd966':'#f5c842'};
--ok:#10b981;--no:${d?'#ef4444':'#dc2626'};--nd:${d?'rgba(239,68,68,.1)':'rgba(220,38,38,.08)'};
--sh:${d?'0 1px 4px rgba(0,0,0,.35)':'0 1px 3px rgba(0,0,0,.07)'};
--hb:${d?'rgba(4,9,26,.95)':'rgba(244,246,251,.97)'};
--ov:${d?'rgba(0,0,0,.75)':'rgba(0,0,0,.45)'};
}
*{margin:0;padding:0;box-sizing:border-box}html,body,#root{height:100%}
body{font-family:'DM Sans',sans-serif;background:var(--b0);color:var(--t1);-webkit-font-smoothing:antialiased;overflow:hidden}
.R{max-width:430px;margin:0 auto;height:100vh;display:flex;flex-direction:column;background:var(--b0);overflow:hidden;position:relative}
.auth{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:32px 24px;background:${d?'linear-gradient(170deg,#04091a 0%,#0a1535 40%,#071230 100%)':'linear-gradient(170deg,#e6ecf7 0%,#edf2fc 40%,#e8eef8 100%)'};position:relative;overflow:hidden}
.auth::before{content:'';position:absolute;top:-140px;right:-100px;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle,${d?'rgba(41,121,230,.08)':'rgba(26,95,194,.06)'},transparent 70%)}
.auth::after{content:'';position:absolute;bottom:-100px;left:-80px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,${d?'rgba(245,183,49,.05)':'rgba(212,155,14,.04)'},transparent 70%)}
.auth>*{position:relative;z-index:1}
.alogo{width:110px;height:110px;background:transparent;border-radius:24px;display:flex;align-items:center;justify-content:center;margin-bottom:20px;filter:drop-shadow(0 4px 24px rgba(245,183,49,.25)) drop-shadow(0 2px 8px rgba(41,121,230,.15))}
.atitle{font-family:'Playfair Display',serif;font-size:38px;font-weight:600;margin-bottom:6px}
.asub{color:var(--t2);font-size:15px;margin-bottom:48px}
.abtn{width:100%;max-width:320px;padding:14px 20px;border-radius:14px;border:1px solid var(--bd);background:var(--b2);color:var(--t1);font-size:15px;font-weight:500;display:flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;margin-bottom:12px;font-family:inherit;transition:all .2s}
.abtn:hover{border-color:#2979e6}
.askip{margin-top:20px;color:var(--t3);font-size:14px;cursor:pointer;border:none;background:none;font-family:inherit}
.hdr{padding:10px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--bs);background:var(--hb);backdrop-filter:blur(12px);z-index:10;flex-shrink:0}
.hlogo{width:44px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.htitle{font-family:'Playfair Display',serif;font-size:21px;font-weight:600}
.hav{width:32px;height:32px;border-radius:50%;background:var(--b3);display:flex;align-items:center;justify-content:center;color:var(--t2);cursor:pointer;border:1px solid var(--bd)}
.cnt{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}.cnt::-webkit-scrollbar{width:0}
.pad{padding:20px}
.tbar{display:flex;border-top:1px solid var(--bs);background:var(--hb);backdrop-filter:blur(16px);padding:6px 0 max(env(safe-area-inset-bottom,4px),4px);flex-shrink:0}
.tab{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 0;cursor:pointer;color:var(--t3);border:none;background:none;font-family:inherit;font-size:10px;font-weight:500;letter-spacing:.3px;transition:color .15s}
.tab.on{color:var(--ac)}
.cd{background:var(--b2);border:1px solid var(--bd);border-radius:14px;padding:14px;margin-bottom:10px;cursor:pointer;transition:all .15s;box-shadow:var(--sh)}
.cd:hover{background:var(--bh);border-color:var(--ag)}
.cdt{font-size:14px;font-weight:600}.cds{font-size:12px;color:var(--t2);margin-top:2px}
.pl{display:inline-flex;align-items:center;padding:3px 9px;border-radius:20px;font-size:10px;font-weight:600;letter-spacing:.3px;white-space:nowrap;gap:3px}
.pla{background:var(--ad);color:var(--ac)}.plg{background:var(--gd);color:var(--go)}.plo{background:rgba(16,185,129,.1);color:var(--ok)}.pln{background:var(--nd);color:var(--no)}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:18px}
.stb{background:var(--b2);border:1px solid var(--bd);border-radius:12px;padding:12px 10px;text-align:center;box-shadow:var(--sh)}
.stv{font-size:24px;font-weight:700;background:linear-gradient(135deg,var(--ac2),var(--go));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.stl{font-size:9px;color:var(--t3);text-transform:uppercase;letter-spacing:.8px;margin-top:3px}
.sec{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.sect{font-size:16px;font-weight:600}
.seca{font-size:13px;color:var(--ac);cursor:pointer;border:none;background:none;font-family:inherit;font-weight:500}
.bp{width:100%;padding:13px;border-radius:12px;border:none;background:linear-gradient(135deg,#2979e6,#1a5fc2);color:#fff;font-size:15px;font-weight:600;font-family:inherit;cursor:pointer;transition:opacity .2s}.bp:hover{opacity:.9}
.bs2{width:100%;padding:13px;border-radius:12px;border:1px solid var(--bd);background:var(--b2);color:var(--t1);font-size:15px;font-weight:500;font-family:inherit;cursor:pointer}
.bsm{padding:7px 14px;border-radius:10px;border:none;background:var(--ad);color:var(--ac);font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:4px}.bsm:hover{background:var(--ag)}
.fg{margin-bottom:14px}.fl{display:block;font-size:11px;font-weight:600;color:var(--t2);text-transform:uppercase;letter-spacing:.8px;margin-bottom:5px}
.fi,.fsl,.fta{width:100%;padding:11px 13px;background:var(--b1);border:1px solid var(--bd);border-radius:10px;color:var(--t1);font-size:14px;font-family:inherit;outline:none}.fi:focus,.fsl:focus,.fta:focus{border-color:var(--ac)}.fsl{-webkit-appearance:none;appearance:none}.fta{resize:vertical;min-height:70px}
.cps{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:14px;scrollbar-width:none}.cps::-webkit-scrollbar{display:none}
.cp{padding:6px 12px;border-radius:20px;font-size:11px;font-weight:600;white-space:nowrap;cursor:pointer;border:1px solid var(--bd);background:var(--b2);color:var(--t2);font-family:inherit;transition:all .15s}.cp.on{background:var(--ad);border-color:var(--ac);color:var(--ac)}
.dth{display:flex;align-items:center;gap:12px;padding:10px 20px;border-bottom:1px solid var(--bs);background:var(--hb);backdrop-filter:blur(12px);flex-shrink:0}
.dtb{cursor:pointer;color:var(--t2);background:none;border:none;display:flex}.dtt{font-size:16px;font-weight:600;flex:1}
.wov{position:fixed;inset:0;background:var(--ov);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:1000;padding:24px}
.wcd{background:var(--b2);border:1px solid var(--bd);border-radius:22px;padding:28px 22px;max-width:360px;width:100%;text-align:center}
.wic{width:60px;height:60px;background:linear-gradient(135deg,#f5b731,#d49b0e);border-radius:16px;display:flex;align-items:center;justify-content:center;margin:0 auto 18px;color:#fff;font-size:24px}
.wti{font-family:'Playfair Display',serif;font-size:26px;font-weight:600;margin-bottom:6px}
.wds{color:var(--t2);font-size:13px;line-height:1.5;margin-bottom:20px}
.wft{text-align:left;margin-bottom:20px}.wfi{display:flex;align-items:center;gap:10px;padding:6px 0;font-size:13px;color:var(--t2)}.wfi svg{color:var(--ac);flex-shrink:0}
.wpr{font-size:30px;font-weight:700;background:linear-gradient(135deg,#ffd966,#f5b731);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:3px}
.wps{font-size:12px;color:var(--t3);margin-bottom:18px}
.wcl{margin-top:10px;color:var(--t3);font-size:13px;background:none;border:none;cursor:pointer;font-family:inherit}
.qag{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:18px}
.qai{background:var(--b2);border:1px solid var(--bd);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:6px;cursor:pointer;font-family:inherit;text-align:left;color:var(--t1);box-shadow:var(--sh)}.qai:hover{border-color:var(--ag)}
.qic{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center}
.qil{font-size:12px;font-weight:600}.qid{font-size:10px;color:var(--t3)}
.greet{font-family:'Playfair Display',serif;font-size:26px;font-weight:600;margin-bottom:2px}.greets{color:var(--t2);font-size:13px;margin-bottom:18px}
.em{display:flex;flex-direction:column;align-items:center;padding:40px 24px;text-align:center;color:var(--t3)}.emi{margin-bottom:14px;opacity:.25}.emt{font-size:15px;font-weight:600;color:var(--t2);margin-bottom:4px}.emd{font-size:12px;line-height:1.5}
.cres{background:linear-gradient(135deg,rgba(41,121,230,.08),rgba(245,183,49,.08));border:1px solid var(--ag);border-radius:14px;padding:18px;text-align:center;margin-top:14px}
.crv{font-size:34px;font-weight:700;color:var(--ac)}.crl{font-size:12px;color:var(--t2);margin-top:3px}
.pbdg{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:var(--go);background:var(--gd);padding:3px 9px;border-radius:20px}
.thr{display:flex;gap:6px;margin-bottom:12px}
.tho{flex:1;padding:10px;border-radius:10px;border:1px solid var(--bd);background:var(--b2);display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;font-family:inherit;font-size:11px;font-weight:600;color:var(--t2);transition:all .15s}.tho.on{border-color:var(--ac);color:var(--ac);background:var(--ad)}
.li{display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;background:var(--b2);border:1px solid var(--bd);margin-bottom:6px;box-shadow:var(--sh)}
.cal-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.cal-hd-t{font-family:'Playfair Display',serif;font-size:18px;font-weight:600}
.cal-hd-btns{display:flex;gap:4px}
.cal-hd-btn{width:34px;height:34px;border-radius:8px;border:1px solid var(--bd);background:var(--b2);color:var(--t2);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .15s}.cal-hd-btn:hover{border-color:var(--ac);color:var(--ac)}
.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:16px}
.cal-dow{font-size:10px;font-weight:600;color:var(--t3);text-align:center;padding:6px 0;text-transform:uppercase;letter-spacing:.5px}
.cal-day{position:relative;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:10px;cursor:pointer;font-size:13px;font-weight:500;color:var(--t2);transition:all .15s;border:1.5px solid transparent}
.cal-day:hover{background:var(--b3)}
.cal-day.today{color:var(--ac);font-weight:700}
.cal-day.sel{background:var(--ad);border-color:var(--ac);color:var(--ac);font-weight:700}
.cal-day.other{color:var(--t3);opacity:.35}
.cal-dots{display:flex;gap:2px;position:absolute;bottom:3px}
.cal-dot{width:5px;height:5px;border-radius:50%}
.cal-today-btn{font-size:12px;font-weight:600;color:var(--ac);background:var(--ad);border:none;padding:5px 12px;border-radius:8px;cursor:pointer;font-family:inherit}
.log-card{background:var(--b2);border:1px solid var(--bd);border-radius:12px;padding:12px;margin-bottom:8px;box-shadow:var(--sh);transition:all .15s}
.log-card:hover{border-color:var(--ag)}
.log-actions{display:flex;gap:6px;margin-top:8px;padding-top:8px;border-top:1px solid var(--bs)}
.log-act-btn{flex:1;padding:7px;border-radius:8px;border:none;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;transition:all .15s}
.log-edit{background:var(--ad);color:var(--ac)}.log-edit:hover{background:var(--ag)}
.log-del{background:var(--nd);color:var(--no)}.log-del:hover{opacity:.8}
.edit-overlay{position:fixed;inset:0;background:var(--ov);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;z-index:1000;padding:0}
.edit-sheet{background:var(--b2);border:1px solid var(--bd);border-radius:18px 18px 0 0;padding:24px 20px 32px;max-width:430px;width:100%}
.edit-sheet-handle{width:36px;height:4px;border-radius:2px;background:var(--bd);margin:0 auto 16px}
.fab{position:fixed;bottom:80px;right:max(calc((100% - 430px)/2 + 16px),16px);width:52px;height:52px;border-radius:16px;background:linear-gradient(135deg,#2979e6,#1a5fc2);color:#fff;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 16px rgba(41,121,230,.35);z-index:50;transition:transform .15s}.fab:active{transform:scale(.92)}
@keyframes fadeI{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}.fin{animation:fadeI .3s ease-out}
@keyframes slideU{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}.slu{animation:slideU .3s ease-out}
`;
}

/* ══ MAIN APP ══ */
export default function App(){
  const[scr,setScr]=useState("ld");
  const[tab,setTab]=useState("home");
  const[user,setUser]=useState(null);
  const[prem,setPrem]=useState(false);
  const[pw,setPw]=useState(false);
  const[proto,setProto]=useState([]);
  const[inv,setInv]=useState([]);
  const[logs,setLogs]=useState([]);
  const[journal,setJournal]=useState([]);
  const[lastDoses,setLastDoses]=useState({});
  const[tc,setTc]=useState("dark");
  const[sub,setSub]=useState(null);
  const[sd,setSd]=useState(null);
  const ref=useRef(null);
  const[sysD,setSysD]=useState(true);

  useEffect(()=>{
    const q=window.matchMedia("(prefers-color-scheme:dark)");
    setSysD(q.matches);
    const h=e=>setSysD(e.matches);
    try{q.addEventListener("change",h)}catch{}
    return()=>{try{q.removeEventListener("change",h)}catch{}}
  },[]);

  const mode=tc==="system"?(sysD?"dark":"light"):tc;

  useEffect(()=>{
    (async()=>{
      const u=await ld(SK.u,null);
      setProto(await ld(SK.p,[]));
      setInv(await ld(SK.i,[]));
      setLogs(await ld(SK.l,[]));
      setJournal(await ld(SK.j,[]));
      setPrem(await ld(SK.pr,false));
      setTc(await ld(SK.th,"dark"));
      setLastDoses(await ld(SK.ld,{}));
      setUser(u);
      setScr(u?"main":"auth");
    })();
  },[]);

  const uP=v=>{setProto(v);sv(SK.p,v)};
  const uI=v=>{setInv(v);sv(SK.i,v)};
  const uL=v=>{setLogs(v);sv(SK.l,v)};
  const uJ=v=>{setJournal(v);sv(SK.j,v)};
  const uLD=v=>{setLastDoses(v);sv(SK.ld,v)};
  const auth=p=>{const u={name:"Researcher",provider:p,joined:today()};setUser(u);sv(SK.u,u);setScr("main")};
  const goPr=()=>{setPrem(true);sv(SK.pr,true);setPw(false)};
  const nPr=cb=>{if(prem){cb();return}setPw(true)};
  const nav=(s,d)=>{setSub(s);setSd(d||null);if(ref.current)ref.current.scrollTop=0};
  const bk=()=>{setSub(null);setSd(null)};
  const chTh=t=>{setTc(t);sv(SK.th,t)};

  // Loading
  if(scr==="ld") return(<div className="R"><style>{mkCSS("dark")}</style><div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',opacity:.4}}>Loading...</div></div>);

  // Auth
  if(scr==="auth") return(
    <div className="R">
      <style>{mkCSS(mode)}</style>
      <div className="auth">
        <div className="alogo"><X.Dna size={90}/></div>
        <div className="atitle"><span style={{color:'var(--go)'}}>Bio</span><span style={{color:'var(--ac)'}}>Ledger</span></div>
        <div className="asub">Track protocols. Optimize research.</div>
        <button className="abtn" onClick={()=>auth("google")}><X.Go/> Continue with Google</button>
        <button className="abtn" onClick={()=>auth("apple")}><X.Ap/> Continue with Apple</button>
        <button className="askip" onClick={()=>auth("guest")}>Continue as Guest</button>
      </div>
    </div>
  );

  // ── Sub pages ──
  const renderSub=()=>{
    const cm={bk,nav,prem,nPr,setPw};
    if(sub==="addP") return <AddP {...cm} proto={proto} uP={uP} inv={inv} uI={uI}/>;
    if(sub==="pD") return <PD {...cm} d={sd} proto={proto} uP={uP} logs={logs} uL={uL} prem={prem} setPw={setPw}/>;
    if(sub==="addI") return <AddI {...cm} inv={inv} uI={uI}/>;
    if(sub==="cD") return <CD {...cm} comp={sd} inv={inv} setPw={setPw}/>;
    if(sub==="eD") return <ED {...cm} ec={sd}/>;
    if(sub==="calc") return <CalcP {...cm}/>;
    if(sub==="tpl") return <TplP {...cm} proto={proto} uP={uP} prem={prem} setPw={setPw}/>;
    if(sub==="journal") return <JournalPage {...cm} journal={journal} uJ={uJ}/>;
    if(sub==="invPage") return <InvPage inv={inv} uI={uI} nav={nav} bk={bk} prem={prem} setPw={setPw}/>;
    if(sub==="addI") return <AddI {...cm} inv={inv} uI={uI}/>;
    if(sub==="deepDive") return <DeepDivePage {...cm} comp={sd}/>;
    if(sub==="logD") return <LogDP {...cm} d={sd} logs={logs} uL={uL} proto={proto} inv={inv} uI={uI} lastDoses={lastDoses} uLD={uLD}/>;
    if(sub==="prof") return <ProfP {...cm} user={user} setScr={setScr} setUser={setUser} setPw={setPw} tc={tc} chTh={chTh} prem={prem}/>;
    return null;
  };

  // ── Tab pages ──
  const renderTab=()=>{
    if(tab==="home") return <HomePage user={user} proto={proto} logs={logs} inv={inv} nav={nav} prem={prem} nPr={nPr} setTab={setTab}/>;
    if(tab==="protocols") return <ProtosPage proto={proto} nav={nav} prem={prem} setPw={setPw}/>;
    if(tab==="calendar") return <CalendarPage logs={logs} uL={uL} nav={nav} proto={proto} inv={inv} uI={uI} lastDoses={lastDoses} uLD={uLD}/>;
    if(tab==="library") return <LibPage nav={nav} prem={prem} setPw={setPw}/>;
    if(tab==="calc") return <CalcTabPage prem={prem} nPr={nPr}/>;
    if(tab==="learn") return <LearnPage nav={nav} prem={prem} setPw={setPw}/>;
    return null;
  };

  return(
    <div className="R">
      <style>{mkCSS(mode)}</style>
      {sub ? renderSub() : (
        <>
          <div className="hdr">
            <div style={{display:'flex',alignItems:'center',gap:10}}>
              <div className="hlogo">
                <X.DnaSmall/>
              </div>
              <div className="htitle"><span style={{color:'var(--go)'}}>Bio</span><span style={{color:'var(--ac)'}}>Ledger</span></div>
            </div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              {prem && <span className="pbdg"><X.Cr/> PRO</span>}
              <button className="hav" onClick={()=>nav("prof")}><X.Us/></button>
            </div>
          </div>
          <div className="cnt" ref={ref}>{renderTab()}</div>
          <nav className="tbar">
            {[{i:"home",l:"Home",Icon:X.Home},{i:"calc",l:"Calculator",Icon:X.Ac},{i:"calendar",l:"Calendar",Icon:X.Cal},{i:"library",l:"Library",Icon:X.Bk},{i:"learn",l:"Learn",Icon:X.Edu}].map(t=>(
              <button key={t.i} className={`tab ${tab===t.i?'on':''}`} onClick={()=>setTab(t.i)}>
                <t.Icon/>
                <span>{t.l}</span>
              </button>
            ))}
          </nav>
        </>
      )}
      {pw && (
        <div className="wov" onClick={()=>setPw(false)}>
          <div className="wcd slu" onClick={e=>e.stopPropagation()}>
            <div className="wic"><X.Cr/></div>
            <div className="wti"><span style={{color:'var(--go)'}}>Bio</span><span style={{color:'var(--ac)'}}>Ledger</span> Pro</div>
            <div className="wds">Full access to advanced tracking, education, calculators, templates, and more.</div>
            <div className="wft">
              {["Complete Education Library","Dosage Calculator","Protocol Templates","Biomarker Tracking","Data Export","Priority Support"].map((f,i)=>(
                <div key={i} className="wfi"><X.Ok/> {f}</div>
              ))}
            </div>
            <div className="wpr">$9.99</div>
            <div className="wps">per month · Cancel anytime</div>
            <button className="bp" onClick={goPr}>Start 7-Day Free Trial</button>
            <button className="wcl" onClick={()=>setPw(false)}>Maybe later</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   TAB PAGES
   ══════════════════════════════════════════ */

function HomePage({user,proto,logs,inv,nav,prem,nPr,setTab}){
  const tl=logs.filter(l=>l.date===today());
  const ap=proto.filter(p=>p.status==="active");
  const h=new Date().getHours();
  const g=h<12?"Good morning":h<18?"Good afternoon":"Good evening";
  const nowDate=new Date();
  const dateStr=nowDate.toLocaleDateString("en-US",{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const timeStr=nowDate.toLocaleTimeString("en-US",{hour:'numeric',minute:'2-digit'});

  return(
    <div className="pad fin">
      <div className="greet">{g}</div>
      <div style={{fontSize:13,color:'var(--t2)',marginBottom:2}}>{dateStr}</div>
      <div style={{fontSize:12,color:'var(--t3)',marginBottom:16}}>{timeStr}</div>

      <div className="stats">
        <div className="stb"><div className="stv">{ap.length}</div><div className="stl">Active</div></div>
        <div className="stb"><div className="stv">{tl.length}</div><div className="stl">Today</div></div>
        <div className="stb"><div className="stv">{inv.length}</div><div className="stl">Stock</div></div>
      </div>

      {/* Compact quick actions — 5 icons in a row */}
      <div style={{display:'flex',gap:6,marginBottom:18}}>
        {[
          {label:"Protocols",icon:<X.Doc/>,color:'var(--ac)',bg:'var(--ad)',action:()=>setTab("protocols")},
          {label:"Log Dose",icon:<X.Ac/>,color:'var(--go)',bg:'var(--gd)',action:()=>{ap.length?nav("logD",ap[0]):nav("addP")}},
          {label:"Inventory",icon:<X.Box/>,color:'var(--ac)',bg:'var(--ad)',action:()=>nav("invPage")},
          {label:"Journal",icon:<X.Pen/>,color:'var(--go)',bg:'var(--gd)',action:()=>nav("journal")},
          {label:"Templates",icon:<X.Cr/>,color:'var(--ac)',bg:'var(--ad)',action:()=>nPr(()=>nav("tpl"))},
        ].map((a,i)=>(
          <button key={i} onClick={a.action} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:4,padding:'10px 4px',borderRadius:12,border:'1px solid var(--bd)',background:'var(--b2)',cursor:'pointer',fontFamily:'inherit',color:'var(--t1)',transition:'all .15s'}}>
            <div style={{width:28,height:28,borderRadius:8,background:a.bg,color:a.color,display:'flex',alignItems:'center',justifyContent:'center'}}>{a.icon}</div>
            <div style={{fontSize:9,fontWeight:600,color:'var(--t2)',letterSpacing:'.2px'}}>{a.label}</div>
          </button>
        ))}
      </div>

      {ap.length>0 && <>
        <div className="sec"><div className="sect">Active Protocols</div><button className="seca" onClick={()=>setTab("protocols")}>See all</button></div>
        {ap.slice(0,3).map(p=>(
          <div key={p.id} className="cd" onClick={()=>nav("pD",p)}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
              <div><div className="cdt">{p.name}</div><div className="cds">{p.peptides.map(x=>DB.find(c=>c.id===x)?.nm||compName(x,proto)).join(" + ")}</div></div>
              <span className="pl pla">Active</span>
            </div>
            <div style={{display:'flex',gap:12,marginTop:4,fontSize:11,color:'var(--t3)'}}><span><X.Cl/> Day {dsince(p.startDate)+1}</span><span>{p.frequency}</span></div>
          </div>
        ))}
      </>}
      {tl.length>0 && <>
        <div className="sec" style={{marginTop:6}}><div className="sect">Today's Doses</div></div>
        {tl.map(l=>(
          <div key={l.id} className="li">
            <div style={{width:8,height:8,borderRadius:'50%',background:'var(--ac)',flexShrink:0}}/>
            <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{l.peptideName}</div><div style={{fontSize:10,color:'var(--t3)',display:'flex',gap:6,marginTop:1}}><span>{l.dose}</span><span>{l.route}</span></div></div>
            <div style={{fontSize:11,color:'var(--t3)'}}>{l.time}</div>
          </div>
        ))}
      </>}
      {!ap.length && !tl.length && <div className="em" style={{marginTop:8}}><div className="emi"><X.Dna size={48}/></div><div className="emt">Ready to begin</div><div className="emd">Create your first protocol to start tracking.</div></div>}
    </div>
  );
}

function ProtosPage({proto,nav,prem,setPw}){
  const FREE_PROTO_LIMIT=2;
  const canCreate=prem||proto.length<FREE_PROTO_LIMIT;
  const[f,sf]=useState("all");
  const ls=f==="all"?proto:proto.filter(p=>p.status===f);
  const goNew=()=>canCreate?nav("addP"):setPw(true);
  return(
    <div className="pad fin" style={{position:'relative'}}>
      <div className="sec">
        <div className="sect" style={{fontSize:20}}>Protocols</div>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          {!prem && <span style={{fontSize:10,color:'var(--t3)'}}>{proto.length}/{FREE_PROTO_LIMIT} free</span>}
          <button className="bsm" onClick={goNew}>{canCreate?<><X.Pl/> New</>:<><X.Lk/> New</>}</button>
        </div>
      </div>
      {!prem && proto.length>=FREE_PROTO_LIMIT && (
        <div onClick={()=>setPw(true)} style={{background:'linear-gradient(135deg,var(--gd),var(--ad))',border:'1px solid var(--ag)',borderRadius:10,padding:'8px 12px',marginBottom:10,cursor:'pointer',display:'flex',alignItems:'center',gap:8,fontSize:11}}>
          <X.Lk/><span style={{color:'var(--t2)',flex:1}}>Free plan: {FREE_PROTO_LIMIT} protocols max. <strong style={{color:'var(--go)'}}>Upgrade for unlimited</strong></span>
        </div>
      )}
      <div className="cps">{["all","active","completed","paused"].map(x=><button key={x} className={`cp ${f===x?'on':''}`} onClick={()=>sf(x)}>{x[0].toUpperCase()+x.slice(1)}</button>)}</div>
      {!ls.length ? <div className="em"><div className="emi"><X.Doc/></div><div className="emt">No protocols</div><div className="emd">Create one to start.</div></div>
      : ls.map(p=>(
        <div key={p.id} className="cd" onClick={()=>nav("pD",p)}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
            <div><div className="cdt">{p.name}</div><div className="cds">{p.peptides.map(x=>DB.find(c=>c.id===x)?.nm||x).join(" + ")}</div></div>
            <span className={`pl ${p.status==='active'?'pla':p.status==='completed'?'plo':'plg'}`}>{p.status[0].toUpperCase()+p.status.slice(1)}</span>
          </div>
        </div>
      ))}
      <button className="fab" onClick={goNew} style={{opacity:canCreate?1:0.7}}>{canCreate?<X.Pl/>:<X.Lk/>}</button>
    </div>
  );
}

function LibPage({nav,prem,setPw}){
  const[cat,sc]=useState("All");
  const[form,sf]=useState("All Forms");
  const[q,sq]=useState("");
  const ls=DB.filter(c=>(cat==="All"||c.cat===cat)&&(form==="All Forms"||c.fm?.some(f=>f.toLowerCase().includes(form.toLowerCase())))&&(!q||c.nm.toLowerCase().includes(q.toLowerCase()))).sort((a,b)=>a.nm.localeCompare(b.nm));
  return(
    <div className="pad fin">
      <div className="sect" style={{fontSize:20,marginBottom:3}}>Compound Library</div>
      <div style={{fontSize:12,color:'var(--t2)',marginBottom:10}}>{DB.length} compounds</div>
      <div style={{position:'relative',marginBottom:8}}><div style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--t3)'}}><X.Se/></div><input className="fi" style={{paddingLeft:34}} placeholder="Search..." value={q} onChange={e=>sq(e.target.value)}/></div>
      <div className="cps">{CATS.map(c=><button key={c} className={`cp ${cat===c?'on':''}`} onClick={()=>sc(c)}>{c}</button>)}</div>
      <div className="cps">{FMS.map(f=><button key={f} className={`cp ${form===f?'on':''}`} onClick={()=>sf(f)}>{f}</button>)}</div>
      <div style={{fontSize:11,color:'var(--t3)',marginBottom:8}}>{ls.length} results</div>
      {ls.map(c=>(
        <div key={c.id} className="cd" onClick={()=>nav("cD",c)}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
            <div style={{flex:1,minWidth:0}}><div className="cdt">{c.nm}</div><div className="cds">{c.desc.slice(0,55)}...</div></div>
            <span className="pl pla" style={{flexShrink:0}}>{c.cat}</span>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8,paddingTop:8,borderTop:'1px solid var(--bs)'}}>
            <div style={{fontSize:10,color:'var(--t3)',textTransform:'uppercase',letterSpacing:'.5px',fontWeight:600}}>Dose</div>
            {prem ? (
              <div style={{fontSize:11,color:'var(--go)',fontWeight:600,textAlign:'right',maxWidth:'70%'}}>{c.dose}</div>
            ) : (
              <div onClick={e=>{e.stopPropagation();setPw(true)}} style={{display:'flex',alignItems:'center',gap:4,fontSize:10,color:'var(--t3)',cursor:'pointer'}}>
                <X.Lk/> <span>Pro</span>
              </div>
            )}
          </div>
          <div style={{display:'flex',gap:4,flexWrap:'wrap',marginTop:6}}>{c.fm?.map(f=><span key={f} className="pl plg" style={{fontSize:9}}>{f}</span>)}</div>
        </div>
      ))}
    </div>
  );
}

function InvPage({inv,uI,nav,bk,prem,setPw}){
  const FREE_LIMIT=2;
  const[editItem,setEditItem]=useState(null);
  const[editName,setEditName]=useState("");
  const[editConc,setEditConc]=useState("");
  const[editSupplier,setEditSupplier]=useState("");
  const[editExpiry,setEditExpiry]=useState("");
  const[editBac,setEditBac]=useState("");
  const[editQty,setEditQty]=useState("");

  const openEdit=(item,e)=>{
    e.stopPropagation();
    setEditItem(item);
    setEditName(item.name||"");
    setEditConc(item.concentration||"");
    setEditSupplier(item.supplier||"");
    setEditExpiry(item.expiry||"");
    setEditBac(item.bacWater?String(item.bacWater):"");
    setEditQty(item.quantity?String(item.quantity):"1");
  };

  const saveEdit=()=>{
    if(!editItem)return;
    uI(inv.map(i=>i.id===editItem.id?{...i,name:editName,concentration:editConc,supplier:editSupplier,expiry:editExpiry,bacWater:parseFloat(editBac)||i.bacWater,quantity:parseInt(editQty)||i.quantity}:i));
    setEditItem(null);
  };

  const canAdd=prem||inv.length<FREE_LIMIT;

  return(
    <div className={bk?"R":""}>
      {bk && <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">Inventory</div><button className="bsm" onClick={()=>canAdd?nav("addI"):setPw&&setPw(true)}>{canAdd?<><X.Pl/> Add</>:<><X.Lk/> Add</>}</button></div>}
      <div className={bk?"cnt":""}>
      <div className="pad fin">
      {!bk && <div className="sec"><div className="sect" style={{fontSize:20}}>Inventory</div><button className="bsm" onClick={()=>canAdd?nav("addI"):setPw&&setPw(true)}>{canAdd?<><X.Pl/> Add</>:<><X.Lk/> Add</>}</button></div>}
      {!prem && inv.length>=FREE_LIMIT && (
        <div onClick={()=>setPw&&setPw(true)} style={{background:'linear-gradient(135deg,var(--gd),var(--ad))',border:'1px solid var(--ag)',borderRadius:10,padding:'8px 12px',marginBottom:10,cursor:'pointer',display:'flex',alignItems:'center',gap:8,fontSize:11}}>
          <X.Lk/><span style={{color:'var(--t2)'}}>Free plan: 2 inventory items. <strong style={{color:'var(--go)'}}>Upgrade for unlimited</strong></span>
        </div>
      )}
      {!inv.length ? <div className="em"><div className="emi"><X.Dna size={48}/></div><div className="emt">Empty</div><div className="emd">Add vials to track stock.</div></div>
      : inv.map(i=>{
        const totalMl=parseFloat(i.bacWater)||0;
        const usedMl=parseFloat(i.usedMl||0);
        const remainMl=Math.max(totalMl-usedMl,0);
        const pct=totalMl>0?((remainMl/totalMl)*100):100;
        const isEmpty=totalMl>0&&remainMl<=0.01;
        return(
        <div key={i.id} className="cd">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
            <div style={{flex:1,minWidth:0}}><div className="cdt">{i.name}</div><div className="cds">{i.concentration||i.supplier||""}</div></div>
            <span className={`pl ${isEmpty?'pln':pct<20?'plg':'plo'}`} style={{flexShrink:0,marginLeft:8}}>{isEmpty?'Empty':totalMl>0?`${remainMl.toFixed(1)}/${totalMl}mL`:`${i.quantity} vial${i.quantity>1?'s':''}`}</span>
          </div>
          {totalMl>0 && (
            <div style={{marginTop:8}}>
              <div style={{height:6,borderRadius:3,background:'var(--bd)',overflow:'hidden'}}>
                <div style={{height:'100%',borderRadius:3,width:`${pct}%`,background:pct<20?'var(--no)':pct<50?'var(--go)':'var(--ok)',transition:'width .3s'}}/>
              </div>
              <div style={{display:'flex',justifyContent:'space-between',marginTop:4,fontSize:10,color:'var(--t3)'}}>
                <span>{usedMl.toFixed(2)}mL used</span>
                <span>{remainMl.toFixed(2)}mL remaining</span>
              </div>
            </div>
          )}
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8}}>
            <div style={{fontSize:11,color:'var(--t3)'}}>{i.addedDate?fmt(i.addedDate):""}{i.expiry?` · Exp ${fmt(i.expiry)}`:""}</div>
            <div style={{display:'flex',gap:6}}>
              <button onClick={e=>openEdit(i,e)} style={{background:'var(--ad)',border:'none',borderRadius:7,padding:'4px 10px',fontSize:11,color:'var(--ac)',cursor:'pointer',fontFamily:'inherit',fontWeight:600,display:'flex',alignItems:'center',gap:4}}><X.Pen/> Edit</button>
              <button onClick={e=>{e.stopPropagation();uI(inv.filter(x=>x.id!==i.id))}} style={{background:'var(--nd)',border:'none',borderRadius:7,padding:'4px 10px',fontSize:11,color:'var(--no)',cursor:'pointer',fontFamily:'inherit',fontWeight:600,display:'flex',alignItems:'center',gap:4}}><X.Tr/></button>
            </div>
          </div>
        </div>
        );
      })}
      </div>
      </div>

      {/* Edit sheet */}
      {editItem && (
        <div className="edit-overlay" onClick={()=>setEditItem(null)}>
          <div className="edit-sheet slu" onClick={e=>e.stopPropagation()}>
            <div className="edit-sheet-handle"/>
            <div style={{fontSize:17,fontWeight:600,marginBottom:12}}>Edit Inventory Item</div>
            <div className="fg"><label className="fl">Name</label><input className="fi" value={editName} onChange={e=>setEditName(e.target.value)}/></div>
            <div className="fg"><label className="fl">Concentration / Contents</label><input className="fi" placeholder="e.g. 5mg/vial or BPC 5mg + TB 10mg" value={editConc} onChange={e=>setEditConc(e.target.value)}/></div>
            <div className="fg"><label className="fl">Supplier</label><input className="fi" placeholder="e.g. Alpha Ascend BioResearch" value={editSupplier} onChange={e=>setEditSupplier(e.target.value)}/></div>
            <div style={{display:'flex',gap:8}}>
              <div className="fg" style={{flex:1}}><label className="fl">BAC Water (mL)</label><input className="fi" type="number" step="0.1" placeholder="e.g. 2" value={editBac} onChange={e=>setEditBac(e.target.value)}/></div>
              <div className="fg" style={{flex:1}}><label className="fl">Quantity</label><input className="fi" type="number" min="1" value={editQty} onChange={e=>setEditQty(e.target.value)}/></div>
            </div>
            <div className="fg"><label className="fl">Expiry Date</label><input className="fi" type="date" value={editExpiry} onChange={e=>setEditExpiry(e.target.value)}/></div>
            <div style={{display:'flex',gap:8}}>
              <button className="bs2" style={{flex:1}} onClick={()=>setEditItem(null)}>Cancel</button>
              <button className="bp" style={{flex:1}} onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Calculator Tab Page (wrapper) ── */
function CalcTabPage({prem,nPr}){
  const[a,sa]=useState("5");
  const[vu,svu]=useState("mg"); // vial unit
  const[w,sw]=useState("2");
  const[d2,sd]=useState("250");
  const[du,sdu]=useState("mcg"); // desired dose unit

  // Concentration in mcg/mL
  const vialMcg=vu==="mg"?parseFloat(a)*1000:parseFloat(a);
  const bacMl=parseFloat(w);
  const concMcg=vialMcg/bacMl; // mcg per mL

  // Convert desired dose to mcg regardless of unit selected
  const doseNum=parseFloat(d2)||0;
  let doseMcg=0,doseMg=0,doseUnits=0,doseMl=0;

  if(concMcg>0&&doseNum>0&&isFinite(concMcg)){
    if(du==="mcg"){doseMcg=doseNum;doseMg=doseNum/1000;doseMl=doseNum/concMcg;doseUnits=doseMl*100}
    else if(du==="mg"){doseMg=doseNum;doseMcg=doseNum*1000;doseMl=doseMcg/concMcg;doseUnits=doseMl*100}
    else{doseUnits=doseNum;doseMl=doseNum/100;doseMcg=doseMl*concMcg;doseMg=doseMcg/1000}
  }

  const valid=doseMl>0&&isFinite(doseMl);

  return(
    <div className="pad fin">
      <div className="sect" style={{fontSize:20,marginBottom:3}}>Dosage Calculator</div>
      <div style={{fontSize:13,color:'var(--t2)',marginBottom:16}}>Calculate draw volume from reconstituted vials.</div>
      <div className="fg"><label className="fl">Peptide in Vial</label><div style={{display:'flex',gap:6}}><input className="fi" type="number" value={a} onChange={e=>sa(e.target.value)} style={{flex:1}}/><select className="fsl" value={vu} onChange={e=>svu(e.target.value)} style={{width:70}}><option value="mg">mg</option><option value="mcg">mcg</option></select></div></div>
      <div className="fg"><label className="fl">BAC Water (mL)</label><input className="fi" type="number" step="0.1" value={w} onChange={e=>sw(e.target.value)}/></div>
      <div className="fg"><label className="fl">Desired Dose</label>
        <div style={{display:'flex',gap:6}}>
          <input className="fi" type="number" step="any" value={d2} onChange={e=>sd(e.target.value)} style={{flex:1}}/>
          <select className="fsl" value={du} onChange={e=>sdu(e.target.value)} style={{width:85}}>
            <option value="mcg">mcg</option>
            <option value="mg">mg</option>
            <option value="units">units</option>
          </select>
        </div>
      </div>
      {valid && (
        <div className="cres">
          <SyringeVis units={Math.min(doseUnits,100)} large/>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:10,fontSize:12}}>
            <div style={{textAlign:'center',padding:10,borderRadius:10,background:'var(--gd)'}}>
              <div style={{fontSize:22,fontWeight:700,color:'var(--go)'}}>{doseUnits.toFixed(1)}</div>
              <div style={{color:'var(--t3)',fontSize:10,marginTop:2}}>units</div>
            </div>
            <div style={{textAlign:'center',padding:10,borderRadius:10,background:'var(--ad)'}}>
              <div style={{fontSize:22,fontWeight:700,color:'var(--ac)'}}>{doseMl.toFixed(3)}</div>
              <div style={{color:'var(--t3)',fontSize:10,marginTop:2}}>mL</div>
            </div>
            <div style={{textAlign:'center',padding:10,borderRadius:10,background:'var(--b2)',border:'1px solid var(--bd)'}}>
              <div style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>{doseMcg>=10000?(doseMcg/1000).toFixed(1):doseMcg.toFixed(1)}</div>
              <div style={{color:'var(--t3)',fontSize:10,marginTop:2}}>{doseMcg>=10000?"mg":"mcg"}</div>
            </div>
            <div style={{textAlign:'center',padding:10,borderRadius:10,background:'var(--b2)',border:'1px solid var(--bd)'}}>
              <div style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>{doseMg.toFixed(3)}</div>
              <div style={{color:'var(--t3)',fontSize:10,marginTop:2}}>mg</div>
            </div>
          </div>
          <div style={{marginTop:10,fontSize:11,color:'var(--t3)',textAlign:'center'}}>Concentration: {concMcg.toFixed(0)} mcg/mL · {(concMcg/1000).toFixed(2)} mg/mL</div>
        </div>
      )}
    </div>
  );
}

/* ═══ DEEP DIVE DATA - Comprehensive peptide information ═══ */
const DEEP_DIVES = {
  "bpc157":{
    overview:"BPC-157 (Body Protection Compound-157) is a synthetic 15-amino acid peptide derived from a protective protein found in human gastric juice. Originally discovered by Dr. Predrag Sikiric, it has demonstrated remarkable tissue repair properties across multiple body systems. It is considered one of the safest and most versatile healing peptides in research settings.",
    moa:"BPC-157 works through multiple mechanisms: upregulates growth hormone receptor expression on tendon fibroblasts, enhances VEGFR2 signaling for angiogenesis (new blood vessel formation), modulates the nitric oxide (NO) system for improved circulation, stabilizes dopaminergic and serotonergic systems, protects the endothelium (vascular lining), and upregulates FAK-paxillin signaling for cellular migration during tissue repair. It shows stability in gastric acid and maintains bioactivity through oral administration.",
    research:"Research applications focus on accelerating healing of tendon, ligament, muscle, bone, and nervous tissue injuries. Studied for inflammatory bowel disease (IBD), leaky gut, ulcers, and gastrointestinal protection. Investigated for traumatic brain injury, stroke recovery, and neuroprotection. Research into wound healing, post-surgical recovery, and protection against NSAID-induced damage.",
    dosing:"Typical research dosing: 200-500 mcg per day subcutaneous or intramuscular. For systemic healing: 250mcg 1-2x daily. For localized injury: inject near injury site (not into joint) at 250mcg. Oral dosing: 500mcg daily for GI issues. Standard reconstitution: 5mg vial with 2mL BAC water = 2500mcg/mL.",
    stacking:"Synergistic with TB-500 for comprehensive tissue repair (Wolverine Stack). Combines well with GHK-Cu for skin/collagen work. Pairs with GHRP-6/Ipamorelin for enhanced recovery. Often stacked with Thymosin Alpha-1 for immune-healing protocols. Safe to run alongside most peptides including GH secretagogues.",
    sides:"Generally very well tolerated in research settings. Possible: mild injection site irritation, temporary nausea with oral use, slight dizziness at higher doses. No significant adverse events reported in animal studies even at very high doses. Theoretical risk of accelerated growth of existing tumors due to angiogenic properties - screen for malignancy.",
    cycles:"Typical research cycle: 4-6 weeks on, 2-4 weeks off. Acute injury protocols: 2-4 weeks continuous. Chronic issues: 8-12 week extended cycles with 4 week break. No established tolerance issues but cycling allows receptor sensitivity assessment.",
    notes:"Store reconstituted vials refrigerated (2-8°C), use within 30 days. Stable at room temp in lyophilized form. Injection site rotation recommended. Most effective when administered close to injury site for localized issues. Some researchers report better results with pulsed dosing (every other day) for chronic conditions."
  },
  "tb500":{
    overview:"TB-500 is a synthetic fragment of Thymosin Beta-4, a naturally occurring peptide present in virtually all human and animal cells. It represents the active region responsible for actin binding and cell migration. TB-500 is renowned for its systemic healing, flexibility improvement, and tissue regeneration properties. Often called the 'full-body healer' peptide.",
    moa:"Primary mechanism: binds G-actin to sequester and regulate actin polymerization, which is critical for cell structure, migration, and differentiation. Promotes cell migration to injured tissue, upregulates VEGF for neovascularization, enhances stem cell differentiation, and has potent anti-inflammatory effects through modulation of cytokines. Also downregulates inflammatory mediators and promotes a pro-regenerative state.",
    research:"Research applications include: systemic healing for connective tissue injuries, improvement in flexibility and range of motion, cardiac tissue regeneration post-infarct, corneal wound healing, hair follicle stimulation, neuromuscular recovery. Studied for chronic inflammation, Lyme disease protocols, autoimmune conditions.",
    dosing:"Loading phase: 2-2.5mg twice weekly for 4-6 weeks. Maintenance: 2-2.5mg once weekly or every 10 days. Acute injury: 5mg weekly split into 2 doses. Standard reconstitution: 5mg vial with 2-3mL BAC water.",
    stacking:"Classic pairing with BPC-157 (Wolverine Stack) - BPC handles localized healing while TB-500 provides systemic effect. Excellent with GH secretagogues (CJC/Ipa). Combines with GHK-Cu for aesthetic/skin work. Often paired with NAD+ in anti-aging protocols.",
    sides:"Very well tolerated. Possible: mild lethargy/fatigue during first week (often called 'healing fatigue'), injection site reactions, temporary flu-like symptoms at high doses. Similar tumor-growth theoretical concern as BPC-157 due to angiogenic properties.",
    cycles:"Loading: 4-6 weeks at 2x weekly, then maintenance. Full healing protocols: 8-12 weeks total. Typically cycle 6-8 weeks on, 4 weeks off. Can be run longer for chronic issues.",
    notes:"Long half-life means weekly or twice-weekly dosing is sufficient - no need for daily injections. Store reconstituted refrigerated, stable 60+ days. Effects accumulate over 2-3 weeks. Not recommended pre-workout as it may cause temporary fatigue."
  },
  "cjcipa":{
    overview:"The gold-standard growth hormone releasing peptide combination. CJC-1295 (without DAC, aka Mod GRF 1-29) is a GHRH analog that triggers GH release. Ipamorelin is a selective GHSR-1a agonist (ghrelin receptor) that amplifies GH pulses without affecting cortisol or prolactin. Together they create clean, physiological GH pulses mimicking natural patterns.",
    moa:"CJC-1295 (no DAC) binds GHRH receptors on pituitary somatotrophs, stimulating natural GH release with a 30-minute window of action. Ipamorelin selectively activates ghrelin/GHS receptors, triggering a separate GH release pathway. The two work synergistically - GHRH primes the pituitary while GHSR triggers release, creating a larger GH pulse than either alone. No significant impact on cortisol, aldosterone, or prolactin.",
    research:"Research into increased lean body mass, reduced visceral fat, improved sleep quality (especially deep sleep), accelerated recovery, enhanced collagen synthesis, improved skin elasticity, better nail and hair quality, IGF-1 elevation for anti-aging protocols.",
    dosing:"Standard research dose: 100-300mcg of each peptide per injection. Administered 2-3 times daily on empty stomach (pre-breakfast, pre-workout, pre-bed). Pre-bed dose most important for GH pulse optimization. Saturation dose is approximately 100mcg per peptide - higher doses don't significantly increase GH output.",
    stacking:"Synergistic with BPC-157/TB-500 for comprehensive recovery. Pairs with MK-677 for 24/7 GH elevation. Excellent base for fat loss stacks with AOD-9604 or 5-Amino-1MQ. Combine with Tesamorelin for more intense GH output in mature protocols.",
    sides:"Possible: initial head rush or tingling (vasodilation), temporary water retention, mild hunger (Ipa), injection site reactions, lethargy. Rare: carpal tunnel-like symptoms at very high doses. Generally well tolerated compared to synthetic GH.",
    cycles:"Standard cycle: 8-12 weeks on, 4 weeks off. Can run 16+ weeks without significant desensitization. Empty stomach dosing critical - insulin blunts GH release. Night dose should be 2+ hours post-meal.",
    notes:"Take on empty stomach - carbs/fats blunt GH response for 2+ hours. Saturation dose ~100mcg per peptide. CJC-1295 no DAC (Mod GRF) has 30min half-life, DAC version has 8 day half-life but causes elevated GH not pulses. The 'no DAC' version is preferred for physiological GH patterns."
  },
  "tesaipa":{
    overview:"A potent blend combining Tesamorelin (FDA-approved GHRH analog) with Ipamorelin (selective GHSR agonist). Tesamorelin is significantly more potent than CJC-1295 and specifically reduces visceral adipose tissue. This combination creates intense, clean GH pulses with particular emphasis on visceral fat reduction and growth hormone optimization.",
    moa:"Tesamorelin is a stabilized GHRH analog that binds pituitary GHRH receptors with higher affinity than CJC-1295. Specifically reduces visceral adipose tissue (VAT) through enhanced lipolysis. Ipamorelin amplifies the GH pulse through GHSR activation. The synergy produces 2-3x greater GH release than either peptide alone.",
    research:"FDA-approved for HIV-associated lipodystrophy. Research applications: visceral fat reduction, NAFLD (non-alcoholic fatty liver), metabolic syndrome, body composition improvement, cognitive function in older adults, cardiovascular health, aging-related GH decline.",
    dosing:"Tesamorelin: 1-2mg daily subcutaneous. Ipamorelin: 100-300mcg per injection. Both administered together pre-bed on empty stomach. Can split dose AM/PM for more stable GH elevation.",
    stacking:"Pairs with NAD+ for metabolic optimization. Excellent with 5-Amino-1MQ for fat loss. Combines with BPC-157/TB-500 for recovery during fat loss. Works with Retatrutide/Tirzepatide for comprehensive body composition protocols.",
    sides:"Similar to CJC/Ipa but more potent: water retention, joint aches at higher doses, injection site reactions, temporary insulin resistance, headaches. Monitor fasting glucose on longer cycles.",
    cycles:"Standard: 12-16 weeks on, 4-6 weeks off. Can run extended cycles for VAT reduction protocols. Weekly IGF-1 and fasting glucose monitoring recommended.",
    notes:"More potent than CJC/Ipa - start at lower end of dose. Empty stomach administration critical. Original Tesamorelin (Egrifta) is FDA-approved at 2mg daily. Expect water weight gain first 2 weeks. Monitor HbA1c on extended protocols."
  },
  "wolverine":{
    overview:"The legendary Wolverine Stack combines BPC-157 and TB-500 in a single vial for convenience and maximum healing synergy. Named after the Marvel character due to its accelerated healing effects. This combination addresses both localized injuries (BPC-157) and systemic healing (TB-500), making it the go-to protocol for comprehensive recovery.",
    moa:"Dual mechanism healing: BPC-157 provides localized angiogenesis, VEGFR2 upregulation, and dopaminergic stabilization. TB-500 provides systemic actin sequestration, cell migration, and anti-inflammatory effects. Combined effect exceeds either alone - often described as 2+2=5 synergy for tissue repair.",
    research:"Premier stack for: tendon and ligament injuries, muscle tears and strains, post-surgical recovery, joint issues, chronic pain conditions, IBD with joint involvement, athletic recovery, stress fracture healing.",
    dosing:"Standard blend: 500mcg BPC-157 + 2.5mg TB-500 per dose. Administered 3-5x weekly. Acute injuries: daily for first 2 weeks, then 3-4x weekly. Typical vial: 5mg BPC + 10mg TB in 3mL BAC water.",
    stacking:"Complete healing base - add GH secretagogues (CJC/Ipa) for enhanced recovery. Stack with GHK-Cu for skin/scar healing. Combine with Thymosin Alpha-1 for immune-inflammation protocols. Pairs with NAD+ for cellular recovery.",
    sides:"Combined side effect profile of both peptides. Generally well tolerated. Possible: healing fatigue first week, injection site reactions, temporary lethargy, flu-like symptoms at high doses.",
    cycles:"Acute injury: 4-8 weeks continuous. Chronic issues: 8-12 weeks with 4 week break. Maintenance: 2x weekly injections indefinitely for chronic conditions.",
    notes:"Blend ratios vary by supplier - verify exact amounts of each peptide per vial. Store refrigerated post-reconstitution. Injection site rotation essential for daily protocols."
  },
  "glow":{
    overview:"GLOW is a proprietary aesthetic/skin-focused peptide blend combining GHK-Cu (copper peptide), BPC-157, and TB-500. This combination targets skin quality, anti-aging, wound healing, and collagen synthesis. GLOW is particularly popular for facial rejuvenation, scar reduction, and comprehensive aesthetic enhancement.",
    moa:"GHK-Cu is a copper-binding tripeptide that activates wound healing genes, stimulates collagen/elastin synthesis, and provides potent antioxidant effects. BPC-157 enhances angiogenesis and cellular migration in skin tissue. TB-500 provides systemic anti-inflammatory effects and promotes skin cell migration. Combined effect: dramatic improvement in skin texture, reduced wrinkles, enhanced wound healing.",
    research:"Research applications: facial aesthetics and anti-aging, scar reduction (both injected subQ near scars and systemic), hair growth stimulation, post-procedure healing (microneedling, laser, etc.), stretch mark reduction, overall skin quality enhancement.",
    dosing:"Per-compound dose ranges: GHK-Cu 1mg to 3.75mg, BPC-157 200mcg to 750mcg, TB-500 200mcg to 750mcg. Administered SubQ 3-5x weekly. Can be injected systemically or near treatment area. For facial/localized use: smaller localized injections. Standard reconstitution: 2-3mL BAC water per blend vial. Dose within range based on vial concentration and individual protocol goals.",
    stacking:"Pairs beautifully with KLOW (add KPV for inflammation). Stack with GH secretagogues for collagen synthesis enhancement. Combines with Epitalon for anti-aging protocols. Works with Melanotan II for comprehensive skin protocols.",
    sides:"Generally well tolerated. GHK-Cu can cause temporary blue-green tint at injection site (copper). Possible: injection site reactions, temporary redness, mild fatigue (TB-500 component), very rare allergic reactions.",
    cycles:"Typical: 8-12 weeks on, 4 weeks off. Can be run continuously for aesthetic maintenance at reduced dose (2x weekly). Photographic progress tracking recommended.",
    notes:"Copper content means protect from light. Refrigerate post-reconstitution. Effects typically visible 4-6 weeks. Best results combined with topical GHK-Cu. Avoid same-site injections to prevent localized copper accumulation."
  },
  "klow":{
    overview:"KLOW extends the GLOW formulation by adding KPV (Lys-Pro-Val), a potent anti-inflammatory tripeptide. This creates a comprehensive healing and aesthetic blend: GHK-Cu for collagen/skin, BPC-157 for cellular healing, TB-500 for systemic repair, and KPV for inflammation control. Ideal for inflammatory skin conditions combined with anti-aging.",
    moa:"Adds KPV's anti-inflammatory mechanism to the GLOW blend. KPV is the C-terminal tripeptide of alpha-MSH, suppressing NF-kB inflammatory cascade, reducing cytokines (TNF-α, IL-6), and providing antimicrobial effects. Combined with GHK-Cu's copper-mediated healing, BPC-157's cellular migration, and TB-500's systemic regeneration.",
    research:"Enhanced over GLOW for: inflammatory skin conditions (psoriasis, eczema, rosacea), acne and cystic conditions, inflammatory bowel involvement with skin manifestations, comprehensive anti-aging with inflammation control, post-procedure recovery with reduced inflammation.",
    dosing:"Per-compound dose ranges: GHK-Cu 1mg to 3.75mg, BPC-157 200mcg to 750mcg, TB-500 200mcg to 750mcg, KPV 200mcg to 750mcg. Administered SubQ 3-5x weekly. Can also be used topically (compound to cream) or subcutaneously. Oral KPV is also bioavailable. Dose within range based on vial concentration and individual protocol goals.",
    stacking:"Complete stack on its own. Add Thymosin Alpha-1 for immune conditions. Stack with GH secretagogues for enhanced collagen. Pair with Epitalon for longevity protocols.",
    sides:"Very well tolerated. Similar to GLOW plus: KPV is extremely safe with minimal side effect profile. Possible: mild injection site reactions, rare allergic responses.",
    cycles:"8-12 weeks on, 4 weeks off for aesthetic protocols. Can run longer for inflammatory conditions under close observation.",
    notes:"Superior to GLOW for anyone with inflammatory component. KPV is incredibly stable and can be compounded topically. Light-sensitive due to copper."
  },
  "semaglutide":{
    overview:"Semaglutide is a GLP-1 receptor agonist that has revolutionized weight management and diabetes treatment. FDA-approved as Ozempic (diabetes) and Wegovy (weight loss). Mimics the natural GLP-1 hormone to regulate blood sugar, slow gastric emptying, and reduce appetite through central nervous system effects.",
    moa:"Binds and activates GLP-1 receptors throughout the body. Pancreatic effects: stimulates glucose-dependent insulin release, suppresses glucagon. GI effects: delays gastric emptying, increases satiety. CNS effects: activates satiety centers in hypothalamus, reduces food cravings and 'food noise'. Long half-life (~7 days) allows weekly dosing.",
    research:"FDA-approved: Type 2 diabetes, chronic weight management. Research: cardiovascular risk reduction, NAFLD, addiction (alcohol, smoking), Alzheimer's prevention, PCOS, metabolic syndrome.",
    dosing:"Start 0.25mg weekly x 4 weeks. Titrate: 0.5mg x 4 weeks, 1mg x 4 weeks, 1.7mg, then 2.4mg maintenance. Slow titration critical to minimize GI side effects. Subcutaneous injection once weekly.",
    stacking:"Pairs with Tesamorelin for body composition. Combines with 5-Amino-1MQ for metabolic enhancement. Stack with BPC-157 to mitigate GI side effects. Pair with GH peptides to preserve lean mass during fat loss.",
    sides:"Common: nausea, vomiting, diarrhea, constipation, decreased appetite, fatigue. Less common: pancreatitis, gallbladder issues, hypoglycemia (with insulin), injection site reactions. Boxed warning: thyroid C-cell tumors in rodents. Monitor for medullary thyroid carcinoma.",
    cycles:"Long-term use (1-2+ years) for weight management. No established cycle - taper slowly if discontinuing. Rebound hunger expected when stopping.",
    notes:"Critical: slow titration prevents severe GI effects. Maintain adequate protein (1g/lb lean mass) to preserve muscle during weight loss. Hydration essential. Consider creatine supplementation. Track weight weekly, body composition monthly."
  },
  "retatrutide":{
    overview:"Retatrutide is a triple agonist peptide targeting GLP-1, GIP, and glucagon receptors simultaneously - a next-generation evolution beyond Tirzepatide (dual agonist) and Semaglutide (single agonist). In clinical trials, it has produced unprecedented weight loss results (up to 24% body weight reduction at 48 weeks).",
    moa:"Triple receptor agonism creates synergistic effects: GLP-1 activation (insulin release, satiety, delayed gastric emptying), GIP activation (enhanced fat utilization, improved insulin sensitivity, reduced GI side effects vs GLP-1 alone), Glucagon activation (increased energy expenditure, enhanced lipolysis, hepatic fat reduction). Combined: maximum fat loss with metabolic enhancement.",
    research:"In clinical trials for obesity, T2DM, NAFLD, cardiovascular risk. Expected FDA approval 2026-2027. Research shows superior weight loss vs all other GLP-1 agents with potentially better metabolic profile.",
    dosing:"Titration from 2mg weekly, increasing every 4 weeks: 4mg, 8mg, 12mg maintenance. Some protocols use higher end (up to 12mg) for maximum effect. Subcutaneous injection weekly.",
    stacking:"Generally used as standalone due to potency. Can stack with GH peptides for body composition. BPC-157 helps with GI side effects. Avoid stacking with other GLP-1 agonists.",
    sides:"Similar to Semaglutide but potentially more intense due to triple agonism: severe nausea, vomiting, diarrhea, fatigue, muscle loss concern, potential cardiovascular effects (elevated heart rate). Slow titration essential.",
    cycles:"Long-term use expected. No established cycling protocol yet given clinical trial stage.",
    notes:"Most potent GLP-1 class peptide available. Start very low and titrate slowly. Protein intake critical. Monitor lean mass. Still investigational - clinical trial data emerging. Expected to dominate weight loss market when approved."
  },
  "ghkcu":{
    overview:"GHK-Cu (Glycyl-L-Histidyl-L-Lysine copper complex) is a naturally occurring copper tripeptide present in human plasma that declines dramatically with age (from ~200ng/mL at age 20 to ~80ng/mL by age 60). It's one of the most studied anti-aging and regenerative peptides with over 40 years of research.",
    moa:"Multi-mechanism action: activates over 4,000 genes toward youthful expression patterns, stimulates collagen and elastin synthesis (2-3x), provides potent antioxidant effects via copper, enhances wound healing and angiogenesis, activates skin stem cells, reduces inflammation markers, stimulates hair follicles, promotes nerve regeneration.",
    research:"Research applications: anti-aging and skin rejuvenation, scar/wound healing, hair regrowth (androgenetic alopecia), nerve regeneration, lung fibrosis reduction, cognitive protection, bone healing, copper delivery for deficiency.",
    dosing:"Topical: 1-2% cream daily (most common application). Subcutaneous: 1-2mg daily for anti-aging protocols. Localized injection near treatment areas for wound/scar. Microneedling with GHK-Cu serum post-treatment.",
    stacking:"Base component of GLOW and KLOW blends. Stack with BPC-157 for enhanced healing. Pair with TB-500 for systemic effects. Combines with Epitalon for longevity. Excellent with Copper Peptides topically.",
    sides:"Very well tolerated. Temporary blue-green tint at injection site from copper. Rare: contact dermatitis, copper overload symptoms (nausea) at very high doses.",
    cycles:"Can be used continuously topically. Injectable: 8-12 weeks on, 4 weeks off. No tolerance development noted.",
    notes:"Topical application very effective for skin - injections add systemic benefits. Protect from light. Most established anti-aging peptide with strongest research base. Copper content limits how much can be administered systemically."
  },
  "5amino1mq":{
    overview:"5-Amino-1MQ (5-Amino-1-methylquinolinium) is a selective NNMT (nicotinamide N-methyltransferase) inhibitor that effectively reverses age-related adipose tissue dysfunction and enhances metabolic function. A cutting-edge metabolic enhancement compound with promising research for obesity and metabolic syndrome.",
    moa:"Selectively inhibits NNMT enzyme, which is overexpressed in obesity and metabolic dysfunction. NNMT inhibition increases cellular SAM (S-adenosylmethionine) and NAD+ levels, restores metabolic flexibility, enhances thermogenesis, reduces adipose tissue inflammation, and improves insulin sensitivity. Works through entirely different mechanism than GLP-1 agonists.",
    research:"Research applications: obesity and metabolic syndrome, insulin resistance, NAFLD, mitochondrial dysfunction, sarcopenic obesity, cellular aging reversal. Shows particular promise for preserving lean mass during fat loss.",
    dosing:"Oral: 50-150mg daily. Liposomal form improves bioavailability. Typically split AM/PM. Cycle 8-12 weeks on, 4 weeks off. Some protocols use with intermittent fasting for enhanced effect.",
    stacking:"Excellent with Semaglutide/Retatrutide for comprehensive fat loss. Pairs with NAD+ for metabolic optimization. Stack with GH secretagogues to preserve muscle. Works with MOTS-c for mitochondrial enhancement.",
    sides:"Generally well tolerated. Possible: mild GI upset, headache initial week, temporary fatigue, rare sleep disturbances. Limited long-term human safety data.",
    cycles:"8-12 weeks on, 4 weeks off. Can extend to 16 weeks for significant metabolic dysfunction.",
    notes:"Oral bioavailability varies - liposomal form superior. Best taken with food if GI sensitive. Track body composition (not just weight) - it preserves lean mass while reducing fat. Newer compound - monitor emerging research."
  },
  "nad":{
    overview:"NAD+ (Nicotinamide Adenine Dinucleotide) is a critical coenzyme involved in cellular energy production, DNA repair, and sirtuin activation. NAD+ levels decline dramatically with age (50% reduction by age 60), contributing to mitochondrial dysfunction and age-related disease. Direct NAD+ supplementation aims to restore youthful cellular function.",
    moa:"Essential coenzyme for over 500 enzymatic reactions. Key functions: Complex I of electron transport chain (ATP production), sirtuin activation (SIRT1-7) for longevity signaling, PARP activity for DNA repair, CD38 signaling, cellular energy metabolism. Direct supplementation bypasses precursor conversion steps.",
    research:"Research: mitochondrial dysfunction, neurodegenerative disease (Alzheimer's, Parkinson's), aging and longevity, metabolic disease, chronic fatigue, addiction recovery, post-COVID fatigue, cellular senescence.",
    dosing:"Subcutaneous: 50-100mg daily or every other day. IV infusion: 250-500mg over 2-4 hours (most potent but requires clinical setting). Intramuscular injection also used. Start low due to flushing effects.",
    stacking:"Excellent with all longevity peptides (Epitalon, GHK-Cu). Pairs with GH secretagogues for cellular energy. Stack with Semaglutide/Retatrutide for metabolic enhancement. Works with MOTS-c for mitochondrial optimization.",
    sides:"Common: flushing, warmth, chest tightness during IV administration (dose-dependent), nausea at high doses, injection site pain (can be significant), headache. Rare: palpitations.",
    cycles:"Can be used continuously. Loading: daily for 2 weeks, then maintenance 2-3x weekly. IV protocols: weekly or bi-weekly.",
    notes:"Subcutaneous NAD+ injection is painful - slow injection reduces discomfort. Lidocaine mixing sometimes used. IV delivery more comfortable but requires clinical setting. Precursors (NMN, NR) are less potent but more convenient. NAD+ is unstable - use immediately after reconstitution."
  },
  "epitalon":{
    overview:"Epitalon (Epithalon) is a synthetic tetrapeptide (Ala-Glu-Asp-Gly) developed by Russian scientist Vladimir Khavinson based on research of the pineal gland peptide Epithalamin. Notable for its telomerase activation properties, with research suggesting significant anti-aging and longevity effects.",
    moa:"Primary mechanism: activates telomerase enzyme, which extends telomeres (protective caps on chromosomes that shorten with each cell division). Also: normalizes pineal gland function, regulates melatonin production, modulates neuroendocrine system, enhances circadian rhythm, upregulates antioxidant systems. The telomerase activation is the standout mechanism.",
    research:"Extensive Russian research (40+ years): longevity studies showed 24-28% lifespan extension in elderly subjects. Research: cancer prevention, neurodegenerative disease, diabetes, cataracts, ovarian function, sleep quality, general anti-aging.",
    dosing:"Short cycle (most common): 10mg daily for 10-20 days. Extended cycle: 5mg daily for 30 days. Typically 1-2 cycles per year. Subcutaneous injection. Best administered evening for circadian effect.",
    stacking:"Pairs with GHK-Cu for comprehensive anti-aging. Stack with NAD+ for cellular longevity. Combines with Bioregulator peptides. Works with Melatonin for sleep/circadian effects.",
    sides:"Very well tolerated. Possible: vivid dreams, initial drowsiness, rare injection site reactions, mild euphoria/mood elevation. No serious side effects reported in long-term Russian studies.",
    cycles:"Annual protocol: 10-20 day course once or twice yearly. Some protocols: 10mg daily for 10 days, repeat every 6 months. Not typically run continuously.",
    notes:"Most researched telomerase activator available. Evening dosing preferred for pineal/circadian effects. Stable peptide. Results accumulate over multiple annual cycles. Pair with lifestyle factors (sleep, stress, diet) for maximum effect."
  },
  "pt141":{
    overview:"PT-141 (Bremelanotide) is a melanocortin receptor agonist developed initially for skin tanning but discovered to have potent sexual arousal effects. FDA-approved as Vyleesi for hypoactive sexual desire disorder in women. Works centrally through the brain rather than peripherally like PDE-5 inhibitors (Viagra).",
    moa:"Activates melanocortin receptors (MC3R, MC4R) in the central nervous system, particularly in the hypothalamus. This triggers increased sexual desire and arousal through dopaminergic pathways - not through vascular mechanisms. Works in both men and women. Effects are psychological/central, not mechanical.",
    research:"FDA-approved: Hypoactive Sexual Desire Disorder (HSDD) in premenopausal women. Research: erectile dysfunction (particularly psychogenic), female sexual arousal disorder, hemorrhagic shock (original research), obesity (MC4R pathway).",
    dosing:"Subcutaneous: 1-2mg 30-45 minutes before sexual activity. Nasal spray: 10-20mg (less reliable absorption). Maximum: no more than once per 24 hours, 8x per month. Start at 0.5mg to test tolerance.",
    stacking:"Can pair with Tadalafil (Cialis) for comprehensive effect (central + vascular). Stack with Kisspeptin-10 for hormonal support. Not typically stacked with other peptides for this indication.",
    sides:"Common: nausea (most common, dose-dependent), flushing, headache, injection site reactions, temporary BP elevation (5-10mmHg), darkening of skin/moles with repeated use, decreased appetite. Avoid with uncontrolled hypertension.",
    cycles:"As needed - not a cycled peptide. Maximum 8 doses per month to prevent melanocortin receptor desensitization and hyperpigmentation.",
    notes:"Take anti-nausea medication (ondansetron) 30 min before if sensitive. Stay hydrated. Monitor blood pressure. Effects last 4-6 hours. Works regardless of mechanical ED cause - particularly effective for psychogenic issues. Nasal form less reliable than injection."
  },
  "ipa":{
    overview:"Ipamorelin is a highly selective Growth Hormone Secretagogue Receptor (GHSR-1a) agonist. Unlike older GHRPs like GHRP-6 and GHRP-2, Ipamorelin does not significantly increase cortisol, prolactin, or appetite. This makes it the cleanest and most side-effect-free GHRP available, ideal for sustained GH optimization protocols.",
    moa:"Selectively binds ghrelin/GHSR-1a receptors on pituitary somatotrophs, triggering GH release in a pulsatile fashion that mimics natural physiology. Does not activate cortisol or prolactin pathways due to receptor selectivity. Creates dose-dependent GH pulses without the appetite stimulation seen with GHRP-6.",
    research:"Research applications: lean body mass improvement, fat loss, improved sleep quality, anti-aging, bone density, recovery enhancement, collagen synthesis, joint health. Considered the safest standalone GHRP for long-term research protocols.",
    dosing:"100-300mcg SubQ per injection, 1-3 times daily. Best times: morning fasted, post-workout, and 30 min before bed. Saturation dose ~100mcg. Standard reconstitution: 5mg vial with 2mL BAC water = 2500mcg/mL.",
    stacking:"Best paired with CJC-1295 no DAC (Mod GRF) for synergistic GH release. Also pairs with Tesamorelin for enhanced output. Works well with BPC-157/TB-500 for recovery. Base of most GH optimization protocols.",
    sides:"Very well tolerated. Possible: mild head rush or tingling post-injection, temporary water retention, mild hunger (less than GHRP-6), rare injection site reactions. Does not significantly elevate cortisol or prolactin.",
    cycles:"8-16 weeks on, 4 weeks off. Can run extended cycles (6+ months) without significant desensitization. Empty stomach required — 2+ hours post-meal.",
    notes:"The 'gold standard' GHRP for its clean side effect profile. Always administer on empty stomach. Pre-bed dose is most important for GH optimization during deep sleep. Saturation dose is ~1mcg/kg body weight."
  },
  "tesa":{
    overview:"Tesamorelin is an FDA-approved Growth Hormone Releasing Hormone (GHRH) analog, marketed as Egrifta for HIV-associated lipodystrophy. It is the most potent GHRH analog available, significantly more effective than CJC-1295 at stimulating pituitary GH release. Particularly notable for its specific ability to reduce visceral adipose tissue.",
    moa:"Binds GHRH receptors on anterior pituitary with high affinity, stimulating natural GH synthesis and release. Specifically targets visceral fat through enhanced lipolysis. Preserves pulsatile GH secretion patterns. Unlike synthetic HGH, it stimulates the body's own GH production, maintaining feedback loops.",
    research:"FDA-approved for HIV lipodystrophy. Research: visceral fat reduction, NAFLD improvement, cognitive function in aging adults, body composition optimization, metabolic syndrome, cardiovascular risk reduction.",
    dosing:"1-2mg SubQ daily, typically pre-bed on empty stomach. FDA-approved dose is 2mg daily. Start at 1mg and titrate up. Can split AM/PM for more stable GH elevation.",
    stacking:"Best paired with Ipamorelin for synergistic GH pulse (Tesa/Ipa blend). Works with BPC-157/TB-500 for recovery. Pairs with 5-Amino-1MQ for metabolic protocols. Combine with NAD+ for comprehensive anti-aging.",
    sides:"Water retention, joint aches (especially at higher doses), injection site reactions, potential insulin resistance, headaches, paresthesia. Monitor fasting glucose and IGF-1 levels. More potent = more pronounced sides than CJC.",
    cycles:"12-16 weeks on, 4-6 weeks off. Can run extended cycles for visceral fat protocols under monitoring. Weekly IGF-1 and fasting glucose recommended.",
    notes:"Most potent GHRH analog available. FDA approval gives it strong safety data at 2mg daily. Empty stomach critical. Expect water weight first 2 weeks. Monitor HbA1c on extended runs. Superior to CJC-1295 for visceral fat specifically."
  },
  "serm":{
    overview:"Sermorelin is a GHRH analog consisting of the first 29 amino acids of natural GHRH (GRF 1-29). It was the first GHRH analog used clinically and is considered the entry-level GH secretagogue. While less potent than Tesamorelin or CJC-1295, it provides a gentler introduction to GH optimization with well-established safety data.",
    moa:"Binds pituitary GHRH receptors to stimulate natural GH production and release. Maintains physiological feedback mechanisms. Short half-life (10-20 minutes) means effects are pulsatile and natural. Stimulates GH gene transcription for sustained effect.",
    research:"Previously FDA-approved for GH deficiency diagnosis and treatment in children. Research: anti-aging, sleep quality improvement, body composition, recovery, cognitive function, IGF-1 optimization.",
    dosing:"200-500mcg SubQ daily, typically pre-bed. Can dose 2x daily (AM + PM). Standard reconstitution: 2mg vial with 2mL BAC water. Higher doses don't proportionally increase GH output due to saturation.",
    stacking:"Pairs with Ipamorelin or GHRP-2 for synergistic GH release. Works with BPC-157/TB-500 for recovery protocols. Combine with GHK-Cu for anti-aging. Good starter to assess GH peptide tolerance before moving to stronger options.",
    sides:"Very well tolerated. Possible: injection site irritation, flushing, headache, dizziness, drowsiness. Fewer side effects than more potent GHRH analogs. Excellent safety profile from clinical use.",
    cycles:"8-12 weeks on, 4 weeks off. Can run 6+ months due to gentle nature. No significant desensitization noted in clinical studies.",
    notes:"Best 'starter' GH secretagogue for those new to peptides. Gentler than CJC-1295 or Tesamorelin. Short half-life means timing matters — inject and go to bed. Available as nasal spray in some formulations. Well-studied safety profile from decades of clinical use."
  },
  "hex":{
    overview:"Hexarelin is the most potent GHRP available, producing the strongest GH pulse of any growth hormone secretagogue. It activates both GHSR-1a receptors and cardiac receptors, giving it unique cardiovascular benefits. However, it also significantly elevates cortisol and prolactin, making it less clean than Ipamorelin.",
    moa:"Potent GHSR-1a agonist producing maximum GH release. Also activates cardiac GHSR receptors, providing cardioprotective effects including improved cardiac output and protection against ischemia. Increases cortisol and prolactin (unlike Ipamorelin). Stimulates significant appetite.",
    research:"Research: maximum GH output protocols, cardioprotection, post-MI recovery, body composition (short-term use), GH deficiency assessment. Unique cardiac benefits set it apart from other GHRPs.",
    dosing:"100-200mcg SubQ, 1-2x daily. Due to desensitization, best used in shorter cycles. Do not exceed 200mcg per dose. Standard reconstitution: 5mg vial with 2mL BAC water.",
    stacking:"Pairs with CJC-1295 no DAC for maximum GH output. Short-term blasts with Hexarelin then maintenance with Ipamorelin. Can stack with BPC-157 for recovery. Not typically run long-term.",
    sides:"Significant cortisol and prolactin elevation. Intense hunger. Water retention. Potential for gynecomastia with extended use (prolactin). Desensitizes faster than other GHRPs. Head rush, tingling, fatigue.",
    cycles:"Short cycles only: 4-8 weeks maximum before significant desensitization. 8-12 week break required. Best used as periodic 'blasts' rather than sustained protocols.",
    notes:"Most potent GHRP but worst side effect profile. Use for short-term maximum GH output only. Unique cardiac benefits make it valuable for cardiovascular research. Prolactin management may be needed. Not recommended for beginners."
  },
  "ghrp2":{
    overview:"GHRP-2 (Growth Hormone Releasing Peptide-2) is a potent synthetic hexapeptide GHSR agonist. It produces strong GH release — more than Ipamorelin but less than Hexarelin. It moderately increases cortisol and prolactin and stimulates appetite, positioning it as a middle-ground GHRP.",
    moa:"Activates GHSR-1a (ghrelin) receptors on pituitary somatotrophs. Produces robust GH pulse. Moderately increases ghrelin signaling, stimulating appetite. Some cortisol and prolactin elevation but less than Hexarelin or GHRP-6.",
    research:"Research: GH optimization, appetite stimulation (beneficial for underweight), body composition, sleep quality, recovery, bone density.",
    dosing:"100-300mcg SubQ, 2-3x daily on empty stomach. Saturation dose ~100mcg. Standard reconstitution: 5mg vial with 2mL BAC water.",
    stacking:"Synergistic with CJC-1295 no DAC or Sermorelin. Pairs with BPC-157/TB-500 for recovery. Can alternate with Ipamorelin (GHRP-2 morning, Ipa evening).",
    sides:"Moderate cortisol and prolactin elevation. Significant appetite increase. Water retention. Possible: drowsiness, lethargy. More sides than Ipamorelin, fewer than Hexarelin.",
    cycles:"8-12 weeks on, 4 weeks off. Less desensitization than Hexarelin. Monitor prolactin on extended cycles.",
    notes:"Good choice when appetite stimulation is desired (underweight, recovery from illness). Stronger GH output than Ipamorelin but with more side effects. Consider Ipamorelin for cleaner profiles."
  },
  "ghrp6":{
    overview:"GHRP-6 (Growth Hormone Releasing Peptide-6) is one of the original GHRPs. Known for its intense appetite stimulation — hunger hits approximately 20 minutes post-injection. Produces strong GH release with moderate cortisol and prolactin elevation. Valuable when appetite enhancement is a primary goal.",
    moa:"Potent GHSR-1a agonist with significant ghrelin-mimetic effects. Stimulates intense hunger through hypothalamic appetite centers. Produces robust GH pulses. Increases gastric motility and gastric acid secretion. Moderate cortisol and prolactin elevation.",
    research:"Research: GH optimization with appetite enhancement, recovery from wasting conditions, gastroprotective effects, GI healing (synergistic with BPC-157), body composition in underweight subjects.",
    dosing:"100-300mcg SubQ, 2-3x daily on empty stomach. Hunger peaks 20-30 min post-injection. Standard reconstitution: 5mg vial with 2mL BAC water.",
    stacking:"Classic pairing with CJC-1295 no DAC. Synergistic with BPC-157 for GI healing. Pairs with TB-500 for recovery. Use with Ipamorelin (GHRP-6 AM for appetite, Ipa PM for clean sleep GH).",
    sides:"Intense hunger (primary side effect and sometimes desired effect). Moderate cortisol and prolactin elevation. Water retention. Blood sugar fluctuations. Potential for fat gain if overeating.",
    cycles:"8-12 weeks on, 4 weeks off. Less desensitization than Hexarelin.",
    notes:"The 'appetite GHRP.' If you want to eat more, this is the choice. If appetite stimulation is unwanted, use Ipamorelin instead. Hunger is intense and predictable — plan meals around injection timing. Has gastroprotective properties."
  },
  "igf1":{
    overview:"IGF-1 LR3 (Insulin-like Growth Factor 1, Long R3) is a modified version of IGF-1 with an extended half-life. IGF-1 is the primary downstream mediator of Growth Hormone's anabolic effects. LR3 modification reduces binding to IGF-binding proteins, increasing bioavailability and extending activity from minutes to 20-30 hours.",
    moa:"Binds IGF-1 receptors on muscle, bone, and other tissues. Stimulates protein synthesis, inhibits protein breakdown (anti-catabolic), promotes glucose uptake, enhances satellite cell proliferation for muscle growth. LR3 modification provides sustained receptor activation compared to native IGF-1.",
    research:"Research: muscle growth and hyperplasia, recovery, anti-catabolic effects, wound healing, neuroprotection, bone density. More anabolic than GH alone because it bypasses the need for hepatic conversion.",
    dosing:"20-50mcg SubQ or IM daily, post-workout preferred. Bilateral injection into trained muscles for localized effects. Cycle 4-6 weeks on, 4 weeks off. Sensitive to degradation — use immediately after reconstitution.",
    stacking:"Can follow GH peptide cycles for continued anabolic effect. Pairs with MGF for muscle growth. Stack with BPC-157/TB-500 for recovery. Use cautiously — very potent.",
    sides:"Hypoglycemia (significant risk — keep glucose available). Joint pain. Potential tumor growth acceleration. Gut growth at high doses. Water retention. Acne. More side effects than GH peptides.",
    cycles:"4-6 weeks maximum. Extended use increases side effect risk significantly. 4-6 week breaks between cycles.",
    notes:"Much more potent and risky than GH secretagogues. Hypoglycemia management is critical — always have fast-acting carbs available. Not a beginner compound. Monitor blood glucose. Direct anabolic effects bypass GH pathway."
  },
  "aod":{
    overview:"AOD-9604 is a modified fragment of human Growth Hormone (amino acids 177-191) specifically designed for fat loss without the growth-promoting or diabetogenic effects of full GH. Originally developed by Monash University, it specifically targets adipose tissue reduction.",
    moa:"Mimics the lipolytic (fat-burning) region of GH without affecting IGF-1 or insulin levels. Stimulates lipolysis and inhibits lipogenesis (fat storage) in adipose tissue. Does not affect blood sugar or cause insulin resistance like full GH. Specifically targets abdominal fat.",
    research:"Research: fat loss without muscle effects, osteoarthritis (FDA fast-track for knee OA), cartilage repair, metabolic syndrome. TGA-approved in Australia as a complementary medicine.",
    dosing:"250-500mcg SubQ daily on empty stomach, typically morning. Can split dose AM/PM. Standard reconstitution: 5mg vial with 2mL BAC water. Take on empty stomach for best absorption.",
    stacking:"Excellent with CJC/Ipa for comprehensive body composition. Pairs with 5-Amino-1MQ for metabolic fat loss. Stack with BPC-157 for joint/cartilage protocols. Works with Semaglutide for enhanced fat loss.",
    sides:"Very well tolerated. Possible: mild injection site irritation, headache, indigestion. Significantly fewer side effects than full GH or IGF-1. No impact on blood sugar or insulin.",
    cycles:"8-12 weeks on, 4 weeks off. Can run extended cycles due to favorable safety profile. Best combined with caloric deficit and exercise.",
    notes:"One of the safest fat-loss peptides available. No growth-promoting effects (safe re: tumor concern). Does not affect blood sugar. Results are gradual — expect visible changes at 6-8 weeks. Best used alongside diet and exercise, not as standalone."
  },
  "tirz":{
    overview:"Tirzepatide is a dual GIP/GLP-1 receptor agonist, FDA-approved as Mounjaro (diabetes) and Zepbound (weight loss). It represents the next evolution beyond single-agonist Semaglutide, with potentially superior weight loss and metabolic outcomes. Clinical trials showed up to 22.5% body weight reduction.",
    moa:"Dual receptor agonism: activates both GIP and GLP-1 receptors. GLP-1 activation provides insulin release, satiety, and delayed gastric emptying. GIP activation enhances fat metabolism, improves insulin sensitivity, and may reduce GI side effects compared to GLP-1-only agents. The dual mechanism produces greater metabolic improvement than either pathway alone.",
    research:"FDA-approved: Type 2 diabetes, chronic weight management. Research: NAFLD, sleep apnea, cardiovascular risk, PCOS, metabolic syndrome. Superior to Semaglutide in head-to-head trials for both weight loss and glucose control.",
    dosing:"Start 2.5mg weekly x 4 weeks. Titrate: 5mg x 4 weeks, 7.5mg, 10mg, 12.5mg, 15mg maximum. Slow titration critical. SubQ injection once weekly. Some research uses compounded versions.",
    stacking:"Similar to Semaglutide stacking. Pairs with BPC-157 for GI protection. Stack with GH peptides to preserve lean mass. Combine with 5-Amino-1MQ for metabolic enhancement. Avoid stacking with other GLP-1 agents.",
    sides:"Similar to Semaglutide: nausea, vomiting, diarrhea, constipation, decreased appetite. May have slightly less nausea than Semaglutide due to GIP component. Same warnings re: pancreatitis, thyroid tumors.",
    cycles:"Long-term use. No established cycling. Slow taper if discontinuing to minimize rebound.",
    notes:"Potentially superior to Semaglutide for both weight loss and glucose control. Dual mechanism is an advantage. Same protein preservation principles apply — high protein intake, resistance training. Compounded versions available but verify quality."
  },
  "cjcdac":{
    overview:"CJC-1295 with DAC (Drug Affinity Complex) is a long-acting GHRH analog with an ~8-day half-life. Unlike CJC-1295 no DAC (Mod GRF 1-29), which creates pulsatile GH release, the DAC version creates sustained, elevated GH levels. This produces a different physiological effect — more like a constant GH elevation rather than natural pulses.",
    moa:"GHRH receptor activation with sustained binding due to DAC albumin binding. Creates continuously elevated GH levels rather than pulsatile release. Extended half-life (~8 days) means once or twice weekly dosing. Increases IGF-1 levels significantly and sustainably.",
    research:"Research: sustained GH elevation for body composition, anti-aging, recovery. Less commonly used than the no-DAC version because pulsatile GH release is generally preferred for physiological mimicry.",
    dosing:"1-2mg SubQ once or twice weekly. Due to long half-life, more frequent dosing is unnecessary. Standard reconstitution: 2mg vial with 2mL BAC water.",
    stacking:"Can pair with Ipamorelin for combined sustained + pulsatile effect. Works with BPC-157/TB-500 for recovery. Less commonly stacked than no-DAC version.",
    sides:"Water retention (more pronounced than no-DAC), joint aches, potential insulin resistance, headaches, carpal tunnel symptoms. More side effects than no-DAC version due to constant GH elevation.",
    cycles:"8-12 weeks on, 4-6 weeks off. Monitor IGF-1 levels — sustained elevation can cause issues.",
    notes:"Most researchers prefer the no-DAC version for its pulsatile, physiological GH release pattern. DAC version is simpler (fewer injections) but less natural. Constant GH elevation may cause more side effects. Good for those who want convenience over optimal physiology."
  },
  "ta1":{
    overview:"Thymosin Alpha-1 (Tα1) is a 28-amino acid peptide naturally produced by the thymus gland. It is the premier immune-modulating peptide, FDA-approved in over 35 countries (as Zadaxin) for hepatitis B/C and as an immune adjuvant. It enhances both innate and adaptive immunity without overstimulation.",
    moa:"Activates dendritic cells and natural killer cells. Enhances T-cell maturation and differentiation (both CD4+ and CD8+). Promotes Th1 immune response. Modulates (not just stimulates) immunity — can help both immunodeficiency and autoimmune conditions. Increases MHC class I expression for better antigen presentation.",
    research:"Approved in 35+ countries for: Hepatitis B/C, immune deficiency, vaccine adjuvant. Research: cancer immunotherapy adjunct, chronic infections, Lyme disease, autoimmune conditions, post-COVID immune restoration, aging-related immune decline (immunosenescence).",
    dosing:"1.5mg SubQ 2x weekly for maintenance. Acute immune support: 1.5mg daily for 2-4 weeks. Clinical dosing: up to 3mg 2x weekly. Standard reconstitution: 5mg vial with 1-2mL BAC water.",
    stacking:"Pairs with Wolverine Stack for immune + healing. Stack with LL-37 for antimicrobial protocols. Combines with KPV for inflammation. Works with BPC-157 for GI + immune support. Excellent addition to any recovery protocol.",
    sides:"Very well tolerated — extensive clinical safety data. Possible: mild injection site reactions, rare flu-like symptoms initially (immune activation). No significant adverse events in clinical trials. One of the safest peptides available.",
    cycles:"Can be used continuously for chronic conditions. Typical: 8-12 weeks on, 4 weeks off. For acute illness: daily dosing for 2-4 weeks then taper to 2x weekly.",
    notes:"One of the most researched peptides with extensive clinical trial data. FDA-approved in 35+ countries gives exceptional confidence in safety. Immune modulation (not just stimulation) means it's safe for autoimmune conditions. Cornerstone of any immune protocol."
  },
  "kpv":{
    overview:"KPV is a tripeptide (Lys-Pro-Val) derived from the C-terminal end of alpha-Melanocyte Stimulating Hormone (α-MSH). Despite being only three amino acids, KPV retains the powerful anti-inflammatory properties of α-MSH without melanocortin receptor activation (no tanning effect). Exceptionally bioavailable orally.",
    moa:"Suppresses NF-κB inflammatory cascade — the master regulator of inflammation. Reduces pro-inflammatory cytokines (TNF-α, IL-6, IL-1β). Provides antimicrobial effects against Staphylococcus aureus and Candida. Penetrates cell membranes due to small size. Works both topically and systemically.",
    research:"Research: inflammatory bowel disease (IBD, Crohn's, UC), inflammatory skin conditions (psoriasis, eczema, rosacea), acne, wound healing, antimicrobial applications, autoimmune inflammation, gut barrier repair.",
    dosing:"SubQ: 200-500mcg daily. Oral: 500mcg-1mg daily (remarkably bioavailable for a peptide). Topical: compound into cream/gel for localized skin conditions. Can combine routes.",
    stacking:"Core component of KLOW blend. Pairs with BPC-157 for gut healing protocols. Stack with Thymosin Alpha-1 for immune-inflammation. Combines with GHK-Cu in aesthetic protocols.",
    sides:"Extremely well tolerated. Minimal side effects reported. Possible: mild injection site reactions. Oral form very gentle on GI system. One of the safest peptides available.",
    cycles:"Can be used continuously for chronic inflammatory conditions. Typical research: 8-12 weeks on, 4 weeks off. For IBD protocols: extended continuous use may be appropriate.",
    notes:"Remarkable that a tripeptide retains such potent anti-inflammatory activity. Oral bioavailability is unusual and very convenient. Can be compounded into topical creams for skin conditions. No melanocortin effects (unlike parent α-MSH). Extremely safe profile."
  },
  "ll37":{
    overview:"LL-37 is the only human cathelicidin antimicrobial peptide — a 37-amino acid peptide that is part of the innate immune system. It provides direct antimicrobial killing of bacteria, viruses, and fungi, while also modulating immune response. Named for its two leucine (L) residues at the N-terminus.",
    moa:"Direct antimicrobial action: disrupts microbial membranes causing lysis. Anti-biofilm activity — breaks down established bacterial biofilms. Immune modulation: activates macrophages, promotes wound healing, recruits immune cells. Anti-viral activity against influenza, HIV, and other enveloped viruses. Promotes angiogenesis for wound repair.",
    research:"Research: chronic infections (especially biofilm-related), Lyme disease, SIBO, chronic sinusitis, wound healing, periodontal disease, anti-viral applications, immune enhancement.",
    dosing:"SubQ: 50-100mcg daily for immune support. Acute infection: up to 200mcg daily. Topical application for wounds. Nasal spray for sinus issues. Standard reconstitution: 5mg vial with 2mL BAC water.",
    stacking:"Pairs with Thymosin Alpha-1 for comprehensive immune protocols. Stack with BPC-157 for infection + healing. Combines with KPV for antimicrobial + anti-inflammatory synergy.",
    sides:"Generally well tolerated. Possible: injection site irritation (can be more pronounced than other peptides), temporary redness, mild flu-like symptoms during initial immune activation. Monitor for allergic reactions.",
    cycles:"4-8 weeks for acute infections. Maintenance: 2-3x weekly ongoing. Can cycle based on infection status.",
    notes:"Unique as the body's own antimicrobial peptide. Anti-biofilm activity is critical — many chronic infections involve biofilms that antibiotics can't penetrate. Particularly valuable for Lyme, SIBO, and chronic sinus infections. Handle carefully — somewhat fragile peptide."
  },
  "selank":{
    overview:"Selank is a synthetic peptide analog of tuftsin, an immunopeptide naturally produced by the spleen. Developed by the Institute of Molecular Genetics (Russian Academy of Sciences), it functions as both an anxiolytic and nootropic. It reduces anxiety without sedation or addiction potential — a significant advantage over benzodiazepines.",
    moa:"Modulates GABA-ergic, serotonergic, and dopaminergic systems for anxiolytic effect. Enhances BDNF (Brain-Derived Neurotrophic Factor) expression for neuroplasticity. Stabilizes enkephalin levels in the brain. Provides immune modulation via tuftsin pathway. Increases IL-6 for immune support.",
    research:"Approved in Russia as an anxiolytic. Research: generalized anxiety disorder, cognitive enhancement, memory consolidation, neuroprotection, immune modulation, depression, PTSD, adaptation to stress.",
    dosing:"Nasal spray: 250-500mcg per nostril, 2-3x daily (most common route). SubQ: 250-500mcg daily. Effects are immediate for anxiety relief. Cognitive benefits accumulate over 2-3 weeks.",
    stacking:"Classic pairing with Semax for comprehensive nootropic + anxiolytic stack. Combines with BPC-157 for mood stabilization (dopaminergic effects). Pairs with NAD+ for neurological optimization.",
    sides:"Very well tolerated. Possible: mild nasal irritation (nasal route), fatigue at higher doses, rare headache. No addiction potential, no withdrawal, no sedation. Does not impair cognitive function.",
    cycles:"Can be used continuously or as-needed for anxiety. Typical nootropic cycle: 4-8 weeks on, 2-4 weeks off. Nasal spray allows flexible as-needed use.",
    notes:"One of the safest anxiolytics available — no sedation, no addiction, no cognitive impairment. Nasal route provides rapid onset (minutes). Combined anxiolytic + nootropic + immune effects are unique. Russian clinical approval provides safety confidence. Excellent for performance anxiety."
  },
  "semax":{
    overview:"Semax is a synthetic heptapeptide analog of ACTH (4-10), developed by the Institute of Molecular Genetics (Russian Academy of Sciences). It is one of the most potent nootropic peptides available, enhancing BDNF, cognition, memory, and focus. Approved in Russia for stroke recovery, cognitive disorders, and as a nootropic.",
    moa:"Potent BDNF upregulation — increases Brain-Derived Neurotrophic Factor by up to 800% in some studies. Enhances dopaminergic and serotonergic neurotransmission. Neuroprotective via modulation of oxidative stress. Stimulates neurogenesis and synaptic plasticity. Enhances attention, memory encoding, and retrieval.",
    research:"Approved in Russia for: stroke recovery, cognitive disorders, optic nerve disease. Research: ADHD, cognitive enhancement, memory improvement, neuroprotection, depression, TBI recovery, learning enhancement.",
    dosing:"Nasal spray: 200-600mcg per nostril, 1-2x daily. Higher potency versions (N-Acetyl Semax Amidate / Adamax): 100-300mcg nasal. Morning administration preferred. Effects cumulative over 2-3 weeks.",
    stacking:"Classic pairing with Selank for cognition + anxiety management. Stack with NAD+ for comprehensive neurological support. Pairs with BPC-157 for neuroprotection. Combines with Cerebrolysin for maximum neurological effect.",
    sides:"Well tolerated. Possible: mild nasal irritation, headache, dizziness at high doses, temporary hair thinning (rare, reversible). No significant adverse events in clinical studies. Non-addictive.",
    cycles:"Typical: 10-20 day cycles with 10-day breaks (Russian clinical protocol). Extended use: 4-8 weeks on, 2-4 weeks off. Nasal route allows flexible dosing.",
    notes:"Most potent BDNF-enhancing peptide available. Nasal administration reaches CNS directly via olfactory pathway. Russian clinical approval for stroke recovery validates neurological efficacy. N-Acetyl Semax Amidate (Adamax) is a more potent, longer-acting derivative. Morning dosing recommended — may cause stimulation."
  },
  "adamax":{
    overview:"Adamax (N-Acetyl Semax Amidate) is an enhanced derivative of Semax with improved stability, potency, and duration of action. The N-acetyl group prevents enzymatic degradation while the C-terminal amidation increases receptor binding. Approximately 100x more potent than standard Semax by some research estimates.",
    moa:"Same BDNF-enhancing mechanism as Semax but with dramatically improved pharmacokinetics. Enhanced melanocortin receptor binding. Greater neurotrophin stimulation. Longer duration of action due to enzymatic resistance. More pronounced effects on dopamine, serotonin, and acetylcholine systems.",
    research:"Research: advanced nootropic applications, TBI recovery, neurodegenerative conditions, ADHD, maximum cognitive enhancement protocols.",
    dosing:"Nasal spray: 100-300mcg per nostril, 1-2x daily. Much lower dose required than standard Semax. Start low — this is very potent. Morning administration.",
    stacking:"Same as Semax — pairs with Selank, NAD+, BPC-157. Due to potency, may not need as many supporting compounds.",
    sides:"Similar to Semax but more pronounced at equivalent doses. Possible overstimulation, irritability, anxiety at high doses. Start very low. Hair thinning concern same as Semax.",
    cycles:"Shorter cycles recommended due to potency: 5-10 days on, 5-10 days off. Or 2-4 weeks on, 2-4 weeks off.",
    notes:"Start at lowest dose and work up — this is significantly more potent than standard Semax. Not for beginners to nootropic peptides. Use standard Semax first to assess tolerance. Morning only — evening use may cause insomnia."
  },
  "cereb":{
    overview:"Cerebrolysin is a unique peptide preparation derived from purified porcine brain proteins. It contains a mixture of neurotrophic peptides and amino acids that mimic the activity of naturally occurring neurotrophic factors. Approved in over 50 countries for stroke, TBI, and dementia (not FDA-approved in the US).",
    moa:"Contains peptide fragments mimicking NGF, BDNF, GDNF, and CNTF activity. Promotes neuroplasticity, synaptogenesis, and neurogenesis. Protects neurons from excitotoxicity and oxidative damage. Enhances intracellular signaling cascades for neuronal survival. Reduces amyloid-beta aggregation.",
    research:"Approved in 50+ countries for: stroke recovery, traumatic brain injury, vascular dementia, Alzheimer's disease. Research: cognitive enhancement, Parkinson's, autism, ADHD, neuroprotection.",
    dosing:"IM injection: 5-10mL daily for 10-20 day cycles. IV infusion: 10-30mL in clinical settings. Cycles typically 2-4x yearly. Requires medical supervision for IV protocols.",
    stacking:"Pairs with Semax for maximum neurological effect. Combines with BPC-157 for neuroprotection. Stack with NAD+ for mitochondrial support. Works with Selank for cognition + mood.",
    sides:"Generally well tolerated. Possible: dizziness, headache, nausea, agitation, insomnia, injection site pain. Rare: allergic reactions. More side effects at higher doses. Contraindicated in epilepsy.",
    cycles:"10-20 day cycles, 2-4 times per year. Clinical protocols use specific cycle lengths. Not typically run continuously.",
    notes:"One of the most clinically validated nootropic compounds available — approved in 50+ countries. IM injections are the standard self-administered route. Large injection volume (5-10mL) requires IM not SubQ. Derived from porcine brain tissue — not suitable for those avoiding animal-derived products."
  },
  "mt2":{
    overview:"Melanotan II is a synthetic analog of α-Melanocyte Stimulating Hormone (α-MSH) that activates melanocortin receptors. Primarily used for skin tanning (UV-free or enhanced tanning), it also produces significant libido enhancement and appetite suppression. A versatile but complex peptide requiring careful dosing.",
    moa:"Non-selective melanocortin receptor agonist. MC1R activation: stimulates melanogenesis (melanin production) for tanning. MC3R/MC4R activation: increases libido and sexual arousal (same mechanism as PT-141). MC4R: suppresses appetite. Activates multiple melanocortin pathways simultaneously.",
    research:"Research: photoprotection/tanning, erectile dysfunction, female sexual dysfunction, appetite suppression, skin cancer prevention (via increased melanin).",
    dosing:"Loading: 250-500mcg SubQ daily for 7-14 days until desired tan develops. Maintenance: 250-500mcg 1-2x weekly. Some researchers use 100mcg daily for slower, more gradual effect. UV exposure enhances tanning response.",
    stacking:"Can combine with PT-141 for targeted libido (though MT-II itself has this effect). Pairs with GHK-Cu for comprehensive skin protocols.",
    sides:"Nausea (very common, especially first doses), facial flushing, darkening of moles/freckles (monitor for changes), fatigue, appetite suppression, spontaneous erections, increased libido, potential for mole changes — dermatological screening recommended.",
    cycles:"Loading: 1-2 weeks daily. Maintenance: ongoing 1-2x weekly. Effect is persistent — melanin production continues. Annual skin check required.",
    notes:"Start very low (100-250mcg) to assess nausea tolerance. Take anti-nausea medication for first several doses. Monitor all moles for changes — darkening of existing moles is expected, but new or changing moles should be evaluated. UV exposure dramatically enhances effect. Not purely cosmetic — melanin provides real photoprotection."
  },
  "mt1":{
    overview:"Melanotan I (Afamelanotide) is a linear analog of α-MSH that selectively activates MC1R for melanogenesis without significant effects on libido or appetite. FDA-approved as Scenesse for erythropoietic protoporphyria (EPP). Provides tanning with a cleaner side effect profile than Melanotan II.",
    moa:"Selective MC1R agonist. Stimulates melanin production (eumelanin specifically) without significant MC3R/MC4R activation. Provides photoprotection through increased melanin. Longer half-life than Melanotan II. More targeted mechanism with fewer off-target effects.",
    research:"FDA-approved: Erythropoietic protoporphyria (Scenesse). Research: photoprotection, skin cancer prevention, vitiligo, polymorphic light eruption.",
    dosing:"Clinical: 16mg implant every 2 months (Scenesse). Research SubQ: 0.5-1mg daily during loading, 0.5mg 2-3x weekly maintenance.",
    stacking:"Can pair with GHK-Cu for skin quality + tanning. Combines with Epitalon for skin + anti-aging. Does not significantly affect libido (unlike MT-II).",
    sides:"Nausea (less than MT-II), headache, flushing, mole darkening. Fewer sexual side effects than MT-II. Same mole monitoring requirements.",
    cycles:"Loading: 1-2 weeks daily. Maintenance: 2-3x weekly. FDA-approved implant provides continuous release.",
    notes:"Cleaner alternative to Melanotan II if tanning without libido effects is desired. FDA approval provides strong safety data. Still requires mole monitoring. Provides genuine UV protection through melanin."
  },
  "hcg":{
    overview:"Human Chorionic Gonadotropin (HCG) is a glycoprotein hormone naturally produced during pregnancy. It mimics Luteinizing Hormone (LH) and is widely used to maintain testicular function, stimulate testosterone production, and support fertility. Essential during testosterone replacement therapy to prevent testicular atrophy.",
    moa:"Binds LH receptors on Leydig cells in testes, stimulating testosterone production and maintaining testicular size. In women, stimulates ovarian function and ovulation. Maintains intratesticular testosterone levels during exogenous testosterone use. Supports spermatogenesis.",
    research:"FDA-approved: female infertility, hypogonadism, cryptorchidism. Research: testosterone support during TRT, fertility preservation, weight loss (controversial), luteal phase support.",
    dosing:"TRT support: 250-500 IU SubQ 2-3x weekly. Fertility: 1000-5000 IU 2-3x weekly (medical supervision). Mono-therapy: 1000-1500 IU 2-3x weekly. Standard reconstitution: 5000-10000 IU vial with BAC water.",
    stacking:"Essential alongside TRT to maintain fertility and testicular function. Pairs with Gonadorelin. Combines with HMG for fertility protocols. Can stack with peptides freely.",
    sides:"Water retention, mood changes, gynecomastia (via estrogen conversion), testicular ache, headache. Can increase estrogen — may need aromatase inhibitor management. Desensitization of Leydig cells at very high doses.",
    cycles:"Continuous use during TRT. Fertility protocols: as directed by reproductive endocrinologist. Do not exceed recommended doses — Leydig cell desensitization is real.",
    notes:"Critical adjunct to TRT for fertility preservation. Do not use as sole testosterone replacement long-term. Monitor estradiol levels — HCG-stimulated testosterone converts to estrogen. Refrigerate after reconstitution. Pharmaceutical-grade preferable."
  },
  "gona":{
    overview:"Gonadorelin is a synthetic analog of natural Gonadotropin-Releasing Hormone (GnRH). It stimulates the pituitary to release both LH and FSH, supporting natural testosterone production and fertility. Used as an alternative to HCG for testicular support during TRT, with a more physiological mechanism of action.",
    moa:"Binds GnRH receptors on anterior pituitary, stimulating pulsatile release of LH and FSH. Maintains the natural HPG (hypothalamic-pituitary-gonadal) axis signaling. More physiological than HCG because it works through the natural pathway rather than directly stimulating testes.",
    research:"FDA-approved: diagnostic tool for pituitary function. Research: TRT adjunct (alternative to HCG), fertility support, hypogonadism treatment, HPG axis maintenance.",
    dosing:"100-200mcg SubQ 2x daily (pulsatile dosing mimics natural GnRH release). Some protocols: 100mcg 2x daily. Must be administered in pulses — continuous administration causes desensitization (downregulation).",
    stacking:"Alternative to HCG during TRT. Can combine with HCG for comprehensive approach. Pairs with HMG for fertility. Works alongside any peptide protocol.",
    sides:"Generally well tolerated. Possible: headache, nausea, injection site reactions, mood changes. Continuous (non-pulsatile) administration causes paradoxical suppression — must dose in pulses.",
    cycles:"Continuous use during TRT (as pulsatile dosing). Follow medical guidance for fertility protocols.",
    notes:"More physiological than HCG but requires 2x daily dosing (inconvenient). Critical: must be pulsatile — continuous infusion causes GnRH receptor downregulation and suppresses hormones (this is how GnRH agonist medications work for prostate cancer). Gaining popularity as HCG alternative."
  },
  "hmg":{
    overview:"Human Menopausal Gonadotropin (HMG) contains both FSH and LH activity, derived from purified urinary gonadotropins. It directly stimulates both spermatogenesis (via FSH) and testosterone production (via LH). The gold standard for male fertility treatment when combined with HCG.",
    moa:"FSH component: stimulates Sertoli cells for spermatogenesis support. LH component: stimulates Leydig cells for testosterone production. Provides both gonadotropins simultaneously, mimicking natural pituitary output. Essential for complete fertility restoration.",
    research:"FDA-approved: female infertility (ovulation induction), male infertility (combined with HCG). Research: fertility restoration post-AAS use, hypogonadotropic hypogonadism.",
    dosing:"Male fertility: 75-150 IU IM or SubQ 3x weekly, combined with HCG 1000-2000 IU 2-3x weekly. Duration: 3-6 months minimum for spermatogenesis restoration. Medical supervision required.",
    stacking:"Always combined with HCG for male fertility. Can add Gonadorelin. Compatible with other peptides.",
    sides:"Injection site pain, mood changes, acne, headache, gynecomastia. In women: ovarian hyperstimulation syndrome (OHSS) — requires monitoring. More expensive than HCG alone.",
    cycles:"3-6 months minimum for fertility restoration. Ongoing as directed by reproductive specialist.",
    notes:"The most effective option for restoring spermatogenesis. FSH component is what HCG alone cannot provide. Requires patience — spermatogenesis takes 72+ days per cycle. Medical supervision essential. Expensive but effective."
  },
  "ss31":{
    overview:"SS-31 (Elamipretide, also known as Bendavia/MTP-131) is a mitochondria-targeted tetrapeptide that concentrates in the inner mitochondrial membrane. It specifically targets and restores mitochondrial function, making it one of the most promising anti-aging and energy-optimizing peptides available.",
    moa:"Selectively concentrates 1000-5000x in mitochondrial inner membrane. Binds cardiolipin, stabilizing electron transport chain complexes. Reduces reactive oxygen species (ROS) production at the source. Restores mitochondrial membrane potential and ATP production. Prevents mitochondrial permeability transition. Not a traditional antioxidant — it prevents ROS formation rather than scavenging.",
    research:"Clinical trials: Barth syndrome, primary mitochondrial myopathy, heart failure, age-related macular degeneration, renal ischemia. Research: aging, neurodegenerative disease, cardiac ischemia, skeletal muscle decline, exercise performance, kidney disease.",
    dosing:"SubQ: 5-40mg daily. Research protocols vary widely. Start at 5mg daily. Clinical trials used up to 40mg. Standard reconstitution per vial instructions.",
    stacking:"Pairs with NAD+ for comprehensive mitochondrial support. Stack with MOTS-c for mitochondrial peptide synergy. Combines with Epitalon for anti-aging. Works with CoQ10 and PQQ supplements.",
    sides:"Generally well tolerated. Possible: injection site reactions, headache, mild GI upset. Limited long-term human safety data from clinical trials. Renal function monitoring recommended.",
    cycles:"8-12 weeks on, 4 weeks off. Some protocols run continuously at lower doses. Clinical trials used various durations.",
    notes:"Unique mechanism — targets mitochondria directly rather than working systemically. The mitochondrial theory of aging makes this particularly relevant for longevity research. Still in clinical trials — emerging data is very promising. One of the most exciting anti-aging peptides in development."
  },
  "motsc":{
    overview:"MOTS-c (Mitochondrial Open Reading Frame of the 12S rRNA Type-C) is a mitochondrial-derived peptide — meaning it's encoded by mitochondrial DNA, not nuclear DNA. It acts as a hormone that regulates metabolic homeostasis, insulin sensitivity, and exercise capacity. Discovered in 2015, it represents a new class of signaling molecules.",
    moa:"Activates AMPK pathway — the master metabolic regulator. Increases glucose uptake independent of insulin. Enhances fatty acid oxidation. Improves mitochondrial biogenesis. Targets the folate-methionine cycle. Mimics some effects of exercise at the cellular level. Unique as a mitochondrial-encoded hormone.",
    research:"Research: metabolic syndrome, type 2 diabetes, obesity, exercise performance, aging, insulin resistance, muscle function in elderly.",
    dosing:"SubQ: 5-10mg 3-5x weekly. Some protocols use 10mg daily for metabolic conditions. Standard reconstitution per vial instructions.",
    stacking:"Pairs with NAD+ and SS-31 for comprehensive mitochondrial optimization. Combines with 5-Amino-1MQ for metabolic enhancement. Works with exercise protocols for amplified benefit.",
    sides:"Limited human safety data. Possible: injection site reactions, mild fatigue initially, GI upset. Research compound — long-term safety profile still being established.",
    cycles:"8-12 weeks on, 4 weeks off. Dosing protocols still being optimized through research.",
    notes:"Represents an entirely new class of signaling molecules — mitochondrial hormones. The fact that mitochondria produce hormones was unknown before 2015. Mimics exercise benefits at the cellular level. Very early-stage research — exciting but limited clinical data. Best combined with actual exercise."
  },
  "vip":{
    overview:"Vasoactive Intestinal Peptide (VIP) is a 28-amino acid neuropeptide with broad physiological effects. It functions as a neurotransmitter, immune modulator, and vasodilator. Gained particular attention for Chronic Inflammatory Response Syndrome (CIRS) and mold illness protocols, where it helps restore normal immune regulation.",
    moa:"Activates VPAC1 and VPAC2 receptors throughout the body. Potent vasodilator — relaxes smooth muscle in blood vessels and airways. Modulates inflammatory cytokines. Regulates circadian rhythm. Supports GI function and pancreatic secretion. In CIRS: normalizes MSH, reduces inflammatory markers (C4a, TGF-β1), restores VEGF levels.",
    research:"Research: CIRS/mold illness (Shoemaker protocol), pulmonary hypertension, inflammatory bowel disease, asthma, neuroprotection, circadian rhythm disorders, erectile dysfunction.",
    dosing:"Nasal spray: 50mcg per nostril 4x daily (CIRS protocol). SubQ: 25-100mcg daily. IV: clinical settings only. Titrate slowly — can cause significant drops in blood pressure.",
    stacking:"Used in CIRS protocols alongside binders and other treatments. Can combine with BPC-157 for GI support. Pairs with KPV for inflammation.",
    sides:"Hypotension (most significant — can be severe), diarrhea, nasal congestion, flushing, headache, tachycardia. Start very low and titrate. Monitor blood pressure closely. Not recommended with blood pressure medications without medical supervision.",
    cycles:"CIRS protocols: months of continuous use per Shoemaker protocol. Other uses: 4-8 weeks. Always under medical guidance.",
    notes:"Critical for CIRS/mold illness protocols but requires medical supervision due to blood pressure effects. Nasal spray is the standard self-administered route. Must be used as part of comprehensive CIRS treatment — not standalone. Store refrigerated — relatively unstable peptide."
  },
  "glut":{
    overview:"Glutathione is the body's master antioxidant — a tripeptide (glutamate-cysteine-glycine) present in every cell. It plays a critical role in detoxification, immune function, and protection against oxidative stress. Levels decline with age, illness, and toxic exposure. Injectable glutathione bypasses the poor oral bioavailability of this essential molecule.",
    moa:"Direct free radical scavenging and neutralization. Conjugates toxins and heavy metals for excretion (Phase II detoxification). Recycles other antioxidants (Vitamin C, E). Supports T-cell function and immune response. Maintains cellular redox balance. Essential cofactor for glutathione peroxidase enzymes.",
    research:"Research: detoxification, liver support, skin lightening (melanin reduction), neurodegenerative disease, HIV/AIDS support, chronic fatigue, autoimmune conditions, heavy metal chelation support, chemical sensitivity.",
    dosing:"IV push: 600-2000mg 1-3x weekly (clinical setting). SubQ: 200mg daily. IM: 200-600mg 2-3x weekly. Oral/liposomal: 500-1000mg daily (liposomal form has better bioavailability). Nebulized: for respiratory support.",
    stacking:"Pairs with NAC (N-acetyl cysteine — precursor) for sustained levels. Combines with Vitamin C for antioxidant synergy. Stack with NAD+ for cellular optimization. Works alongside any detoxification protocol.",
    sides:"IV: temporary drop in blood pressure, cramping, flushing. SubQ/IM: injection site pain. Oral: generally well tolerated. Skin lightening effect may be unwanted. Rarely: zinc depletion with very high chronic doses.",
    cycles:"Can be used continuously. IV protocols: weekly or bi-weekly. SubQ/IM: daily or several times weekly. Oral/liposomal: daily continuous.",
    notes:"Injectable forms bypass poor oral bioavailability. Liposomal oral forms are the next best option. IV push is the gold standard for acute needs. The skin lightening effect is well-documented — used extensively in Asian beauty culture. NAC supplementation supports the body's own glutathione production."
  },
  "cardio":{
    overview:"Cardiogen is a bioregulator tetrapeptide (Ala-Glu-Asp-Arg) that specifically targets cardiovascular tissue. Developed by the St. Petersburg Institute of Bioregulation and Gerontology as part of the Khavinson bioregulator peptide research program. It supports cardiac cell regeneration and cardiovascular health maintenance.",
    moa:"Activates gene expression specific to cardiac tissue regeneration. Supports cardiomyocyte renewal and function. Modulates cardiovascular-related protein synthesis. Works through epigenetic mechanisms to restore youthful gene expression patterns in heart tissue.",
    research:"Russian research: cardiovascular aging, post-MI recovery support, chronic heart failure support, atherosclerosis, cardiac rehabilitation. Part of the Khavinson bioregulator peptide series with 40+ years of research.",
    dosing:"Oral capsule: 10-20mg daily for 10-30 day cycles. SubQ: 10mcg daily for 10-20 day cycles. Typically 2-4 cycles per year. Low-dose, short-cycle protocol is standard for bioregulators.",
    stacking:"Pairs with other bioregulators: Thymalin (thymus), Epithalon (pineal), Testagen (testicular). Combines with NAD+ and CoQ10 for cardiac support. Stack with SS-31 for mitochondrial cardiac optimization.",
    sides:"Very well tolerated. Minimal side effects reported in Russian studies. Possible: mild GI discomfort with oral form.",
    cycles:"10-30 day cycles, 2-4 times per year. Bioregulators use short, periodic cycles rather than continuous administration. Effects persist between cycles.",
    notes:"Part of the Khavinson bioregulator system — these are tissue-specific peptides that regulate gene expression. Short cycles with long-lasting effects is the hallmark of bioregulator therapy. Limited Western clinical data but extensive Russian research spanning decades."
  },
  "carta":{
    overview:"Cartalax is a bioregulator tripeptide (Ala-Glu-Asp) targeting cartilage tissue and the musculoskeletal system. Part of the Khavinson bioregulator series. Supports cartilage regeneration, joint health, and connective tissue maintenance.",
    moa:"Epigenetic regulation of cartilage-specific gene expression. Supports chondrocyte function and cartilage matrix production. Modulates collagen synthesis in cartilage tissue. May slow age-related cartilage degeneration.",
    research:"Russian research: osteoarthritis, joint degeneration, cartilage repair, connective tissue aging, musculoskeletal health maintenance.",
    dosing:"Oral: 10-20mg daily for 10-30 day cycles. SubQ: 10mcg daily for 10-20 days. 2-4 cycles per year.",
    stacking:"Pairs with BPC-157 and TB-500 for comprehensive joint healing. Combines with other bioregulators (Cardiogen, Testagen). Works with GHK-Cu for connective tissue.",
    sides:"Very well tolerated. Minimal side effects reported.",
    cycles:"10-30 day cycles, 2-4 times per year. Standard bioregulator cycling.",
    notes:"Bioregulator peptides work on gene regulation — effects build over multiple cycles and persist between them. Best for preventive/maintenance protocols rather than acute injury treatment."
  },
  "testa":{
    overview:"Testagen is a bioregulator tetrapeptide targeting testicular tissue function. Part of the Khavinson bioregulator series. Supports male reproductive health, testosterone production optimization, and testicular tissue maintenance.",
    moa:"Epigenetic regulation of testicular gene expression. Supports Leydig cell function for testosterone production. Modulates testicular tissue maintenance and spermatogenesis support. Works through peptide bioregulation rather than direct hormonal stimulation.",
    research:"Russian research: age-related testosterone decline, testicular function support, male reproductive health, complementary to hormone optimization protocols.",
    dosing:"Oral: 10-20mg daily for 10-30 day cycles. SubQ: 10mcg daily for 10-20 days. 2-4 cycles per year.",
    stacking:"Pairs with other bioregulators (Cardiogen, Epitalon, Thymalin). Can complement HCG or Gonadorelin protocols. Works alongside TRT as adjunctive support.",
    sides:"Very well tolerated. Minimal side effects. Does not directly alter hormone levels like HCG.",
    cycles:"10-30 day cycles, 2-4 times per year.",
    notes:"Supportive rather than therapeutic — not a replacement for TRT or HCG. Works on gene regulation level to maintain healthy testicular tissue. Best as part of a comprehensive bioregulator cycling program."
  },
  "prosta":{
    overview:"Prostamax is a bioregulator peptide targeting prostate tissue health. Part of the Khavinson bioregulator series. Supports prostate cell function, gland health maintenance, and may help with age-related prostate changes.",
    moa:"Epigenetic regulation of prostate-specific gene expression. Supports normal prostate cell turnover. Modulates inflammatory processes in prostate tissue. Maintains glandular function.",
    research:"Russian research: benign prostatic hyperplasia (BPH), prostatitis, prostate health maintenance, age-related prostate changes.",
    dosing:"Oral: 10-20mg daily for 10-30 day cycles. SubQ: 10mcg daily for 10-20 days. 2-4 cycles per year.",
    stacking:"Pairs with other bioregulators. Combines with KPV for anti-inflammatory support. Works with Testagen for comprehensive male health.",
    sides:"Very well tolerated. Minimal side effects reported.",
    cycles:"10-30 day cycles, 2-4 times per year.",
    notes:"Preventive/maintenance approach to prostate health. Not a replacement for medical treatment of prostate conditions. PSA monitoring recommended alongside use. Part of comprehensive bioregulator cycling."
  },
  "dsip":{
    overview:"Delta Sleep-Inducing Peptide (DSIP) is a naturally occurring neuropeptide that modulates sleep architecture. It specifically enhances delta wave (deep) sleep — the most restorative phase of the sleep cycle. Also shows stress-protective, analgesic, and neuroendocrine regulatory properties.",
    moa:"Modulates sleep architecture by enhancing delta wave slow-wave sleep. Reduces cortisol and normalizes stress response. Analgesic properties through endorphin system modulation. Normalizes disturbed circadian rhythms. May enhance GH release during deep sleep. Modulates GABA and glutamate balance.",
    research:"Research: insomnia, disturbed sleep architecture, stress-related sleep disorders, chronic pain, opioid withdrawal support, circadian rhythm disorders, cortisol regulation.",
    dosing:"SubQ: 100-300mcg 30-60 minutes before bed. Some protocols use 100mcg nasal. Start low — some individuals are very sensitive. Can use nightly or as-needed.",
    stacking:"Pairs with Selank for anxiety + sleep. Combines with CJC/Ipa pre-bed for enhanced GH during sleep. Works with Pinealon for sleep architecture. Complementary to Epitalon for circadian regulation.",
    sides:"Possible: morning grogginess (dose-dependent), vivid dreams, mild headache. Rarely: paradoxical insomnia at higher doses. Start low and titrate. Not a sedative — works on sleep architecture rather than knocking you out.",
    cycles:"Can be used nightly or as-needed. Typical cycle: 4-8 weeks on, 2-4 weeks off to assess baseline sleep quality. Some researchers use continuously.",
    notes:"Not a sleeping pill — it improves sleep quality rather than forcing sedation. Effects on delta wave sleep are the most valuable aspect. May take several days to notice effects. Pairs well with sleep hygiene practices. Morning grogginess means you may need to reduce dose."
  },
  "hgh":{
    overview:"Human Growth Hormone (HGH/Somatropin) is the actual 191-amino acid growth hormone molecule, identical to what the pituitary gland produces. Unlike GH secretagogues (CJC/Ipa, etc.) that stimulate the body's own GH production, exogenous HGH directly provides the hormone. Pharmaceutical-grade HGH is one of the most well-studied performance compounds.",
    moa:"Direct GH receptor activation throughout the body. Stimulates hepatic IGF-1 production. Promotes lipolysis, protein synthesis, and cell growth. Enhances bone density and cartilage growth. Improves sleep quality. Accelerates wound healing. Effects are broad and systemic across virtually every tissue type.",
    research:"FDA-approved: GH deficiency in children and adults, Turner syndrome, chronic kidney disease, HIV wasting, short bowel syndrome. Research: anti-aging, body composition, recovery, injury healing.",
    dosing:"Anti-aging/performance: 1-4 IU daily SubQ. Body composition: 2-4 IU daily. Recovery: 4-6 IU daily. Therapeutic: 0.5-1 IU daily. Split dosing (AM + post-workout or pre-bed) is common. Pharmaceutical-grade preferred.",
    stacking:"Can be combined with any peptide. Common additions: insulin (advanced — dangerous if misused), IGF-1, BPC-157/TB-500 for recovery, thyroid supplementation (T3/T4) as GH can suppress thyroid.",
    sides:"Water retention, joint pain, carpal tunnel syndrome, insulin resistance, potential tumor growth acceleration, acromegaly features at high doses (brow, jaw, hands), thyroid suppression. More side effects than GH secretagogues because levels are supraphysiological and non-pulsatile.",
    cycles:"3-6 months minimum for body composition effects. Anti-aging: continuous low-dose. Performance: 4-6 month cycles. Requires bloodwork monitoring (IGF-1, fasting glucose, thyroid).",
    notes:"GH secretagogues (CJC/Ipa, Tesa/Ipa) are preferred by many researchers because they maintain pulsatile release and feedback loops. Exogenous HGH suppresses natural production. Pharmaceutical-grade is essential — generics/underground vary in quality. Expensive. Requires careful medical supervision."
  },
  "pin":{
    overview:"Pinealon is a bioregulator tripeptide (Glu-Asp-Arg) targeting the pineal gland and central nervous system. Part of the Khavinson bioregulator series. Supports pineal function, melatonin regulation, neuroprotection, and cognitive function.",
    moa:"Epigenetic regulation of pineal gland gene expression. Supports melatonin synthesis and circadian rhythm regulation. Neuroprotective effects through antioxidant gene upregulation. Modulates neurotransmitter systems for cognitive support.",
    research:"Russian research: circadian rhythm disorders, cognitive decline, neuroprotection, sleep quality, aging-related pineal calcification.",
    dosing:"Oral: 10-20mg daily for 10-30 day cycles. SubQ: 10mcg daily for 10-20 days. 2-4 cycles per year.",
    stacking:"Pairs with Epitalon (both target pineal function). Combines with DSIP for sleep protocols. Works with other bioregulators.",
    sides:"Very well tolerated. Possible: drowsiness, vivid dreams.",
    cycles:"10-30 day cycles, 2-4 times per year.",
    notes:"Complementary to Epitalon for pineal gland support. Epitalon targets telomerase + pineal; Pinealon specifically supports pineal bioregulation. Best used as part of a comprehensive bioregulator program."
  },
  "kiss":{
    overview:"Kisspeptin (Kisspeptin-10) is a neuropeptide that plays a central role in reproductive hormone regulation. It activates GnRH neurons, stimulating the release of LH and FSH from the pituitary. Critical for puberty onset and maintaining reproductive function. Emerging research tool for fertility and hormonal optimization.",
    moa:"Activates Kiss1R (GPR54) receptors on GnRH neurons in the hypothalamus. Stimulates pulsatile GnRH release, which triggers LH and FSH secretion. Master regulator of the reproductive axis. Also influences libido through central mechanisms. Acute bolus stimulates LH pulse; continuous administration can suppress.",
    research:"Research: female fertility (ovulation trigger alternative to HCG), male hypogonadism assessment, IVF protocols, libido enhancement, reproductive endocrinology research.",
    dosing:"SubQ: 1-10nmol/kg as diagnostic bolus. Research fertility: 6.4nmol/kg IV bolus. As LH stimulant: 1mcg/kg SubQ. Dosing protocols still being refined through clinical research.",
    stacking:"Pairs with Gonadorelin for HPG axis stimulation. Combines with HCG for fertility protocols. Can add to hormonal optimization stacks.",
    sides:"Generally well tolerated. Possible: flushing, headache, nausea, abdominal discomfort. Continuous administration paradoxically suppresses reproductive hormones.",
    cycles:"Pulsatile administration required. Research protocols vary. Not typically used continuously.",
    notes:"Critical distinction: pulsatile Kisspeptin stimulates reproductive hormones; continuous Kisspeptin suppresses them. Emerging fertility tool — may eventually replace HCG trigger in IVF. Still primarily a research compound with limited standardized protocols."
  },
  "foxo4":{
    overview:"FOXO4-DRI is a cell-penetrating peptide that selectively induces apoptosis (programmed cell death) in senescent cells — 'zombie cells' that accumulate with age and drive inflammation. It is one of the most targeted senolytic agents available, representing cutting-edge longevity research.",
    moa:"Disrupts the FOXO4-p53 interaction that keeps senescent cells alive. Senescent cells rely on FOXO4 binding to p53 in the nucleus to avoid apoptosis. FOXO4-DRI (D-Retro-Inverso peptide) competes with endogenous FOXO4, freeing p53 to trigger apoptotic pathways. Selectively targets senescent cells while leaving healthy cells unaffected.",
    research:"Research: cellular senescence clearance, aging reversal, age-related tissue dysfunction, inflammation reduction, organ rejuvenation. Mouse studies showed restored fitness, fur density, and renal function.",
    dosing:"Research protocols: 5mg/kg in mouse studies. Human-equivalent dosing still being established. Typically: short courses with extended breaks to allow senescent cell clearance. Very expensive compound.",
    stacking:"Pairs with other senolytics (Dasatinib + Quercetin for comprehensive approach). Combines with Epitalon and NAD+ for anti-aging. Stack with BPC-157/TB-500 for tissue repair post-senolytic clearance.",
    sides:"Limited human safety data. Theoretical concerns: temporary inflammation as senescent cells die (senescence-associated secretory phenotype release), potential effects on wound healing, immune surveillance concerns. Monitor inflammatory markers.",
    cycles:"Short cycles (3-5 days) with long breaks (2-4 weeks minimum) to allow clearance. Frequency: 1-4 cycles per year. This is not a continuous-use compound.",
    notes:"Cutting-edge senolytic — among the most exciting longevity compounds in research. Very limited human data. Extremely expensive. D-Retro-Inverso modification makes it protease-resistant. Short cycle/long break approach is essential. Combined with tissue-repair peptides post-cycle may optimize results."
  },
  "snap8":{
    overview:"Snap-8 (Acetyl Octapeptide-3) is a cosmetic peptide that reduces facial wrinkles by mimicking the mechanism of botulinum toxin (Botox) — but as a topical application without injections. It inhibits SNARE complex formation, reducing neurotransmitter release at the neuromuscular junction in skin.",
    moa:"Inhibits SNARE complex assembly by competing with SNAP-25 protein. Reduces acetylcholine release at neuromuscular junctions in facial muscles. Decreases muscle contraction intensity, smoothing expression lines. Topical mechanism — no systemic effects. More potent evolution of Argireline (Acetyl Hexapeptide-3).",
    research:"Cosmetic research: wrinkle reduction (crow's feet, forehead lines, frown lines), fine line prevention, non-invasive anti-aging, Botox alternative.",
    dosing:"Topical: 3-10% concentration in serum/cream. Apply to clean skin 1-2x daily. Effects cumulative over 2-4 weeks. Can combine with microneedling for enhanced penetration.",
    stacking:"Combine with GHK-Cu serum for collagen + wrinkle reduction. Pairs with topical KPV for inflammation. Layer with hyaluronic acid for hydration. Works with GLOW/KLOW injectable blends for inside-out approach.",
    sides:"Very well tolerated topically. Rare: mild skin irritation, redness. No systemic effects. Patch test recommended for sensitive skin.",
    cycles:"Continuous topical use. Effects diminish when discontinued. Combine with other anti-aging approaches for sustained results.",
    notes:"Topical-only peptide — not injectable. Gentler alternative to Botox but less dramatic results. Effects take weeks to develop vs. Botox days. Can be combined with professional treatments. Available in many cosmetic formulations."
  },
  "sema":{
    overview:"Semaglutide is a GLP-1 receptor agonist that has revolutionized weight management and diabetes treatment. FDA-approved as Ozempic (diabetes) and Wegovy (weight loss). Mimics the natural GLP-1 hormone to regulate blood sugar, slow gastric emptying, and reduce appetite through central nervous system effects.",
    moa:"Binds and activates GLP-1 receptors throughout the body. Pancreatic effects: stimulates glucose-dependent insulin release, suppresses glucagon. GI effects: delays gastric emptying, increases satiety. CNS effects: activates satiety centers in hypothalamus, reduces food cravings and 'food noise'. Long half-life (~7 days) allows weekly dosing.",
    research:"FDA-approved: Type 2 diabetes, chronic weight management. Research: cardiovascular risk reduction, NAFLD, addiction (alcohol, smoking), Alzheimer's prevention, PCOS, metabolic syndrome.",
    dosing:"Start 0.25mg weekly x 4 weeks. Titrate: 0.5mg x 4 weeks, 1mg x 4 weeks, 1.7mg, then 2.4mg maintenance. Slow titration critical to minimize GI side effects. Subcutaneous injection once weekly.",
    stacking:"Pairs with Tesamorelin for body composition. Combines with 5-Amino-1MQ for metabolic enhancement. Stack with BPC-157 to mitigate GI side effects. Pair with GH peptides to preserve lean mass during fat loss.",
    sides:"Common: nausea, vomiting, diarrhea, constipation, decreased appetite, fatigue. Less common: pancreatitis, gallbladder issues, hypoglycemia (with insulin). Boxed warning: thyroid C-cell tumors in rodents.",
    cycles:"Long-term use (1-2+ years) for weight management. Taper slowly if discontinuing. Rebound hunger expected when stopping.",
    notes:"Critical: slow titration prevents severe GI effects. Maintain adequate protein (1g/lb lean mass) to preserve muscle. Hydration essential."
  },
  "reta":{
    overview:"Retatrutide is a triple agonist peptide targeting GLP-1, GIP, and glucagon receptors simultaneously — the most advanced evolution in the incretin class. Clinical trials showed up to 24% body weight reduction at 48 weeks, surpassing all existing GLP-1 agents.",
    moa:"Triple receptor agonism: GLP-1 (insulin release, satiety), GIP (fat utilization, insulin sensitivity, reduced GI sides), Glucagon (energy expenditure, lipolysis, hepatic fat reduction). Combined effect produces maximum fat loss with enhanced metabolic benefits beyond dual agonists.",
    research:"Clinical trials for obesity, T2DM, NAFLD, cardiovascular risk. Expected FDA approval timeline 2026-2027.",
    dosing:"Titrate from 2mg weekly, increasing every 4 weeks: 4mg, 8mg, 12mg maintenance. Subcutaneous injection weekly.",
    stacking:"Generally standalone due to potency. BPC-157 helps GI side effects. Pair with GH peptides for body composition.",
    sides:"Similar to Semaglutide but potentially more intense: severe nausea, vomiting, diarrhea, fatigue, muscle loss concern, elevated heart rate. Very slow titration essential.",
    cycles:"Long-term use expected. Still investigational.",
    notes:"Most potent GLP-1 class peptide. Start very low. Protein intake critical. Monitor lean mass."
  },
  "epit":{
    overview:"Epitalon (Epithalon) is a synthetic tetrapeptide (Ala-Glu-Asp-Gly) based on pineal gland research by Vladimir Khavinson. Notable for telomerase activation, with studies suggesting significant anti-aging and longevity effects including 24-28% lifespan extension in research models.",
    moa:"Activates telomerase enzyme to extend telomeres. Normalizes pineal gland function and melatonin production. Modulates neuroendocrine system, enhances circadian rhythm, and upregulates antioxidant defenses.",
    research:"40+ years of Russian research: longevity extension, cancer prevention, neurodegenerative disease, diabetes, cataracts, ovarian function, sleep quality.",
    dosing:"Short cycle: 10mg daily for 10-20 days. Extended: 5mg daily for 30 days. Typically 1-2 cycles per year. Evening SubQ administration preferred.",
    stacking:"Pairs with GHK-Cu for anti-aging. Stack with NAD+ for cellular longevity. Combines with bioregulator peptides.",
    sides:"Very well tolerated. Possible: vivid dreams, mild drowsiness, mood elevation. No serious adverse events in long-term studies.",
    cycles:"10-20 day course once or twice yearly. Not run continuously.",
    notes:"Most researched telomerase activator. Evening dosing for pineal/circadian effects. Results accumulate over multiple annual cycles."
  },
  "pnc27":{
    overview:"PNC-27 is an anti-neoplastic peptide that selectively targets and disrupts cancer cell membranes by binding to the HDM2 protein, which is overexpressed on the surface of malignant cells. It creates pores in cancer cell membranes, leading to cell death while leaving normal cells unharmed.",
    moa:"Binds specifically to HDM2 (human double minute 2) protein on cancer cell surfaces. HDM2 is overexpressed in many cancers but minimally present on normal cells. Binding triggers membrane pore formation, causing necrosis of cancer cells. Does not affect cells without surface HDM2 expression.",
    research:"Research into selective cancer cell destruction, tumor reduction, leukemia, lymphoma, pancreatic cancer, melanoma. Studied as adjunct to conventional treatments.",
    dosing:"Research-dependent dosing. Typically 1-3mg SubQ daily near tumor sites or systemically. Protocols vary significantly based on application.",
    stacking:"Often paired with Thymosin Alpha-1 for immune support during cancer protocols. BPC-157 for tissue healing. NAD+ for cellular energy support.",
    sides:"Limited human data. Possible: injection site reactions, mild flu-like symptoms, localized inflammation near tumor sites (potentially therapeutic). Theoretical autoimmune activation.",
    cycles:"Extended research protocols. Duration depends on application and response monitoring.",
    notes:"Highly specialized research compound. Requires professional guidance. Limited but promising research data. Selectivity for cancer cells vs normal cells is the key advantage."
  },
  "mgf":{
    overview:"MGF (Mechano Growth Factor) is a splice variant of IGF-1 that is produced in response to mechanical stress on muscle tissue. It plays a crucial role in muscle repair and hypertrophy by activating satellite cells (muscle stem cells). MGF has a very short half-life, making it ideal for localized post-workout administration.",
    moa:"Activates muscle satellite cells, triggering proliferation and differentiation into new muscle fibers. Unlike IGF-1 which promotes differentiation, MGF specifically drives the proliferation phase. Also enhances nitrogen retention and protein synthesis locally. Very short half-life (minutes) limits systemic effects.",
    research:"Research into: muscle hypertrophy, injury recovery, sarcopenia (age-related muscle loss), cardiac muscle repair, bone healing, neuroprotection after injury.",
    dosing:"200-400mcg injected intramuscularly into target muscle immediately post-workout. Bilateral injection for symmetrical development. Due to very short half-life, timing is critical.",
    stacking:"Often combined with PEG-MGF (longer acting). Stack with IGF-1 LR3 for comprehensive growth. Pairs with GH secretagogues (CJC/Ipa). Combine with BPC-157/TB-500 for injury protocols.",
    sides:"Possible: injection site pain/swelling, hypoglycemia (IGF pathway), localized inflammation. Risk of disproportionate growth if injection sites are inconsistent.",
    cycles:"Typically used 4-6 weeks. Post-workout only (training days). Cycle off for 2-4 weeks.",
    notes:"Must inject immediately post-workout for maximum satellite cell activation. Very short half-life means systemic effects are minimal. Site-specific injection required. PEG-MGF is the longer-acting alternative."
  },
  "pegmgf":{
    overview:"PEG-MGF (PEGylated Mechano Growth Factor) is a modified version of MGF with polyethylene glycol attached to extend its half-life from minutes to hours. This allows systemic distribution and sustained satellite cell activation rather than purely localized effects.",
    moa:"Same satellite cell activation as MGF but with extended duration due to PEGylation. Circulates systemically, activating satellite cells throughout the body. Promotes muscle stem cell proliferation, protein synthesis, and nitrogen retention over a longer period than standard MGF.",
    research:"Muscle growth and repair, systemic recovery, sarcopenia, body-wide tissue regeneration. Preferred over MGF when systemic effects are desired.",
    dosing:"200mcg SubQ or IM 2-3x weekly. Can be injected any time (not workout-dependent like MGF). Some protocols use 100mcg daily.",
    stacking:"Complements standard MGF (use MGF post-workout, PEG-MGF on rest days). Stack with GH secretagogues. Pairs with BPC-157/TB-500 for recovery.",
    sides:"Similar to MGF: injection site reactions, potential hypoglycemia, water retention. PEGylation generally well tolerated.",
    cycles:"4-8 weeks on, 4 weeks off. Can be used on non-training days to complement MGF.",
    notes:"Does not need to be timed with workouts. Systemic vs localized effect is the key difference from MGF. Store refrigerated post-reconstitution."
  },
  "cagri":{
    overview:"Cagrilintide is a long-acting amylin analog being developed in combination with Semaglutide (CagriSema) for enhanced weight loss. Amylin is a pancreatic hormone co-secreted with insulin that promotes satiety, slows gastric emptying, and suppresses glucagon through a different pathway than GLP-1.",
    moa:"Activates amylin receptors (calcitonin receptor + RAMP complexes) in the brain. Reduces appetite through area postrema and hypothalamic signaling. Slows gastric emptying, suppresses post-meal glucagon, and has complementary mechanism to GLP-1 agonists. The dual pathway (amylin + GLP-1) produces greater weight loss than either alone.",
    research:"Clinical trials for obesity (CagriSema combination). Phase 3 trials showing superior weight loss vs Semaglutide alone. Research into T2DM, metabolic syndrome.",
    dosing:"In CagriSema trials: Cagrilintide 2.4mg + Semaglutide 2.4mg weekly. As standalone: 1-4.5mg weekly SubQ. Titrate gradually.",
    stacking:"Primarily studied with Semaglutide (CagriSema). May pair with GH peptides for lean mass preservation.",
    sides:"Similar to GLP-1 agents: nausea, vomiting, diarrhea, injection site reactions. May have additive GI effects when combined with Semaglutide.",
    cycles:"Long-term use expected, similar to Semaglutide protocols.",
    notes:"CagriSema combination represents the next evolution beyond Semaglutide alone. Dual mechanism targets different satiety pathways. Still in clinical trials."
  },
  "5ainj":{
    overview:"5-Amino-1MQ Injectable is the subcutaneous/intramuscular form of the NNMT inhibitor. Injectable administration provides near-100% bioavailability compared to oral forms, making it the most potent delivery method for this metabolic enhancement compound.",
    moa:"Same NNMT inhibition as oral form: blocks nicotinamide N-methyltransferase to increase cellular SAM and NAD+ levels, restore metabolic flexibility, enhance thermogenesis, and reduce adipose tissue inflammation. Injectable form bypasses first-pass metabolism for maximum potency.",
    research:"Same applications as oral: obesity, metabolic syndrome, insulin resistance, NAFLD, mitochondrial dysfunction. Injectable form used when maximum bioavailability is needed.",
    dosing:"25-50mg SubQ daily. Lower dose than oral due to higher bioavailability. Cycle 8-12 weeks on, 4 weeks off.",
    stacking:"Same as oral 5-Amino-1MQ. Excellent with GLP-1 agents, NAD+, GH secretagogues.",
    sides:"Injection site pain/irritation, mild GI upset, headache. Generally well tolerated.",
    cycles:"8-12 weeks on, 4 weeks off.",
    notes:"Most bioavailable form. Use when oral form isn't producing sufficient results. Can be more cost-effective at lower doses."
  },
  "5aoral":{
    overview:"5-Amino-1MQ Oral Capsule is the most convenient form of this NNMT inhibitor. Oral bioavailability is moderate (~30-50%) but sufficient for most research applications. Popular due to ease of administration — no injection required.",
    moa:"Same NNMT inhibition mechanism. Oral absorption through GI tract with partial first-pass metabolism reducing bioavailability compared to injectable form.",
    research:"Same metabolic applications. Oral form is most commonly used in research settings due to convenience.",
    dosing:"50-150mg daily in capsule form. Can split AM/PM. Take with or without food. Cycle 8-12 weeks.",
    stacking:"Pairs with all metabolic peptides. Excellent convenience addition to injectable stacks.",
    sides:"Mild GI upset, headache first week, rare sleep disturbances.",
    cycles:"8-12 weeks on, 4 weeks off.",
    notes:"Most convenient form. Higher dose needed vs injectable to compensate for lower bioavailability. Track body composition not just weight."
  },
  "5alipo":{
    overview:"5-Amino-1MQ Lipalized Powder is a specialized formulation using lipid encapsulation to enhance oral bioavailability beyond standard capsules. The lipid matrix protects the compound through the GI tract and enhances absorption, bridging the gap between oral and injectable forms.",
    moa:"Same NNMT inhibition. Lipid encapsulation improves absorption through lymphatic pathway, partially bypassing first-pass liver metabolism. Estimated 50-70% bioavailability vs 30-50% for standard oral.",
    research:"Same metabolic applications with improved oral delivery.",
    dosing:"50-100mg daily (lower than standard oral due to enhanced absorption). Mix with liquid or take sublingually.",
    stacking:"Same as other 5-Amino forms.",
    sides:"Similar to oral form. Mild GI effects, lipid taste.",
    cycles:"8-12 weeks on, 4 weeks off.",
    notes:"Good middle ground between oral capsule convenience and injectable potency. Cost may be higher than standard capsules."
  },
  "5anasal":{
    overview:"5-Amino-1MQ Nasal Spray delivers the NNMT inhibitor through the nasal mucosa for rapid absorption and good bioavailability. Nasal delivery avoids GI degradation and first-pass metabolism, providing a needle-free alternative with better absorption than oral.",
    moa:"Same NNMT inhibition. Nasal mucosa absorption provides rapid onset and estimated 60-80% bioavailability. Direct mucosal absorption into bloodstream.",
    research:"Same metabolic applications. Nasal form offers convenience with good bioavailability.",
    dosing:"1-2 sprays per nostril, 1-2x daily. Dose varies by spray concentration.",
    stacking:"Same as other forms. Easy to add to any protocol without additional injections.",
    sides:"Nasal irritation, sneezing, mild burning sensation. Rare: nosebleeds with prolonged use.",
    cycles:"8-12 weeks on, 4 weeks off.",
    notes:"Good bioavailability without needles. Avoid blowing nose for 10 min after administration. May not be suitable for those with chronic nasal conditions."
  },
  "lipoc":{
    overview:"Lipo-C (Lipotropic Complex) is a combination injection containing Methionine, Inositol, Choline (MIC), and often B12 and L-Carnitine. These compounds support fat metabolism, liver function, and energy production. Popular in weight management clinics as an adjunct to diet and exercise.",
    moa:"Methionine: essential amino acid supporting liver detoxification and fat processing. Inositol: B-vitamin family member that assists fat transport and metabolism. Choline: essential nutrient for liver function and fat emulsification. Together they enhance hepatic fat processing, support bile production, and improve lipid metabolism.",
    research:"Weight management support, fatty liver disease, liver detoxification, energy enhancement, cholesterol metabolism, methylation support.",
    dosing:"1mL IM injection 1-3x weekly. Pre-mixed solutions. Often administered in clinical settings.",
    stacking:"Pairs with GLP-1 agents for comprehensive weight loss. Combines with L-Carnitine for fat oxidation. Stack with B12 for energy. Works with any fat loss protocol.",
    sides:"Generally very well tolerated. Possible: injection site soreness, mild GI upset, urine odor changes, rare allergic reactions.",
    cycles:"Can be used continuously during weight management programs. No established cycling requirement.",
    notes:"Supportive compound — not a primary fat loss agent. Best combined with caloric deficit, exercise, and other fat loss strategies. Pre-mixed solutions have limited shelf life."
  },
  "lcar":{
    overview:"L-Carnitine is an amino acid derivative critical for transporting long-chain fatty acids into mitochondria for beta-oxidation (fat burning). Injectable L-Carnitine bypasses oral bioavailability limitations (~15-20% oral) for dramatically improved uptake.",
    moa:"Shuttles long-chain fatty acids across the inner mitochondrial membrane via the carnitine palmitoyltransferase (CPT) system. Without carnitine, fatty acids cannot enter mitochondria for energy production. Also supports cardiac function, exercise performance, and recovery.",
    research:"Fat metabolism enhancement, exercise performance, cardiac health, male fertility (improves sperm motility), peripheral neuropathy, cognitive function, chronic fatigue.",
    dosing:"Injectable: 500mg-2g IM or SubQ daily or 3-5x weekly. Oral: 1-3g daily (much lower bioavailability). Often included in Lipo-C blends.",
    stacking:"Excellent with GLP-1 agents, Lipo-C blends, 5-Amino-1MQ. Pairs with GH secretagogues for body composition. Add to any fat loss stack.",
    sides:"Injectable: injection site pain, fishy body odor at high doses, GI upset (oral). Rare: seizures in susceptible individuals, thyroid interference at very high doses.",
    cycles:"Can be used continuously. No tolerance development. Cycle off periodically for assessment.",
    notes:"Injectable form dramatically superior to oral for bioavailability. Administer before fasted cardio for maximum fat oxidation effect. Naturally found in red meat — vegetarians often deficient."
  },
  "lemon":{
    overview:"Lemon Bottle is a lipolytic solution containing Riboflavin (Vitamin B2), Lecithin, and Bromelain designed for localized fat dissolution via subcutaneous injection. It targets adipocytes (fat cells) directly for non-surgical spot reduction of stubborn fat deposits.",
    moa:"Riboflavin accelerates fat cell metabolism. Lecithin (phosphatidylcholine) disrupts fat cell membranes, releasing stored triglycerides. Bromelain (pineapple enzyme) provides anti-inflammatory effects and aids in breaking down released fat. Combined effect: targeted adipocyte destruction and fat release for metabolic processing.",
    research:"Non-surgical fat reduction, double chin reduction, love handles, abdominal fat pockets, arm fat. Alternative to deoxycholic acid (Kybella) injections.",
    dosing:"1-5mL per treatment area. Injected SubQ directly into fat deposits. Treatments spaced 2-4 weeks apart. Typically 3-6 sessions per area.",
    stacking:"Can combine with GLP-1 agents for systemic + localized fat loss. Pair with L-Carnitine for enhanced fat metabolism. Works alongside any weight loss protocol.",
    sides:"Common: swelling, redness, bruising, tenderness at injection site (expected and temporary). Pain during injection. Rare: skin irregularities, nodules, infection.",
    cycles:"Series of 3-6 treatments per area, 2-4 weeks apart. Maintenance treatments as needed.",
    notes:"Spot reduction compound — does not replace diet and exercise for overall weight loss. Results visible 2-4 weeks post-treatment. Avoid treated areas for 24-48 hours. Stay hydrated to help flush released fat."
  },
  "insulin":{
    overview:"Insulin is a peptide hormone naturally produced by pancreatic beta cells, essential for glucose metabolism. In research contexts, various insulin analogs (rapid, short, intermediate, long-acting) are studied for metabolic regulation, nutrient partitioning, and muscle growth applications.",
    moa:"Binds insulin receptors on cell surfaces, triggering GLUT4 transporter translocation to cell membranes. This allows glucose uptake into muscle, liver, and fat cells. Also stimulates protein synthesis, glycogen storage, and lipogenesis. Suppresses gluconeogenesis and lipolysis.",
    research:"Diabetes management (primary use), nutrient partitioning, muscle glycogen supercompensation, post-workout recovery enhancement, metabolic studies.",
    dosing:"Highly individualized based on blood glucose monitoring. Research applications: 2-10 IU rapid-acting with high-carb meals. NEVER without glucose monitoring. Hypoglycemia can be fatal.",
    stacking:"Used with GH in advanced bodybuilding research (GH + Insulin + IGF-1 axis). Pairs with high-carb nutrition timing. Requires glucose monitoring equipment.",
    sides:"CRITICAL: Hypoglycemia can be life-threatening. Symptoms: sweating, tremors, confusion, seizures, coma, death. Fat gain if calories excessive. Insulin resistance with chronic use.",
    cycles:"Not typically cycled in research. Used peri-workout or with meals. Short cycles if used for nutrient partitioning.",
    notes:"DANGEROUS compound requiring expert-level knowledge and glucose monitoring. Always have fast-acting glucose available. Never use alone without monitoring equipment. Not recommended without medical supervision."
  },
  "ahkcu":{
    overview:"AHK-Cu (Alanine-Histidine-Lysine Copper) is a copper-binding tripeptide closely related to GHK-Cu but with distinct properties focused on hair follicle stimulation and anti-hair-loss activity. Research suggests it may be more effective than GHK-Cu specifically for hair growth applications.",
    moa:"Binds copper ions and delivers them to hair follicles, stimulating follicular activity. Upregulates Wnt/beta-catenin signaling pathway critical for hair follicle cycling. Extends anagen (growth) phase and promotes transition from telogen (resting) to anagen. Also has wound healing and anti-inflammatory properties similar to GHK-Cu.",
    research:"Hair loss (androgenetic alopecia), hair follicle regeneration, wound healing, skin rejuvenation. More hair-specific than GHK-Cu.",
    dosing:"Topical: 1-5% in solution or cream applied to scalp daily. Injectable: 0.5-1mg SubQ into scalp 2-3x weekly. Microneedling with AHK-Cu solution enhances penetration.",
    stacking:"Combine with GHK-Cu for comprehensive copper peptide therapy. Stack with CJC/Ipa for GH-driven follicle support. Pair with finasteride/minoxidil for multi-mechanism hair approach.",
    sides:"Well tolerated topically. Injectable: mild scalp irritation, temporary redness, rare: blue-green tint at injection site (copper). Copper overload unlikely at therapeutic doses.",
    cycles:"Continuous topical use. Injectable: 8-12 week cycles with assessment. Hair growth results require 3-6 months minimum.",
    notes:"More hair-specific than GHK-Cu. Best results with microneedling combination. Patience required — hair cycles are slow (3-6 months for visible results). Photograph progress monthly."
  },
  "beauty":{
    overview:"Beauty Blend combines GHK-Cu (copper peptide) with KPV (anti-inflammatory tripeptide) in a single vial for convenient aesthetic and skin-focused protocols. This combination targets collagen synthesis, skin rejuvenation, and inflammation control — ideal for comprehensive skin improvement.",
    moa:"GHK-Cu activates 4000+ genes toward youthful expression, stimulates collagen/elastin synthesis, and provides antioxidant effects via copper delivery. KPV suppresses NF-kB inflammatory cascade, reduces pro-inflammatory cytokines, and provides antimicrobial effects. Combined: enhanced skin quality with inflammation control.",
    research:"Skin rejuvenation, anti-aging, inflammatory skin conditions (acne, rosacea, eczema), scar healing, post-procedure recovery, hair growth support.",
    dosing:"200-500mcg total blend 3-5x weekly SubQ. Can inject near treatment areas for localized effect. Topical compounding also effective for GHK-Cu component.",
    stacking:"Extend to full KLOW by adding BPC-157 and TB-500. Stack with GH secretagogues for collagen amplification. Combine with Epitalon for longevity. Pair with Melanotan for comprehensive skin protocols.",
    sides:"Well tolerated. GHK-Cu: temporary blue-green tint at injection site. KPV: minimal side effects. Rare allergic reactions possible.",
    cycles:"8-12 weeks on, 4 weeks off. Can run continuously at reduced frequency for maintenance.",
    notes:"Simpler than GLOW/KLOW but effective for skin-focused protocols. Light-sensitive due to copper. Best combined with topical GHK-Cu cream for enhanced results."
  },
  "oxy":{
    overview:"Oxytocin is a naturally occurring neuropeptide produced in the hypothalamus and released by the posterior pituitary. Known as the 'bonding hormone' or 'love hormone,' it plays critical roles in social bonding, trust, anxiety reduction, and reproductive function. Increasingly researched for its therapeutic potential in mental health.",
    moa:"Binds oxytocin receptors in the brain (amygdala, prefrontal cortex) and periphery. Central effects: reduces amygdala reactivity (fear/anxiety center), enhances social cognition, increases trust and empathy, promotes pair bonding. Peripheral effects: uterine contractions, milk letdown, cardiovascular protection, anti-inflammatory effects.",
    research:"Autism spectrum disorder (social cognition), anxiety disorders, PTSD, depression, addiction, pain management, wound healing, cardiovascular protection, sexual function, postpartum depression.",
    dosing:"Intranasal: 20-40 IU per dose, 1-2x daily. SubQ: 10-20 IU. Sublingual/troches: 10-100 IU. Nasal administration provides best CNS penetration.",
    stacking:"Pairs with BPC-157 for neurological healing. Combine with Selank for anxiety. Stack with PT-141 for sexual health protocols. Works with Semax for cognitive-emotional optimization.",
    sides:"Generally well tolerated at therapeutic doses. Nasal: mild nasal irritation, headache. Possible: excessive bonding/trust (social context), water retention at high doses, uterine contractions (avoid in pregnancy).",
    cycles:"Can be used continuously for therapeutic applications. Pulsed dosing (as-needed) for social/anxiety situations. No significant tolerance development reported.",
    notes:"Effects are context-dependent — social environment matters. Nasal spray is most common therapeutic form. Not to be confused with OxyContin (opioid). Store refrigerated. Effects begin within 20-30 minutes of nasal administration."
  },
  "pda":{
    overview:"PDA (Palmitoyl Dipeptide-5 Diaminobutyroyl Hydroxythreonine) is a synthetic peptide designed for topical anti-aging applications. It mimics the action of Thrombospondin-1 (TSP-1) to reduce the appearance of wrinkles and expression lines by modulating muscle contraction signaling at the skin level.",
    moa:"Functions as a topical neuromuscular junction modulator — reduces acetylcholine release at the dermal level, softening muscle contractions that cause expression lines (similar mechanism concept to Botox but topical and much gentler). Also stimulates collagen synthesis and extracellular matrix proteins.",
    research:"Anti-wrinkle applications, expression line reduction, skin firmness, non-invasive alternative to Botox research, cosmeceutical formulation.",
    dosing:"Topical application: 2-5% concentration in serum or cream, applied to target areas (forehead, crow's feet, frown lines) 1-2x daily.",
    stacking:"Combine with GHK-Cu for comprehensive topical anti-aging. Pair with PE-22-28 (Argireline enhancement). Use with retinoids for multi-mechanism anti-aging.",
    sides:"Very well tolerated topically. Rare: mild irritation, contact sensitivity. No systemic effects.",
    cycles:"Continuous topical use. Effects diminish when discontinued.",
    notes:"Topical-only. Gentler and slower-acting than Botox. Results develop over weeks. Best as part of comprehensive skincare regimen."
  },
  "slupp":{
    overview:"SLU-PP-332 is a novel ERR (Estrogen-Related Receptor) agonist that mimics the effects of exercise at the cellular level. It activates the same metabolic pathways triggered by endurance exercise, enhancing mitochondrial biogenesis, fat oxidation, and exercise capacity without physical activity.",
    moa:"Selectively activates ERRα, ERRβ, and ERRγ receptors, which are transcription factors that control mitochondrial biogenesis, oxidative phosphorylation, and fatty acid metabolism. These are the same pathways activated during endurance exercise. Increases Type I (slow-twitch/endurance) muscle fiber characteristics.",
    research:"Exercise mimetic research, metabolic disease, obesity, sarcopenia, mitochondrial disorders, endurance enhancement, aging-related muscle decline, cardiac muscle function.",
    dosing:"Research dosing: 25-50mg orally or injected. Dosing protocols still being established. Very new compound with limited human data.",
    stacking:"Pairs with MOTS-c for comprehensive mitochondrial optimization. Combine with NAD+ for energy metabolism. Stack with GH peptides for body composition.",
    sides:"Limited data. Possible: altered exercise recovery patterns, metabolic changes, hormonal effects (estrogen-related receptor system). Long-term safety unknown.",
    cycles:"No established cycling protocols. Research-phase compound.",
    notes:"Extremely novel compound — one of the first true 'exercise mimetics.' Does not replace actual exercise but may enhance its benefits. Very limited human data. Monitor emerging research closely."
  },
  "pe22":{
    overview:"PE-22-28 is a synthetic peptide related to Argireline (Acetyl Hexapeptide-3) but with enhanced potency for topical anti-aging. It functions as a SNAP-25 modulator, reducing neurotransmitter release at the neuromuscular junction to smooth expression lines — a topical approach inspired by Botox's mechanism.",
    moa:"Competes with SNAP-25 protein in the SNARE complex, which is required for vesicle fusion and acetylcholine release at neuromuscular junctions. By partially blocking this process topically, it reduces the intensity of facial muscle contractions that create expression wrinkles.",
    research:"Anti-wrinkle treatment, expression line reduction, preventive anti-aging, cosmeceutical development, non-invasive alternative to neurotoxin injections.",
    dosing:"Topical: 5-10% concentration in serum, applied to expression line areas 2x daily. Results build over 2-4 weeks.",
    stacking:"Combine with GHK-Cu for collagen + wrinkle approach. Pair with PDA for enhanced effect. Use with hyaluronic acid serums for hydration + smoothing.",
    sides:"Very well tolerated topically. Rare: mild skin irritation. No systemic absorption at therapeutic doses.",
    cycles:"Continuous topical use. Effects are cumulative and maintain with ongoing application.",
    notes:"Enhanced version of Argireline concept. Topical only — not injectable. Results are subtle and build gradually. Best for fine lines, not deep wrinkles. Complement to — not replacement for — professional treatments."
  },
  "ara":{
    overview:"ARA-290 (Cibinetide) is a non-hematopoietic EPO (erythropoietin) analog designed to provide tissue-protective effects without stimulating red blood cell production. It selectively activates the innate repair receptor (IRR) for neuroprotection, anti-inflammation, and tissue healing.",
    moa:"Selectively activates the Innate Repair Receptor (IRR), a heteromer of EPO receptor and CD131. This triggers anti-apoptotic, anti-inflammatory, and tissue-protective signaling without stimulating erythropoiesis (red blood cell production). Reduces inflammatory cytokines and promotes neural survival.",
    research:"Neuropathic pain (small fiber neuropathy), diabetic neuropathy, sarcoidosis, chronic inflammatory conditions, type 2 diabetes complications, tissue protection after ischemia.",
    dosing:"Research dosing: 2-4mg SubQ daily or 3x weekly. Clinical trial doses: 4mg daily for 28 days. Self-limiting safety profile.",
    stacking:"Pairs with BPC-157 for neuroprotective healing. Combine with NAD+ for nerve function. Stack with Thymosin Alpha-1 for immune-inflammatory conditions.",
    sides:"Well tolerated in clinical trials. Possible: injection site reactions, mild headache, dizziness. No hematological effects (does not increase blood viscosity like EPO).",
    cycles:"28-day courses in clinical trials. Can repeat after assessment period. No established long-term cycling.",
    notes:"Key advantage over EPO: tissue protection without blood thickening risks. Orphan drug designation for sarcoidosis. Promising for diabetic complications. Distinct from performance-enhancing EPO use."
  },
  "b12":{
    overview:"Vitamin B12 (Methylcobalamin/Cyanocobalamin) injectable provides direct delivery of this essential vitamin that is critical for nerve function, DNA synthesis, red blood cell formation, and energy metabolism. Injectable form bypasses GI absorption issues common in B12 deficiency.",
    moa:"Coenzyme for methionine synthase (homocysteine metabolism) and L-methylmalonyl-CoA mutase (energy metabolism). Essential for myelin sheath maintenance (nerve protection), DNA synthesis, red blood cell maturation, and methylation reactions throughout the body.",
    research:"B12 deficiency treatment, pernicious anemia, neuropathy, fatigue, cognitive decline, depression, homocysteine reduction, energy enhancement, vegan/vegetarian supplementation.",
    dosing:"Injectable: 1000-2500mcg IM or SubQ weekly to monthly (deficiency correction) or 1000mcg monthly (maintenance). Loading: 1000mcg daily for 7 days, then weekly. Methylcobalamin form preferred for neurological benefit.",
    stacking:"Included in Lipo-C blends. Pairs with NAD+ injections (reduces injection pain when co-administered). Combines with all peptide protocols as general support. Stack with iron for anemia protocols.",
    sides:"Very safe. Possible: injection site pain, mild diarrhea, itching, rare anaphylaxis (very rare). No toxicity concern — excess excreted in urine.",
    cycles:"Can be used continuously. Monthly maintenance after loading phase. No cycling required.",
    notes:"Methylcobalamin preferred over cyanocobalamin for neurological applications. Often mixed with NAD+ to reduce NAD+ injection pain. Essential for vegetarians/vegans. Check levels with serum B12 and methylmalonic acid tests."
  }
};

function LearnPage({nav,prem,setPw}){
  const[section,setSection]=useState("main");
  const deepDiveList=DB.filter(c=>DEEP_DIVES[c.id]).sort((a,b)=>a.nm.localeCompare(b.nm));

  if(section==="supplies"){
    return(
      <div className="pad fin">
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
          <button onClick={()=>setSection("main")} style={{background:'none',border:'none',color:'var(--ac)',cursor:'pointer',fontSize:14,padding:0,fontFamily:'inherit'}}>← Back</button>
        </div>
        <div className="sect" style={{fontSize:20,marginBottom:3}}>Supplies Needed</div>
        <div style={{fontSize:13,color:'var(--t2)',marginBottom:16}}>Complete list of research supplies for peptide work</div>

        {[
          {cat:"Injection Supplies",items:[
            {n:"Insulin Syringes (29-31g, 0.5mL/1mL)",d:"For subcutaneous injections, 100u scale"},
            {n:"Intramuscular Syringes (22-25g, 1-3mL)",d:"For IM injections, larger compounds"},
            {n:"Alcohol Prep Pads",d:"Sterilize injection site and vial top before each use"},
            {n:"Cotton Balls / Gauze",d:"Post-injection pressure to prevent bleeding/bruising"},
            {n:"Adhesive Bandages",d:"Cover injection sites if needed"},
            {n:"Sharps Container",d:"Safe disposal of used needles - NEVER throw in regular trash"},
          ]},
          {cat:"Reconstitution Supplies",items:[
            {n:"Bacteriostatic Water (0.9% benzyl alcohol)",d:"Preferred for multi-use vials, inhibits bacterial growth"},
            {n:"Sterile Water for Injection",d:"Single-use only, no preservatives"},
            {n:"Reconstitution Syringes (3-5mL, 18-21g)",d:"For drawing BAC water and adding to vials"},
            {n:"Vial Adapters (optional)",d:"Reduces contamination risk during draws"},
          ]},
          {cat:"Storage",items:[
            {n:"Refrigerator (2-8°C)",d:"All reconstituted peptides except as noted"},
            {n:"Freezer (-20°C or colder)",d:"Long-term storage of lyophilized (powder) peptides"},
            {n:"Dedicated Medicine Organizer",d:"Keep peptides separate and organized"},
            {n:"Insulated Cooler + Ice Packs",d:"Travel with reconstituted peptides"},
            {n:"Amber/Light-Protected Storage",d:"For light-sensitive peptides (GHK-Cu, etc.)"},
          ]},
          {cat:"Measurement & Tracking",items:[
            {n:"Digital Scale (0.001g accuracy)",d:"For raw powder weighing if working with bulk"},
            {n:"Dosage Calculator/App",d:"BioLedger provides this built-in"},
            {n:"Research Journal",d:"Document protocols, doses, effects - BioLedger journal feature"},
            {n:"Body Composition Tools",d:"Scale with BIA, tape measure, calipers"},
            {n:"Blood Pressure Monitor",d:"Weekly checks for relevant peptides"},
          ]},
          {cat:"Safety & Lab Monitoring",items:[
            {n:"Quarterly Lab Panel Access",d:"CMP, CBC, lipid panel, HbA1c minimum"},
            {n:"Hormone Panel Access",d:"Testosterone, IGF-1, thyroid for GH peptides"},
            {n:"First Aid Kit",d:"Handle minor injection complications"},
            {n:"Emergency Contact List",d:"Doctor, poison control, emergency services"},
          ]},
          {cat:"Optional Enhancements",items:[
            {n:"Peptide Calculator Spreadsheet",d:"Backup calculations - reconstitution, dose conversions"},
            {n:"Vitamin B12 (for mixing with NAD+)",d:"Reduces NAD+ injection pain"},
            {n:"Lidocaine (compounding)",d:"Can be mixed with painful injections"},
            {n:"Nasal Spray Bottles",d:"For nasal administration compounds"},
            {n:"Microneedling Tools",d:"Topical peptide enhancement (GHK-Cu)"},
          ]},
        ].map((s,i)=>(
          <div key={i} style={{marginBottom:18}}>
            <div style={{fontSize:14,fontWeight:700,color:'var(--go)',marginBottom:8,textTransform:'uppercase',letterSpacing:'.5px'}}>{s.cat}</div>
            {s.items.map((it,j)=>(
              <div key={j} style={{background:'var(--b2)',borderRadius:10,padding:'10px 12px',marginBottom:6,border:'1px solid var(--bd)'}}>
                <div style={{fontSize:13,fontWeight:600,color:'var(--t1)',marginBottom:2}}>{it.n}</div>
                <div style={{fontSize:11,color:'var(--t3)',lineHeight:1.5}}>{it.d}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  // Cheat sheet sub-category pages
  const CS_CATS=[
    {id:"cs_fatloss",t:"Fat Loss Stacks",n:1,read:"2 min read",
      content:"Goal: Reduce body fat while preserving lean mass.\n\nStarter Stack: Semaglutide 0.25-2.4mg weekly + BPC-157 250mcg daily (GI protection)\n\nAdvanced Stack: Retatrutide 4-12mg weekly + 5-Amino-1MQ 100mg oral daily + Tesamorelin/Ipa blend nightly\n\nAggressive Stack: Tirzepatide 5-15mg weekly + AOD-9604 300mcg daily + CJC/Ipa nightly + 5-Amino-1MQ 150mg daily\n\nKey Notes: Maintain 1g protein per lb lean mass. Add creatine 5g daily. Strength train 3-4x/week minimum to preserve muscle. Monitor body composition monthly, not just weight. Slow titration on GLP-1 agents prevents severe GI sides. BPC-157 helps protect GI lining from GLP-1 side effects."},
    {id:"cs_healing",t:"Recovery & Healing Stacks",n:2,read:"3 min read",
      content:"Goal: Accelerate tissue repair for injuries, surgery, or chronic conditions.\n\nFoundation Stack (Wolverine): BPC-157 500mcg + TB-500 2.5mg — 3-5x weekly SubQ near injury site\n\nAdvanced Healing: Wolverine Stack + GHK-Cu 1mg daily + CJC/Ipa nightly for GH-driven recovery\n\nPost-Surgical: BPC-157 500mcg 2x daily + TB-500 5mg weekly + Thymosin Alpha-1 1.5mg 2x weekly (immune support)\n\nChronic Pain/Joint: BPC-157 250mcg daily near site + TB-500 2.5mg 2x weekly + Pentosan Polysulfate (if available)\n\nKey Notes: Inject BPC-157 as close to injury site as possible (not into joint). TB-500 works systemically so injection site doesn't matter. Loading phase first 2-4 weeks at higher frequency, then maintenance. Expect 2-3 weeks before noticeable improvement."},
    {id:"cs_antiaging",t:"Anti-Aging & Longevity Stacks",n:3,read:"3 min read",
      content:"Goal: Slow biological aging, optimize cellular health, improve biomarkers.\n\nFoundation Stack: GHK-Cu 1-2mg daily + Epitalon 10mg daily for 10-20 day cycles 2x/year + CJC/Ipa nightly\n\nAdvanced Longevity: NAD+ 100mg SubQ daily (2 week loading then 3x/week) + Epitalon cycles + GHK-Cu + SS-31 (Elamipretide) 5mg daily\n\nAesthetic Anti-Aging: GLOW blend 3-5x weekly + GHK-Cu topical cream daily + CJC/Ipa nightly + Epitalon cycles\n\nBioregulator Stack: Epitalon + Thymalin + Cardiogen + Testagen — 10 day cycles, 2x yearly\n\nKey Notes: Telomere support (Epitalon) is foundational. NAD+ addresses mitochondrial decline. GH optimization (CJC/Ipa) restores youthful hormone levels. GHK-Cu targets skin and tissue quality. Combine with lifestyle: sleep optimization, stress management, exercise, clean nutrition."},
    {id:"cs_metabolic",t:"Metabolic & Energy Stacks",n:4,read:"2 min read",
      content:"Goal: Optimize metabolism, insulin sensitivity, energy production, mitochondrial health.\n\nMetabolic Reset: 5-Amino-1MQ 100-150mg oral daily + NAD+ 50-100mg SubQ 3x weekly + MOTS-c 5mg 3x weekly\n\nInsulin Sensitivity: Semaglutide 0.5-1mg weekly + 5-Amino-1MQ 100mg daily + Berberine 500mg 2x daily (supplement)\n\nMitochondrial Stack: NAD+ 100mg daily + SS-31 5mg daily + MOTS-c 5mg 3x weekly\n\nEnergy & Performance: CJC/Ipa nightly + NAD+ 50mg 3x weekly + 5-Amino-1MQ 100mg daily\n\nKey Notes: NNMT inhibition (5-Amino-1MQ) is a novel approach distinct from GLP-1. NAD+ directly fuels cellular energy. MOTS-c is a mitochondrial-derived peptide. Monitor fasting glucose and HbA1c quarterly."},
    {id:"cs_cognitive",t:"Cognitive & Brain Health Stacks",n:5,read:"2 min read",
      content:"Goal: Enhance memory, focus, neuroprotection, mood stabilization.\n\nNootropic Stack: Semax 600mcg nasal daily + Selank 400mcg nasal daily — morning administration\n\nAdvanced Cognitive: Semax 600-900mcg + Selank 400mcg + Dihexa 10mg oral + NAD+ 50mg SubQ 3x weekly\n\nNeuroprotection: Cerebrolysin 5mL IM daily (20 day cycles) + BPC-157 250mcg daily + Semax 600mcg nasal\n\nMood & Anxiety: Selank 400mcg nasal 2x daily + BPC-157 250mcg daily (dopaminergic stabilization)\n\nKey Notes: Semax enhances BDNF (brain-derived neurotrophic factor). Selank is anxiolytic without sedation. Dihexa is extremely potent — research dosing carefully. BPC-157 has significant neurological benefits beyond healing. Nasal administration provides direct CNS access."},
    {id:"cs_immune",t:"Immune Support Stacks",n:6,read:"1 min read",
      content:"Goal: Modulate immune function, fight infections, autoimmune support.\n\nImmune Boost: Thymosin Alpha-1 1.5mg SubQ 2x weekly + LL-37 50mcg daily + KPV 500mcg daily\n\nAutoimmune Support: KPV 500mcg daily + BPC-157 250mcg daily + Thymosin Alpha-1 1.5mg 2x weekly\n\nInfection Protocol: LL-37 100mcg daily + Thymosin Alpha-1 3mg 2x weekly + Thymulin 5mg weekly\n\nKey Notes: Thymosin Alpha-1 is the gold standard immune peptide. LL-37 has direct antimicrobial activity. KPV provides anti-inflammatory immune modulation. These do not replace medical treatment for serious infections."},
    {id:"cs_skin",t:"Skin & Aesthetic Stacks",n:7,read:"1 min read",
      content:"Goal: Skin rejuvenation, scar reduction, hair growth, aesthetic enhancement.\n\nSkin Rejuvenation: GLOW blend 3-5x weekly + GHK-Cu topical daily + CJC/Ipa nightly\n\nInflammatory Skin: KLOW blend 3-5x weekly + KPV 500mcg daily (can compound topically)\n\nHair Growth: GHK-Cu 1mg SubQ to scalp 3x weekly + Copper Peptides topical daily + CJC/Ipa nightly\n\nScar Reduction: BPC-157 250mcg injected near scar + GHK-Cu topical + TB-500 2.5mg weekly\n\nPost-Procedure (Microneedling/Laser): GHK-Cu serum applied immediately after + GLOW blend SubQ + BPC-157 250mcg daily until healed\n\nKey Notes: Topical GHK-Cu is highly effective and well-researched. Combine with microneedling for enhanced penetration. GH optimization amplifies collagen production. Results take 4-8 weeks to become visible. Photograph progress consistently."},
    {id:"cs_hormone",t:"Hormone & Reproductive Health Stacks",n:8,read:"1 min read",
      content:"Goal: Sexual health, libido, fertility support, hormonal optimization.\n\nMale Libido: PT-141 1-2mg as needed (30-45 min before) + Kisspeptin-10 for hormonal support\n\nFemale Libido: PT-141 1mg as needed + Kisspeptin-10\n\nFertility Support (Male): Gonadorelin 100mcg 2x daily + HCG 500-1000 IU 3x weekly + HMG as directed\n\nFertility Support (Female): Kisspeptin-10 + Gonadorelin — under medical supervision only\n\nTanning + Libido: Melanotan II 250-500mcg daily (loading) then weekly maintenance — provides both tanning and libido enhancement\n\nKey Notes: PT-141 works centrally (brain) not peripherally — effective for psychogenic issues. Max 8 doses per month to prevent desensitization. Nausea is common — take ondansetron 30 min prior. Melanotan II darkens moles — monitor skin changes. All fertility protocols should be medically supervised."},
  ];

  if(section==="cheatsheet"){
    const catIcons=["🔥","🩹","⏳","⚡","🧠","🛡️","✨","💊"];
    const catColors=["#ef4444","#10b981","#a855f7","#f59e0b","#3b82f6","#06b6d4","#ec4899","#6366f1"];
    return(
      <div className="pad fin">
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:14}}>
          <button onClick={()=>setSection("main")} style={{background:'none',border:'none',color:'var(--ac)',cursor:'pointer',fontSize:14,padding:0,fontFamily:'inherit'}}>← Back</button>
        </div>
        {/* Hero banner with gradient */}
        <div style={{background:'linear-gradient(135deg,rgba(41,121,230,.15),rgba(245,183,49,.12))',borderRadius:18,padding:'24px 20px',marginBottom:22,border:'1px solid var(--bd)',position:'relative',overflow:'hidden'}}>
          <div style={{position:'absolute',top:-30,right:-20,width:100,height:100,borderRadius:'50%',background:'radial-gradient(circle,rgba(245,183,49,.1),transparent)',pointerEvents:'none'}}/>
          <div style={{fontSize:11,fontWeight:700,color:'var(--go)',letterSpacing:'1.5px',textTransform:'uppercase',marginBottom:8}}>Research Guide</div>
          <div style={{fontSize:24,fontWeight:700,color:'var(--t1)',lineHeight:1.25,marginBottom:10}}>Ultimate Peptide<br/>Cheat Sheet</div>
          <div style={{fontSize:12,color:'var(--t2)',lineHeight:1.6}}>
            8 goal-based categories with curated peptide stacks. Dosing protocols, synergistic combinations, and practical notes for every research objective.
          </div>
          <div style={{display:'flex',gap:12,marginTop:14}}>
            <div style={{fontSize:11,color:'var(--t3)'}}><strong style={{color:'var(--go)'}}>8</strong> categories</div>
            <div style={{fontSize:11,color:'var(--t3)'}}>·</div>
            <div style={{fontSize:11,color:'var(--t3)'}}><strong style={{color:'var(--ac)'}}>30+</strong> stacks</div>
            <div style={{fontSize:11,color:'var(--t3)'}}>·</div>
            <div style={{fontSize:11,color:'var(--t3)'}}><strong style={{color:'var(--go)'}}>15</strong> min total</div>
          </div>
        </div>

        {/* Category cards with colored left border and icon */}
        {CS_CATS.map((cat,i)=>(
          <button key={cat.id} onClick={()=>setSection(cat.id)}
            style={{width:'100%',display:'flex',alignItems:'center',gap:12,padding:'14px 14px',marginBottom:10,borderRadius:14,border:'1px solid var(--bd)',borderLeft:`3px solid ${catColors[i]}`,background:'var(--b1)',cursor:'pointer',fontFamily:'inherit',textAlign:'left',transition:'all .15s'}}>
            <div style={{width:36,height:36,borderRadius:10,background:`${catColors[i]}18`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0}}>{catIcons[i]}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:600,color:'var(--t1)'}}>{cat.t}</div>
              <div style={{fontSize:10,color:'var(--t3)',marginTop:2}}>{cat.read}</div>
            </div>
            <div style={{width:22,height:22,borderRadius:'50%',background:'var(--b3)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,color:'var(--t3)',fontSize:11}}>{cat.n}</div>
          </button>
        ))}

        <div style={{fontSize:10,color:'var(--t3)',textAlign:'center',marginTop:8,fontStyle:'italic'}}>For research purposes only. Combine with proper diet, exercise, and sleep.</div>
      </div>
    );
  }

  // Individual cheat sheet category pages — unique BioLedger design
  const csPage=CS_CATS.find(c=>c.id===section);
  if(csPage){
    const catIcons=["🔥","🩹","⏳","⚡","🧠","🛡️","✨","💊"];
    const catColors=["#ef4444","#10b981","#a855f7","#f59e0b","#3b82f6","#06b6d4","#ec4899","#6366f1"];
    const ci=csPage.n-1;
    const clr=catColors[ci];
    return(
      <div className="pad fin">
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:14}}>
          <button onClick={()=>setSection("cheatsheet")} style={{background:'none',border:'none',color:'var(--ac)',cursor:'pointer',fontSize:14,padding:0,fontFamily:'inherit'}}>← Back to Categories</button>
        </div>

        {/* Category hero */}
        <div style={{background:`linear-gradient(135deg,${clr}12,${clr}06)`,borderRadius:16,padding:'18px 16px',marginBottom:18,borderLeft:`4px solid ${clr}`}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
            <div style={{fontSize:28}}>{catIcons[ci]}</div>
            <div>
              <div style={{fontSize:10,color:'var(--t3)',fontWeight:600,letterSpacing:'1px',textTransform:'uppercase'}}>Section {csPage.n} of 8</div>
              <div style={{fontSize:20,fontWeight:700,color:'var(--t1)',lineHeight:1.2}}>{csPage.t}</div>
            </div>
          </div>
        </div>

        {/* Content sections */}
        {csPage.content.split("\n\n").map((para,i)=>{
          if(para.startsWith("Goal:")){
            return(
              <div key={i} style={{fontSize:14,color:'var(--t1)',fontWeight:600,lineHeight:1.6,marginBottom:14,padding:'10px 14px',borderRadius:10,background:'var(--b2)',borderLeft:`3px solid ${clr}`}}>
                {para}
              </div>
            );
          }
          if(para.startsWith("Key Notes:")){
            return(
              <div key={i} style={{background:'linear-gradient(135deg,var(--ad),var(--gd))',borderRadius:14,padding:16,marginBottom:12,border:'1px solid var(--ag)'}}>
                <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:8}}>
                  <div style={{fontSize:14}}>💡</div>
                  <div style={{fontSize:13,fontWeight:700,color:'var(--go)'}}>Key Notes</div>
                </div>
                <div style={{fontSize:12,color:'var(--t1)',lineHeight:1.8}}>{para.replace("Key Notes: ","")}</div>
              </div>
            );
          }
          // Stack cards
          const colonIdx=para.indexOf(":");
          if(colonIdx>0&&colonIdx<40){
            const label=para.substring(0,colonIdx);
            const body=para.substring(colonIdx+1).trim();
            return(
              <div key={i} style={{background:'var(--b1)',borderRadius:12,padding:14,marginBottom:10,border:'1px solid var(--bd)',borderTop:`2px solid ${clr}`}}>
                <div style={{fontSize:12,fontWeight:700,color:clr,marginBottom:6,letterSpacing:'.3px'}}>{label}</div>
                <div style={{fontSize:12,color:'var(--t1)',lineHeight:1.7}}>{body}</div>
              </div>
            );
          }
          return <div key={i} style={{fontSize:13,color:'var(--t2)',lineHeight:1.7,marginBottom:10}}>{para}</div>;
        })}

        {/* Navigation */}
        <div style={{display:'flex',gap:8,marginTop:20,marginBottom:32}}>
          {csPage.n>1&&<button className="bs2" style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',gap:4}} onClick={()=>setSection(CS_CATS[csPage.n-2].id)}>← {CS_CATS[csPage.n-2].t.split(" ")[0]}</button>}
          {csPage.n<8&&<button className="bp" style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',gap:4}} onClick={()=>setSection(CS_CATS[csPage.n].id)}>{CS_CATS[csPage.n].t.split(" ")[0]} →</button>}
        </div>
      </div>
    );
  }

  if(section==="vocab"){
    return(
      <div className="pad fin">
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
          <button onClick={()=>setSection("main")} style={{background:'none',border:'none',color:'var(--ac)',cursor:'pointer',fontSize:14,padding:0,fontFamily:'inherit'}}>← Back</button>
        </div>
        <div className="sect" style={{fontSize:20,marginBottom:3}}>Peptide Vocabulary</div>
        <div style={{fontSize:13,color:'var(--t2)',marginBottom:16}}>Essential terminology for peptide research</div>
        <div style={{background:'var(--b2)',border:'2px dashed var(--bd)',borderRadius:12,padding:40,textAlign:'center',marginBottom:16}}>
          <div style={{fontSize:40,marginBottom:10}}>📚</div>
          <div style={{fontSize:14,fontWeight:600,color:'var(--t2)',marginBottom:6}}>Upload Vocabulary Visual</div>
          <div style={{fontSize:11,color:'var(--t3)',lineHeight:1.5}}>You can upload a vocabulary reference image here.</div>
        </div>
        {[
          {t:"Peptide",d:"Short chain of amino acids (2-50) linked by peptide bonds. Smaller than proteins."},
          {t:"Amino Acid",d:"Building blocks of peptides and proteins. 20 standard amino acids in humans."},
          {t:"Reconstitution",d:"Adding bacteriostatic or sterile water to lyophilized (powdered) peptide to create an injectable solution."},
          {t:"BAC Water",d:"Bacteriostatic water containing 0.9% benzyl alcohol as a preservative. Allows multi-use vials."},
          {t:"Lyophilized",d:"Freeze-dried powder form of peptide. Must be reconstituted before use. Most stable storage form."},
          {t:"SubQ (Subcutaneous)",d:"Injection into fatty tissue just below skin. Most common route for peptides. 29-31g insulin syringe."},
          {t:"IM (Intramuscular)",d:"Injection into muscle tissue. Faster absorption. Requires longer needle (22-25g, 1-1.5 inch)."},
          {t:"IU (International Units)",d:"Measurement unit for some compounds. On insulin syringes, 100 units = 1mL."},
          {t:"Half-Life",d:"Time for drug concentration to reduce by 50%. Affects dosing frequency."},
          {t:"Bioavailability",d:"Percentage of administered dose reaching systemic circulation. Injectable = 100%, oral varies."},
          {t:"Receptor",d:"Protein on cell surface that binds specific molecules (peptides) to trigger cellular responses."},
          {t:"Agonist",d:"Molecule that activates a receptor. Peptide therapeutics are typically agonists."},
          {t:"Antagonist",d:"Molecule that blocks a receptor without activating it."},
          {t:"Selective Agonist",d:"Activates only specific receptor subtypes (e.g., Ipamorelin is selective GHSR-1a agonist)."},
          {t:"Half-Life",d:"Time for peptide concentration to drop by half. Determines dosing frequency."},
          {t:"Pulsatile Release",d:"Natural pattern of hormone release in pulses rather than constant levels. GH peptides mimic this."},
          {t:"Saturation Dose",d:"Maximum effective dose - higher doses don't produce greater effect."},
          {t:"Tachyphylaxis",d:"Rapid decrease in response to repeated doses (tolerance). Cycling prevents this."},
          {t:"Titration",d:"Gradually increasing dose to allow tolerance development and minimize side effects."},
          {t:"Cycle",d:"Defined period of use followed by break period. Prevents tolerance, allows assessment."},
          {t:"Stack",d:"Combination of multiple peptides used simultaneously for synergistic effects."},
          {t:"Peptide Bond",d:"Chemical bond linking amino acids. Determines peptide structure and stability."},
          {t:"GHRH",d:"Growth Hormone Releasing Hormone. Stimulates pituitary to release GH. CJC-1295 is a GHRH analog."},
          {t:"GHRP",d:"Growth Hormone Releasing Peptide. Activates ghrelin receptor for GH release. Ipamorelin is a GHRP."},
          {t:"GHSR",d:"Growth Hormone Secretagogue Receptor (ghrelin receptor). Target of GHRPs."},
          {t:"GLP-1",d:"Glucagon-Like Peptide-1. Insulinotropic hormone. Target of Semaglutide, Tirzepatide."},
          {t:"IGF-1",d:"Insulin-like Growth Factor 1. Downstream mediator of GH effects. Marker for GH activity."},
          {t:"Angiogenesis",d:"Formation of new blood vessels. Key mechanism of BPC-157, TB-500."},
          {t:"Anabolic",d:"Tissue-building processes. Growth peptides are anabolic."},
          {t:"Catabolic",d:"Tissue breakdown processes. Excessive cortisol is catabolic."},
          {t:"Lipolysis",d:"Breakdown of fat for energy. Target of GH peptides, GLP-1 agonists."},
          {t:"Desensitization",d:"Receptor becomes less responsive with continued stimulation. Why cycling is needed."},
          {t:"Pharmacokinetics",d:"Study of how body processes drugs (absorption, distribution, metabolism, excretion)."},
          {t:"Pharmacodynamics",d:"Study of drug effects on the body and mechanism of action."},
        ].map((v,i)=>(
          <div key={i} style={{background:'var(--b2)',borderRadius:10,padding:'10px 12px',marginBottom:6,border:'1px solid var(--bd)'}}>
            <div style={{fontSize:13,fontWeight:700,color:'var(--go)',marginBottom:3}}>{v.t}</div>
            <div style={{fontSize:11,color:'var(--t2)',lineHeight:1.5}}>{v.d}</div>
          </div>
        ))}
      </div>
    );
  }

  // Main learn page
  return(
    <div className="pad fin">
      <div className="sect" style={{fontSize:20,marginBottom:3}}>Education</div>
      <div style={{fontSize:13,color:'var(--t2)',marginBottom:14}}>Comprehensive peptide knowledge center</div>

      {!prem && <div className="cd" style={{borderColor:'var(--gg)'}} onClick={()=>setPw(true)}><div style={{display:'flex',alignItems:'center',gap:10}}><div style={{width:36,height:36,borderRadius:8,background:'var(--gd)',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--go)'}}><X.Cr/></div><div><div style={{fontWeight:600,fontSize:13}}>Unlock Full Library</div><div style={{fontSize:11,color:'var(--t2)'}}>Advanced content with Pro</div></div></div></div>}

      {/* Top resources */}
      <div style={{fontSize:13,fontWeight:600,color:'var(--t1)',marginTop:8,marginBottom:8}}>Quick Resources</div>

      <div className="cd" onClick={()=>setSection("cheatsheet")}>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <div style={{width:40,height:40,borderRadius:10,background:'var(--gd)',color:'var(--go)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0}}>📋</div>
          <div style={{flex:1}}>
            <div className="cdt">Ultimate Peptide Cheat Sheet</div>
            <div className="cds">Quick reference for all major peptides and protocols</div>
          </div>
          <X.ChR/>
        </div>
      </div>

      <div className="cd" onClick={()=>setSection("supplies")}>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <div style={{width:40,height:40,borderRadius:10,background:'var(--ad)',color:'var(--ac)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0}}>🧰</div>
          <div style={{flex:1}}>
            <div className="cdt">Supplies Needed</div>
            <div className="cds">Complete list of research supplies and equipment</div>
          </div>
          <X.ChR/>
        </div>
      </div>

      <div className="cd" onClick={()=>setSection("vocab")}>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <div style={{width:40,height:40,borderRadius:10,background:'var(--gd)',color:'var(--go)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0}}>📚</div>
          <div style={{flex:1}}>
            <div className="cdt">Peptide Vocabulary</div>
            <div className="cds">Essential terminology for peptide research</div>
          </div>
          <X.ChR/>
        </div>
      </div>

      {/* Deep Dives */}
      <div style={{fontSize:13,fontWeight:600,color:'var(--t1)',marginTop:18,marginBottom:8,display:'flex',alignItems:'center',gap:6}}>
        Deep Dive Compound Guides
        {!prem && <span style={{fontSize:9,padding:'2px 6px',borderRadius:6,background:'var(--gd)',color:'var(--go)',fontWeight:700}}>PRO</span>}
      </div>
      <div style={{fontSize:11,color:'var(--t3)',marginBottom:10}}>In-depth information: overview · mechanism · dosing · stacking · side effects · cycles · notes</div>

      {!prem && (
        <div onClick={()=>setPw(true)} style={{background:'linear-gradient(135deg,var(--gd),var(--ad))',border:'1px solid var(--ag)',borderRadius:14,padding:16,marginBottom:12,cursor:'pointer',display:'flex',alignItems:'center',gap:12}}>
          <div style={{width:44,height:44,borderRadius:12,background:'linear-gradient(135deg,#f5b731,#d49b0e)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:18}}><X.Lk/></div>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:700,color:'var(--t1)',marginBottom:2}}>Unlock All Deep Dives</div>
            <div style={{fontSize:11,color:'var(--t2)',lineHeight:1.4}}>{deepDiveList.length} comprehensive compound guides with mechanisms, protocols, stacks & more</div>
          </div>
          <div style={{padding:'6px 10px',borderRadius:14,background:'var(--go)',color:'#fff',fontSize:10,fontWeight:700,flexShrink:0}}>PRO</div>
        </div>
      )}

      {deepDiveList.map(c=>(
        <div key={c.id} className="cd" onClick={()=>{if(!prem){setPw(true);return}nav("deepDive",c)}} style={{position:'relative',opacity:prem?1:.6}}>
          <div style={{display:'flex',gap:10,alignItems:'center'}}>
            <div style={{width:40,height:40,borderRadius:10,background:prem?'var(--ad)':'var(--b3)',color:prem?'var(--ac)':'var(--t3)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>{prem?<X.Dna size={24}/>:<X.Lk/>}</div>
            <div style={{flex:1}}>
              <div className="cdt">{c.nm}</div>
              <div className="cds">{c.cat}{prem?` · ${c.dose}`:""}</div>
            </div>
            {prem ? <X.ChR/> : <span style={{fontSize:9,padding:'2px 6px',borderRadius:6,background:'var(--gd)',color:'var(--go)',fontWeight:700,flexShrink:0}}>PRO</span>}
          </div>
        </div>
      ))}

      <div style={{fontSize:11,color:'var(--t3)',textAlign:'center',marginTop:12,padding:'12px 0',fontStyle:'italic'}}>
        More deep-dive guides being added regularly. All content for research use only.
      </div>
    </div>
  );
}

/* ── Deep Dive Sub-Page ── */
function DeepDivePage({comp,bk,prem,setPw}){
  if(!comp) return null;
  if(!prem){
    return(
      <div className="R">
        <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">{comp.nm}</div></div>
        <div className="cnt"><div className="pad fin">
          <div style={{textAlign:'center',padding:'40px 20px'}}>
            <div style={{width:64,height:64,borderRadius:18,background:'linear-gradient(135deg,#f5b731,#d49b0e)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px',color:'#fff',fontSize:24}}><X.Lk/></div>
            <div style={{fontSize:20,fontWeight:700,color:'var(--t1)',marginBottom:8}}>Pro Content</div>
            <div style={{fontSize:13,color:'var(--t2)',lineHeight:1.6,marginBottom:20,maxWidth:280,margin:'0 auto 20px'}}>
              Unlock comprehensive deep-dive guides for all 69 compounds — including dosing, mechanisms, stacking strategies, side effects, and cycle protocols.
            </div>
            <button className="bp" onClick={()=>setPw(true)} style={{maxWidth:240,margin:'0 auto'}}>Upgrade to Pro</button>
          </div>
        </div></div>
      </div>
    );
  }
  const dive=DEEP_DIVES[comp.id];
  if(!dive) return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">{comp.nm}</div></div>
      <div className="cnt"><div className="pad fin">
        <div style={{textAlign:'center',padding:30,color:'var(--t3)'}}>Deep dive content coming soon for {comp.nm}.</div>
      </div></div>
    </div>
  );

  const sections=[
    {t:"Overview",c:dive.overview,icon:"📖",color:'var(--ac)'},
    {t:"Mechanism of Action",c:dive.moa,icon:"⚙️",color:'var(--go)'},
    {t:"Research Applications",c:dive.research,icon:"🔬",color:'var(--ac)'},
    {t:"Dosage Protocols",c:dive.dosing,icon:"💉",color:'var(--go)'},
    {t:"Stacking Strategies",c:dive.stacking,icon:"🔗",color:'var(--ac)'},
    {t:"Side Effects & Management",c:dive.sides,icon:"⚠️",color:'var(--no)'},
    {t:"Cycle Lengths",c:dive.cycles,icon:"🔄",color:'var(--go)'},
    {t:"Important Notes",c:dive.notes,icon:"💡",color:'var(--ac)'},
  ];

  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">{comp.nm}</div><span className="pl pla">{comp.cat}</span></div>
      <div className="cnt"><div className="pad fin">
        <div style={{background:'linear-gradient(135deg,var(--ad),var(--gd))',borderRadius:14,padding:16,marginBottom:16,border:'1px solid var(--bd)'}}>
          <div style={{fontSize:22,fontWeight:700,marginBottom:4,color:'var(--t1)'}}>{comp.nm}</div>
          <div style={{fontSize:12,color:'var(--t2)',marginBottom:10}}>{comp.desc}</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
            {comp.fm?.map(f=><span key={f} className="pl plg" style={{fontSize:10}}>{f}</span>)}
          </div>
        </div>

        <div style={{fontSize:10,fontWeight:700,color:'var(--no)',background:'var(--nd)',padding:'8px 12px',borderRadius:8,marginBottom:16,textAlign:'center',letterSpacing:'.5px'}}>
          ⚠️ FOR RESEARCH USE ONLY — NOT FOR HUMAN CONSUMPTION
        </div>

        {sections.map((s,i)=>(
          <div key={i} style={{background:'var(--b1)',border:'1px solid var(--bd)',borderRadius:12,padding:14,marginBottom:10}}>
            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
              <div style={{fontSize:18}}>{s.icon}</div>
              <div style={{fontSize:14,fontWeight:700,color:s.color,textTransform:'uppercase',letterSpacing:'.5px'}}>{s.t}</div>
            </div>
            <div style={{fontSize:13,color:'var(--t1)',lineHeight:1.7}}>{s.c}</div>
          </div>
        ))}

        <div style={{background:'var(--b2)',borderRadius:10,padding:12,marginBottom:10,border:'1px solid var(--bd)'}}>
          <div style={{fontSize:12,fontWeight:700,color:'var(--go)',marginBottom:6,textTransform:'uppercase',letterSpacing:'.5px'}}>Quick Reference</div>
          {[["Typical Dose",comp.dose],["Route",comp.rt],["Half-Life",comp.hl],["Reconstitution",comp.rec]].map(([l,v])=>(
            <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--bs)'}}>
              <span style={{fontSize:11,color:'var(--t3)'}}>{l}</span>
              <span style={{fontSize:11,fontWeight:500,textAlign:'right',maxWidth:'60%',color:'var(--t1)'}}>{v}</span>
            </div>
          ))}
        </div>

        <div style={{fontSize:10,color:'var(--t3)',textAlign:'center',padding:'12px 0 32px',lineHeight:1.5,fontStyle:'italic'}}>
          Information provided for educational research purposes only. Always consult qualified professionals. Individual responses vary. Quality of research materials affects outcomes.
        </div>
      </div></div>
    </div>
  );
}

/* ── Journal Page ── */
function JournalPage({journal,uJ,bk}){
  const[showAdd,setShowAdd]=useState(false);
  const[editing,setEditing]=useState(null);
  const[title,setTitle]=useState("");
  const[content,setContent]=useState("");
  const[entryDate,setEntryDate]=useState(today());
  const[confirmDel,setConfirmDel]=useState(null);

  const openNew=()=>{
    setEditing(null);setTitle("");setContent("");setEntryDate(today());setShowAdd(true);
  };
  const openEdit=(e)=>{
    setEditing(e);setTitle(e.title);setContent(e.content);setEntryDate(e.date);setShowAdd(true);
  };
  const save=()=>{
    if(!title.trim()&&!content.trim())return;
    if(editing){
      uJ(journal.map(j=>j.id===editing.id?{...j,title:title.trim()||"Untitled",content,date:entryDate,updated:new Date().toISOString()}:j));
    } else {
      uJ([...journal,{id:gid(),title:title.trim()||"Untitled",content,date:entryDate,created:new Date().toISOString()}]);
    }
    setShowAdd(false);
  };
  const del=(id)=>{uJ(journal.filter(j=>j.id!==id));setConfirmDel(null)};

  const sorted=[...journal].sort((a,b)=>(b.date||"").localeCompare(a.date||""));

  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">Journal</div><button className="bsm" onClick={openNew}><X.Pl/> New</button></div>
      <div className="cnt"><div className="pad fin">
        <div style={{fontSize:13,color:'var(--t2)',marginBottom:14}}>Personal research notes, observations, and reflections</div>

        {sorted.length===0 ? (
          <div className="em"><div className="emi"><X.Pen/></div><div className="emt">No entries yet</div><div className="emd">Tap + New to create your first entry</div></div>
        ) : sorted.map(e=>(
          <div key={e.id} className="cd" onClick={()=>openEdit(e)}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:6}}>
              <div style={{flex:1}}>
                <div className="cdt" style={{marginBottom:3}}>{e.title||"Untitled"}</div>
                <div style={{fontSize:10,color:'var(--t3)'}}>{fmt(e.date)}</div>
              </div>
              <button onClick={ev=>{ev.stopPropagation();setConfirmDel(e.id)}} style={{background:'none',border:'none',color:'var(--t3)',cursor:'pointer',padding:4}}><X.Tr/></button>
            </div>
            <div style={{fontSize:12,color:'var(--t2)',lineHeight:1.5,display:'-webkit-box',WebkitLineClamp:3,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{e.content}</div>
          </div>
        ))}

        {confirmDel && (
          <div className="edit-overlay" onClick={()=>setConfirmDel(null)}>
            <div className="edit-sheet slu" onClick={ev=>ev.stopPropagation()}>
              <div className="edit-sheet-handle"/>
              <div style={{fontSize:17,fontWeight:600,marginBottom:8}}>Delete Entry?</div>
              <div style={{fontSize:13,color:'var(--t2)',marginBottom:20}}>This cannot be undone.</div>
              <div style={{display:'flex',gap:8}}>
                <button className="bs2" style={{flex:1}} onClick={()=>setConfirmDel(null)}>Cancel</button>
                <button className="bp" style={{flex:1,background:'var(--no)'}} onClick={()=>del(confirmDel)}>Delete</button>
              </div>
            </div>
          </div>
        )}

        {showAdd && (
          <div className="edit-overlay" onClick={()=>setShowAdd(false)}>
            <div className="edit-sheet slu" onClick={ev=>ev.stopPropagation()} style={{maxHeight:'90vh',overflowY:'auto'}}>
              <div className="edit-sheet-handle"/>
              <div style={{fontSize:17,fontWeight:600,marginBottom:12}}>{editing?"Edit Entry":"New Entry"}</div>
              <div className="fg"><label className="fl">Title</label><input className="fi" placeholder="Entry title..." value={title} onChange={e=>setTitle(e.target.value)}/></div>
              <div className="fg"><label className="fl">Date</label><input className="fi" type="date" value={entryDate} onChange={e=>setEntryDate(e.target.value)}/></div>
              <div className="fg"><label className="fl">Content</label><textarea className="fta" style={{minHeight:200}} placeholder="Record your observations, protocol notes, research thoughts..." value={content} onChange={e=>setContent(e.target.value)}/></div>
              <div style={{display:'flex',gap:8}}>
                <button className="bs2" style={{flex:1}} onClick={()=>setShowAdd(false)}>Cancel</button>
                <button className="bp" style={{flex:1}} onClick={save}>{editing?"Save Changes":"Create Entry"}</button>
              </div>
            </div>
          </div>
        )}
      </div></div>
    </div>
  );
}

/* ══════════════════════════════════════════
   CALENDAR PAGE
   ══════════════════════════════════════════ */

const DOT_COLORS = ["#3b82f6","#f5a623","#10b981","#a855f7","#ef4444","#ec4899","#06b6d4","#f97316","#6366f1","#14b8a6"];

function CalendarPage({logs,uL,nav,proto,inv,uI,lastDoses,uLD}){
  const now=new Date();
  const[year,setYear]=useState(now.getFullYear());
  const[month,setMonth]=useState(now.getMonth());
  const[selDay,setSelDay]=useState(today());
  const[editLog,setEditLog]=useState(null);
  const[editDose,setEditDose]=useState("");
  const[editRoute,setEditRoute]=useState("");
  const[editSite,setEditSite]=useState("");
  const[editNote,setEditNote]=useState("");
  const[editDate,setEditDate]=useState("");
  const[editTime,setEditTime]=useState("");
  const[confirmDel,setConfirmDel]=useState(null);
  const[showAdd,setShowAdd]=useState(false);
  // Add dose state - mirrors LogDP
  const activeProtos=(proto||[]).filter(p=>p.status==="active");
  const[addProtoId,setAddProtoId]=useState(activeProtos[0]?.id||"");
  const[addPid,setAddPid]=useState(DB[0].id);
  const[addDoseVal,setAddDoseVal]=useState("");
  const[addDoseUnit,setAddDoseUnit]=useState("mcg");
  const[addRoute,setAddRoute]=useState("SubQ");
  const[addSite,setAddSite]=useState("Abdomen");
  const[addNote,setAddNote]=useState("");
  const[addDate,setAddDate]=useState(selDay);
  const[addTime,setAddTime]=useState(new Date().toLocaleTimeString("en-US",{hour12:false,hour:'2-digit',minute:'2-digit'}));

  const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
  const DOWS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  // Build a color map: each unique peptideId gets a stable color
  const colorMap=useMemo(()=>{
    const ids=[...new Set(logs.map(l=>l.peptideId))];
    const m={};
    ids.forEach((id,i)=>{m[id]=DOT_COLORS[i%DOT_COLORS.length]});
    return m;
  },[logs]);

  // Get logs indexed by date string
  const logsByDate=useMemo(()=>{
    const m={};
    logs.forEach(l=>{if(!m[l.date])m[l.date]=[];m[l.date].push(l)});
    return m;
  },[logs]);

  // Calendar grid
  const firstDay=new Date(year,month,1).getDay();
  const daysInMonth=new Date(year,month+1,0).getDate();
  const daysInPrev=new Date(year,month,0).getDate();
  const totalCells=Math.ceil((firstDay+daysInMonth)/7)*7;

  const cells=[];
  for(let i=0;i<totalCells;i++){
    const dayNum=i-firstDay+1;
    if(dayNum<1){
      const d=daysInPrev+dayNum;
      const pm=month===0?11:month-1;
      const py=month===0?year-1:year;
      cells.push({day:d,month:pm,year:py,other:true});
    } else if(dayNum>daysInMonth){
      const d=dayNum-daysInMonth;
      const nm2=month===11?0:month+1;
      const ny=month===11?year+1:year;
      cells.push({day:d,month:nm2,year:ny,other:true});
    } else {
      cells.push({day:dayNum,month,year,other:false});
    }
  }

  const cellDate=(c)=>{
    const mm=String(c.month+1).padStart(2,'0');
    const dd=String(c.day).padStart(2,'0');
    return `${c.year}-${mm}-${dd}`;
  };

  const prevMonth=()=>{if(month===0){setMonth(11);setYear(year-1)}else setMonth(month-1)};
  const nextMonth=()=>{if(month===11){setMonth(0);setYear(year+1)}else setMonth(month+1)};
  const goToday=()=>{const n=new Date();setYear(n.getFullYear());setMonth(n.getMonth());setSelDay(today())};

  const selectedLogs=(logsByDate[selDay]||[]).sort((a,b)=>a.time>b.time?1:-1);

  const startEdit=(l)=>{
    setEditLog(l);
    setEditDose(l.dose||"");
    setEditRoute(l.route||"SubQ");
    setEditSite(l.site||"Abdomen");
    setEditNote(l.note||"");
    setEditDate(l.date||today());
    // Convert display time back to 24h for input
    const t=l.time||"";
    try{const d=new Date("2000-01-01 "+t);setEditTime(d.toLocaleTimeString("en-US",{hour12:false,hour:'2-digit',minute:'2-digit'}))}catch{setEditTime("12:00")}
  };

  const saveEdit=()=>{
    if(!editLog) return;
    const tp=editTime.split(":");
    const displayTime=new Date(2000,0,1,parseInt(tp[0]),parseInt(tp[1])).toLocaleTimeString("en-US",{hour:'numeric',minute:'2-digit'});
    const updated=logs.map(l=>l.id===editLog.id?{...l,dose:editDose,route:editRoute,site:editSite,note:editNote,date:editDate,time:displayTime}:l);
    uL(updated);
    setEditLog(null);
  };

  const openAdd=()=>{
    const defProto=activeProtos[0];
    setAddProtoId(defProto?.id||"");
    const defPeps=defProto?.peptides||[];
    const firstPid=defPeps[0]||DB[0].id;
    setAddPid(firstPid);
    const mem=lastDoses?.[firstPid];
    if(mem){setAddDoseVal(mem.val);setAddDoseUnit(mem.unit)}
    else{const c=DB.find(x=>x.id===firstPid);setAddDoseVal(c?.dose?.match(/([\d.]+)/)?.[1]||"");setAddDoseUnit("mcg")}
    setAddRoute("SubQ");setAddSite("Abdomen");setAddNote("");
    setAddDate(selDay);
    setAddTime(new Date().toLocaleTimeString("en-US",{hour12:false,hour:'2-digit',minute:'2-digit'}));
    setShowAdd(true);
  };

  // Derived state for add sheet
  const addSelProto=proto?.find(p=>p.id===addProtoId)||null;
  const addAvailPeps=useMemo(()=>{
    if(addSelProto)return addSelProto.peptides.map(id=>({id,name:compName(id,proto)}));
    return DB.map(c=>({id:c.id,name:c.nm}));
  },[addSelProto,proto]);

  const addReconData=useMemo(()=>{
    if(!proto)return null;
    for(const p of proto){
      if(!p.vialAmts||!p.bacWater)continue;
      const bac=parseFloat(p.bacWater);if(!bac||bac<=0)continue;
      if(p.peptides?.includes(addPid)){
        const directMg=parseFloat(p.vialAmts[addPid]);
        if(directMg>0)return{mg:directMg,bac,concMcgPerMl:(directMg*1000)/bac,protoName:p.name};
        const comp=DB.find(x=>x.id===addPid);
        if(comp?.parts){let tot=0;comp.parts.forEach(part=>{tot+=parseFloat(p.vialAmts[addPid+"__"+part])||0});if(tot>0)return{mg:tot,bac,concMcgPerMl:(tot*1000)/bac,protoName:p.name}}
      }
    }
    if(addSelProto?.vialAmts&&addSelProto.bacWater){
      const bac=parseFloat(addSelProto.bacWater);if(bac>0){
        const directMg=parseFloat(addSelProto.vialAmts[addPid]);
        if(directMg>0)return{mg:directMg,bac,concMcgPerMl:(directMg*1000)/bac,protoName:addSelProto.name};
        const comp=DB.find(x=>x.id===addPid);
        if(comp?.parts){let tot=0;comp.parts.forEach(part=>{tot+=parseFloat(addSelProto.vialAmts[addPid+"__"+part])||0});if(tot>0)return{mg:tot,bac,concMcgPerMl:(tot*1000)/bac,protoName:addSelProto.name}}
      }
    }
    return null;
  },[addPid,proto,addSelProto]);

  const addNumVal=parseFloat(addDoseVal)||0;
  let addMcg=0,addMg=0,addUnits=0,addMl=0;
  if(addReconData&&addNumVal>0){
    if(addDoseUnit==="mcg"){addMcg=addNumVal;addMg=addNumVal/1000;addMl=addNumVal/addReconData.concMcgPerMl;addUnits=addMl*100}
    else if(addDoseUnit==="mg"){addMg=addNumVal;addMcg=addNumVal*1000;addMl=addMcg/addReconData.concMcgPerMl;addUnits=addMl*100}
    else{addUnits=addNumVal;addMl=addNumVal/100;addMcg=addMl*addReconData.concMcgPerMl;addMg=addMcg/1000}
  }

  const saveAdd=()=>{
    const tp=addTime.split(":");
    const displayTime=new Date(2000,0,1,parseInt(tp[0]),parseInt(tp[1])).toLocaleTimeString("en-US",{hour:'numeric',minute:'2-digit'});
    const doseStr=addReconData?`${addNumVal} ${addDoseUnit}`:`${addDoseVal}`;
    const pName=compName(addPid,proto);
    uL([...logs,{id:gid(),protocolId:addSelProto?.id||null,peptideId:addPid,peptideName:pName,dose:doseStr,route:addRoute,site:addSite,note:addNote,date:addDate,time:displayTime}]);
    // Remember dose
    if(uLD){const newLD={...(lastDoses||{}),[addPid]:{val:addDoseVal,unit:addDoseUnit}};uLD(newLD)}
    // Deduct inventory
    if(addSelProto&&addReconData&&addMl>0&&uI){
      const updated=(inv||[]).map(item=>{
        if(item.protocolId===addSelProto.id&&item.bacWater){const totalMl=parseFloat(item.bacWater)||0;const usedMl=parseFloat(item.usedMl||0)+addMl;return{...item,usedMl:Math.min(usedMl,totalMl)}}
        return item;
      });
      uI(updated);
    }
    setShowAdd(false);
    setSelDay(addDate);
  };

  const deleteLog=(id)=>{
    uL(logs.filter(l=>l.id!==id));
    setConfirmDel(null);
  };

  return(
    <div className="pad fin">
      <div className="cal-hd">
        <div>
          <div className="cal-hd-t">{MONTHS[month]} {year}</div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:6}}>
          <button className="cal-today-btn" onClick={goToday}>Today</button>
          <div className="cal-hd-btns">
            <button className="cal-hd-btn" onClick={prevMonth}><X.ChL/></button>
            <button className="cal-hd-btn" onClick={nextMonth}><X.ChR/></button>
          </div>
        </div>
      </div>

      <div className="cal-grid">
        {DOWS.map(d=><div key={d} className="cal-dow">{d}</div>)}
        {cells.map((c,i)=>{
          const ds=cellDate(c);
          const isToday=ds===today();
          const isSel=ds===selDay;
          const dayLogs=logsByDate[ds]||[];
          const uniquePeps=[...new Set(dayLogs.map(l=>l.peptideId))];

          return(
            <div key={i} className={`cal-day${c.other?' other':''}${isToday?' today':''}${isSel?' sel':''}`}
              onClick={()=>{if(!c.other)setSelDay(ds)}}>
              <span>{c.day}</span>
              {uniquePeps.length>0 && !c.other && (
                <div className="cal-dots">
                  {uniquePeps.slice(0,4).map((pid,j)=>(
                    <div key={j} className="cal-dot" style={{background:colorMap[pid]||'var(--ac)'}}/>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      {Object.keys(colorMap).length>0 && (
        <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:16}}>
          {Object.entries(colorMap).map(([pid,color])=>{
            const c=DB.find(x=>x.id===pid);
            return(
              <div key={pid} style={{display:'flex',alignItems:'center',gap:4,fontSize:10,color:'var(--t2)'}}>
                <div style={{width:8,height:8,borderRadius:'50%',background:color,flexShrink:0}}/>
                <span>{c?.nm||pid}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected day header */}
      <div className="sec" style={{marginTop:4}}>
        <div className="sect">{selDay===today()?"Today":fmt(selDay)}</div>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <div style={{fontSize:12,color:'var(--t3)'}}>{selectedLogs.length} dose{selectedLogs.length!==1?'s':''}</div>
          <button className="bsm" onClick={openAdd}><X.Pl/> Add</button>
        </div>
      </div>

      {/* Dose logs for selected day */}
      {selectedLogs.length===0 ? (
        <div style={{textAlign:'center',padding:'24px 0',color:'var(--t3)',fontSize:13}}>No doses recorded on this day</div>
      ) : (
        selectedLogs.map(l=>{
          const c=DB.find(x=>x.id===l.peptideId);
          const dotColor=colorMap[l.peptideId]||'var(--ac)';
          return(
            <div key={l.id} className="log-card">
              <div style={{display:'flex',alignItems:'center',gap:10}}>
                <div style={{width:10,height:10,borderRadius:'50%',background:dotColor,flexShrink:0}}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:600}}>{l.peptideName}</div>
                  <div style={{fontSize:11,color:'var(--t3)',display:'flex',gap:8,marginTop:2}}>
                    <span>{l.dose}</span>
                    <span>{l.route}</span>
                    {l.site && l.site!=="N/A" && <span>{l.site}</span>}
                  </div>
                  {l.note && <div style={{fontSize:11,color:'var(--t3)',marginTop:3,fontStyle:'italic'}}>{l.note}</div>}
                </div>
                <div style={{fontSize:12,color:'var(--t3)',whiteSpace:'nowrap'}}>{l.time}</div>
              </div>
              <div className="log-actions">
                <button className="log-act-btn log-edit" onClick={()=>startEdit(l)}><X.Pen/> Edit</button>
                <button className="log-act-btn log-del" onClick={()=>setConfirmDel(l.id)}><X.Tr/> Delete</button>
              </div>
            </div>
          );
        })
      )}

      {/* Confirm delete modal */}
      {confirmDel && (
        <div className="edit-overlay" onClick={()=>setConfirmDel(null)}>
          <div className="edit-sheet slu" onClick={e=>e.stopPropagation()}>
            <div className="edit-sheet-handle"/>
            <div style={{fontSize:17,fontWeight:600,marginBottom:8}}>Delete Dose?</div>
            <div style={{fontSize:13,color:'var(--t2)',marginBottom:20}}>This action cannot be undone.</div>
            <div style={{display:'flex',gap:8}}>
              <button className="bs2" style={{flex:1}} onClick={()=>setConfirmDel(null)}>Cancel</button>
              <button className="bp" style={{flex:1,background:'var(--no)'}} onClick={()=>deleteLog(confirmDel)}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit sheet */}
      {editLog && (
        <div className="edit-overlay" onClick={()=>setEditLog(null)}>
          <div className="edit-sheet slu" onClick={e=>e.stopPropagation()}>
            <div className="edit-sheet-handle"/>
            <div style={{fontSize:17,fontWeight:600,marginBottom:4}}>Edit Dose</div>
            <div style={{fontSize:12,color:'var(--t2)',marginBottom:16}}>{editLog.peptideName}</div>
            <div className="fg"><label className="fl">Dose</label><input className="fi" value={editDose} onChange={e=>setEditDose(e.target.value)}/></div>
            <div className="fg"><label className="fl">Route</label><select className="fsl" value={editRoute} onChange={e=>setEditRoute(e.target.value)}>{["SubQ","IM","Oral","Nasal","Topical","Sublingual","IV"].map(o=><option key={o}>{o}</option>)}</select></div>
            <div className="fg"><label className="fl">Site</label><select className="fsl" value={editSite} onChange={e=>setEditSite(e.target.value)}>{["Abdomen","Upper Arm","Thigh","Glute","Deltoid","N/A"].map(o=><option key={o}>{o}</option>)}</select></div>
            <div style={{display:'flex',gap:8}}>
              <div className="fg" style={{flex:1}}><label className="fl">Date</label><input className="fi" type="date" value={editDate} onChange={e=>setEditDate(e.target.value)}/></div>
              <div className="fg" style={{flex:1}}><label className="fl">Time</label><input className="fi" type="time" value={editTime} onChange={e=>setEditTime(e.target.value)}/></div>
            </div>
            <div className="fg"><label className="fl">Notes</label><textarea className="fta" value={editNote} onChange={e=>setEditNote(e.target.value)}/></div>
            <div style={{display:'flex',gap:8}}>
              <button className="bs2" style={{flex:1}} onClick={()=>setEditLog(null)}>Cancel</button>
              <button className="bp" style={{flex:1}} onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Add dose sheet — full version matching Log Dose page */}
      {showAdd && (
        <div className="edit-overlay" onClick={()=>setShowAdd(false)}>
          <div className="edit-sheet slu" onClick={e=>e.stopPropagation()} style={{maxHeight:'90vh',overflowY:'auto'}}>
            <div className="edit-sheet-handle"/>
            <div style={{fontSize:17,fontWeight:600,marginBottom:12}}>Add Dose</div>

            {activeProtos.length>0 && (
              <div className="fg"><label className="fl">Protocol</label>
                <select className="fsl" value={addProtoId} onChange={e=>{
                  setAddProtoId(e.target.value);
                  const p=proto?.find(x=>x.id===e.target.value);
                  if(p?.peptides?.[0])setAddPid(p.peptides[0]);
                }}>
                  {activeProtos.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                  <option value="">— No Protocol —</option>
                </select>
              </div>
            )}

            <div className="fg"><label className="fl">Compound</label>
              <select className="fsl" value={addPid} onChange={e=>{
                setAddPid(e.target.value);
                const mem=lastDoses?.[e.target.value];
                if(mem){setAddDoseVal(mem.val);setAddDoseUnit(mem.unit)}
                else{const c=DB.find(x=>x.id===e.target.value);setAddDoseVal(c?.dose?.match(/([\d.]+)/)?.[1]||"");setAddDoseUnit("mcg")}
              }}>
                {addAvailPeps.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>

            <div className="fg"><label className="fl">Dose</label>
              <div style={{display:'flex',gap:6}}>
                <input className="fi" type="number" step="any" value={addDoseVal} onChange={e=>setAddDoseVal(e.target.value)} style={{flex:1}}/>
                <select className="fsl" value={addDoseUnit} onChange={e=>setAddDoseUnit(e.target.value)} style={{width:85}}>
                  <option value="mcg">mcg</option><option value="mg">mg</option><option value="units">units</option>
                </select>
              </div>
            </div>

            {addReconData && addNumVal>0 && (
              <div style={{background:'var(--b2)',borderRadius:12,padding:12,marginBottom:12}}>
                <SyringeVis units={Math.min(addUnits,100)}/>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6,fontSize:11}}>
                  <div style={{textAlign:'center',padding:6,borderRadius:8,background:'var(--ad)'}}>
                    <div style={{fontSize:16,fontWeight:700,color:'var(--ac)'}}>{addUnits.toFixed(1)}</div>
                    <div style={{color:'var(--t3)',fontSize:9,marginTop:1}}>units</div>
                  </div>
                  <div style={{textAlign:'center',padding:6,borderRadius:8,background:'var(--gd)'}}>
                    <div style={{fontSize:16,fontWeight:700,color:'var(--go)'}}>{addMl.toFixed(3)}</div>
                    <div style={{color:'var(--t3)',fontSize:9,marginTop:1}}>mL</div>
                  </div>
                  <div style={{textAlign:'center',padding:6,borderRadius:8,background:'var(--b3)'}}>
                    <div style={{fontSize:16,fontWeight:700,color:'var(--t1)'}}>{addMcg.toFixed(1)}</div>
                    <div style={{color:'var(--t3)',fontSize:9,marginTop:1}}>mcg (total)</div>
                  </div>
                  <div style={{textAlign:'center',padding:6,borderRadius:8,background:'var(--b3)'}}>
                    <div style={{fontSize:16,fontWeight:700,color:'var(--t1)'}}>{addMg.toFixed(3)}</div>
                    <div style={{color:'var(--t3)',fontSize:9,marginTop:1}}>mg (total)</div>
                  </div>
                </div>
                {/* Per-compound breakdown */}
                {addSelProto&&addSelProto.vialAmts&&addMl>0&&(()=>{
                  const bac=parseFloat(addSelProto.bacWater)||1;
                  const breakdown=[];
                  (addSelProto.peptides||[]).forEach(cpid=>{
                    const comp=DB.find(x=>x.id===cpid);
                    if(comp?.parts&&comp.parts.length>0){
                      comp.parts.forEach(part=>{
                        const key=cpid+"__"+part;
                        const partMg=parseFloat(addSelProto.vialAmts[key])||0;
                        if(partMg>0){const partConc=(partMg*1000)/bac;const dMcg=partConc*addMl;breakdown.push({name:part,mgInVial:partMg,deliveredMcg:dMcg,deliveredMg:dMcg/1000})}
                      });
                    } else {
                      const compMg=parseFloat(addSelProto.vialAmts[cpid])||0;
                      if(compMg>0){const nm2=comp?.nm||(addSelProto.customNames?.[cpid])||cpid;const compConc=(compMg*1000)/bac;const dMcg=compConc*addMl;breakdown.push({name:nm2,mgInVial:compMg,deliveredMcg:dMcg,deliveredMg:dMcg/1000})}
                    }
                  });
                  if(breakdown.length>1){
                    return(
                      <div style={{marginTop:8,borderTop:'1px solid var(--bd)',paddingTop:8}}>
                        <div style={{fontSize:10,fontWeight:600,color:'var(--t2)',marginBottom:4}}>Per-Compound Breakdown</div>
                        {breakdown.map((b,i)=>(
                          <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'4px 0',borderBottom:i<breakdown.length-1?'1px solid var(--bs)':'none'}}>
                            <div style={{fontSize:11,fontWeight:600,color:'var(--t1)'}}>{b.name}</div>
                            <div style={{fontSize:12,fontWeight:700,color:'var(--ac)'}}>{b.deliveredMcg>=1000?b.deliveredMg.toFixed(2)+" mg":b.deliveredMcg.toFixed(1)+" mcg"}</div>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  return null;
                })()}
                <div style={{fontSize:9,color:'var(--t3)',textAlign:'center',marginTop:6}}>
                  {addReconData.mg}mg in {addReconData.bac}mL ({addReconData.concMcgPerMl.toFixed(0)} mcg/mL)
                </div>
              </div>
            )}

            {!addReconData && addNumVal>0 && (
              <div style={{background:'var(--b3)',borderRadius:8,padding:8,marginBottom:10,fontSize:10,color:'var(--t3)',textAlign:'center'}}>
                No reconstitution data. Create a protocol with vial contents to enable calculations.
              </div>
            )}

            <div className="fg"><label className="fl">Route</label><select className="fsl" value={addRoute} onChange={e=>setAddRoute(e.target.value)}>{["SubQ","IM","Oral","Nasal","Topical","Sublingual","IV"].map(o=><option key={o}>{o}</option>)}</select></div>
            <div className="fg"><label className="fl">Site</label><select className="fsl" value={addSite} onChange={e=>setAddSite(e.target.value)}>{["Abdomen","Upper Arm","Thigh","Glute","Deltoid","N/A"].map(o=><option key={o}>{o}</option>)}</select></div>
            <div style={{display:'flex',gap:8}}>
              <div className="fg" style={{flex:1}}><label className="fl">Date</label><input className="fi" type="date" value={addDate} onChange={e=>setAddDate(e.target.value)}/></div>
              <div className="fg" style={{flex:1}}><label className="fl">Time</label><input className="fi" type="time" value={addTime} onChange={e=>setAddTime(e.target.value)}/></div>
            </div>
            <div className="fg"><label className="fl">Notes</label><textarea className="fta" value={addNote} onChange={e=>setAddNote(e.target.value)}/></div>
            <div style={{display:'flex',gap:8}}>
              <button className="bs2" style={{flex:1}} onClick={()=>setShowAdd(false)}>Cancel</button>
              <button className="bp" style={{flex:1}} onClick={saveAdd}>Log Dose</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   SUB PAGES
   ══════════════════════════════════════════ */

function AddP({bk,proto,uP,inv,uI,prem,setPw}){
  const FREE_LIMIT=2;
  const[nm,sn]=useState("");
  const[mode,setMode]=useState("library"); // "library" or "custom"
  // Library mode
  const[sl,ss]=useState([]);
  const[vialAmts,setVialAmts]=useState({});
  const[q,sq]=useState("");
  // Custom blend mode
  const[customComps,setCustomComps]=useState([{name:"",mg:""}]);
  // Shared
  const[bacWater,setBacWater]=useState("2");
  const[fr,sf]=useState("Daily");
  const[dr,sdr]=useState("6 weeks");
  const[nt,snt]=useState("");

  const fl=DB.filter(c=>!q||c.nm.toLowerCase().includes(q.toLowerCase()));
  const tg=id=>{
    ss(p=>{
      const willBeAdding=!p.includes(id);
      // Enforce free limit when adding
      if(willBeAdding && !prem && p.length>=FREE_LIMIT){
        setPw(true);
        return p;
      }
      const next=p.includes(id)?p.filter(x=>x!==id):[...p,id];
      const comp=DB.find(x=>x.id===id);
      if(!p.includes(id)){
        // Adding compound
        if(comp?.parts&&comp.parts.length>0){
          // Initialize a key for each part
          setVialAmts(prev=>{
            const n={...prev};
            comp.parts.forEach(part=>{n[id+"__"+part]=""});
            return n;
          });
        } else {
          setVialAmts(prev=>({...prev,[id]:""}));
        }
      } else {
        // Removing compound
        setVialAmts(prev=>{
          const n={...prev};
          delete n[id];
          if(comp?.parts){comp.parts.forEach(part=>{delete n[id+"__"+part]})}
          return n;
        });
      }
      return next;
    });
  };

  // Custom blend helpers
  const addCustomComp=()=>{
    if(!prem && customComps.length>=FREE_LIMIT){setPw(true);return}
    setCustomComps(p=>[...p,{name:"",mg:""}]);
  };
  const removeCustomComp=(i)=>setCustomComps(p=>p.filter((_,j)=>j!==i));
  const updateCustomComp=(i,field,val)=>setCustomComps(p=>p.map((c,j)=>j===i?{...c,[field]:val}:c));
  const validCustom=customComps.filter(c=>c.name.trim());

  // Derive names
  const libAutoName=sl.map(id=>DB.find(c=>c.id===id)?.nm||id).join(" + ");
  const customAutoName=validCustom.map(c=>c.name.trim()).join(" + ")||"Custom Blend";

  const hasContent=mode==="library"?sl.length>0:validCustom.length>0;
  const autoName=mode==="library"?libAutoName:customAutoName;

  const FREE_PROTO_LIMIT=2;
  const canCreateProto=prem||proto.length<FREE_PROTO_LIMIT;

  const doSv=()=>{
    if(!hasContent)return;
    if(!canCreateProto){setPw(true);return;}
    const name=nm.trim()||autoName;
    const bac=parseFloat(bacWater)||2;

    if(mode==="library"){
      const newProto={id:gid(),name,peptides:sl,vialAmts:{...vialAmts},bacWater:bac,frequency:fr,duration:dr,notes:nt,status:"active",startDate:today()};
      uP([...proto,newProto]);
      // Build concentration string, handling blend parts
      const concParts=[];
      sl.forEach(id=>{
        const c=DB.find(x=>x.id===id);
        if(c?.parts&&c.parts.length>1){
          c.parts.forEach(part=>{
            const key=id+"__"+part;
            concParts.push(`${part} ${vialAmts[key]||"?"}mg`);
          });
        } else {
          concParts.push(`${c?.nm||id} ${vialAmts[id]||"?"}mg`);
        }
      });
      const invItem={id:gid(),peptideId:sl.length===1?sl[0]:"blend",name,quantity:1,
        concentration:concParts.join(" + "),
        supplier:"",expiry:"",addedDate:today(),bacWater:bac,vialAmts:{...vialAmts},protocolId:newProto.id};
      uI([...inv,invItem]);
    } else {
      // Custom blend
      const customVialAmts={};
      const customPeptideIds=[];
      validCustom.forEach((c,i)=>{
        const cid="custom_"+gid()+"_"+i;
        customPeptideIds.push(cid);
        customVialAmts[cid]=c.mg;
      });
      const newProto={id:gid(),name,peptides:customPeptideIds,vialAmts:customVialAmts,bacWater:bac,
        frequency:fr,duration:dr,notes:nt,status:"active",startDate:today(),
        customNames:validCustom.reduce((acc,c,i)=>{acc[customPeptideIds[i]]=c.name.trim();return acc},{})};
      uP([...proto,newProto]);
      const invItem={id:gid(),peptideId:"blend",name,quantity:1,
        concentration:validCustom.map(c=>`${c.name.trim()} ${c.mg||"?"}mg`).join(" + "),
        supplier:"",expiry:"",addedDate:today(),bacWater:bac,vialAmts:customVialAmts,protocolId:newProto.id,
        customNames:newProto.customNames};
      uI([...inv,invItem]);
    }
    bk();
  };

  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">New Protocol</div>
        <button className="bsm" onClick={doSv}>{canCreateProto?'Save':<><X.Lk/> Pro</>}</button>
      </div>
      <div className="cnt"><div className="pad fin">

        {/* Protocol limit warning */}
        {!prem && (
          <div onClick={!canCreateProto?()=>setPw(true):undefined}
            style={{background:canCreateProto?'var(--b2)':'linear-gradient(135deg,var(--gd),var(--ad))',border:`1px solid ${canCreateProto?'var(--bd)':'var(--ag)'}`,borderRadius:10,padding:'8px 12px',marginBottom:14,display:'flex',alignItems:'center',gap:8,fontSize:11,cursor:canCreateProto?'default':'pointer'}}>
            {canCreateProto?<X.Ac/>:<X.Lk/>}
            <span style={{color:'var(--t2)',flex:1}}>
              {canCreateProto
                ?<>Free plan: <strong style={{color:'var(--t1)'}}>{proto.length}/{FREE_PROTO_LIMIT}</strong> protocols used — {FREE_PROTO_LIMIT-proto.length} remaining</>
                :<>Free limit reached. <strong style={{color:'var(--go)'}}>Upgrade to create unlimited protocols</strong></>
              }
            </span>
          </div>
        )}

        <div className="fg">
          <label className="fl">Protocol Name <span style={{fontWeight:400,textTransform:'none',letterSpacing:0}}>(optional)</span></label>
          <input className="fi" placeholder={hasContent?autoName:"Auto-named from compounds"} value={nm} onChange={e=>sn(e.target.value)}/>
        </div>

        {/* Mode toggle */}
        <div style={{display:'flex',gap:6,marginBottom:16}}>
          <button className={`cp ${mode==='library'?'on':''}`} onClick={()=>setMode('library')} style={{flex:1,textAlign:'center',padding:'10px 0',fontSize:13}}>Select Compounds</button>
          <button className={`cp ${mode==='custom'?'on':''}`} onClick={()=>setMode('custom')} style={{flex:1,textAlign:'center',padding:'10px 0',fontSize:13}}>Custom Blend</button>
        </div>

        {mode==="library" && (
          <>
            <div className="fg"><label className="fl">Select Compounds</label>
              <input className="fi" placeholder="Search..." value={q} onChange={e=>sq(e.target.value)} style={{marginBottom:6}}/>
              <div style={{maxHeight:180,overflowY:'auto',display:'flex',flexWrap:'wrap',gap:5}}>{fl.map(c=><button key={c.id} className={`cp ${sl.includes(c.id)?'on':''}`} onClick={()=>tg(c.id)} style={{fontSize:11}}>{sl.includes(c.id)?"✓ ":""}{c.nm}</button>)}</div>
              {sl.length>0&&<div style={{marginTop:6,fontSize:11,color:'var(--ac)',display:'flex',alignItems:'center',gap:8}}>
                <span>{sl.length} selected</span>
                {!prem && <span style={{color:'var(--t3)',fontSize:10}}>· {FREE_LIMIT-sl.length>0?`${FREE_LIMIT-sl.length} free remaining`:`Free limit reached`}</span>}
              </div>}
              {!prem && sl.length===0 && <div style={{marginTop:6,fontSize:10,color:'var(--t3)',display:'flex',alignItems:'center',gap:4}}><X.Lk/> Free plan: up to {FREE_LIMIT} compounds. <span onClick={()=>setPw(true)} style={{color:'var(--go)',cursor:'pointer',fontWeight:600}}>Upgrade</span></div>}
            </div>
            {sl.length>0 && (
              <>
                <div style={{fontSize:13,fontWeight:600,marginBottom:8,color:'var(--t1)'}}>Vial Contents</div>
                {sl.map(id=>{
                  const c=DB.find(x=>x.id===id);
                  const hasParts=c?.parts&&c.parts.length>0;
                  if(hasParts){
                    return(
                      <div key={id} style={{background:'var(--b3)',borderRadius:12,padding:12,marginBottom:10,border:'1px solid var(--bd)'}}>
                        <div style={{fontSize:12,fontWeight:600,color:'var(--t2)',marginBottom:8}}>{c.nm}</div>
                        {c.parts.map(part=>{
                          const key=id+"__"+part;
                          return(
                            <div key={key} className="fg" style={{marginBottom:6}}>
                              <label className="fl">{part} (mg in vial)</label>
                              <input className="fi" type="number" step="0.1" placeholder="e.g. 5" value={vialAmts[key]||""} onChange={e=>setVialAmts(p=>({...p,[key]:e.target.value}))}/>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }
                  return(
                    <div key={id} className="fg">
                      <label className="fl">{c?.nm||id} (mg in vial)</label>
                      <input className="fi" type="number" step="0.1" placeholder="e.g. 5" value={vialAmts[id]||""} onChange={e=>setVialAmts(p=>({...p,[id]:e.target.value}))}/>
                    </div>
                  );
                })}
              </>
            )}
          </>
        )}

        {mode==="custom" && (
          <>
            <div style={{fontSize:13,fontWeight:600,marginBottom:10,color:'var(--t1)'}}>Build Your Blend</div>
            {customComps.map((comp,i)=>(
              <div key={i} style={{background:'var(--b3)',borderRadius:12,padding:12,marginBottom:10,border:'1px solid var(--bd)'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                  <div style={{fontSize:12,fontWeight:600,color:'var(--t2)'}}>Compound {i+1}</div>
                  {customComps.length>1 && (
                    <button onClick={()=>removeCustomComp(i)} style={{background:'none',border:'none',color:'var(--no)',cursor:'pointer',fontSize:11,fontWeight:600,fontFamily:'inherit'}}>Remove</button>
                  )}
                </div>
                <div className="fg" style={{marginBottom:8}}>
                  <label className="fl">Compound Name</label>
                  <input className="fi" placeholder="e.g. BPC-157, TB-500, Custom Peptide..." value={comp.name} onChange={e=>updateCustomComp(i,'name',e.target.value)}/>
                </div>
                <div className="fg" style={{marginBottom:0}}>
                  <label className="fl">Amount in Vial (mg)</label>
                  <input className="fi" type="number" step="0.1" placeholder="e.g. 5" value={comp.mg} onChange={e=>updateCustomComp(i,'mg',e.target.value)}/>
                </div>
              </div>
            ))}
            <button onClick={addCustomComp} style={{width:'100%',padding:'10px',borderRadius:10,border:'1px dashed var(--bd)',background:'none',color:!prem&&customComps.length>=FREE_LIMIT?'var(--t3)':'var(--ac)',fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',justifyContent:'center',gap:6,marginBottom:14}}>
              {!prem&&customComps.length>=FREE_LIMIT?<><X.Lk/> Upgrade to Add More</>:<><X.Pl/> Add Another Compound</>}
            </button>
            {!prem && <div style={{fontSize:10,color:'var(--t3)',textAlign:'center',marginTop:-8,marginBottom:14}}>Free plan: up to {FREE_LIMIT} compounds per blend</div>}
          </>
        )}

        {/* BAC Water - shown when there are compounds */}
        {hasContent && (
          <>
            <div className="fg">
              <label className="fl">BAC Water / Reconstitution (mL)</label>
              <input className="fi" type="number" step="0.1" placeholder="e.g. 2" value={bacWater} onChange={e=>setBacWater(e.target.value)}/>
            </div>
            {/* Concentration summary */}
            <div style={{background:'var(--b3)',borderRadius:10,padding:12,marginBottom:14,fontSize:12,color:'var(--t2)',lineHeight:1.6}}>
              {mode==="library" ? sl.flatMap(id=>{
                const c=DB.find(x=>x.id===id);
                const bac=parseFloat(bacWater)||1;
                if(c?.parts&&c.parts.length>1){
                  return c.parts.map(part=>{
                    const key=id+"__"+part;
                    const mg=parseFloat(vialAmts[key])||0;
                    const concMcg=(mg*1000)/bac;
                    return mg>0?<div key={key}>{part}: <strong style={{color:'var(--t1)'}}>{concMcg.toFixed(0)} mcg/mL</strong> ({mg}mg in {bac}mL)</div>:null;
                  });
                }
                const mg=parseFloat(vialAmts[id])||0;
                const concMcg=(mg*1000)/bac;
                return mg>0?[<div key={id}>{c?.nm}: <strong style={{color:'var(--t1)'}}>{concMcg.toFixed(0)} mcg/mL</strong> ({mg}mg in {bac}mL)</div>]:[];
              }) : validCustom.map((c,i)=>{
                const mg=parseFloat(c.mg)||0;
                const bac=parseFloat(bacWater)||1;
                const concMcg=(mg*1000)/bac;
                return mg>0?<div key={i}>{c.name}: <strong style={{color:'var(--t1)'}}>{concMcg.toFixed(0)} mcg/mL</strong> ({mg}mg in {bac}mL)</div>:null;
              })}
            </div>
          </>
        )}

        <div className="fg"><label className="fl">Frequency</label><select className="fsl" value={fr} onChange={e=>sf(e.target.value)}>{["Daily","Twice Daily","Every Other Day","3x/Week","Weekly","Bi-Weekly","5on/2off","Custom"].map(o=><option key={o}>{o}</option>)}</select></div>
        <div className="fg"><label className="fl">Duration</label><select className="fsl" value={dr} onChange={e=>sdr(e.target.value)}>{["2 weeks","4 weeks","6 weeks","8 weeks","10 weeks","12 weeks","16 weeks","10 days on/20 off","Ongoing"].map(o=><option key={o}>{o}</option>)}</select></div>
        <div className="fg"><label className="fl">Notes</label><textarea className="fta" placeholder="Optional..." value={nt} onChange={e=>snt(e.target.value)}/></div>
        <button className="bp" onClick={doSv} style={{marginBottom:32,opacity:hasContent?1:.4,background:!canCreateProto?'linear-gradient(135deg,#f5b731,#d49b0e)':undefined}}>
          {canCreateProto?'Create Protocol':<><X.Lk/> Upgrade to Create More</>}
        </button>
      </div></div>
    </div>
  );
}

function PD({d,proto,uP,logs,uL,bk,prem,setPw}){
  if(!d) return null;
  const FREE_LOG_LIMIT=2;
  const pl=logs.filter(l=>l.protocolId===d.id);
  const todayLogs=logs.filter(l=>l.date===today());
  const dy=dsince(d.startDate)+1;
  const setSt=s=>{uP(proto.map(p=>p.id===d.id?{...p,status:s}:p));d.status=s};
  const resolveName=(pid)=>{const c=DB.find(x=>x.id===pid);if(c)return c.nm;if(d.customNames&&d.customNames[pid])return d.customNames[pid];return pid};
  const canLog=prem||todayLogs.length<FREE_LOG_LIMIT;
  const lg=pid=>{
    if(!canLog){setPw&&setPw(true);return}
    const nm=resolveName(pid);const c=DB.find(x=>x.id===pid);const n=new Date();
    uL([...logs,{id:gid(),protocolId:d.id,peptideId:pid,peptideName:nm,dose:c?.dose||"",route:c?.rt?.split(" / ")[0]||"SubQ",date:today(),time:n.toLocaleTimeString("en-US",{hour:'numeric',minute:'2-digit'})}]);
  };
  const logAll=()=>{
    if(!canLog){setPw&&setPw(true);return}
    const n=new Date();
    const timeStr=n.toLocaleTimeString("en-US",{hour:'numeric',minute:'2-digit'});
    const newEntries=[];
    d.peptides.forEach(pid=>{
      const alreadyLogged=pl.some(l=>l.peptideId===pid&&l.date===today());
      if(!alreadyLogged){
        // Free limit check
        if(!prem&&todayLogs.length+newEntries.length>=FREE_LOG_LIMIT)return;
        const nm=resolveName(pid);const c=DB.find(x=>x.id===pid);
        newEntries.push({id:gid(),protocolId:d.id,peptideId:pid,peptideName:nm,dose:c?.dose||"",route:c?.rt?.split(" / ")[0]||"SubQ",date:today(),time:timeStr});
      }
    });
    if(newEntries.length)uL([...logs,...newEntries]);
  };
  const allLoggedToday=d.peptides.every(pid=>pl.some(l=>l.peptideId===pid&&l.date===today()));
  const unloggedCount=d.peptides.filter(pid=>!pl.some(l=>l.peptideId===pid&&l.date===today())).length;
  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">{d.name}</div><span className={`pl ${d.status==='active'?'pla':'plg'}`}>{d.status}</span></div>
      <div className="cnt"><div className="pad fin">
        <div className="stats"><div className="stb"><div className="stv">{dy}</div><div className="stl">Day</div></div><div className="stb"><div className="stv">{pl.length}</div><div className="stl">Doses</div></div><div className="stb"><div className="stv">{d.peptides.length}</div><div className="stl">Compounds</div></div></div>
        <div style={{fontSize:12,color:'var(--t3)',lineHeight:1.8,marginBottom:14}}>
          <div>Frequency: <span style={{color:'var(--t1)'}}>{d.frequency}</span></div>
          <div>Duration: <span style={{color:'var(--t1)'}}>{d.duration}</span></div>
          <div>Started: <span style={{color:'var(--t1)'}}>{fmt(d.startDate)}</span></div>
          {d.bacWater&&<div>Reconstituted: <span style={{color:'var(--t1)'}}>{d.bacWater} mL BAC water</span></div>}
        </div>
        {!prem && (
          <div onClick={()=>setPw&&setPw(true)} style={{background:'linear-gradient(135deg,var(--gd),var(--ad))',border:'1px solid var(--ag)',borderRadius:10,padding:'8px 12px',marginBottom:10,cursor:'pointer',display:'flex',alignItems:'center',gap:8,fontSize:11}}>
            <X.Lk/>
            <span style={{color:'var(--t2)',flex:1}}>
              Free plan: <strong style={{color:'var(--t1)'}}>{todayLogs.length}/{FREE_LOG_LIMIT}</strong> logs today.
              {canLog ? <span style={{color:'var(--t3)'}}> {FREE_LOG_LIMIT-todayLogs.length} remaining.</span> : <strong style={{color:'var(--go)'}}> Upgrade for unlimited.</strong>}
            </span>
          </div>
        )}
        <div className="sec"><div className="sect">Compounds</div></div>
        {d.peptides.map(pid=>{
          const c=DB.find(x=>x.id===pid);
          const nm=resolveName(pid);
          const vialMg=d.vialAmts?d.vialAmts[pid]:null;
          const dn=pl.some(l=>l.peptideId===pid&&l.date===today());
          return(
            <div key={pid} className="cd" style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <div className="cdt">{nm}</div>
                <div className="cds">
                  {vialMg?`${vialMg}mg in vial`:""}{vialMg&&c?` · `:""}{c?`${c.dose} · ${c.rt}`:""}
                </div>
              </div>
              {dn ? <span className="pl plo"><X.Ok/> Done</span> : canLog
                ? <button style={{padding:'5px 12px',borderRadius:8,border:'none',background:'linear-gradient(135deg,#f5b731,#d49b0e)',color:'#fff',fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}} onClick={()=>lg(pid)}>Log</button>
                : <button style={{padding:'5px 10px',borderRadius:8,border:'none',background:'var(--b3)',color:'var(--t3)',fontSize:11,fontWeight:600,cursor:'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',gap:4}} onClick={()=>setPw&&setPw(true)}><X.Lk/> Pro</button>
              }
            </div>
          );
        })}

        {/* Log All button */}
        {d.peptides.length>1 && (
          <button
            onClick={logAll}
            disabled={allLoggedToday}
            style={{
              width:'100%',
              padding:'12px',
              marginTop:10,
              borderRadius:12,
              border:'none',
              background:allLoggedToday?'var(--b2)':'linear-gradient(135deg,#f5b731,#d49b0e)',
              color:allLoggedToday?'var(--t3)':'#fff',
              fontSize:14,
              fontWeight:600,
              fontFamily:'inherit',
              cursor:allLoggedToday?'not-allowed':'pointer',
              display:'flex',
              alignItems:'center',
              justifyContent:'center',
              gap:6,
              boxShadow:allLoggedToday?'none':'0 4px 14px rgba(245,183,49,.3)',
              transition:'opacity .2s'
            }}
          >
            {allLoggedToday ? <><X.Ok/> All Logged Today</> : <><X.Ac/> Log All ({unloggedCount})</>}
          </button>
        )}

        {d.notes&&<><div className="sec" style={{marginTop:6}}><div className="sect">Notes</div></div><div className="cd" style={{cursor:'default'}}><div style={{fontSize:13,color:'var(--t2)',lineHeight:1.6}}>{d.notes}</div></div></>}
        <div style={{display:'flex',gap:8,marginTop:10,marginBottom:32}}>
          {d.status==='active'?<><button className="bs2" style={{flex:1}} onClick={()=>setSt('paused')}>Pause</button><button className="bp" style={{flex:1}} onClick={()=>setSt('completed')}>Complete</button></>:<button className="bp" style={{flex:1}} onClick={()=>setSt('active')}>Resume</button>}
        </div>
      </div></div>
    </div>
  );
}

function AddI({bk,inv,uI}){
  const[pid,sp]=useState(DB[0].id);const[qty,sq]=useState("1");const[co,sc]=useState("");const[su,ss]=useState("");const[ex,se]=useState("");
  const doSv=()=>{const c=DB.find(x=>x.id===pid);uI([...inv,{id:gid(),peptideId:pid,name:c?.nm||pid,quantity:parseInt(qty)||1,concentration:co,supplier:su,expiry:ex,addedDate:today()}]);bk()};
  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">Add Inventory</div><button className="bsm" onClick={doSv}>Save</button></div>
      <div className="cnt"><div className="pad fin">
        <div className="fg"><label className="fl">Compound</label><select className="fsl" value={pid} onChange={e=>sp(e.target.value)}>{DB.map(c=><option key={c.id} value={c.id}>{c.nm}</option>)}</select></div>
        <div className="fg"><label className="fl">Qty</label><input className="fi" type="number" min="1" value={qty} onChange={e=>sq(e.target.value)}/></div>
        <div className="fg"><label className="fl">Concentration</label><input className="fi" placeholder="e.g. 5mg/vial" value={co} onChange={e=>sc(e.target.value)}/></div>
        <div className="fg"><label className="fl">Supplier</label><input className="fi" placeholder="e.g. Alpha Ascend" value={su} onChange={e=>ss(e.target.value)}/></div>
        <div className="fg"><label className="fl">Expiry</label><input className="fi" type="date" value={ex} onChange={e=>se(e.target.value)}/></div>
        <button className="bp" onClick={doSv} style={{marginBottom:32}}>Add</button>
      </div></div>
    </div>
  );
}

function CD({comp,bk,nav,prem,setPw}){
  if(!comp) return null;
  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">{comp.nm}</div><span className="pl pla">{comp.cat}</span></div>
      <div className="cnt"><div className="pad fin">
        <div style={{fontSize:14,color:'var(--t2)',lineHeight:1.7,marginBottom:18}}>{comp.desc}</div>
        <div style={{marginBottom:14}}><div className="sect" style={{marginBottom:6}}>Available Forms</div><div style={{display:'flex',gap:5,flexWrap:'wrap'}}>{comp.fm?.map(f=><span key={f} className="pl plg">{f}</span>)}</div></div>
        <div className="sect" style={{marginBottom:6}}>Details</div>
        {prem ? (
          [["Typical Dose",comp.dose],["Route",comp.rt],["Half-Life",comp.hl],["Reconstitution",comp.rec]].map(([l,v])=>(
            <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'9px 0',borderBottom:'1px solid var(--bs)'}}>
              <span style={{fontSize:12,color:'var(--t3)'}}>{l}</span>
              <span style={{fontSize:12,fontWeight:500,textAlign:'right',maxWidth:'60%'}}>{v}</span>
            </div>
          ))
        ) : (
          <div onClick={()=>setPw(true)} style={{position:'relative',background:'var(--b2)',border:'1px solid var(--bd)',borderRadius:12,padding:18,marginBottom:14,cursor:'pointer',overflow:'hidden'}}>
            {/* Blurred preview behind */}
            <div style={{filter:'blur(5px)',opacity:.4,pointerEvents:'none',userSelect:'none'}}>
              {[["Typical Dose","250-500mcg"],["Route","SubQ / IM"],["Half-Life","~4 hours"],["Reconstitution","2mL BAC water"]].map(([l,v])=>(
                <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'9px 0',borderBottom:'1px solid var(--bs)'}}>
                  <span style={{fontSize:12,color:'var(--t3)'}}>{l}</span>
                  <span style={{fontSize:12,fontWeight:500,textAlign:'right'}}>{v}</span>
                </div>
              ))}
            </div>
            {/* Lock overlay */}
            <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,rgba(245,183,49,.1),rgba(41,121,230,.05))',padding:16}}>
              <div style={{width:44,height:44,borderRadius:12,background:'linear-gradient(135deg,#f5b731,#d49b0e)',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:8,color:'#fff',fontSize:18}}><X.Lk/></div>
              <div style={{fontSize:14,fontWeight:700,color:'var(--t1)',marginBottom:4}}>Dosing Details Locked</div>
              <div style={{fontSize:11,color:'var(--t2)',textAlign:'center',marginBottom:10,lineHeight:1.5}}>Unlock dosage, route, half-life, and reconstitution data with Pro</div>
              <div style={{padding:'6px 14px',borderRadius:18,background:'var(--go)',color:'#fff',fontSize:11,fontWeight:700}}>UPGRADE TO PRO</div>
            </div>
          </div>
        )}
        <button className="bp" onClick={()=>nav("addI")} style={{marginTop:18,marginBottom:32}}>Add to Inventory</button>
      </div></div>
    </div>
  );
}

function ED({ec,bk}){
  if(!ec) return null;
  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">{ec.t}</div></div>
      <div className="cnt"><div className="pad fin">
        <div style={{fontSize:34,marginBottom:10}}>{ec.ic}</div>
        <div style={{fontSize:20,fontWeight:700,marginBottom:5}}>{ec.t}</div>
        <div style={{fontSize:12,color:'var(--t3)',marginBottom:18}}>{ec.d}</div>
        <div style={{fontSize:14,color:'var(--t2)',lineHeight:1.8}}>{ec.b}</div>
      </div></div>
    </div>
  );
}

function CalcP({bk}){
  const[a,sa]=useState("5");const[w,sw]=useState("2");const[d,sd]=useState("250");const[u,su]=useState("mg");
  const mc=u==="mg"?parseFloat(a)*1000:parseFloat(a);
  const co=mc/parseFloat(w);
  const vo=parseFloat(d)/co;
  const iu=vo*100;
  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">Calculator</div></div>
      <div className="cnt"><div className="pad fin">
        <div style={{fontSize:13,color:'var(--t2)',marginBottom:16}}>Calculate draw volume from reconstituted vials.</div>
        <div className="fg"><label className="fl">Peptide in Vial</label><div style={{display:'flex',gap:6}}><input className="fi" type="number" value={a} onChange={e=>sa(e.target.value)} style={{flex:1}}/><select className="fsl" value={u} onChange={e=>su(e.target.value)} style={{width:70}}><option value="mg">mg</option><option value="mcg">mcg</option></select></div></div>
        <div className="fg"><label className="fl">BAC Water (mL)</label><input className="fi" type="number" step="0.1" value={w} onChange={e=>sw(e.target.value)}/></div>
        <div className="fg"><label className="fl">Desired Dose (mcg)</label><input className="fi" type="number" value={d} onChange={e=>sd(e.target.value)}/></div>
        {!isNaN(vo)&&isFinite(vo)&&vo>0 && (
          <div className="cres">
            <div className="crl">Draw Volume</div>
            <div className="crv">{vo.toFixed(3)} mL</div>
            <div style={{marginTop:8,fontSize:13,color:'var(--t2)'}}>{"= "}<strong style={{color:'var(--go)'}}>{iu.toFixed(1)} units</strong> on insulin syringe</div>
            <div style={{marginTop:5,fontSize:11,color:'var(--t3)'}}>Concentration: {co.toFixed(0)} mcg/mL</div>
          </div>
        )}
      </div></div>
    </div>
  );
}

function TplP({bk,proto,uP,prem,setPw}){
  const FREE_PROTO_LIMIT=2;
  const canCreate=prem||proto.length<FREE_PROTO_LIMIT;
  const use=t=>{
    if(!canCreate){setPw&&setPw(true);return}
    uP([...proto,{id:gid(),name:t.n,peptides:t.ps,frequency:t.fr,duration:t.dur,notes:t.ds,status:"active",startDate:today()}]);bk();
  };
  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">Templates</div></div>
      <div className="cnt"><div className="pad fin">
        <div style={{fontSize:13,color:'var(--t2)',marginBottom:14}}>Curated stacks — tap to activate.</div>
        {!prem && proto.length>=FREE_PROTO_LIMIT && (
          <div onClick={()=>setPw&&setPw(true)} style={{background:'linear-gradient(135deg,var(--gd),var(--ad))',border:'1px solid var(--ag)',borderRadius:10,padding:'8px 12px',marginBottom:12,cursor:'pointer',display:'flex',alignItems:'center',gap:8,fontSize:11}}>
            <X.Lk/><span style={{color:'var(--t2)',flex:1}}>Free limit reached. <strong style={{color:'var(--go)'}}>Upgrade for unlimited protocols</strong></span>
          </div>
        )}
        {TPLS.map((t,i)=>(
          <div key={i} className="cd">
            <div className="cdt">{t.n}</div>
            <div className="cds" style={{marginTop:3}}>{t.ds}</div>
            <div style={{display:'flex',flexWrap:'wrap',gap:4,marginTop:8}}>{t.ps.map(pid=><span key={pid} className="pl pla" style={{fontSize:9}}>{DB.find(x=>x.id===pid)?.nm||pid}</span>)}</div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:10}}>
              <div style={{fontSize:11,color:'var(--t3)'}}>{t.dur} · {t.fr}</div>
              <button className="bsm" onClick={()=>use(t)} style={!canCreate?{color:'var(--t3)',background:'var(--b3)'}:{}}>
                {canCreate?'Use':<><X.Lk/> Pro</>}
              </button>
            </div>
          </div>
        ))}
      </div></div>
    </div>
  );
}

/* ── Syringe Visual (Horizontal, needle left) ── */
function SyringeVis({units,maxUnits=100,large}){
  const fill=Math.min(Math.max(units/maxUnits,0),1);
  const bx=10, bw=260, by=large?10:8, bh=large?52:38;
  const fillW=Math.round(fill*bw);
  const ticks=[0,10,20,30,40,50,60,70,80,90,100];
  const h=large?92:72;
  const fs=large?10:9;
  return(
    <div style={{padding:'6px 0 2px'}}>
      <svg width="100%" height={h} viewBox={`0 0 280 ${h}`} fill="none" preserveAspectRatio="xMidYMid meet">
        {/* Barrel */}
        <rect x={bx} y={by} width={bw} height={bh} rx={large?8:6} fill="var(--b3)" stroke="var(--bd)" strokeWidth="1.5"/>
        {/* Gold fluid fill - layered for depth */}
        {fillW>0&&<rect x={bx+1.5} y={by+1.5} width={fillW} height={bh-3} rx={fillW>5?5:0} fill="#f5b731" opacity=".25"/>}
        {fillW>0&&<rect x={bx+2.5} y={by+4} width={fillW-2>0?fillW-2:0} height={bh-8} rx={fillW>5?4:0} fill="#f5b731" opacity=".55"/>}
        {fillW>0&&<rect x={bx+3} y={by+6} width={fillW-4>0?fillW-4:0} height={bh-12} rx={fillW>5?3:0} fill="#ffd966" opacity=".3"/>}
        {/* Tick marks every 10 units with labels */}
        {ticks.map(t=>{
          const x=bx+(t/100*bw);
          const isMajor=t%20===0;
          return <g key={t}>
            <line x1={x} y1={by+bh} x2={x} y2={by+bh+(isMajor?(large?9:7):(large?5:4))} stroke="var(--t3)" strokeWidth={isMajor?1.2:.7}/>
            <text x={x} y={by+bh+(large?21:17)} textAnchor="middle" fontSize={fs} fontWeight={isMajor?"600":"400"} fill={isMajor?"var(--t2)":"var(--t3)"}>{t}</text>
          </g>;
        })}
        {/* Gold indicator dot at current fill level */}
        {units>0&&units<=100&&(()=>{
          const ix=bx+(units/100*bw);
          return <><line x1={ix} y1={by-4} x2={ix} y2={by} stroke="#f5b731" strokeWidth="2.5" strokeLinecap="round"/><circle cx={ix} cy={by-6} r="3" fill="#f5b731"/><text x={ix} y={by-(large?15:12)} textAnchor="middle" fontSize={large?"10":"8"} fontWeight="700" fill="#f5b731">{units.toFixed(0)}u</text></>;
        })()}
      </svg>
    </div>
  );
}

function LogDP({d,logs,uL,bk,proto,inv,uI,lastDoses,uLD}){
  const initDate=d?.presetDate||today();
  const initTime=new Date().toLocaleTimeString("en-US",{hour12:false,hour:'2-digit',minute:'2-digit'});

  // Step 1: Select protocol
  const activeProtos=(proto||[]).filter(p=>p.status==="active");
  const defaultProtoId=d?.id||(activeProtos.length?activeProtos[0].id:"");
  const[selProtoId,setSelProtoId]=useState(defaultProtoId);

  const selProto=proto?.find(p=>p.id===selProtoId)||null;

  // Step 2: Select compound from that protocol's peptides
  const availPeptides=useMemo(()=>{
    if(selProto){
      return selProto.peptides.map(pid=>({id:pid,name:compName(pid,proto)}));
    }
    return DB.map(c=>({id:c.id,name:c.nm}));
  },[selProto,proto]);

  const[pid,sp]=useState(availPeptides[0]?.id||DB[0].id);
  useEffect(()=>{if(availPeptides.length&&!availPeptides.find(x=>x.id===pid))sp(availPeptides[0].id)},[selProtoId]);

  // Remembered dose
  const remembered=lastDoses[pid];
  const[doseVal,setDoseVal]=useState(remembered?.val||"");
  const[doseUnit,setDoseUnit]=useState(remembered?.unit||"mcg");
  useEffect(()=>{
    const mem=lastDoses[pid];
    if(mem){setDoseVal(mem.val);setDoseUnit(mem.unit)}
    else{
      const c=DB.find(x=>x.id===pid);
      if(c){const m=c.dose.match(/([\d.]+)/);if(m)setDoseVal(m[1])}
      else setDoseVal("");
    }
  },[pid]);

  const[rt,sr]=useState("SubQ");
  const[site,ss]=useState("Abdomen");
  const[nt,sn]=useState("");
  const[logDate,setLogDate]=useState(initDate);
  const[logTime,setLogTime]=useState(initTime);

  const pidName=compName(pid,proto);

  // Find reconstitution data — check both direct keys and blend part keys
  const reconData=useMemo(()=>{
    if(!proto)return null;
    for(const p of proto){
      if(!p.vialAmts||!p.bacWater)continue;
      const bac=parseFloat(p.bacWater);
      if(!bac||bac<=0)continue;

      if(p.peptides?.includes(pid)){
        // Check direct key first (single compound)
        const directMg=parseFloat(p.vialAmts[pid]);
        if(directMg>0)return{mg:directMg,bac,concMcgPerMl:(directMg*1000)/bac,protoName:p.name};

        // If this is a blend, sum all part keys
        const comp=DB.find(x=>x.id===pid);
        if(comp?.parts){
          let totalMg=0;
          comp.parts.forEach(part=>{
            const key=pid+"__"+part;
            totalMg+=parseFloat(p.vialAmts[key])||0;
          });
          if(totalMg>0)return{mg:totalMg,bac,concMcgPerMl:(totalMg*1000)/bac,protoName:p.name};
        }
      }
    }
    // Fallback: check selected protocol directly
    if(selProto&&selProto.vialAmts&&selProto.bacWater){
      const bac=parseFloat(selProto.bacWater);
      if(bac>0){
        // Direct key
        const directMg=parseFloat(selProto.vialAmts[pid]);
        if(directMg>0)return{mg:directMg,bac,concMcgPerMl:(directMg*1000)/bac,protoName:selProto.name};
        // Sum blend parts
        const comp=DB.find(x=>x.id===pid);
        if(comp?.parts){
          let totalMg=0;
          comp.parts.forEach(part=>{totalMg+=parseFloat(selProto.vialAmts[pid+"__"+part])||0});
          if(totalMg>0)return{mg:totalMg,bac,concMcgPerMl:(totalMg*1000)/bac,protoName:selProto.name};
        }
        // Any matching key
        for(const[key,val] of Object.entries(selProto.vialAmts)){
          if(key===pid||key.startsWith(pid+"__")){
            const mg=parseFloat(val);
            if(mg>0)return{mg,bac,concMcgPerMl:(mg*1000)/bac,protoName:selProto.name};
          }
        }
      }
    }
    return null;
  },[pid,proto,selProto,pidName]);

  // Calculate conversions
  const numVal=parseFloat(doseVal)||0;
  let mcg=0,mg=0,units=0,ml=0;
  if(reconData&&numVal>0){
    if(doseUnit==="mcg"){mcg=numVal;mg=numVal/1000;ml=numVal/reconData.concMcgPerMl;units=ml*100;}
    else if(doseUnit==="mg"){mg=numVal;mcg=numVal*1000;ml=mcg/reconData.concMcgPerMl;units=ml*100;}
    else{units=numVal;ml=numVal/100;mcg=ml*reconData.concMcgPerMl;mg=mcg/1000;}
  }

  // Deduct from inventory
  const deductInventory=()=>{
    if(!selProto||!reconData||ml<=0)return;
    const updated=inv.map(item=>{
      if(item.protocolId===selProto.id&&item.bacWater){
        const totalMl=parseFloat(item.bacWater)||0;
        const usedMl=parseFloat(item.usedMl||0)+ml;
        return{...item,usedMl:Math.min(usedMl,totalMl)};
      }
      return item;
    });
    uI(updated);
  };

  const doSv=()=>{
    const timeParts=logTime.split(":");
    const displayTime=new Date(2000,0,1,parseInt(timeParts[0]),parseInt(timeParts[1])).toLocaleTimeString("en-US",{hour:'numeric',minute:'2-digit'});
    const doseStr=reconData?`${numVal} ${doseUnit}`:`${doseVal}`;
    uL([...logs,{id:gid(),protocolId:selProto?.id||null,peptideId:pid,peptideName:pidName,dose:doseStr,route:rt,site,note:nt,date:logDate,time:displayTime}]);
    // Remember this dose
    const newLD={...lastDoses,[pid]:{val:doseVal,unit:doseUnit}};
    uLD(newLD);
    // Deduct from inventory
    deductInventory();
    bk();
  };

  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">Log Dose</div><button className="bsm" onClick={doSv}>Save</button></div>
      <div className="cnt"><div className="pad fin">

        {/* Protocol selector */}
        {activeProtos.length>0 && (
          <div className="fg">
            <label className="fl">Protocol</label>
            <select className="fsl" value={selProtoId} onChange={e=>setSelProtoId(e.target.value)}>
              {activeProtos.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
              <option value="">— No Protocol —</option>
            </select>
          </div>
        )}

        {/* Compound selector */}
        <div className="fg"><label className="fl">Compound</label><select className="fsl" value={pid} onChange={e=>sp(e.target.value)}>{availPeptides.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></div>

        {/* Dose with unit selector */}
        <div className="fg">
          <label className="fl">Dose</label>
          <div style={{display:'flex',gap:6}}>
            <input className="fi" type="number" step="any" value={doseVal} onChange={e=>setDoseVal(e.target.value)} style={{flex:1}}/>
            <select className="fsl" value={doseUnit} onChange={e=>setDoseUnit(e.target.value)} style={{width:85}}>
              <option value="mcg">mcg</option>
              <option value="mg">mg</option>
              <option value="units">units</option>
            </select>
          </div>
        </div>

        {/* Syringe visualization */}
        {reconData && numVal>0 && (
          <div style={{background:'var(--b3)',borderRadius:12,padding:14,marginBottom:14}}>
            <SyringeVis units={Math.min(units,100)}/>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,fontSize:12}}>
              <div style={{textAlign:'center',padding:8,borderRadius:8,background:'var(--ad)'}}>
                <div style={{fontSize:18,fontWeight:700,color:'var(--ac)'}}>{units.toFixed(1)}</div>
                <div style={{color:'var(--t3)',fontSize:10,marginTop:2}}>units</div>
              </div>
              <div style={{textAlign:'center',padding:8,borderRadius:8,background:'var(--gd)'}}>
                <div style={{fontSize:18,fontWeight:700,color:'var(--go)'}}>{ml.toFixed(3)}</div>
                <div style={{color:'var(--t3)',fontSize:10,marginTop:2}}>mL</div>
              </div>
              <div style={{textAlign:'center',padding:8,borderRadius:8,background:'var(--b2)',border:'1px solid var(--bd)'}}>
                <div style={{fontSize:18,fontWeight:700,color:'var(--t1)'}}>{mcg.toFixed(1)}</div>
                <div style={{color:'var(--t3)',fontSize:10,marginTop:2}}>mcg (total)</div>
              </div>
              <div style={{textAlign:'center',padding:8,borderRadius:8,background:'var(--b2)',border:'1px solid var(--bd)'}}>
                <div style={{fontSize:18,fontWeight:700,color:'var(--t1)'}}>{mg.toFixed(3)}</div>
                <div style={{color:'var(--t3)',fontSize:10,marginTop:2}}>mg (total)</div>
              </div>
            </div>

            {/* Per-compound breakdown for blends */}
            {selProto&&selProto.vialAmts&&ml>0&&(()=>{
              const bac=parseFloat(selProto.bacWater)||1;
              // Collect all compounds in this protocol's vial with their mg amounts
              const breakdown=[];
              (selProto.peptides||[]).forEach(cpid=>{
                const comp=DB.find(x=>x.id===cpid);
                if(comp?.parts&&comp.parts.length>0){
                  comp.parts.forEach(part=>{
                    const key=cpid+"__"+part;
                    const partMg=parseFloat(selProto.vialAmts[key])||0;
                    if(partMg>0){
                      const partConcMcg=(partMg*1000)/bac;
                      const deliveredMcg=partConcMcg*ml;
                      const deliveredMg=deliveredMcg/1000;
                      breakdown.push({name:part,mgInVial:partMg,deliveredMcg,deliveredMg});
                    }
                  });
                } else {
                  const compMg=parseFloat(selProto.vialAmts[cpid])||0;
                  if(compMg>0){
                    const nm2=comp?.nm||(selProto.customNames?.[cpid])||cpid;
                    const compConcMcg=(compMg*1000)/bac;
                    const deliveredMcg=compConcMcg*ml;
                    const deliveredMg=deliveredMcg/1000;
                    breakdown.push({name:nm2,mgInVial:compMg,deliveredMcg,deliveredMg});
                  }
                }
              });
              if(breakdown.length>1){
                return(
                  <div style={{marginTop:10,borderTop:'1px solid var(--bd)',paddingTop:10}}>
                    <div style={{fontSize:11,fontWeight:600,color:'var(--t2)',marginBottom:6}}>Per-Compound Breakdown</div>
                    {breakdown.map((b,i)=>(
                      <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'5px 0',borderBottom:i<breakdown.length-1?'1px solid var(--bs)':'none'}}>
                        <div style={{fontSize:12,fontWeight:600,color:'var(--t1)'}}>{b.name}</div>
                        <div style={{textAlign:'right'}}>
                          <span style={{fontSize:13,fontWeight:700,color:'var(--ac)'}}>{b.deliveredMcg>=1000?b.deliveredMg.toFixed(2)+" mg":b.deliveredMcg.toFixed(1)+" mcg"}</span>
                          <span style={{fontSize:10,color:'var(--t3)',marginLeft:6}}>({b.mgInVial}mg/{bac}mL)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              }
              return null;
            })()}

            <div style={{fontSize:10,color:'var(--t3)',textAlign:'center',marginTop:8}}>
              Based on {reconData.mg}mg in {reconData.bac}mL ({reconData.concMcgPerMl.toFixed(0)} mcg/mL){reconData.protoName?` · ${reconData.protoName}`:""}
            </div>
          </div>
        )}

        {!reconData && numVal>0 && (
          <div style={{background:'var(--b3)',borderRadius:10,padding:10,marginBottom:14,fontSize:11,color:'var(--t3)',textAlign:'center'}}>
            No reconstitution data found. Create a protocol with vial contents to enable auto-calculation.
          </div>
        )}

        <div className="fg"><label className="fl">Route</label><select className="fsl" value={rt} onChange={e=>sr(e.target.value)}>{["SubQ","IM","Oral","Nasal","Topical","Sublingual","IV"].map(o=><option key={o}>{o}</option>)}</select></div>
        <div className="fg"><label className="fl">Site</label><select className="fsl" value={site} onChange={e=>ss(e.target.value)}>{["Abdomen","Upper Arm","Thigh","Glute","Deltoid","N/A"].map(o=><option key={o}>{o}</option>)}</select></div>
        <div style={{display:'flex',gap:8}}>
          <div className="fg" style={{flex:1}}><label className="fl">Date</label><input className="fi" type="date" value={logDate} onChange={e=>setLogDate(e.target.value)}/></div>
          <div className="fg" style={{flex:1}}><label className="fl">Time</label><input className="fi" type="time" value={logTime} onChange={e=>setLogTime(e.target.value)}/></div>
        </div>
        <div className="fg"><label className="fl">Notes</label><textarea className="fta" value={nt} onChange={e=>sn(e.target.value)}/></div>
        <button className="bp" onClick={doSv} style={{marginBottom:32}}>Log Dose</button>
      </div></div>
    </div>
  );
}

function ProfP({user,prem,bk,setScr,setUser,setPw,tc,chTh}){
  const lo=()=>{sv(SK.u,null);setUser(null);setScr("auth")};
  return(
    <div className="R">
      <div className="dth"><button className="dtb" onClick={bk}><X.Ar/></button><div className="dtt">Settings</div></div>
      <div className="cnt"><div className="pad fin">
        <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:18}}>
          <div style={{width:50,height:50,borderRadius:'50%',background:'linear-gradient(135deg,#2979e6,#f5b731)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,fontWeight:700,color:'#fff'}}>{user?.name?.[0]||"R"}</div>
          <div>
            <div style={{fontSize:16,fontWeight:600}}>{user?.name||"Researcher"}</div>
            <div style={{fontSize:12,color:'var(--t3)'}}>{user?.provider==="google"?"Google":user?.provider==="apple"?"Apple":"Guest"}</div>
            {prem&&<span className="pbdg" style={{marginTop:4}}><X.Cr/> Pro</span>}
          </div>
        </div>

        <div style={{borderBottom:'1px solid var(--bs)',paddingBottom:12,marginBottom:12}}>
          <div className="fl" style={{marginBottom:8}}>Appearance</div>
          <div className="thr">
            <button className={`tho ${tc==='light'?'on':''}`} onClick={()=>chTh('light')}><X.Su/>Light</button>
            <button className={`tho ${tc==='dark'?'on':''}`} onClick={()=>chTh('dark')}><X.Mo/>Dark</button>
            <button className={`tho ${tc==='system'?'on':''}`} onClick={()=>chTh('system')}><X.Sy/>System</button>
          </div>
        </div>

        <div style={{borderBottom:'1px solid var(--bs)',paddingBottom:12,marginBottom:12}}>
          <div className="fl" style={{marginBottom:4}}>Subscription</div>
          {prem
            ? <div className="cd" style={{borderColor:'var(--ag)',cursor:'default'}}><div style={{display:'flex',alignItems:'center',gap:10}}><span style={{color:'var(--ac)',fontSize:18}}>✦</span><div><div style={{fontWeight:600,fontSize:13}}><span style={{color:'var(--go)'}}>Bio</span><span style={{color:'var(--ac)'}}>Ledger</span> Pro</div><div style={{fontSize:11,color:'var(--t2)'}}>Full access</div></div></div></div>
            : <div className="cd" onClick={()=>{bk();setPw(true)}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div style={{display:'flex',alignItems:'center',gap:10}}><span style={{color:'var(--go)',fontSize:18}}>✦</span><div><div style={{fontWeight:600,fontSize:13}}>Upgrade to Pro</div><div style={{fontSize:11,color:'var(--t2)'}}>Unlock all features</div></div></div><X.Cv/></div></div>
          }
        </div>

        <div style={{borderBottom:'1px solid var(--bs)',paddingBottom:12,marginBottom:12}}>
          <div className="fl" style={{marginBottom:4}}>Account</div>
          {["Data Export","Notifications","Privacy Policy","Terms","Support"].map(x=>(
            <div key={x} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',cursor:'pointer'}}>
              <span style={{fontSize:14}}>{x}</span><X.Cv/>
            </div>
          ))}
        </div>

        <button className="bs2" onClick={lo} style={{color:'var(--no)',borderColor:'var(--nd)',marginTop:4}}>Sign Out</button>
        <div style={{textAlign:'center',padding:'20px 0 40px',fontSize:11,color:'var(--t3)'}}><span style={{color:'var(--go)'}}>Bio</span><span style={{color:'var(--ac)'}}>Ledger</span> v2.0 · Research Only</div>
      </div></div>
    </div>
  );
}
