import type { CropQuality, Language, MarketRecord } from '../types.ts';
import { getCsvCropPriceRange } from './apCsvMandiData.ts';

export interface CropVarietyInfo {
  id: string;
  cropName: string;
  varietyEn: string;
  varietyTe: string;
  varietyHi: string;
  /** Baseline Grade-A price per kg in INR when no matching live mandi rate is found */
  basePricePerKg: number;
  /** Multiplier relative to the crop's standard AP mandi Grade-A modal price */
  priceMultiplier: number;
  qualityNotesEn: string;
  qualityNotesTe: string;
  qualityNotesHi: string;
}

export interface VarietyQualityPricing {
  cropName: string;
  varietyName: string;
  quality: CropQuality;
  benchmarkGradeAPerKg: number;
  recommendedPricePerKg: number;
  minFairPricePerKg: number;
  maxAllowedPricePerKg: number;
  discountPercent: number;
  requiresDecrease: boolean;
  sourceLabel: string;
}

export const CROP_VARIETIES: CropVarietyInfo[] = [
  // Paddy / Rice
  {
    id: 'paddy-basmati',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'Basmati Rice',
    varietyTe: 'బాస్మతి బియ్యం',
    varietyHi: 'बासमती चावल',
    basePricePerKg: 58,
    priceMultiplier: 1.75,
    qualityNotesEn: 'Extra-long grain, rich aroma, low moisture (<12%) for Grade A.',
    qualityNotesTe: 'పొడవైన గింజ, సహజ సువాసన, తక్కువ తేమ (<12%) గ్రేడ్ A ప్రమాణం.',
    qualityNotesHi: 'लंबा दाना, प्राकृतिक खुशबू और कम नमी (<12%) ग्रेड A के लिए।',
  },
  {
    id: 'paddy-sona-masoori',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'Sona Masoori',
    varietyTe: 'సోనా మసూరి',
    varietyHi: 'सोना मसूरी',
    basePricePerKg: 40,
    priceMultiplier: 1.22,
    qualityNotesEn: 'Lightweight medium-fine grain, clean white, minimal broken rice (<3%).',
    qualityNotesTe: 'తేలికపాటి సన్న గింజ, స్వచ్ఛమైన తెలుపు, తక్కువ నూక (<3%).',
    qualityNotesHi: 'हल्का बारीक दाना, साफ सफेदी और कम टूट (<3%)।',
  },
  {
    id: 'paddy-bpt-5204',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'BPT-5204 (Samba Mahsuri)',
    varietyTe: 'బీపీటీ-5204 (సాంబ మసూరి)',
    varietyHi: 'बीपीटी-5204 (सांबा महसूरी)',
    basePricePerKg: 33,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Standard AP Samba Mahsuri grain, uniform size, dry & dust-free.',
    qualityNotesTe: 'ఏపీ సాంబ మసూరి రకం, ఒకే పరిమాణపు గింజ, శుభ్రమైన ధాన్యం.',
    qualityNotesHi: 'मानक सांबा महसूरी दाना, एकसमान आकार और साफ सूखा धान।',
  },
  {
    id: 'paddy-mtu-1010',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'MTU-1010 (Cottondora Sannalu)',
    varietyTe: 'ఎం.టి.యు-1010 (కాటన్‌దొర సన్నాలు)',
    varietyHi: 'एमटीयू-1010 (कॉटनडोरा सन्नालू)',
    basePricePerKg: 29,
    priceMultiplier: 0.9,
    qualityNotesEn: 'Short-slender grain, good milling yield, moisture under 14%.',
    qualityNotesTe: 'పొట్టి సన్న గింజ, మంచి మిల్లింగ్ దిగుబడి, తేమ 14% లోపు.',
    qualityNotesHi: 'छोटा पतला दाना, अच्छी मिलिंग उपज और 14% से कम नमी।',
  },
  {
    id: 'paddy-ir-64',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'IR-64',
    varietyTe: 'ఐఆర్-64',
    varietyHi: 'आईआर-64',
    basePricePerKg: 27,
    priceMultiplier: 0.85,
    qualityNotesEn: 'Long-bold grain suited for parboiled rice; keep chaff below 2%.',
    qualityNotesTe: 'పొడవైన లావు గింజ, ఉప్పుడు బియ్యానికి అనుకూలం.',
    qualityNotesHi: 'उबले चावल के लिए उपयुक्त मोटा दाना, कचरा 2% से कम।',
  },
  {
    id: 'paddy-swarna',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'Swarna (MTU-7029)',
    varietyTe: 'స్వర్ణ (ఎం.టి.యు-7029)',
    varietyHi: 'स्वर्णा (एमटीयू-7029)',
    basePricePerKg: 26,
    priceMultiplier: 0.82,
    qualityNotesEn: 'Golden-husk coarse grain; dry thoroughly to prevent discoloration.',
    qualityNotesTe: 'బంగారు పొట్టు గింజ; రంగు మారకుండా బాగా ఆరబెట్టాలి.',
    qualityNotesHi: 'सुनहरे छिलके वाला दाना; रंग न बदलने के लिए अच्छी तरह सुखाएं।',
  },
  {
    id: 'paddy-rnr-15048',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'RNR-15048 (Telangana Sona)',
    varietyTe: 'ఆర్.ఎన్.ఆర్-15048 (తెలంగాణ సోనా)',
    varietyHi: 'आरएनआर-15048 (तेलंगाना सोना)',
    basePricePerKg: 38,
    priceMultiplier: 1.15,
    qualityNotesEn: 'Fine short-slender grain, low glycemic index, bright white kernel.',
    qualityNotesTe: 'సన్నని పొట్టి గింజ, తక్కువ షుగర్, మెరిసే తెలుపు బియ్యం.',
    qualityNotesHi: 'बारीक पतला दाना, कम ग्लाइसेमिक इंडेक्स और चमकदार सफेद चावल।',
  },
  {
    id: 'paddy-hmt-sona',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'HMT Sona',
    varietyTe: 'హెచ్.ఎం.టి సోనా',
    varietyHi: 'एचएमटी सोना',
    basePricePerKg: 42,
    priceMultiplier: 1.28,
    qualityNotesEn: 'Soft slender cooking grain, clean uniform size, moisture <12%.',
    qualityNotesTe: 'మృదువైన సన్న గింజ, ఒకే పరిమాణం, తేమ <12%.',
    qualityNotesHi: 'नरम पतला दाना, एकसमान आकार और नमी <12%।',
  },
  {
    id: 'paddy-chitti-muthyalu',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'Chitti Muthyalu',
    varietyTe: 'చిట్టి ముత్యాలు',
    varietyHi: 'चिट्टी मुत्यालु',
    basePricePerKg: 62,
    priceMultiplier: 1.85,
    qualityNotesEn: 'Traditional aromatic short-round grain favored for pulao & biryani.',
    qualityNotesTe: 'సంప్రదాయ సువాసన గల చిన్న గుండ్రని బియ్యం.',
    qualityNotesHi: 'पुलाव और बिरयानी के लिए पारंपरिक सुगंधित छोटा दाना।',
  },

  // Tomatoes
  {
    id: 'tomato-hybrid',
    cropName: 'Tomatoes',
    varietyEn: 'Hybrid (Arka Rakshak)',
    varietyTe: 'హైబ్రిడ్ (అర్క రక్షక్)',
    varietyHi: 'हाइब्रिड (अर्का रक्षक)',
    basePricePerKg: 24,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Firm deep-red skin, uniform oval shape, crack-free.',
    qualityNotesTe: 'గట్టి ఎరుపు తోలు, ఒకే ఆకారం, పగుళ్లు లేని కాయలు.',
    qualityNotesHi: 'सख्त गहरा लाल छिलका, एकसमान आकार और बिना दरार।',
  },
  {
    id: 'tomato-desi',
    cropName: 'Tomatoes',
    varietyEn: 'Desi / Naatu',
    varietyTe: 'నాటు టమాటా',
    varietyHi: 'देसी / नाटू टमाटर',
    basePricePerKg: 27,
    priceMultiplier: 1.12,
    qualityNotesEn: 'Tangy local flavor, juicy pulp, check for soft spots before grading.',
    qualityNotesTe: 'రుచికరమైన పుల్లని నాటు రకం, మెత్తబడిన కాయలను వేరుచేయాలి.',
    qualityNotesHi: 'खट्टा देसी स्वाद, रसदार गूदा; नरम दाने अलग रखें।',
  },
  {
    id: 'tomato-cherry',
    cropName: 'Tomatoes',
    varietyEn: 'Cherry Tomato',
    varietyTe: 'చెర్రీ టమాటా',
    varietyHi: 'चेरी टमाटर',
    basePricePerKg: 48,
    priceMultiplier: 1.65,
    qualityNotesEn: 'Glossy bite-sized fruits, stems intact, blemish-free.',
    qualityNotesTe: 'మెరిసే చిన్న కాయలు, తొడిమలతో మచ్చలు లేకుండా ఉండాలి.',
    qualityNotesHi: 'चमकदार छोटे फल, डंठल सहित और दाग-धब्बा रहित।',
  },
  {
    id: 'tomato-roma',
    cropName: 'Tomatoes',
    varietyEn: 'Roma (Processing)',
    varietyTe: 'రోమా (ప్రాసెసింగ్ రకం)',
    varietyHi: 'रोमा (प्रोसेसिंग)',
    basePricePerKg: 21,
    priceMultiplier: 0.9,
    qualityNotesEn: 'Thick flesh, low seed content, ideal for puree & transport.',
    qualityNotesTe: 'మందపాటి గుజ్జు, రవాణాకు & ప్యూరీకి అనుకూలం.',
    qualityNotesHi: 'मोटा गूदा और कम बीज, परिवहन व प्यूरी के लिए उत्तम।',
  },
  {
    id: 'tomato-pusa-ruby',
    cropName: 'Tomatoes',
    varietyEn: 'Pusa Ruby',
    varietyTe: 'పూసా రూబీ',
    varietyHi: 'पूसा रूबी',
    basePricePerKg: 25,
    priceMultiplier: 1.05,
    qualityNotesEn: 'Medium ribbed red fruits, balanced tangy-sweet taste.',
    qualityNotesTe: 'మధ్యస్థ ఎరుపు కాయలు, పులుపు-తీపి సమతుల్య రుచి.',
    qualityNotesHi: 'मध्यम लाल फल, संतुलित खट्टा-मीठा स्वाद।',
  },
  {
    id: 'tomato-abhinav',
    cropName: 'Tomatoes',
    varietyEn: 'Abhinav Hybrid',
    varietyTe: 'అభినవ్ హైబ్రిడ్',
    varietyHi: 'अभिनव हाइब्रिड',
    basePricePerKg: 26,
    priceMultiplier: 1.08,
    qualityNotesEn: 'Firm shelf-stable hybrid ideal for long-distance mandi transport.',
    qualityNotesTe: 'దూర రవాణాకు అనువైన గట్టి హైబ్రిడ్ కాయలు.',
    qualityNotesHi: 'लंबी दूरी के परिवहन के लिए सख्त हाइब्रिड टमाटर।',
  },

  // Guntur Red Chilli
  {
    id: 'redchilli-teja',
    cropName: 'Guntur Red Chilli',
    varietyEn: 'Teja (S-17)',
    varietyTe: 'తేజ (S-17)',
    varietyHi: 'तेजा (S-17)',
    basePricePerKg: 195,
    priceMultiplier: 1.12,
    qualityNotesEn: 'High pungency (SHU), bright crimson color, moisture <10%.',
    qualityNotesTe: 'అధిక ఘాటు, గాఢ ఎరుపు రంగు, తేమ <10%.',
    qualityNotesHi: 'उच्च तीखापन, गहरा लाल रंग और नमी <10%।',
  },
  {
    id: 'redchilli-byadgi',
    cropName: 'Guntur Red Chilli',
    varietyEn: 'Byadgi',
    varietyTe: 'బ్యాడగి',
    varietyHi: 'ब्याडगी',
    basePricePerKg: 220,
    priceMultiplier: 1.25,
    qualityNotesEn: 'Deep dark-red wrinkled pod, rich natural color, mild heat.',
    qualityNotesTe: 'ముడతలు ఉన్న గాఢ ఎరుపు కాయ, సహజ రంగు అధికం.',
    qualityNotesHi: 'गहरा लाल झुर्रीदार फल, उच्च प्राकृतिक रंग और कम तीखापन।',
  },
  {
    id: 'redchilli-sanam',
    cropName: 'Guntur Red Chilli',
    varietyEn: 'Sanam (S-4 / 334)',
    varietyTe: 'సన్నం (S-4 / 334)',
    varietyHi: 'सनम (S-4 / 334)',
    basePricePerKg: 175,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Standard export pod, thick skin, stem-intact dry pods.',
    qualityNotesTe: 'ఎగుమతి రకం, మందపాటి తోలు, బాగా ఎండిన కాయలు.',
    qualityNotesHi: 'मानक निर्यात किस्म, मोटा छिलका और डंठल सहित सूखी मिर्च।',
  },
  {
    id: 'redchilli-wonderhot',
    cropName: 'Guntur Red Chilli',
    varietyEn: 'Wonder Hot',
    varietyTe: 'వండర్ హాట్',
    varietyHi: 'वंडर हॉट',
    basePricePerKg: 165,
    priceMultiplier: 0.94,
    qualityNotesEn: 'Bright red glossy skin, medium heat, minimal white/broken pods.',
    qualityNotesTe: 'మెరిసే ఎరుపు రంగు, మధ్యస్థ ఘాటు, తెల్లకాయలు తక్కువ.',
    qualityNotesHi: 'चमकदार लाल छिलका, मध्यम तीखापन, टूटी मिर्च कम।',
  },

  // Green Chilli
  {
    id: 'greenchilli-g4',
    cropName: 'Green Chilli',
    varietyEn: 'G4 Hot',
    varietyTe: 'G4 ఘాటు మిర్చి',
    varietyHi: 'G4 तीखी मिर्च',
    basePricePerKg: 42,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Dark green glossy pods, firm snap, no yellowing.',
    qualityNotesTe: 'ముదురు ఆకుపచ్చ రంగు, తాజా మెరుపు, పండుబారిన కాయలు లేవు.',
    qualityNotesHi: 'गहरे हरे चमकदार फल, ताजा कड़कपन और पीलापन नहीं।',
  },
  {
    id: 'greenchilli-bullet',
    cropName: 'Green Chilli',
    varietyEn: 'Bullet Chilli',
    varietyTe: 'బుల్లెట్ మిర్చి',
    varietyHi: 'बुलेट मिर्च',
    basePricePerKg: 54,
    priceMultiplier: 1.25,
    qualityNotesEn: 'Short thick pod, very spicy, fresh green stems.',
    qualityNotesTe: 'చిన్న లావు కాయ, అధిక ఘాటు, తాజా ఆకుపచ్చ తొడిమలు.',
    qualityNotesHi: 'छोटा मोटा फल, बहुत तीखा और ताजा हरा डंठल।',
  },
  {
    id: 'greenchilli-jwala',
    cropName: 'Green Chilli',
    varietyEn: 'Jwala',
    varietyTe: 'జ్వాల మిర్చి',
    varietyHi: 'ज्वाला मिर्च',
    basePricePerKg: 46,
    priceMultiplier: 1.08,
    qualityNotesEn: 'Slender finger-length pods, uniform size, bruise-free.',
    qualityNotesTe: 'సన్నని పొడవు కాయలు, ఒకే పరిమాణం, దెబ్బలు లేవు.',
    qualityNotesHi: 'पतली लंबी मिर्च, एकसमान आकार और दाग रहित।',
  },

  // Onions
  {
    id: 'onion-kurnool-red',
    cropName: 'Onions',
    varietyEn: 'Kurnool Red',
    varietyTe: 'కర్నూలు ఎర్ర ఉల్లి',
    varietyHi: 'कुरनूल लाल प्याज',
    basePricePerKg: 28,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Dry outer skin, tight neck, 55mm+ diameter for Grade A.',
    qualityNotesTe: 'పొడి పై తొక్క, గట్టి మెడ, 55మిమీ+ పరిమాణం.',
    qualityNotesHi: 'सूखा बाहरी छिलका, कसी गर्दन और 55 मिमी+ आकार।',
  },
  {
    id: 'onion-nasik-red',
    cropName: 'Onions',
    varietyEn: 'Nasik Red',
    varietyTe: 'నాసిక్ ఎర్ర ఉల్లి',
    varietyHi: 'नासिक लाल प्याज',
    basePricePerKg: 31,
    priceMultiplier: 1.1,
    qualityNotesEn: 'High shelf life, deep red bulbs, zero sprouting or rot.',
    qualityNotesTe: 'ఎక్కువ నిల్వ సామర్థ్యం, ముదురు ఎరుపు, మొలకలు లేవు.',
    qualityNotesHi: 'लंबी शेल्फ लाइफ, गहरा लाल रंग, अंकुरण रहित।',
  },
  {
    id: 'onion-white',
    cropName: 'Onions',
    varietyEn: 'White Onion',
    varietyTe: 'తెల్ల ఉల్లి',
    varietyHi: 'सफेद प्याज',
    basePricePerKg: 36,
    priceMultiplier: 1.28,
    qualityNotesEn: 'Clean papery white skin, mild flavor, dry bulbs.',
    qualityNotesTe: 'స్వచ్ఛమైన తెల్ల తొక్క, తక్కువ ఘాటు, పొడి గడ్డలు.',
    qualityNotesHi: 'साफ सफेद छिलका, हल्का तीखापन और सूखे कंद।',
  },
  {
    id: 'onion-shallots',
    cropName: 'Onions',
    varietyEn: 'Shallots (Small)',
    varietyTe: 'సాంబార్ / చిన్న ఉల్లి',
    varietyHi: 'छोटा प्याज (शैलॉट)',
    basePricePerKg: 52,
    priceMultiplier: 1.65,
    qualityNotesEn: 'Compact reddish-pink bulbs, dry skin, sorted cleanly.',
    qualityNotesTe: 'చిన్న ఎర్రని గడ్డలు, పొడి తొక్క, శుభ్రంగా గ్రేడ్ చేసినవి.',
    qualityNotesHi: 'छोटे लाल-गुलाबी कंद, सूखा छिलका और साफ छंटाई।',
  },

  // Turmeric
  {
    id: 'turmeric-duggirala',
    cropName: 'Turmeric',
    varietyEn: 'Duggirala Finger',
    varietyTe: 'దుగ్గిరాల పసుపు కొమ్ము',
    varietyHi: 'दुग्गिराला हल्दी फिंगर',
    basePricePerKg: 138,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Bright golden-yellow interior, high curcumin, moisture <10%.',
    qualityNotesTe: 'బంగారు పసుపు రంగు, అధిక కర్క్యుమిన్, తేమ <10%.',
    qualityNotesHi: 'सुनहरा पीला रंग, उच्च करक्यूमिन और नमी <10%।',
  },
  {
    id: 'turmeric-salem-bold',
    cropName: 'Turmeric',
    varietyEn: 'Salem Bold',
    varietyTe: 'సేలం బోల్డ్ పసుపు',
    varietyHi: 'सेलम बोल्ड हल्दी',
    basePricePerKg: 152,
    priceMultiplier: 1.12,
    qualityNotesEn: 'Thick plump polished fingers, aromatic, dust-free.',
    qualityNotesTe: 'లావుపాటి మెరిసే కొమ్ములు, సువాసన, దుమ్ము లేకుండా.',
    qualityNotesHi: 'मोटी पॉलिश फिंगर, सुगंधित और धूल रहित।',
  },
  {
    id: 'turmeric-nizamabad-bulb',
    cropName: 'Turmeric',
    varietyEn: 'Nizamabad Bulb',
    varietyTe: 'నిజామాబాద్ పసుపు గడ్డ',
    varietyHi: 'निजामाबाद हल्दी गट्टा',
    basePricePerKg: 122,
    priceMultiplier: 0.9,
    qualityNotesEn: 'Whole round bulbs, properly boiled & sun-dried.',
    qualityNotesTe: 'పూర్తి గుండ్రని గడ్డలు, సరిగ్గా ఉడికించి ఎండబెట్టినవి.',
    qualityNotesHi: 'गोल साबुत गट्टे, अच्छी तरह उबालकर सुखाए हुए।',
  },

  // Groundnut
  {
    id: 'groundnut-k6',
    cropName: 'Groundnut',
    varietyEn: 'K-6 (Kadiri)',
    varietyTe: 'కె-6 (కదిరి వేరుశెనగ)',
    varietyHi: 'के-6 (कदिरी मूंगफली)',
    basePricePerKg: 66,
    priceMultiplier: 1.0,
    qualityNotesEn: 'High oil content, sound dry pods, moisture <9%.',
    qualityNotesTe: 'అధిక నూనె శాతం, గట్టి పొడి కాయలు, తేమ <9%.',
    qualityNotesHi: 'उच्च तेल मात्रा, सूखी मजबूत फली और नमी <9%।',
  },
  {
    id: 'groundnut-tag24',
    cropName: 'Groundnut',
    varietyEn: 'TAG-24',
    varietyTe: 'టీఏజీ-24',
    varietyHi: 'टीएजी-24',
    basePricePerKg: 70,
    priceMultiplier: 1.07,
    qualityNotesEn: 'Uniform pink kernels, good shelling ratio (>70%).',
    qualityNotesTe: 'ఒకే పరిమాణపు గులాబీ గింజలు, అధిక దిగుబడి (>70%).',
    qualityNotesHi: 'एकसमान गुलाबी दाने, अच्छा शेलिंग अनुपात (>70%)।',
  },
  {
    id: 'groundnut-bold',
    cropName: 'Groundnut',
    varietyEn: 'Bold (Java)',
    varietyTe: 'బోల్డ్ (జావా)',
    varietyHi: 'बोल्ड (जावा)',
    basePricePerKg: 76,
    priceMultiplier: 1.15,
    qualityNotesEn: 'Large roasting-grade kernels, spotless light tan shell.',
    qualityNotesTe: 'పెద్ద గింజలు, రోస్టింగ్ గ్రేడ్, శుభ్రమైన తొక్క.',
    qualityNotesHi: 'बड़े रोस्टिंग ग्रेड दाने, साफ हल्का छिलका।',
  },

  // Cotton
  {
    id: 'cotton-bunny-bt',
    cropName: 'Cotton',
    varietyEn: 'Bunny Bt',
    varietyTe: 'బన్నీ బీటీ పత్తి',
    varietyHi: 'बन्नी बीटी कपास',
    basePricePerKg: 72,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Long white staple (30mm+), dry lint, low trash (<2%).',
    qualityNotesTe: 'పొడవైన తెల్ల పీచు (30mm+), తక్కువ చెత్త (<2%).',
    qualityNotesHi: 'लंबा सफेद रेशा (30mm+), कम कचरा (<2%)।',
  },
  {
    id: 'cotton-mcu5',
    cropName: 'Cotton',
    varietyEn: 'MCU-5',
    varietyTe: 'ఎంసీయూ-5',
    varietyHi: 'एमसीयू-5',
    basePricePerKg: 78,
    priceMultiplier: 1.08,
    qualityNotesEn: 'Extra-long staple, bright white fiber, moisture <8%.',
    qualityNotesTe: 'అదనపు పొడవు పీచు, ప్రకాశవంతమైన తెలుపు రంగు.',
    qualityNotesHi: 'अतिरिक्त लंबा रेशा, चमकीला सफेद फाइबर, नमी <8%।',
  },
  {
    id: 'cotton-dch32',
    cropName: 'Cotton',
    varietyEn: 'DCH-32 (Extra Long)',
    varietyTe: 'డీసీహెచ్-32',
    varietyHi: 'डीसीएच-32',
    basePricePerKg: 86,
    priceMultiplier: 1.2,
    qualityNotesEn: 'Premium silky long fiber suited for fine yarn spinning.',
    qualityNotesTe: 'సన్నని నూలుకు అనుకూలమైన ప్రీమియం పొడవు పీచు.',
    qualityNotesHi: 'बारीक सूत के लिए प्रीमियम रेशमी लंबा रेशा।',
  },

  // Potatoes
  {
    id: 'potato-kufri-jyoti',
    cropName: 'Potatoes',
    varietyEn: 'Kufri Jyoti',
    varietyTe: 'కుఫ్రీ జ్యోతి బంగాళదుంప',
    varietyHi: 'कुफरी ज्योति आलू',
    basePricePerKg: 22,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Smooth golden skin, shallow eyes, firm tubers.',
    qualityNotesTe: 'నునుపైన తొక్క, గట్టి దుంపలు, ఆకుపచ్చ మచ్చలు లేవు.',
    qualityNotesHi: 'चिकना छिलका, सख्त कंद और हरे धब्बे रहित।',
  },
  {
    id: 'potato-chipsona',
    cropName: 'Potatoes',
    varietyEn: 'Chipsona (Processing)',
    varietyTe: 'చిప్సోనా',
    varietyHi: 'चिप्सोना आलू',
    basePricePerKg: 27,
    priceMultiplier: 1.22,
    qualityNotesEn: 'Low sugar content, uniform large ovals for crisp frying.',
    qualityNotesTe: 'తక్కువ చక్కెర శాతం, చిప్స్ తయారీకి అనుకూలం.',
    qualityNotesHi: 'कम शर्करा मात्रा, चिप्स बनाने के लिए एकसमान आकार।',
  },
  {
    id: 'potato-chandramukhi',
    cropName: 'Potatoes',
    varietyEn: 'Kufri Chandramukhi',
    varietyTe: 'కుఫ్రీ చంద్రముఖి',
    varietyHi: 'कुफरी चंद्रमुखी',
    basePricePerKg: 25,
    priceMultiplier: 1.12,
    qualityNotesEn: 'Creamy white flesh, cooks evenly, free from mud & cuts.',
    qualityNotesTe: 'క్రీమీ తెల్ల గుజ్జు, మట్టి & కోతలు లేని దుంపలు.',
    qualityNotesHi: 'सफेद मलाईदार गूदा, मिट्टी और कट रहित कंद।',
  },

  // Maize
  {
    id: 'maize-hybrid-yellow',
    cropName: 'Maize',
    varietyEn: 'Hybrid Yellow',
    varietyTe: 'హైబ్రిడ్ పసుపు మొక్కజొన్న',
    varietyHi: 'हाइब्रिड पीला मक्का',
    basePricePerKg: 23,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Bright yellow hard kernels, dry grain (<14% moisture).',
    qualityNotesTe: 'ప్రకాశవంతమైన పసుపు గింజలు, తేమ <14%.',
    qualityNotesHi: 'चमकीले पीले सख्त दाने, नमी 14% से कम।',
  },
  {
    id: 'maize-sweet-corn',
    cropName: 'Maize',
    varietyEn: 'Sweet Corn',
    varietyTe: 'స్వీట్ కార్న్',
    varietyHi: 'स्वीट कॉर्न',
    basePricePerKg: 38,
    priceMultiplier: 1.6,
    qualityNotesEn: 'Plump milky kernels, fresh green husks, harvested same day.',
    qualityNotesTe: 'లేత తీపి గింజలు, తాజా ఆకుపచ్చ కంకులు.',
    qualityNotesHi: 'ताजे दूधिया मीठे दाने और हरे छिलके।',
  },
  {
    id: 'maize-desi-white',
    cropName: 'Maize',
    varietyEn: 'Desi White',
    varietyTe: 'నాటు తెల్ల మొక్కజొన్న',
    varietyHi: 'देसी सफेद मक्का',
    basePricePerKg: 26,
    priceMultiplier: 1.12,
    qualityNotesEn: 'Clean white flour-grade grain, insect-free dry kernels.',
    qualityNotesTe: 'శుభ్రమైన తెల్ల గింజలు, పురుగులు లేని పొడి ధాన్యం.',
    qualityNotesHi: 'साफ सफेद आटा-ग्रेड दाने, कीट-रहित सूखा मक्का।',
  },

  // Banana
  {
    id: 'banana-g9',
    cropName: 'Banana',
    varietyEn: 'Grand Naine (G-9)',
    varietyTe: 'గ్రాండ్ నైన్ (జి-9 అరటి)',
    varietyHi: 'ग्रैंड नैन (जी-9 केला)',
    basePricePerKg: 26,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Uniform clean green bunches, bruise-free fingers, proper maturity.',
    qualityNotesTe: 'ఒకే పరిమాణపు మచ్చలు లేని పచ్చ గెలలు.',
    qualityNotesHi: 'एकसमान साफ हरी फली और दाग रहित केले।',
  },
  {
    id: 'banana-chakkarakeli',
    cropName: 'Banana',
    varietyEn: 'Tella Chakkarakeli',
    varietyTe: 'తెల్ల చక్కెరకెళి',
    varietyHi: 'तेल्ला चक्करकेली',
    basePricePerKg: 38,
    priceMultiplier: 1.45,
    qualityNotesEn: 'Premium sweet AP variety, thin skin, fresh hand stems.',
    qualityNotesTe: 'ఆంధ్ర ప్రీమియం తీపి రకం, పలుచని తొక్క.',
    qualityNotesHi: 'प्रीमियम मीठी आंध्र किस्म, पतला छिलका।',
  },
  {
    id: 'banana-yelakki',
    cropName: 'Banana',
    varietyEn: 'Yelakki (Elakkibale)',
    varietyTe: 'ఏలక్కి అరటి',
    varietyHi: 'यलक्की केला',
    basePricePerKg: 52,
    priceMultiplier: 1.85,
    qualityNotesEn: 'Small aromatic golden fruits, firm pulp, minimal black spots.',
    qualityNotesTe: 'చిన్న సువాసన గల తీపి అరటి పండ్లు.',
    qualityNotesHi: 'छोटे सुगंधित मीठे केले, कम काले धब्बे।',
  },
  {
    id: 'banana-karpooravalli',
    cropName: 'Banana',
    varietyEn: 'Karpooravalli',
    varietyTe: 'కర్పూరవల్లి అరటి',
    varietyHi: 'कर्पूरवल्ली केला',
    basePricePerKg: 32,
    priceMultiplier: 1.2,
    qualityNotesEn: 'Stout sweet fingers with good shelf life, dry stem ends.',
    qualityNotesTe: 'మంచి నిల్వ సామర్థ్యం గల తీపి రకం.',
    qualityNotesHi: 'अच्छी शेल्फ लाइफ वाली मीठी किस्म।',
  },

  // Mango
  {
    id: 'mango-banganapalli',
    cropName: 'Mango',
    varietyEn: 'Banganapalli (Benishan)',
    varietyTe: 'బంగినపల్లి (బేనీషా)',
    varietyHi: 'बंगनपल्ली (बेनिशा)',
    basePricePerKg: 68,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Golden smooth skin, fiberless flesh, mature weight 300g+.',
    qualityNotesTe: 'బంగారు నునుపైన తోలు, పీచు లేని గుజ్జు, 300గ్రా+.',
    qualityNotesHi: 'सुनहरा चिकना छिलका, रेशा रहित गूदा, 300g+ आकार।',
  },
  {
    id: 'mango-totapuri',
    cropName: 'Mango',
    varietyEn: 'Totapuri',
    varietyTe: 'తోతాపురి (కలెక్టర్ మామిడి)',
    varietyHi: 'तोतापुरी आम',
    basePricePerKg: 34,
    priceMultiplier: 0.55,
    qualityNotesEn: 'Firm pointed fruits, ideal for pulp & table use, spotless skin.',
    qualityNotesTe: 'గట్టి కోణ ఆకారం, పల్ప్ పరిశ్రమకు అనుకూలం.',
    qualityNotesHi: 'सख्त नुकीले फल, पल्प और खाने के लिए उत्तम।',
  },
  {
    id: 'mango-rasalu',
    cropName: 'Mango',
    varietyEn: 'Rasalu (Chinna Rasalu)',
    varietyTe: 'చిన్న రసాలు',
    varietyHi: 'रसालू आम',
    basePricePerKg: 78,
    priceMultiplier: 1.15,
    qualityNotesEn: 'Rich juicy nectar variety, aromatic, hand-picked with stalk.',
    qualityNotesTe: 'అధిక రసం గల సువాసన రకం, తొడిమతో కోయాలి.',
    qualityNotesHi: 'अधिक रसदार सुगंधित किस्म, डंठल सहित तोड़े गए।',
  },
  {
    id: 'mango-kesar',
    cropName: 'Mango',
    varietyEn: 'Kesar',
    varietyTe: 'కేసర్ మామిడి',
    varietyHi: 'केसर आम',
    basePricePerKg: 95,
    priceMultiplier: 1.4,
    qualityNotesEn: 'Saffron-orange sweet flesh, uniform medium size, zero sap burn.',
    qualityNotesTe: 'కుంకుమపువ్వు రంగు తీపి గుజ్జు, మచ్చలు లేవు.',
    qualityNotesHi: 'केसरिया मीठा गूदा, एकसमान मध्यम आकार।',
  },
  {
    id: 'mango-alphonso',
    cropName: 'Mango',
    varietyEn: 'Alphonso (Hapus)',
    varietyTe: 'ఆల్ఫోన్సో (హాపూస్)',
    varietyHi: 'अल्फांसो (हापुस)',
    basePricePerKg: 140,
    priceMultiplier: 2.0,
    qualityNotesEn: 'Export-grade rich aroma, creamy fiberless pulp, naturally ripened.',
    qualityNotesTe: 'ఎగుమతి గ్రేడ్ సువాసన, సహజంగా పండిన రకం.',
    qualityNotesHi: 'निर्यात ग्रेड सुगंध, क्रीमी रेशा रहित गूदा।',
  },

  // Black Gram (Urad)
  {
    id: 'urad-lbg752',
    cropName: 'Black Gram',
    varietyEn: 'LBG-752',
    varietyTe: 'ఎల్.బి.జి-752 మినుములు',
    varietyHi: 'एलबीजी-752 उड़द',
    basePricePerKg: 92,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Bold shiny black grains, clean & dry (<12% moisture).',
    qualityNotesTe: 'లావుపాటి నల్ల మెరిసే గింజలు, తేమ <12%.',
    qualityNotesHi: 'मोटे चमकदार काले दाने, नमी <12%।',
  },
  {
    id: 'urad-pu31',
    cropName: 'Black Gram',
    varietyEn: 'PU-31',
    varietyTe: 'పి.యు-31 మినుములు',
    varietyHi: 'पीयू-31 उड़द',
    basePricePerKg: 96,
    priceMultiplier: 1.05,
    qualityNotesEn: 'Uniform medium-bold grains, insect-free, low foreign matter.',
    qualityNotesTe: 'ఒకే పరిమాణపు పురుగులు లేని గింజలు.',
    qualityNotesHi: 'एकसमान दाने, कीट-रहित और कम कचरा।',
  },
  {
    id: 'urad-t9',
    cropName: 'Black Gram',
    varietyEn: 'T-9',
    varietyTe: 'టి-9 మినుములు',
    varietyHi: 'टी-9 उड़द',
    basePricePerKg: 88,
    priceMultiplier: 0.96,
    qualityNotesEn: 'Traditional black gram, properly sun-dried before bagging.',
    qualityNotesTe: 'సంప్రదాయ మినుములు, బాగా ఎండబెట్టినవి.',
    qualityNotesHi: 'पारंपरिक उड़द, अच्छी तरह धूप में सुखाई गई।',
  },

  // Red Gram (Toor)
  {
    id: 'toor-lrg41',
    cropName: 'Red Gram',
    varietyEn: 'LRG-41',
    varietyTe: 'ఎల్.ఆర్.జి-41 కందులు',
    varietyHi: 'एलआरजी-41 अरहर (तूर)',
    basePricePerKg: 108,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Plump reddish-brown grains, <12% moisture, low splits.',
    qualityNotesTe: 'లావు ఎరుపు-గోధుమ గింజలు, తేమ <12%.',
    qualityNotesHi: 'मोटे लाल-भूरे दाने, नमी <12%, कम टुकड़े।',
  },
  {
    id: 'toor-asha',
    cropName: 'Red Gram',
    varietyEn: 'Asha (ICPL-87119)',
    varietyTe: 'ఆశ (కందులు)',
    varietyHi: 'आशा (आईसीपीएल-87119)',
    basePricePerKg: 112,
    priceMultiplier: 1.04,
    qualityNotesEn: 'High dal-recovery bold grain, uniform color, pest-free.',
    qualityNotesTe: 'అధిక పప్పు దిగుబడి గల లావు కందులు.',
    qualityNotesHi: 'उच्च दाल उपज वाला मोटा दाना, कीट-रहित।',
  },
  {
    id: 'toor-maruti',
    cropName: 'Red Gram',
    varietyEn: 'Maruti',
    varietyTe: 'మారుతి కందులు',
    varietyHi: 'मारुति अरहर',
    basePricePerKg: 105,
    priceMultiplier: 0.97,
    qualityNotesEn: 'Good cooking quality, dry clean grains free from stones.',
    qualityNotesTe: 'బాగా ఉడికే శుభ్రమైన కంది గింజలు.',
    qualityNotesHi: 'अच्छी पकने की गुणवत्ता, पत्थर रहित साफ दाने।',
  },

  // Green Gram (Moong)
  {
    id: 'moong-lgg460',
    cropName: 'Green Gram',
    varietyEn: 'LGG-460',
    varietyTe: 'ఎల్.జి.జి-460 పెసలు',
    varietyHi: 'एलजीजी-460 मूंग',
    basePricePerKg: 88,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Shiny bright green medium grains, moisture <11%.',
    qualityNotesTe: 'మెరిసే ఆకుపచ్చ గింజలు, తేమ <11%.',
    qualityNotesHi: 'चमकीले हरे मध्यम दाने, नमी <11%।',
  },
  {
    id: 'moong-pusa-vishal',
    cropName: 'Green Gram',
    varietyEn: 'Pusa Vishal',
    varietyTe: 'పూసా విశాల్ పెసలు',
    varietyHi: 'पूसा विशाल मूंग',
    basePricePerKg: 98,
    priceMultiplier: 1.12,
    qualityNotesEn: 'Extra-bold uniform green seeds ideal for sprouting & retail.',
    qualityNotesTe: 'మొలకలకు అనువైన పెద్ద ఆకుపచ్చ పెసలు.',
    qualityNotesHi: 'अंकुरण व खुदरा के लिए बड़े एकसमान हरे दाने।',
  },
  {
    id: 'moong-ipm',
    cropName: 'Green Gram',
    varietyEn: 'IPM 2-3',
    varietyTe: 'ఐపిఎం 2-3 పెసలు',
    varietyHi: 'आईपीएम 2-3 मूंग',
    basePricePerKg: 90,
    priceMultiplier: 1.02,
    qualityNotesEn: 'Clean pest-free green gram, uniform luster.',
    qualityNotesTe: 'పురుగులు లేని మెరిసే పెసర గింజలు.',
    qualityNotesHi: 'कीट-रहित साफ चमकदार मूंग।',
  },

  // Brinjal
  {
    id: 'brinjal-purple-long',
    cropName: 'Brinjal',
    varietyEn: 'Pusa Purple Long',
    varietyTe: 'పూసా పొడవు వంకాయ',
    varietyHi: 'पूसा पर्पल लॉन्ग बैंगन',
    basePricePerKg: 32,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Glossy tender purple skin, green calyx, seedless interior.',
    qualityNotesTe: 'మెరిసే లేత ఊదా రంగు, ఆకుపచ్చ తొడిమలు.',
    qualityNotesHi: 'चमकदार मुलायम बैंगनी छिलका, हरा डंठल।',
  },
  {
    id: 'brinjal-bharta',
    cropName: 'Brinjal',
    varietyEn: 'Bharta (Round)',
    varietyTe: 'గుండ్రని వంకాయ',
    varietyHi: 'भर्ता (गोल बैंगन)',
    basePricePerKg: 36,
    priceMultiplier: 1.12,
    qualityNotesEn: 'Large round glossy fruits, soft flesh, zero borer holes.',
    qualityNotesTe: 'పెద్ద గుండ్రని పురుగులు లేని కాయలు.',
    qualityNotesHi: 'बड़े गोल चमकदार फल, बिना छेद के।',
  },
  {
    id: 'brinjal-green-long',
    cropName: 'Brinjal',
    varietyEn: 'Green Long',
    varietyTe: 'తెల్ల/ఆకుపచ్చ పొడవు వంకాయ',
    varietyHi: 'हरा लंबा बैंगन',
    basePricePerKg: 34,
    priceMultiplier: 1.06,
    qualityNotesEn: 'Fresh tender pale-green fruits, crisp skin, no bruising.',
    qualityNotesTe: 'లేత ఆకుపచ్చ వంకాయలు, దెబ్బలు లేవు.',
    qualityNotesHi: 'ताजे हल्के हरे बैंगन, दाग रहित।',
  },

  // Okra (Bhendi)
  {
    id: 'okra-arka-anamika',
    cropName: 'Okra',
    varietyEn: 'Arka Anamika',
    varietyTe: 'అర్క అనామిక బెండకాయ',
    varietyHi: 'अर्का अनामिका भिंडी',
    basePricePerKg: 36,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Tender dark-green pods (8–10 cm), snap easily, not fibrous.',
    qualityNotesTe: 'లేత ముదురు ఆకుపచ్చ కాయలు (8–10 సెం.మీ).',
    qualityNotesHi: 'मुलायम गहरी हरी भिंडी (8–10 सेमी), रेशे रहित।',
  },
  {
    id: 'okra-parbhani',
    cropName: 'Okra',
    varietyEn: 'Parbhani Kranti',
    varietyTe: 'పర్భాని క్రాంతి బెండ',
    varietyHi: 'परभणी क्रांति भिंडी',
    basePricePerKg: 38,
    priceMultiplier: 1.06,
    qualityNotesEn: 'Slender straight green pods, fresh tips, sorted uniformly.',
    qualityNotesTe: 'సన్నని నిటారు కాయలు, తాజా చివర్లు.',
    qualityNotesHi: 'पतली सीधी हरी भिंडी, एकसमान छंटाई।',
  },
  {
    id: 'okra-desi',
    cropName: 'Okra',
    varietyEn: 'Desi Bhendi',
    varietyTe: 'నాటు బెండకాయ',
    varietyHi: 'देसी भिंडी',
    basePricePerKg: 42,
    priceMultiplier: 1.15,
    qualityNotesEn: 'Soft tasty local variety, harvested fresh in morning.',
    qualityNotesTe: 'ఉదయాన్నే కోసిన రుచికరమైన నాటు బెండ.',
    qualityNotesHi: 'सुबह तोड़ी गई ताजी स्वादिष्ट देसी भिंडी।',
  },

  // Coconut
  {
    id: 'coconut-east-coast',
    cropName: 'Coconut',
    varietyEn: 'East Coast Tall',
    varietyTe: 'తూర్పు తీర కొబ్బరి (కోనసీమ)',
    varietyHi: 'ईस्ट कोस्ट टॉल नारियल',
    basePricePerKg: 34,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Heavy mature nuts, thick white kernel, high oil & water content.',
    qualityNotesTe: 'బరువైన పక్వమైన కాయలు, మందపాటి కొబ్బరి.',
    qualityNotesHi: 'भारी पके नारियल, मोटी सफेद गिरी।',
  },
  {
    id: 'coconut-tiptur',
    cropName: 'Coconut',
    varietyEn: 'Tiptur Tall',
    varietyTe: 'టిప్టూర్ కొబ్బరి',
    varietyHi: 'टिपतुर टॉल नारियल',
    basePricePerKg: 38,
    priceMultiplier: 1.12,
    qualityNotesEn: 'Sweet dense copra grade, uniform size, dry intact shell.',
    qualityNotesTe: 'మంచి కొప్రా గ్రేడ్, తీపి గుజ్జు.',
    qualityNotesHi: 'मीठी घनी खोपरा ग्रेड, एकसमान आकार।',
  },
  {
    id: 'coconut-hybrid',
    cropName: 'Coconut',
    varietyEn: 'Hybrid (TxD)',
    varietyTe: 'హైబ్రిడ్ కొబ్బరి (TxD)',
    varietyHi: 'हाइब्रिड नारियल (TxD)',
    basePricePerKg: 40,
    priceMultiplier: 1.18,
    qualityNotesEn: 'Rich tender water or mature copra, crack-free clean husk.',
    qualityNotesTe: 'అధిక నీరు & కొబ్బరి గల హైబ్రిడ్ కాయలు.',
    qualityNotesHi: 'अधिक पानी और मोटी गिरी वाला हाइब्रिड नारियल।',
  },

  // Sugarcane
  {
    id: 'sugarcane-co86032',
    cropName: 'Sugarcane',
    varietyEn: 'Co-86032',
    varietyTe: 'కో-86032 చెరకు',
    varietyHi: 'को-86032 गन्ना',
    basePricePerKg: 4,
    priceMultiplier: 1.0,
    qualityNotesEn: 'High sucrose content, fresh clean stalks, trash & roots trimmed.',
    qualityNotesTe: 'అధిక రసం/చక్కెర శాతం, శుభ్రమైన గడలు.',
    qualityNotesHi: 'उच्च सुक्रोज मात्रा, साफ ताजे गन्ने।',
  },
  {
    id: 'sugarcane-co0238',
    cropName: 'Sugarcane',
    varietyEn: 'Co-0238',
    varietyTe: 'కో-0238 చెరకు',
    varietyHi: 'को-0238 गन्ना',
    basePricePerKg: 4.5,
    priceMultiplier: 1.1,
    qualityNotesEn: 'Early-maturing thick sweet canes, high juice recovery.',
    qualityNotesTe: 'త్వరగా పక్వానికి వచ్చే మందపాటి తీపి చెరకు.',
    qualityNotesHi: 'जल्दी पकने वाला मोटा मीठा गन्ना, अधिक रस।',
  },
  {
    id: 'sugarcane-2003v46',
    cropName: 'Sugarcane',
    varietyEn: '2003-V-46',
    varietyTe: '2003-వి-46 చెరకు',
    varietyHi: '2003-वी-46 गन्ना',
    basePricePerKg: 4.2,
    priceMultiplier: 1.05,
    qualityNotesEn: 'AP coastal popular variety, strong erect juicy canes.',
    qualityNotesTe: 'కోస్తా ఆంధ్ర ప్రసిద్ధ రసం చెరకు.',
    qualityNotesHi: 'तटीय आंध्र की लोकप्रिय रसदार किस्म।',
  },

  // --- Real varieties directly from AP data.gov.in DATASETT.csv & YARD.csv ---
  {
    id: 'paddy-mtu-1001',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'MTU-1001',
    varietyTe: 'ఎం.టి.యు-1001',
    varietyHi: 'एमटीयू-1001',
    basePricePerKg: 26,
    priceMultiplier: 0.94,
    qualityNotesEn: 'Bold high-yielding AP variety (from data.gov.in CSV).',
    qualityNotesTe: 'అధిక దిగుబడి ఏపీ రకం (data.gov.in CSV).',
    qualityNotesHi: 'उच्च उपज आंध्र किस्म (data.gov.in CSV)।',
  },
  {
    id: 'paddy-1001',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: '1001',
    varietyTe: '1001 రకం వరి',
    varietyHi: '1001 धान',
    basePricePerKg: 27,
    priceMultiplier: 0.96,
    qualityNotesEn: 'Fine AP paddy grade tracked across Godavari & Krishna yards.',
    qualityNotesTe: 'గోదావరి, కృష్ణా యార్డులలో విక్రయించే వరి రకం.',
    qualityNotesHi: 'गोदावरी व कृष्णा मंडियों की प्रचलित धान किस्म।',
  },
  {
    id: 'paddy-1121',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: '1121',
    varietyTe: '1121 పొడవు ధాన్యం',
    varietyHi: '1121 बासमती धान',
    basePricePerKg: 42,
    priceMultiplier: 1.45,
    qualityNotesEn: 'Premium long-grain 1121 paddy with high export demand.',
    qualityNotesTe: 'ఎగుమతి డిమాండ్ గల పొడవు గింజ 1121 ధాన్యం.',
    qualityNotesHi: 'उच्च निर्यात मांग वाला लंबा दाना 1121 धान।',
  },
  {
    id: 'paddy-5001',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: '5001',
    varietyTe: '5001 రకం వరి',
    varietyHi: '5001 धान',
    basePricePerKg: 24,
    priceMultiplier: 0.9,
    qualityNotesEn: 'Standard common paddy traded in AP APMC yards.',
    qualityNotesTe: 'ఏపీ మార్కెట్ యార్డులలో సాధారణ 5001 రకం.',
    qualityNotesHi: 'आंध्र मंडियों की सामान्य 5001 धान किस्म।',
  },
  {
    id: 'paddy-molagolukulu',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'Molagolukulu (New)',
    varietyTe: 'మొలగొలుకులు (కొత్త)',
    varietyHi: 'मोलगोलुकुलु (नया)',
    basePricePerKg: 30,
    priceMultiplier: 1.08,
    qualityNotesEn: 'Traditional Nellore aromatic cooking paddy.',
    qualityNotesTe: 'నెల్లూరు సంప్రదాయ మొలగొలుకులు రకం.',
    qualityNotesHi: 'नेल्लोर की पारंपरिक सुगंधित किस्म।',
  },
  {
    id: 'paddy-sannalu',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'Sannalu',
    varietyTe: 'సన్నాలు',
    varietyHi: 'सन्नालू धान',
    basePricePerKg: 28,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Slender table-rice paddy graded dry & clean.',
    qualityNotesTe: 'సన్న గింజ వరి ధాన్యం, పొడిగా & శుభ్రంగా.',
    qualityNotesHi: 'बारीक दाना धान, सूखा व साफ।',
  },
  {
    id: 'paddy-sona-masuri-old',
    cropName: 'Paddy (BPT-5204)',
    varietyEn: 'Sona Masuri (OLD)',
    varietyTe: 'సోనా మసూరి (పాతది)',
    varietyHi: 'सोना मसूरी (पुराना)',
    basePricePerKg: 32,
    priceMultiplier: 1.15,
    qualityNotesEn: 'Aged Sona Masuri paddy commands stronger milling value.',
    qualityNotesTe: 'పాత సోనా మసూరి ధాన్యం — మిల్లింగ్‌కు శ్రేష్ఠం.',
    qualityNotesHi: 'पुराना सोना मसूरी धान — मिलिंग के लिए उत्तम।',
  },
  {
    id: 'rice-bpt',
    cropName: 'Rice',
    varietyEn: 'B P T',
    varietyTe: 'బీపీటీ బియ్యం',
    varietyHi: 'बीपीटी चावल',
    basePricePerKg: 42,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Polished BPT rice grain from AP APMC data.gov.in records.',
    qualityNotesTe: 'ఏపీ మార్కెట్ రికార్డుల ప్రకారం బీపీటీ బియ్యం.',
    qualityNotesHi: 'आंध्र मंडी रिकॉर्ड के अनुसार बीपीटी चावल।',
  },
  {
    id: 'cotton-bramha',
    cropName: 'Cotton',
    varietyEn: 'Bramha',
    varietyTe: 'బ్రహ్మ పత్తి',
    varietyHi: 'ब्रह्मा कपास',
    basePricePerKg: 76,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Clean white long-staple AP cotton.',
    qualityNotesTe: 'శుభ్రమైన తెల్ల పొడవు పీచు బ్రహ్మ పత్తి.',
    qualityNotesHi: 'साफ सफेद लंबा रेशा ब्रह्मा कपास।',
  },
  {
    id: 'cotton-desi',
    cropName: 'Cotton',
    varietyEn: 'Desi',
    varietyTe: 'నాటు / దేశీ పత్తి',
    varietyHi: 'देसी कपास',
    basePricePerKg: 72,
    priceMultiplier: 0.94,
    qualityNotesEn: 'Local dry cotton pods with minimal trash.',
    qualityNotesTe: 'తక్కువ చెత్త ఉన్న పొడి నాటు పత్తి.',
    qualityNotesHi: 'कम कचरे वाली सूखी देसी कपास।',
  },
  {
    id: 'cotton-local',
    cropName: 'Cotton',
    varietyEn: 'Local',
    varietyTe: 'స్థానిక పత్తి',
    varietyHi: 'स्थानीय कपास',
    basePricePerKg: 74,
    priceMultiplier: 0.97,
    qualityNotesEn: 'AP APMC traded local cotton grade.',
    qualityNotesTe: 'ఏపీ మార్కెట్‌లో సాధారణ స్థానిక పత్తి రకం.',
    qualityNotesHi: 'आंध्र मंडी की स्थानीय कपास किस्म।',
  },
  {
    id: 'bengalgram-gulabi',
    cropName: 'Bengal Gram',
    varietyEn: 'Gulabi',
    varietyTe: 'గులాబీ శనగలు',
    varietyHi: 'गुलाबी चना',
    basePricePerKg: 59,
    priceMultiplier: 1.05,
    qualityNotesEn: 'Uniform pink-hued whole Bengal gram (Maddipadu APMC).',
    qualityNotesTe: 'ఒకే రంగు గులాబీ శనగలు (మద్దిపాడు APMC).',
    qualityNotesHi: 'एकसमान गुलाबी साबुत चना।',
  },
  {
    id: 'bengalgram-desi',
    cropName: 'Bengal Gram',
    varietyEn: 'Desi (Whole)',
    varietyTe: 'నాటు శనగలు (పూర్తి)',
    varietyHi: 'देसी चना (साबुत)',
    basePricePerKg: 56,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Sound whole dry chickpeas, insect-free.',
    qualityNotesTe: 'పురుగులు లేని పొడి నాటు శనగలు.',
    qualityNotesHi: 'कीट-रहित सूखा साबुत देसी चना।',
  },
  {
    id: 'bengalgram-average',
    cropName: 'Bengal Gram',
    varietyEn: 'Average (Whole)',
    varietyTe: 'సాధారణ శనగలు',
    varietyHi: 'औसत चना (साबुत)',
    basePricePerKg: 54,
    priceMultiplier: 0.96,
    qualityNotesEn: 'Standard FAQ whole Bengal gram.',
    qualityNotesTe: 'సాధారణ FAQ నాణ్యత శనగలు.',
    qualityNotesHi: 'मानक FAQ साबुत चना।',
  },
  {
    id: 'jowar-hybrid',
    cropName: 'Jowar',
    varietyEn: 'Hybrid',
    varietyTe: 'హైబ్రిడ్ జొన్నలు',
    varietyHi: 'हाइब्रिड ज्वार',
    basePricePerKg: 32,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Clean dry hybrid sorghum grain.',
    qualityNotesTe: 'శుభ్రమైన పొడి హైబ్రిడ్ జొన్నలు.',
    qualityNotesHi: 'साफ सूखा हाइब्रिड ज्वार।',
  },
  {
    id: 'jowar-white',
    cropName: 'Jowar',
    varietyEn: 'Jowar ( White)',
    varietyTe: 'తెల్ల జొన్నలు',
    varietyHi: 'सफेद ज्वार',
    basePricePerKg: 36,
    priceMultiplier: 1.12,
    qualityNotesEn: 'Bright white food-grade sorghum grain.',
    qualityNotesTe: 'తెల్లని ఆహార గ్రేడ్ జొన్నలు.',
    qualityNotesHi: 'चमकीला सफेद खाद्य ग्रेड ज्वार।',
  },
  {
    id: 'jowar-local',
    cropName: 'Jowar',
    varietyEn: 'Local',
    varietyTe: 'నాటు జొన్నలు',
    varietyHi: 'स्थानीय ज्वार',
    basePricePerKg: 30,
    priceMultiplier: 0.95,
    qualityNotesEn: 'Local dry jowar traded in AP yards.',
    qualityNotesTe: 'ఏపీ మార్కెట్‌లో నాటు జొన్న రకం.',
    qualityNotesHi: 'आंध्र मंडियों की स्थानीय ज्वार किस्म।',
  },
  {
    id: 'ragi-local',
    cropName: 'Ragi',
    varietyEn: 'Local',
    varietyTe: 'నాటు రాగులు',
    varietyHi: 'स्थानीय रागी',
    basePricePerKg: 39,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Reddish-brown finger millet, clean & stone-free.',
    qualityNotesTe: 'రాళ్లు లేని శుభ్రమైన నాటు రాగులు.',
    qualityNotesHi: 'पत्थर-रहित साफ लाल-भूरी रागी।',
  },
  {
    id: 'bajra-bold',
    cropName: 'Bajra',
    varietyEn: 'Bold',
    varietyTe: 'బోల్డ్ సజ్జలు',
    varietyHi: 'बोल्ड बाजरा',
    basePricePerKg: 28,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Plump grey-green pearl millet kernels.',
    qualityNotesTe: 'లావుపాటి శుభ్రమైన సజ్జలు.',
    qualityNotesHi: 'मोटे साफ बाजरे के दाने।',
  },
  {
    id: 'cashew-320',
    cropName: 'Cashewnuts',
    varietyEn: '320 Counts',
    varietyTe: '320 కౌంట్ జీడిపప్పు',
    varietyHi: '320 काउंट काजू',
    basePricePerKg: 145,
    priceMultiplier: 1.15,
    qualityNotesEn: 'Export standard W320 grade cashew nuts.',
    qualityNotesTe: 'ఎగుమతి ప్రమాణం గల W320 జీడిపప్పు.',
    qualityNotesHi: 'निर्यात मानक W320 काजू।',
  },
  {
    id: 'cashew-raw',
    cropName: 'Cashewnuts',
    varietyEn: 'Local(Raw)',
    varietyTe: 'ముడి జీడిగింజలు (నాటు)',
    varietyHi: 'कच्चा काजू (स्थानीय)',
    basePricePerKg: 125,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Dry raw cashew nuts ready for processing.',
    qualityNotesTe: 'ప్రాసెసింగ్‌కు సిద్ధమైన పొడి ముడి జీడిగింజలు.',
    qualityNotesHi: 'प्रोसेसिंग के लिए सूखे कच्चे काजू।',
  },
  {
    id: 'gur-no3',
    cropName: 'Gur (Jaggery)',
    varietyEn: 'NO 3',
    varietyTe: 'నెం.3 బెల్లం',
    varietyHi: 'नंबर 3 गुड़',
    basePricePerKg: 26,
    priceMultiplier: 1.0,
    qualityNotesEn: 'APMC Pakala yard jaggery grade NO 3.',
    qualityNotesTe: 'పాకాల APMC యార్డు నెం.3 బెల్లం.',
    qualityNotesHi: 'पकाला APMC मंडी नंबर 3 गुड़।',
  },
  {
    id: 'lemon-std',
    cropName: 'Lemon',
    varietyEn: 'Lemon',
    varietyTe: 'నిమ్మకాయలు (తాజా)',
    varietyHi: 'ताजा नींबू',
    basePricePerKg: 42,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Firm yellow juicy lemons, blemish-free skin.',
    qualityNotesTe: 'రసంతో కూడిన పసుపు రంగు నిమ్మకాయలు.',
    qualityNotesHi: 'रसदार साफ पीले नींबू।',
  },
  {
    id: 'groundnut-seed-std',
    cropName: 'Ground Nut Seed',
    varietyEn: 'Ground Nut Seed',
    varietyTe: 'వేరుశెనగ విత్తనాలు',
    varietyHi: 'मूंगफली बीज',
    basePricePerKg: 82,
    priceMultiplier: 1.0,
    qualityNotesEn: 'High-oil shelling kernel grade for seed & oil mills.',
    qualityNotesTe: 'నూనె & విత్తన నాణ్యత గల వేరుశెనగ పప్పులు.',
    qualityNotesHi: 'तेल व बीज ग्रेड मूंगफली दाना।',
  },
  {
    id: 'toor-dal-split',
    cropName: 'Red Gram Dal',
    varietyEn: 'Arhar Dal(Tur)',
    varietyTe: 'కంది పప్పు (Split)',
    varietyHi: 'अरहर दाल (तूर)',
    basePricePerKg: 132,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Uniform yellow split red gram dal.',
    qualityNotesTe: 'ఒకే రంగు శుభ్రమైన కంది పప్పు.',
    qualityNotesHi: 'एकसमान पीली साफ अरहर दाल।',
  },
  {
    id: 'banana-bhushavali',
    cropName: 'Banana',
    varietyEn: 'Bhushavali(Pacha)',
    varietyTe: 'భూషావళి (పచ్చ అరటి)',
    varietyHi: 'भूषावली (हरा केला)',
    basePricePerKg: 20,
    priceMultiplier: 0.9,
    qualityNotesEn: 'AP yard green banana bunches (data.gov.in CSV).',
    qualityNotesTe: 'ఏపీ మార్కెట్ యార్డు పచ్చ అరటి (data.gov.in CSV).',
    qualityNotesHi: 'आंध्र मंडी हरा केला (data.gov.in CSV)।',
  },
  {
    id: 'tomato-local-csv',
    cropName: 'Tomatoes',
    varietyEn: 'Local',
    varietyTe: 'లోకల్ టమాటా',
    varietyHi: 'लोकल टमाटर',
    basePricePerKg: 14,
    priceMultiplier: 0.92,
    qualityNotesEn: 'AP APMC traded local tomato lot (data.gov.in CSV).',
    qualityNotesTe: 'ఏపీ మార్కెట్ లోకల్ టమాటా రకం.',
    qualityNotesHi: 'आंध्र मंडी लोकल टमाटर।',
  },
  {
    id: 'turmeric-finger-csv',
    cropName: 'Turmeric',
    varietyEn: 'Finger',
    varietyTe: 'పసుపు కొమ్ము (Finger)',
    varietyHi: 'हल्दी फिंगर',
    basePricePerKg: 142,
    priceMultiplier: 1.0,
    qualityNotesEn: 'Dry cured turmeric fingers (data.gov.in CSV).',
    qualityNotesTe: 'పొడి పసుపు కొమ్ములు (data.gov.in CSV).',
    qualityNotesHi: 'सूखी हल्दी फिंगर (data.gov.in CSV)।',
  },
];

function normalizeCropKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function cropMatchesFamily(queryCrop: string, catalogCrop: string): boolean {
  const q = normalizeCropKey(queryCrop);
  const c = normalizeCropKey(catalogCrop);
  if (!q) return false;
  if (q === c || q.includes(c) || c.includes(q)) return true;

  if ((q.includes('paddy') || q.includes('rice') || q.includes('basmati') || q.includes('sona')) && c.includes('paddy')) {
    return true;
  }
  if (q.includes('redchilli') || q.includes('drychilli')) return c.includes('guntur');
  if (q.includes('greenchilli')) return c.includes('greenchilli');
  if (q.includes('chilli') && c.includes('guntur')) return true;
  if (q.includes('tomato') && c.includes('tomato')) return true;
  if (q.includes('onion') && c.includes('onion')) return true;
  if (q.includes('turmeric') && c.includes('turmeric')) return true;
  if ((q.includes('groundnut') || q.includes('peanut')) && c.includes('groundnut')) return true;
  if (q.includes('cotton') && c.includes('cotton')) return true;
  if (q.includes('potato') && c.includes('potato')) return true;
  if ((q.includes('maize') || q.includes('corn')) && c.includes('maize')) return true;
  if (q.includes('banana') && c.includes('banana')) return true;
  if (q.includes('mango') && c.includes('mango')) return true;
  if ((q.includes('blackgram') || q.includes('urad') || q.includes('minumu')) && c.includes('blackgram')) return true;
  if ((q.includes('redgram') || q.includes('toor') || q.includes('kandu')) && c.includes('redgram')) return true;
  if ((q.includes('greengram') || q.includes('moong') || q.includes('pesaru')) && c.includes('greengram')) return true;
  if ((q.includes('brinjal') || q.includes('eggplant')) && c.includes('brinjal')) return true;
  if ((q.includes('okra') || q.includes('bhendi') || q.includes('ladyfinger') || q.includes('ladiesfinger')) && c.includes('okra')) return true;
  if (q.includes('coconut') && c.includes('coconut')) return true;
  if (q.includes('sugarcane') && c.includes('sugarcane')) return true;
  if (q.includes('bengalgram') && c.includes('bengalgram')) return true;
  if (q.includes('jowar') && c.includes('jowar')) return true;
  if (q.includes('ragi') && c.includes('ragi')) return true;
  if (q.includes('bajra') && c.includes('bajra')) return true;
  if (q.includes('cashew') && c.includes('cashew')) return true;
  if ((q.includes('gur') || q.includes('jaggery')) && c.includes('gur')) return true;
  if (q.includes('lemon') && c.includes('lemon')) return true;
  if (q.includes('groundnutseed') && c.includes('groundnutseed')) return true;
  if ((q.includes('redgramdal') || q.includes('arhardal') || q.includes('toordal')) && c.includes('redgramdal')) return true;
  if (q === 'rice' && c === 'rice') return true;
  return false;
}

export function getVarietiesForCrop(cropName: string): CropVarietyInfo[] {
  const exact = CROP_VARIETIES.filter(
    (v) => v.cropName.toLowerCase() === cropName.trim().toLowerCase()
  );
  if (exact.length > 0) return exact;
  return CROP_VARIETIES.filter((v) => cropMatchesFamily(cropName, v.cropName));
}

export function findVarietyInfo(
  cropName: string,
  varietyName?: string
): CropVarietyInfo | undefined {
  if (!varietyName) return undefined;
  const target = varietyName.trim().toLowerCase();
  const scoped = getVarietiesForCrop(cropName);
  return (
    scoped.find((v) => v.varietyEn.toLowerCase() === target || v.id === target) ||
    CROP_VARIETIES.find((v) => v.varietyEn.toLowerCase() === target || v.id === target)
  );
}

export function translateVariety(varietyName: string | undefined, lang: Language): string {
  if (!varietyName) return '';
  const found = CROP_VARIETIES.find(
    (v) => v.varietyEn.toLowerCase() === varietyName.trim().toLowerCase() || v.id === varietyName
  );
  if (!found) return varietyName;
  if (lang === 'te') return found.varietyTe;
  if (lang === 'hi') return found.varietyHi;
  return found.varietyEn;
}

export function getVarietyQualityNotes(
  cropName: string,
  varietyName: string | undefined,
  lang: Language
): string {
  const info = findVarietyInfo(cropName, varietyName);
  if (!info) return '';
  if (lang === 'te') return info.qualityNotesTe;
  if (lang === 'hi') return info.qualityNotesHi;
  return info.qualityNotesEn;
}

function getMarketMedianGradeAPrice(
  cropName: string,
  markets?: MarketRecord[]
): number | null {
  if (!markets || markets.length === 0) return null;
  const matches: number[] = [];
  for (const m of markets) {
    for (const entry of m.crops) {
      if (cropMatchesFamily(cropName, entry.cropName) && entry.pricePerKg > 0) {
        matches.push(entry.pricePerKg);
      }
    }
  }
  if (matches.length === 0) return null;
  matches.sort((a, b) => a - b);
  const mid = Math.floor(matches.length / 2);
  return matches.length % 2 === 0
    ? (matches[mid - 1] + matches[mid]) / 2
    : matches[mid];
}

/**
 * Computes quality-based benchmark & enforcement caps for a Crop + Variety + Quality.
 * - Grade A: full rate (recommended 100%, allowed up to 120% for premium lots)
 * - Grade B: lower quality -> farmer must reduce price to <= 95% of Grade A (recommended 88%)
 * - Grade C: low quality -> farmer must reduce price to <= 80% of Grade A (recommended 72%)
 */
export function getVarietyQualityPricing(
  cropName: string,
  varietyName: string | undefined,
  quality: CropQuality,
  markets?: MarketRecord[]
): VarietyQualityPricing {
  const info = findVarietyInfo(cropName, varietyName);
  const csvRange = getCsvCropPriceRange(cropName, varietyName);
  const liveMedian = getMarketMedianGradeAPrice(cropName, markets);

  let benchmarkGradeAPerKg: number;
  let sourceLabel: string;

  if (csvRange) {
    // Prefer real data.gov.in CSV modal price; scale only when a specific non-CSV variety has a multiplier
    const multiplier = csvRange.variety ? 1 : info?.priceMultiplier ?? 1;
    benchmarkGradeAPerKg = Math.round(csvRange.modalPerKg * multiplier * 100) / 100;
    sourceLabel =
      csvRange.sourceFile === 'DATASETT.csv'
        ? `data.gov.in CSV (${csvRange.minPerKg}–₹${csvRange.maxPerKg}/kg)`
        : `AP yard.csv (${csvRange.minPerKg}–₹${csvRange.maxPerKg}/kg)`;
  } else if (liveMedian && info) {
    benchmarkGradeAPerKg = Math.round(liveMedian * info.priceMultiplier * 10) / 10;
    sourceLabel = 'AP Mandi + Variety';
  } else if (info) {
    benchmarkGradeAPerKg = info.basePricePerKg;
    sourceLabel = 'Variety Benchmark';
  } else if (liveMedian) {
    benchmarkGradeAPerKg = Math.round(liveMedian * 10) / 10;
    sourceLabel = 'AP Mandi Rate';
  } else {
    benchmarkGradeAPerKg = 30;
    sourceLabel = 'Base Reference';
  }

  const roundPrice = (n: number) => Math.max(1, Math.round(n * 2) / 2);

  if (quality === 'Grade B') {
    return {
      cropName,
      varietyName: info?.varietyEn || varietyName || '',
      quality,
      benchmarkGradeAPerKg: roundPrice(benchmarkGradeAPerKg),
      recommendedPricePerKg: roundPrice(benchmarkGradeAPerKg * 0.88),
      minFairPricePerKg: roundPrice(benchmarkGradeAPerKg * 0.8),
      maxAllowedPricePerKg: roundPrice(benchmarkGradeAPerKg * 0.95),
      discountPercent: 12,
      requiresDecrease: true,
      sourceLabel,
    };
  }

  if (quality === 'Grade C') {
    return {
      cropName,
      varietyName: info?.varietyEn || varietyName || '',
      quality,
      benchmarkGradeAPerKg: roundPrice(benchmarkGradeAPerKg),
      recommendedPricePerKg: roundPrice(benchmarkGradeAPerKg * 0.72),
      minFairPricePerKg: roundPrice(benchmarkGradeAPerKg * 0.62),
      maxAllowedPricePerKg: roundPrice(benchmarkGradeAPerKg * 0.8),
      discountPercent: 28,
      requiresDecrease: true,
      sourceLabel,
    };
  }

  const gradeAMin = csvRange && !csvRange.variety ? roundPrice(csvRange.minPerKg * (info?.priceMultiplier ?? 1)) : csvRange ? roundPrice(csvRange.minPerKg) : roundPrice(benchmarkGradeAPerKg * 0.92);
  const gradeAMax = csvRange && !csvRange.variety ? roundPrice(csvRange.maxPerKg * (info?.priceMultiplier ?? 1)) : csvRange ? roundPrice(csvRange.maxPerKg) : roundPrice(benchmarkGradeAPerKg * 1.25);

  return {
    cropName,
    varietyName: info?.varietyEn || varietyName || '',
    quality: 'Grade A',
    benchmarkGradeAPerKg: roundPrice(benchmarkGradeAPerKg),
    recommendedPricePerKg: roundPrice(benchmarkGradeAPerKg),
    minFairPricePerKg: Math.min(gradeAMin, roundPrice(benchmarkGradeAPerKg)),
    maxAllowedPricePerKg: Math.max(gradeAMax, roundPrice(benchmarkGradeAPerKg * 1.15)),
    discountPercent: 0,
    requiresDecrease: false,
    sourceLabel,
  };
}
