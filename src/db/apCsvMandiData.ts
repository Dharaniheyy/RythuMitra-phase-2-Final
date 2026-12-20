import type { MarketRecord } from '../types.ts';

/**
 * Real Andhra Pradesh agricultural market price rows parsed from user-supplied CSV files:
 * - DATASETT.csv (data.gov.in / Agmarknet historical price range dataset, 86 valid rows)
 * - YARD.csv (AP APMC yard market prices, 138 valid rows, 98 yards)
 * All source prices are in INR per quintal (100 kg); per-kg values are converted via / 100.
 */
export interface CsvMandiRow {
  state: string;
  district: string;
  market: string;
  commodity: string;
  canonicalCrop: string;
  variety: string;
  grade: string;
  arrivalDate: string;
  minPerQuintal: number;
  maxPerQuintal: number;
  modalPerQuintal: number;
  minPerKg: number;
  maxPerKg: number;
  modalPerKg: number;
}

export interface CsvCropPriceRange {
  canonicalCrop: string;
  variety?: string;
  sampleCount: number;
  minPerQuintal: number;
  maxPerQuintal: number;
  modalPerQuintal: number;
  minPerKg: number;
  maxPerKg: number;
  modalPerKg: number;
  sourceFile: 'DATASETT.csv' | 'YARD.csv';
  latestArrivalDate: string;
}

export const AP_DATASET_STATS = {
  fileName: 'DATASETT.csv',
  rowCount: 86,
  marketCount: 62,
  commodityCount: 20,
  dateRange: '25-09-2026 to 19-12-2026',
};

export const AP_YARD_STATS = {
  fileName: 'YARD.csv',
  rowCount: 138,
  marketCount: 98,
  commodityCount: 23,
  latestDate: '19-12-2026',
};

export const AP_DATASET_ROWS: CsvMandiRow[] = [
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Maddipadu APMC",
    "commodity": "Bengal Gram(Gram)(Whole)",
    "canonicalCrop": "Bengal Gram",
    "variety": "Gulabi",
    "grade": "FAQ",
    "arrivalDate": "25-09-2026",
    "minPerQuintal": 5920,
    "maxPerQuintal": 5920,
    "modalPerQuintal": 5920,
    "minPerKg": 59.2,
    "maxPerKg": 59.2,
    "modalPerKg": 59.2
  },
  {
    "state": "Andhra Pradesh",
    "district": "West Godavari",
    "market": "Attili APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "26-09-2026",
    "minPerQuintal": 2445,
    "maxPerQuintal": 2470,
    "modalPerQuintal": 2445,
    "minPerKg": 24.45,
    "maxPerKg": 24.7,
    "modalPerKg": 24.45
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Gurazala APMC",
    "commodity": "Chili Red",
    "canonicalCrop": "Guntur Red Chilli",
    "variety": "Red",
    "grade": "Local",
    "arrivalDate": "27-09-2026",
    "minPerQuintal": 16000,
    "maxPerQuintal": 20500,
    "modalPerQuintal": 19000,
    "minPerKg": 160,
    "maxPerKg": 205,
    "modalPerKg": 190
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Hiramandalam APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "28-09-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Bapatla",
    "market": "Chirala APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "Local",
    "arrivalDate": "29-09-2026",
    "minPerQuintal": 3100,
    "maxPerQuintal": 3300,
    "modalPerQuintal": 3200,
    "minPerKg": 31,
    "maxPerKg": 33,
    "modalPerKg": 32
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Polavaram APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "Local",
    "arrivalDate": "30-09-2026",
    "minPerQuintal": 2445,
    "maxPerQuintal": 2445,
    "modalPerQuintal": 2445,
    "minPerKg": 24.45,
    "maxPerKg": 24.45,
    "modalPerKg": 24.45
  },
  {
    "state": "Andhra Pradesh",
    "district": "Dr.B.R.A.Konaseema",
    "market": "Razole APMC",
    "commodity": "Coconut",
    "canonicalCrop": "Coconut",
    "variety": "Medium",
    "grade": "FAQ",
    "arrivalDate": "01-10-2026",
    "minPerQuintal": 16000,
    "maxPerQuintal": 16500,
    "modalPerQuintal": 16200,
    "minPerKg": 160,
    "maxPerKg": 165,
    "modalPerKg": 162
  },
  {
    "state": "Andhra Pradesh",
    "district": "Polavaram",
    "market": "Rampachodvaram APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "1001",
    "grade": "Grade Range-2",
    "arrivalDate": "02-10-2026",
    "minPerQuintal": 2421,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2441,
    "minPerKg": 24.21,
    "maxPerKg": 24.61,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Chittor",
    "market": "Bangarupalyam APMC",
    "commodity": "Mango",
    "canonicalCrop": "Mango",
    "variety": "Other",
    "grade": "Grade B",
    "arrivalDate": "03-10-2026",
    "minPerQuintal": 1000,
    "maxPerQuintal": 1200,
    "modalPerQuintal": 1100,
    "minPerKg": 10,
    "maxPerKg": 12,
    "modalPerKg": 11
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Darsi APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "Local",
    "arrivalDate": "04-10-2026",
    "minPerQuintal": 3000,
    "maxPerQuintal": 3200,
    "modalPerQuintal": 3200,
    "minPerKg": 30,
    "maxPerKg": 32,
    "modalPerKg": 32
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Red gram/Arhar/Tur(whole)",
    "canonicalCrop": "Red Gram",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "05-10-2026",
    "minPerQuintal": 9000,
    "maxPerQuintal": 9000,
    "modalPerQuintal": 9000,
    "minPerKg": 90,
    "maxPerKg": 90,
    "modalPerKg": 90
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kurnool",
    "market": "Kodumur APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Bunny",
    "grade": "FAQ",
    "arrivalDate": "06-10-2026",
    "minPerQuintal": 7900,
    "maxPerQuintal": 9200,
    "modalPerQuintal": 8900,
    "minPerKg": 79,
    "maxPerKg": 92,
    "modalPerKg": 89
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Amadalavalasa APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "07-10-2026",
    "minPerQuintal": 2369,
    "maxPerQuintal": 2369,
    "modalPerQuintal": 2369,
    "minPerKg": 23.69,
    "maxPerKg": 23.69,
    "modalPerKg": 23.69
  },
  {
    "state": "Andhra Pradesh",
    "district": "East Godavari",
    "market": "Nidadavolu APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "08-10-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2410,
    "modalPerQuintal": 2410,
    "minPerKg": 24.1,
    "maxPerKg": 24.1,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Mydukur APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Sona Masuri (OLD)",
    "grade": "Local",
    "arrivalDate": "09-10-2026",
    "minPerQuintal": 2300,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2400,
    "minPerKg": 23,
    "maxPerKg": 25,
    "modalPerKg": 24
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Kaikaluru APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "Local",
    "arrivalDate": "10-10-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Jalumuru APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "1121",
    "grade": "FAQ",
    "arrivalDate": "11-10-2026",
    "minPerQuintal": 2461,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2461,
    "minPerKg": 24.61,
    "maxPerKg": 24.61,
    "modalPerKg": 24.61
  },
  {
    "state": "Andhra Pradesh",
    "district": "Vijayanagaram",
    "market": "Chipurupalli APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "12-10-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2410,
    "modalPerQuintal": 2410,
    "minPerKg": 24.1,
    "maxPerKg": 24.1,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Ipur APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "13-10-2026",
    "minPerQuintal": 2150,
    "maxPerQuintal": 2450,
    "modalPerQuintal": 2250,
    "minPerKg": 21.5,
    "maxPerKg": 24.5,
    "modalPerKg": 22.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Gooti APMC",
    "commodity": "Red gram/Arhar/Tur(whole)",
    "canonicalCrop": "Red Gram",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "14-10-2026",
    "minPerQuintal": 6788,
    "maxPerQuintal": 9877,
    "modalPerQuintal": 8976,
    "minPerKg": 67.88,
    "maxPerKg": 98.77,
    "modalPerKg": 89.76
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Karapa APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "1001",
    "grade": "FAQ",
    "arrivalDate": "15-10-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2451,
    "minPerKg": 24.41,
    "maxPerKg": 24.61,
    "modalPerKg": 24.51
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Penukonda APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "16-10-2026",
    "minPerQuintal": 7600,
    "maxPerQuintal": 7800,
    "modalPerQuintal": 7700,
    "minPerKg": 76,
    "maxPerKg": 78,
    "modalPerKg": 77
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kurnool",
    "market": "Pattikonda APMC",
    "commodity": "Tomato",
    "canonicalCrop": "Tomatoes",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "17-10-2026",
    "minPerQuintal": 1000,
    "maxPerQuintal": 1600,
    "modalPerQuintal": 1300,
    "minPerKg": 10,
    "maxPerKg": 16,
    "modalPerKg": 13
  },
  {
    "state": "Andhra Pradesh",
    "district": "East Godavari",
    "market": "Nidadavolu APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Common",
    "grade": "Local",
    "arrivalDate": "18-10-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Rapthadu APMC",
    "commodity": "Ground Nut Seed",
    "canonicalCrop": "Ground Nut Seed",
    "variety": "Ground Nut Seed",
    "grade": "Grade Range-1",
    "arrivalDate": "19-10-2026",
    "minPerQuintal": 13000,
    "maxPerQuintal": 14500,
    "modalPerQuintal": 14000,
    "minPerKg": 130,
    "maxPerKg": 145,
    "modalPerKg": 140
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Penamaluru (HQ-Kankipadu) APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "Local",
    "arrivalDate": "20-10-2026",
    "minPerQuintal": 2800,
    "maxPerQuintal": 2800,
    "modalPerQuintal": 2800,
    "minPerKg": 28,
    "maxPerKg": 28,
    "modalPerKg": 28
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kurnool",
    "market": "Alur APMC",
    "commodity": "Jowar(Sorghum)",
    "canonicalCrop": "Jowar",
    "variety": "Hybrid",
    "grade": "FAQ",
    "arrivalDate": "21-10-2026",
    "minPerQuintal": 3740,
    "maxPerQuintal": 4040,
    "modalPerQuintal": 3940,
    "minPerKg": 37.4,
    "maxPerKg": 40.4,
    "modalPerKg": 39.4
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Peddapuram APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "22-10-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2450,
    "modalPerQuintal": 2445,
    "minPerKg": 24.41,
    "maxPerKg": 24.5,
    "modalPerKg": 24.45
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Palasa APMC",
    "commodity": "Cashewnuts",
    "canonicalCrop": "Cashewnuts",
    "variety": "320 Counts",
    "grade": "Local",
    "arrivalDate": "23-10-2026",
    "minPerQuintal": 14000,
    "maxPerQuintal": 14000,
    "modalPerQuintal": 14000,
    "minPerKg": 140,
    "maxPerKg": 140,
    "modalPerKg": 140
  },
  {
    "state": "Andhra Pradesh",
    "district": "Alluri Sitharama Raju",
    "market": "Araku Valley APMC",
    "commodity": "Turmeric",
    "canonicalCrop": "Turmeric",
    "variety": "Finger",
    "grade": "Grade Range-1",
    "arrivalDate": "24-10-2026",
    "minPerQuintal": 14075,
    "maxPerQuintal": 14075,
    "modalPerQuintal": 14075,
    "minPerKg": 140.75,
    "maxPerKg": 140.75,
    "modalPerKg": 140.75
  },
  {
    "state": "Andhra Pradesh",
    "district": "Markapuram",
    "market": "Kanigiri APMC",
    "commodity": "Red gram/Arhar/Tur(whole)",
    "canonicalCrop": "Red Gram",
    "variety": "(Whole)",
    "grade": "Local",
    "arrivalDate": "25-10-2026",
    "minPerQuintal": 8600,
    "maxPerQuintal": 8800,
    "modalPerQuintal": 8700,
    "minPerKg": 86,
    "maxPerKg": 88,
    "modalPerKg": 87
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Gooti APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Bramha",
    "grade": "Grade Range-1",
    "arrivalDate": "26-10-2026",
    "minPerQuintal": 7000,
    "maxPerQuintal": 9869,
    "modalPerQuintal": 9359,
    "minPerKg": 70,
    "maxPerKg": 98.69,
    "modalPerKg": 93.59
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Gooti APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "27-10-2026",
    "minPerQuintal": 4796,
    "maxPerQuintal": 6699,
    "modalPerQuintal": 6249,
    "minPerKg": 47.96,
    "maxPerKg": 66.99,
    "modalPerKg": 62.49
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Narasannapet APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "28-10-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Darsi APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Desi",
    "grade": "Local",
    "arrivalDate": "29-10-2026",
    "minPerQuintal": 9000,
    "maxPerQuintal": 9200,
    "modalPerQuintal": 9200,
    "minPerKg": 90,
    "maxPerKg": 92,
    "modalPerKg": 92
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Divi (HQ-Avanigadda) APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "30-10-2026",
    "minPerQuintal": 3800,
    "maxPerQuintal": 4200,
    "modalPerQuintal": 4000,
    "minPerKg": 38,
    "maxPerKg": 42,
    "modalPerKg": 40
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Divi (HQ-Avanigadda) APMC",
    "commodity": "Black Gram(Urd Beans)(Whole)",
    "canonicalCrop": "Black Gram",
    "variety": "Desi",
    "grade": "FAQ",
    "arrivalDate": "31-10-2026",
    "minPerQuintal": 8500,
    "maxPerQuintal": 8800,
    "modalPerQuintal": 8700,
    "minPerKg": 85,
    "maxPerKg": 88,
    "modalPerKg": 87
  },
  {
    "state": "Andhra Pradesh",
    "district": "Markapuram",
    "market": "Markapur APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Desi",
    "grade": "FAQ",
    "arrivalDate": "01-11-2026",
    "minPerQuintal": 8200,
    "maxPerQuintal": 8200,
    "modalPerQuintal": 8200,
    "minPerKg": 82,
    "maxPerKg": 82,
    "modalPerKg": 82
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Madakasira APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "02-11-2026",
    "minPerQuintal": 7530,
    "maxPerQuintal": 7530,
    "modalPerQuintal": 7530,
    "minPerKg": 75.3,
    "maxPerKg": 75.3,
    "modalPerKg": 75.3
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Rajampet APMC",
    "commodity": "Banana",
    "canonicalCrop": "Banana",
    "variety": "Bhushavali(Pacha)",
    "grade": "Grade B",
    "arrivalDate": "03-11-2026",
    "minPerQuintal": 1200,
    "maxPerQuintal": 1600,
    "modalPerQuintal": 1400,
    "minPerKg": 12,
    "maxPerKg": 16,
    "modalPerKg": 14
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Rompicherla APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "04-11-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 3000,
    "modalPerQuintal": 2600,
    "minPerKg": 24,
    "maxPerKg": 30,
    "modalPerKg": 26
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Singanamala APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "05-11-2026",
    "minPerQuintal": 8000,
    "maxPerQuintal": 10000,
    "modalPerQuintal": 9000,
    "minPerKg": 80,
    "maxPerKg": 100,
    "modalPerKg": 90
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Sampara (Kakinada Rural) APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "06-11-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2451,
    "minPerKg": 24.41,
    "maxPerKg": 24.61,
    "modalPerKg": 24.51
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Maddipadu APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "07-11-2026",
    "minPerQuintal": 2800,
    "maxPerQuintal": 2800,
    "modalPerQuintal": 2800,
    "minPerKg": 28,
    "maxPerKg": 28,
    "modalPerKg": 28
  },
  {
    "state": "Andhra Pradesh",
    "district": "Nandyal",
    "market": "Allagadda APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "08-11-2026",
    "minPerQuintal": 2050,
    "maxPerQuintal": 2250,
    "modalPerQuintal": 2100,
    "minPerKg": 20.5,
    "maxPerKg": 22.5,
    "modalPerKg": 21
  },
  {
    "state": "Andhra Pradesh",
    "district": "Nandyal",
    "market": "Koilkunta APMC",
    "commodity": "Jowar(Sorghum)",
    "canonicalCrop": "Jowar",
    "variety": "Jowar ( White)",
    "grade": "FAQ",
    "arrivalDate": "09-11-2026",
    "minPerQuintal": 3500,
    "maxPerQuintal": 3900,
    "modalPerQuintal": 3700,
    "minPerKg": 35,
    "maxPerKg": 39,
    "modalPerKg": 37
  },
  {
    "state": "Andhra Pradesh",
    "district": "SPSR Nellore",
    "market": "Udayagiri APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "10-11-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2451,
    "minPerKg": 24.41,
    "maxPerKg": 24.61,
    "modalPerKg": 24.51
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Simhadhripuram APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "FAQ",
    "arrivalDate": "11-11-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 2650,
    "modalPerQuintal": 2500,
    "minPerKg": 24,
    "maxPerKg": 26.5,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Gurazala APMC",
    "commodity": "Chili Red",
    "canonicalCrop": "Guntur Red Chilli",
    "variety": "Red",
    "grade": "Grade Range-1",
    "arrivalDate": "12-11-2026",
    "minPerQuintal": 18000,
    "maxPerQuintal": 28000,
    "modalPerQuintal": 24500,
    "minPerKg": 180,
    "maxPerKg": 280,
    "modalPerKg": 245
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Hiramandalam APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Medium",
    "grade": "Local",
    "arrivalDate": "13-11-2026",
    "minPerQuintal": 2450,
    "maxPerQuintal": 2450,
    "modalPerQuintal": 2450,
    "minPerKg": 24.5,
    "maxPerKg": 24.5,
    "modalPerKg": 24.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Macharla APMC",
    "commodity": "Red gram/Arhar/Tur(whole)",
    "canonicalCrop": "Red Gram",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "14-11-2026",
    "minPerQuintal": 8400,
    "maxPerQuintal": 8400,
    "modalPerQuintal": 8400,
    "minPerKg": 84,
    "maxPerKg": 84,
    "modalPerKg": 84
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Macharla APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Bunny",
    "grade": "Grade Range-1",
    "arrivalDate": "15-11-2026",
    "minPerQuintal": 8500,
    "maxPerQuintal": 8500,
    "modalPerQuintal": 8500,
    "minPerKg": 85,
    "maxPerKg": 85,
    "modalPerKg": 85
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Kanchili APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "16-11-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Polavaram APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "17-11-2026",
    "minPerQuintal": 2415,
    "maxPerQuintal": 2415,
    "modalPerQuintal": 2415,
    "minPerKg": 24.15,
    "maxPerKg": 24.15,
    "modalPerKg": 24.15
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Pithapuram APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "5001",
    "grade": "FAQ",
    "arrivalDate": "18-11-2026",
    "minPerQuintal": 2440,
    "maxPerQuintal": 2460,
    "modalPerQuintal": 2450,
    "minPerKg": 24.4,
    "maxPerKg": 24.6,
    "modalPerKg": 24.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Anakapally",
    "market": "Yellamanchili APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "19-11-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2450,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.5,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Rice",
    "canonicalCrop": "Rice",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "20-11-2026",
    "minPerQuintal": 7000,
    "maxPerQuintal": 7000,
    "modalPerQuintal": 7000,
    "minPerKg": 70,
    "maxPerKg": 70,
    "modalPerKg": 70
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Green Gram(Moong)(Whole)",
    "canonicalCrop": "Green Gram",
    "variety": "Local (Whole)",
    "grade": "FAQ",
    "arrivalDate": "21-11-2026",
    "minPerQuintal": 8500,
    "maxPerQuintal": 8500,
    "modalPerQuintal": 8500,
    "minPerKg": 85,
    "maxPerKg": 85,
    "modalPerKg": 85
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Bunny",
    "grade": "FAQ",
    "arrivalDate": "22-11-2026",
    "minPerQuintal": 9000,
    "maxPerQuintal": 9000,
    "modalPerQuintal": 9000,
    "minPerKg": 90,
    "maxPerKg": 90,
    "modalPerKg": 90
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Black Gram(Urd Beans)(Whole)",
    "canonicalCrop": "Black Gram",
    "variety": "Black Gram (Whole)",
    "grade": "FAQ",
    "arrivalDate": "23-11-2026",
    "minPerQuintal": 9000,
    "maxPerQuintal": 9000,
    "modalPerQuintal": 9000,
    "minPerKg": 90,
    "maxPerKg": 90,
    "modalPerKg": 90
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Bengal Gram(Gram)(Whole)",
    "canonicalCrop": "Bengal Gram",
    "variety": "Desi (Whole)",
    "grade": "FAQ",
    "arrivalDate": "24-11-2026",
    "minPerQuintal": 6000,
    "maxPerQuintal": 6000,
    "modalPerQuintal": 6000,
    "minPerKg": 60,
    "maxPerKg": 60,
    "modalPerKg": 60
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Penukonda APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "FAQ",
    "arrivalDate": "25-11-2026",
    "minPerQuintal": 2900,
    "maxPerQuintal": 3000,
    "modalPerQuintal": 2950,
    "minPerKg": 29,
    "maxPerKg": 30,
    "modalPerKg": 29.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Divi (HQ-Avanigadda) APMC",
    "commodity": "Rice",
    "canonicalCrop": "Rice",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "26-11-2026",
    "minPerQuintal": 6300,
    "maxPerQuintal": 7200,
    "modalPerQuintal": 6600,
    "minPerKg": 63,
    "maxPerKg": 72,
    "modalPerKg": 66
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Prattipadu APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "FAQ",
    "arrivalDate": "27-11-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2470,
    "modalPerQuintal": 2461,
    "minPerKg": 24.41,
    "maxPerKg": 24.7,
    "modalPerKg": 24.61
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Vinukonda APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "28-11-2026",
    "minPerQuintal": 2350,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2450,
    "minPerKg": 23.5,
    "maxPerKg": 25,
    "modalPerKg": 24.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Maddipadu APMC",
    "commodity": "Bajra(Pearl Millet/Cumbu)",
    "canonicalCrop": "Bajra",
    "variety": "Bold",
    "grade": "FAQ",
    "arrivalDate": "29-11-2026",
    "minPerQuintal": 2900,
    "maxPerQuintal": 2900,
    "modalPerQuintal": 2900,
    "minPerKg": 29,
    "maxPerKg": 29,
    "modalPerKg": 29
  },
  {
    "state": "Andhra Pradesh",
    "district": "Tirupathi",
    "market": "Vakadu APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "Local",
    "arrivalDate": "30-11-2026",
    "minPerQuintal": 2389,
    "maxPerQuintal": 2420,
    "modalPerQuintal": 2400,
    "minPerKg": 23.89,
    "maxPerKg": 24.2,
    "modalPerKg": 24
  },
  {
    "state": "Andhra Pradesh",
    "district": "Nandyal",
    "market": "Atmakur (Nandyal District) APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Sona Masuri (OLD)",
    "grade": "FAQ",
    "arrivalDate": "01-12-2026",
    "minPerQuintal": 2380,
    "maxPerQuintal": 2440,
    "modalPerQuintal": 2410,
    "minPerKg": 23.8,
    "maxPerKg": 24.4,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Pidugurala APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "02-12-2026",
    "minPerQuintal": 2900,
    "maxPerQuintal": 2900,
    "modalPerQuintal": 2900,
    "minPerKg": 29,
    "maxPerKg": 29,
    "modalPerKg": 29
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Palasa APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Common",
    "grade": "FAQ",
    "arrivalDate": "03-12-2026",
    "minPerQuintal": 2369,
    "maxPerQuintal": 2369,
    "modalPerQuintal": 2369,
    "minPerKg": 23.69,
    "maxPerKg": 23.69,
    "modalPerKg": 23.69
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Macharla APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "Grade Range-1",
    "arrivalDate": "04-12-2026",
    "minPerQuintal": 2750,
    "maxPerQuintal": 2750,
    "modalPerQuintal": 2750,
    "minPerKg": 27.5,
    "maxPerKg": 27.5,
    "modalPerKg": 27.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Kothabommali APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "05-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Kalyandurg APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "06-12-2026",
    "minPerQuintal": 8000,
    "maxPerQuintal": 8500,
    "modalPerQuintal": 8300,
    "minPerKg": 80,
    "maxPerKg": 85,
    "modalPerKg": 83
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Tuni APMC",
    "commodity": "Cashewnuts",
    "canonicalCrop": "Cashewnuts",
    "variety": "Local(Raw)",
    "grade": "FAQ",
    "arrivalDate": "07-12-2026",
    "minPerQuintal": 13000,
    "maxPerQuintal": 13000,
    "modalPerQuintal": 13000,
    "minPerKg": 130,
    "maxPerKg": 130,
    "modalPerKg": 130
  },
  {
    "state": "Andhra Pradesh",
    "district": "Annamayya",
    "market": "Mulakalacheruvu APMC",
    "commodity": "Tomato",
    "canonicalCrop": "Tomatoes",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "08-12-2026",
    "minPerQuintal": 1000,
    "maxPerQuintal": 1800,
    "modalPerQuintal": 1400,
    "minPerKg": 10,
    "maxPerKg": 18,
    "modalPerKg": 14
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Samalkot APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "09-12-2026",
    "minPerQuintal": 2339,
    "maxPerQuintal": 2445,
    "modalPerQuintal": 2440,
    "minPerKg": 23.39,
    "maxPerKg": 24.45,
    "modalPerKg": 24.4
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "10-12-2026",
    "minPerQuintal": 3000,
    "maxPerQuintal": 3000,
    "modalPerQuintal": 3000,
    "minPerKg": 30,
    "maxPerKg": 30,
    "modalPerKg": 30
  },
  {
    "state": "Andhra Pradesh",
    "district": "Alluri Sitharama Raju",
    "market": "Chintapally APMC",
    "commodity": "Turmeric",
    "canonicalCrop": "Turmeric",
    "variety": "Finger",
    "grade": "FAQ",
    "arrivalDate": "11-12-2026",
    "minPerQuintal": 14200,
    "maxPerQuintal": 14350,
    "modalPerQuintal": 14300,
    "minPerKg": 142,
    "maxPerKg": 143.5,
    "modalPerKg": 143
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Kakinada (Urban) APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "12-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2600,
    "modalPerQuintal": 2550,
    "minPerKg": 24.41,
    "maxPerKg": 26,
    "modalPerKg": 25.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Madakasira APMC",
    "commodity": "Ragi(Finger Millet)",
    "canonicalCrop": "Ragi",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "13-12-2026",
    "minPerQuintal": 5230,
    "maxPerQuintal": 5230,
    "modalPerQuintal": 5230,
    "minPerKg": 52.3,
    "maxPerKg": 52.3,
    "modalPerKg": 52.3
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Nuzvid APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "14-12-2026",
    "minPerQuintal": 2500,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2500,
    "minPerKg": 25,
    "maxPerKg": 25,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Vijayanagaram",
    "market": "Pusapatirega APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "15-12-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2500,
    "minPerKg": 24.1,
    "maxPerKg": 25,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Rompicherla APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "FAQ",
    "arrivalDate": "16-12-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 2800,
    "modalPerQuintal": 2500,
    "minPerKg": 24,
    "maxPerKg": 28,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Jaggampet APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "17-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2451,
    "minPerKg": 24.41,
    "maxPerKg": 24.61,
    "modalPerKg": 24.51
  },
  {
    "state": "Andhra Pradesh",
    "district": "Visakhapatnam",
    "market": "Bhimunipatnam APMC",
    "commodity": "Ragi(Finger Millet)",
    "canonicalCrop": "Ragi",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "18-12-2026",
    "minPerQuintal": 6000,
    "maxPerQuintal": 6000,
    "modalPerQuintal": 6000,
    "minPerKg": 60,
    "maxPerKg": 60,
    "modalPerKg": 60
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Penamaluru (HQ-Kankipadu) APMC",
    "commodity": "Black Gram(Urd Beans)(Whole)",
    "canonicalCrop": "Black Gram",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 9800,
    "maxPerQuintal": 9800,
    "modalPerQuintal": 9800,
    "minPerKg": 98,
    "maxPerKg": 98,
    "modalPerKg": 98
  }
];

export const AP_YARD_ROWS: CsvMandiRow[] = [
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Maddipadu APMC",
    "commodity": "Bengal Gram(Gram)(Whole)",
    "canonicalCrop": "Bengal Gram",
    "variety": "Gulabi",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 5920,
    "maxPerQuintal": 5920,
    "modalPerQuintal": 5920,
    "minPerKg": 59.2,
    "maxPerKg": 59.2,
    "modalPerKg": 59.2
  },
  {
    "state": "Andhra Pradesh",
    "district": "Tirupathi",
    "market": "Pakala APMC",
    "commodity": "Gur(Jaggery)",
    "canonicalCrop": "Gur (Jaggery)",
    "variety": "NO 3",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2600,
    "maxPerQuintal": 2600,
    "modalPerQuintal": 2600,
    "minPerKg": 26,
    "maxPerKg": 26,
    "modalPerKg": 26
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Mydukur APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Sona Masuri (OLD)",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2300,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2400,
    "minPerKg": 23,
    "maxPerKg": 25,
    "modalPerKg": 24
  },
  {
    "state": "Andhra Pradesh",
    "district": "Tirupathi",
    "market": "Naidupet APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2050,
    "maxPerQuintal": 2150,
    "modalPerQuintal": 2100,
    "minPerKg": 20.5,
    "maxPerKg": 21.5,
    "modalPerKg": 21
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Palasa APMC",
    "commodity": "Cashewnuts",
    "canonicalCrop": "Cashewnuts",
    "variety": "320 Counts",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 14000,
    "maxPerQuintal": 14000,
    "modalPerQuintal": 14000,
    "minPerKg": 140,
    "maxPerKg": 140,
    "modalPerKg": 140
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Durgi APMC",
    "commodity": "Red gram split/Arhar dal/Tur dal",
    "canonicalCrop": "Red Gram Dal",
    "variety": "Arhar Dal(Tur)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 3200,
    "maxPerQuintal": 3650,
    "modalPerQuintal": 3400,
    "minPerKg": 32,
    "maxPerKg": 36.5,
    "modalPerKg": 34
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Durgi APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2100,
    "maxPerQuintal": 2460,
    "modalPerQuintal": 2400,
    "minPerKg": 21,
    "maxPerKg": 24.6,
    "modalPerKg": 24
  },
  {
    "state": "Andhra Pradesh",
    "district": "Nandyal",
    "market": "Nandikotkur APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2200,
    "maxPerQuintal": 2410,
    "modalPerQuintal": 2300,
    "minPerKg": 22,
    "maxPerKg": 24.1,
    "modalPerKg": 23
  },
  {
    "state": "Andhra Pradesh",
    "district": "Vijayanagaram",
    "market": "Chipurupalli APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2410,
    "modalPerQuintal": 2410,
    "minPerKg": 24.1,
    "maxPerKg": 24.1,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Ipur APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2150,
    "maxPerQuintal": 2450,
    "modalPerQuintal": 2250,
    "minPerKg": 21.5,
    "maxPerKg": 24.5,
    "modalPerKg": 22.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Vijayanagaram",
    "market": "Merakamudidam APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2410,
    "modalPerQuintal": 2410,
    "minPerKg": 24.1,
    "maxPerKg": 24.1,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "Bapatla",
    "market": "Chirala APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 3100,
    "maxPerQuintal": 3300,
    "modalPerQuintal": 3200,
    "minPerKg": 31,
    "maxPerKg": 33,
    "modalPerKg": 32
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Macharla APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2750,
    "maxPerQuintal": 2750,
    "modalPerQuintal": 2750,
    "minPerKg": 27.5,
    "maxPerKg": 27.5,
    "modalPerKg": 27.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Guntakal APMC",
    "commodity": "Red gram/Arhar/Tur(whole)",
    "canonicalCrop": "Red Gram",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8000,
    "maxPerQuintal": 9200,
    "modalPerQuintal": 8500,
    "minPerKg": 80,
    "maxPerKg": 92,
    "modalPerKg": 85
  },
  {
    "state": "Andhra Pradesh",
    "district": "Parvathipuram Manyam",
    "market": "Palakonda APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2500,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2500,
    "minPerKg": 25,
    "maxPerKg": 25,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "RAYADURG APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Sona",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 3200,
    "maxPerQuintal": 3600,
    "modalPerQuintal": 3400,
    "minPerKg": 32,
    "maxPerKg": 36,
    "modalPerKg": 34
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Srikakulam APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 2400,
    "modalPerQuintal": 2400,
    "minPerKg": 24,
    "maxPerKg": 24,
    "modalPerKg": 24
  },
  {
    "state": "Andhra Pradesh",
    "district": "Anakapally",
    "market": "Yellamanchili APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2450,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.5,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Puttaparthi  APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2450,
    "minPerKg": 24,
    "maxPerKg": 25,
    "modalPerKg": 24.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Penukonda APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7600,
    "maxPerQuintal": 7800,
    "modalPerQuintal": 7700,
    "minPerKg": 76,
    "maxPerKg": 78,
    "modalPerKg": 77
  },
  {
    "state": "Andhra Pradesh",
    "district": "Alluri Sitharama Raju",
    "market": "Chintapally APMC",
    "commodity": "Turmeric",
    "canonicalCrop": "Turmeric",
    "variety": "Finger",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 14200,
    "maxPerQuintal": 14350,
    "modalPerQuintal": 14300,
    "minPerKg": 142,
    "maxPerKg": 143.5,
    "modalPerKg": 143
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Divi (HQ-Avanigadda) APMC",
    "commodity": "Rice",
    "canonicalCrop": "Rice",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 6300,
    "maxPerQuintal": 7200,
    "modalPerQuintal": 6600,
    "minPerKg": 63,
    "maxPerKg": 72,
    "modalPerKg": 66
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Penamaluru (HQ-Kankipadu) APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2800,
    "maxPerQuintal": 2800,
    "modalPerQuintal": 2800,
    "minPerKg": 28,
    "maxPerKg": 28,
    "modalPerKg": 28
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Gorantla  APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2200,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2300,
    "minPerKg": 22,
    "maxPerKg": 25,
    "modalPerKg": 23
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Maddipadu APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2800,
    "maxPerQuintal": 2800,
    "modalPerQuintal": 2800,
    "minPerKg": 28,
    "maxPerKg": 28,
    "modalPerKg": 28
  },
  {
    "state": "Andhra Pradesh",
    "district": "Nandyal",
    "market": "Allagadda APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2050,
    "maxPerQuintal": 2250,
    "modalPerQuintal": 2100,
    "minPerKg": 20.5,
    "maxPerKg": 22.5,
    "modalPerKg": 21
  },
  {
    "state": "Andhra Pradesh",
    "district": "West Godavari",
    "market": "Attili APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2445,
    "maxPerQuintal": 2470,
    "modalPerQuintal": 2445,
    "minPerKg": 24.45,
    "maxPerKg": 24.7,
    "modalPerKg": 24.45
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kurnool",
    "market": "Alur APMC",
    "commodity": "Jowar(Sorghum)",
    "canonicalCrop": "Jowar",
    "variety": "Hybrid",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 3740,
    "maxPerQuintal": 4040,
    "modalPerQuintal": 3940,
    "minPerKg": 37.4,
    "maxPerKg": 40.4,
    "modalPerKg": 39.4
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Ichapuram APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Sannalu",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Palasa APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Common",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2369,
    "maxPerQuintal": 2369,
    "modalPerQuintal": 2369,
    "minPerKg": 23.69,
    "maxPerKg": 23.69,
    "modalPerKg": 23.69
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Durgi APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2000,
    "maxPerQuintal": 2450,
    "modalPerQuintal": 2200,
    "minPerKg": 20,
    "maxPerKg": 24.5,
    "modalPerKg": 22
  },
  {
    "state": "Andhra Pradesh",
    "district": "East Godavari",
    "market": "Gopalapuram APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2415,
    "maxPerQuintal": 2415,
    "modalPerQuintal": 2415,
    "minPerKg": 24.15,
    "maxPerKg": 24.15,
    "modalPerKg": 24.15
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Macharla APMC",
    "commodity": "Red gram/Arhar/Tur(whole)",
    "canonicalCrop": "Red Gram",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8400,
    "maxPerQuintal": 8400,
    "modalPerQuintal": 8400,
    "minPerKg": 84,
    "maxPerKg": 84,
    "modalPerKg": 84
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Gooti APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Bramha",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7000,
    "maxPerQuintal": 9869,
    "modalPerQuintal": 9359,
    "minPerKg": 70,
    "maxPerKg": 98.69,
    "modalPerKg": 93.59
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Gooti APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 4796,
    "maxPerQuintal": 6699,
    "modalPerQuintal": 6249,
    "minPerKg": 47.96,
    "maxPerKg": 66.99,
    "modalPerKg": 62.49
  },
  {
    "state": "Andhra Pradesh",
    "district": "Parvathipuram Manyam",
    "market": "Palakonda APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Medium",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 2400,
    "modalPerQuintal": 2400,
    "minPerKg": 24,
    "maxPerKg": 24,
    "modalPerKg": 24
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Karapa APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "1001",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2451,
    "minPerKg": 24.41,
    "maxPerKg": 24.61,
    "modalPerKg": 24.51
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Ponduru APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2500,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2500,
    "minPerKg": 25,
    "maxPerKg": 25,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Samalkot APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2339,
    "maxPerQuintal": 2445,
    "modalPerQuintal": 2440,
    "minPerKg": 23.39,
    "maxPerKg": 24.45,
    "modalPerKg": 24.4
  },
  {
    "state": "Andhra Pradesh",
    "district": "Tirupathi",
    "market": "B.N.Kandriga APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2000,
    "maxPerQuintal": 2000,
    "modalPerQuintal": 2000,
    "minPerKg": 20,
    "maxPerKg": 20,
    "modalPerKg": 20
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Narasannapet APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Darsi APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 3000,
    "maxPerQuintal": 3200,
    "modalPerQuintal": 3200,
    "minPerKg": 30,
    "maxPerKg": 32,
    "modalPerKg": 32
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Green Gram(Moong)(Whole)",
    "canonicalCrop": "Green Gram",
    "variety": "Local (Whole)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8500,
    "maxPerQuintal": 8500,
    "modalPerQuintal": 8500,
    "minPerKg": 85,
    "maxPerKg": 85,
    "modalPerKg": 85
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Red gram/Arhar/Tur(whole)",
    "canonicalCrop": "Red Gram",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 9000,
    "maxPerQuintal": 9000,
    "modalPerQuintal": 9000,
    "minPerKg": 90,
    "maxPerKg": 90,
    "modalPerKg": 90
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Penukonda APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2900,
    "maxPerQuintal": 3000,
    "modalPerQuintal": 2950,
    "minPerKg": 29,
    "maxPerKg": 30,
    "modalPerKg": 29.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kurnool",
    "market": "Kodumur APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Bunny",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7900,
    "maxPerQuintal": 9200,
    "modalPerQuintal": 8900,
    "minPerKg": 79,
    "maxPerKg": 92,
    "modalPerKg": 89
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Divi (HQ-Avanigadda) APMC",
    "commodity": "Black Gram(Urd Beans)(Whole)",
    "canonicalCrop": "Black Gram",
    "variety": "Desi",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8500,
    "maxPerQuintal": 8800,
    "modalPerQuintal": 8700,
    "minPerKg": 85,
    "maxPerKg": 88,
    "modalPerKg": 87
  },
  {
    "state": "Andhra Pradesh",
    "district": "Markapuram",
    "market": "Markapur APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Desi",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8200,
    "maxPerQuintal": 8200,
    "modalPerQuintal": 8200,
    "minPerKg": 82,
    "maxPerKg": 82,
    "modalPerKg": 82
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Madakasira APMC",
    "commodity": "Ragi(Finger Millet)",
    "canonicalCrop": "Ragi",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 5230,
    "maxPerQuintal": 5230,
    "modalPerQuintal": 5230,
    "minPerKg": 52.3,
    "maxPerKg": 52.3,
    "modalPerKg": 52.3
  },
  {
    "state": "Andhra Pradesh",
    "district": "Vijayanagaram",
    "market": "Pusapatirega APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2500,
    "minPerKg": 24.1,
    "maxPerKg": 25,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Chittor",
    "market": "S.R.Puram APMC",
    "commodity": "Gur(Jaggery)",
    "canonicalCrop": "Gur (Jaggery)",
    "variety": "NO 3",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 1900,
    "maxPerQuintal": 2100,
    "modalPerQuintal": 2000,
    "minPerKg": 19,
    "maxPerKg": 21,
    "modalPerKg": 20
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Jaggampet APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2451,
    "minPerKg": 24.41,
    "maxPerKg": 24.61,
    "modalPerKg": 24.51
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Kamalapuram APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Sannalu",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2950,
    "maxPerQuintal": 2950,
    "modalPerQuintal": 2950,
    "minPerKg": 29.5,
    "maxPerKg": 29.5,
    "modalPerKg": 29.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Santhamaguluru APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2500,
    "maxPerQuintal": 2580,
    "modalPerQuintal": 2550,
    "minPerKg": 25,
    "maxPerKg": 25.8,
    "modalPerKg": 25.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Tirupathi",
    "market": "Vakadu APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2389,
    "maxPerQuintal": 2420,
    "modalPerQuintal": 2400,
    "minPerKg": 23.89,
    "maxPerKg": 24.2,
    "modalPerKg": 24
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Ongole APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2770,
    "maxPerQuintal": 2770,
    "modalPerQuintal": 2770,
    "minPerKg": 27.7,
    "maxPerKg": 27.7,
    "modalPerKg": 27.7
  },
  {
    "state": "Andhra Pradesh",
    "district": "SPSR Nellore",
    "market": "Udayagiri APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2451,
    "minPerKg": 24.41,
    "maxPerKg": 24.61,
    "modalPerKg": 24.51
  },
  {
    "state": "Andhra Pradesh",
    "district": "Alluri Sitharama Raju",
    "market": "Araku Valley APMC",
    "commodity": "Turmeric",
    "canonicalCrop": "Turmeric",
    "variety": "Finger",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 14075,
    "maxPerQuintal": 14075,
    "modalPerQuintal": 14075,
    "minPerKg": 140.75,
    "maxPerKg": 140.75,
    "modalPerKg": 140.75
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Gurazala APMC",
    "commodity": "Chili Red",
    "canonicalCrop": "Guntur Red Chilli",
    "variety": "Red",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 16000,
    "maxPerQuintal": 20500,
    "modalPerQuintal": 19000,
    "minPerKg": 160,
    "maxPerKg": 205,
    "modalPerKg": 190
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Hiramandalam APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Medium",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2450,
    "maxPerQuintal": 2450,
    "modalPerQuintal": 2450,
    "minPerKg": 24.5,
    "maxPerKg": 24.5,
    "modalPerKg": 24.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Guntakal APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7500,
    "maxPerQuintal": 9000,
    "modalPerQuintal": 8000,
    "minPerKg": 75,
    "maxPerKg": 90,
    "modalPerKg": 80
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Kalyandurg APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8000,
    "maxPerQuintal": 8500,
    "modalPerQuintal": 8300,
    "minPerKg": 80,
    "maxPerKg": 85,
    "modalPerKg": 83
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Polavaram APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2445,
    "maxPerQuintal": 2445,
    "modalPerQuintal": 2445,
    "minPerKg": 24.45,
    "maxPerKg": 24.45,
    "modalPerKg": 24.45
  },
  {
    "state": "Andhra Pradesh",
    "district": "Nandyal",
    "market": "Panyam APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Sona Mahsuri",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2500,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2500,
    "minPerKg": 25,
    "maxPerKg": 25,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Dr.B.R.A.Konaseema",
    "market": "Razole APMC",
    "commodity": "Coconut",
    "canonicalCrop": "Coconut",
    "variety": "Medium",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 16000,
    "maxPerQuintal": 16500,
    "modalPerQuintal": 16200,
    "minPerKg": 160,
    "maxPerKg": 165,
    "modalPerKg": 162
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Tuni APMC",
    "commodity": "Cashewnuts",
    "canonicalCrop": "Cashewnuts",
    "variety": "Local(Raw)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 13000,
    "maxPerQuintal": 13000,
    "modalPerQuintal": 13000,
    "minPerKg": 130,
    "maxPerKg": 130,
    "modalPerKg": 130
  },
  {
    "state": "Andhra Pradesh",
    "district": "Annamayya",
    "market": "Mulakalacheruvu APMC",
    "commodity": "Tomato",
    "canonicalCrop": "Tomatoes",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 1000,
    "maxPerQuintal": 1800,
    "modalPerQuintal": 1400,
    "minPerKg": 10,
    "maxPerKg": 18,
    "modalPerKg": 14
  },
  {
    "state": "Andhra Pradesh",
    "district": "Chittor",
    "market": "Bangarupalyam APMC",
    "commodity": "Mango",
    "canonicalCrop": "Mango",
    "variety": "Other",
    "grade": "Grade B",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 1000,
    "maxPerQuintal": 1200,
    "modalPerQuintal": 1100,
    "minPerKg": 10,
    "maxPerKg": 12,
    "modalPerKg": 11
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Darsi APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Desi",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 9000,
    "maxPerQuintal": 9200,
    "modalPerQuintal": 9200,
    "minPerKg": 90,
    "maxPerKg": 92,
    "modalPerKg": 92
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Amadalavalasa APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2369,
    "maxPerQuintal": 2369,
    "modalPerQuintal": 2369,
    "minPerKg": 23.69,
    "maxPerKg": 23.69,
    "modalPerKg": 23.69
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Kakinada (Urban) APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2600,
    "modalPerQuintal": 2550,
    "minPerKg": 24.41,
    "maxPerKg": 26,
    "modalPerKg": 25.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Pathapatnam APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2550,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 25.5,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Rajampet APMC",
    "commodity": "Banana",
    "canonicalCrop": "Banana",
    "variety": "Bhushavali(Pacha)",
    "grade": "Grade B",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 1200,
    "maxPerQuintal": 1600,
    "modalPerQuintal": 1400,
    "minPerKg": 12,
    "maxPerKg": 16,
    "modalPerKg": 14
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Prattipadu APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2470,
    "modalPerQuintal": 2461,
    "minPerKg": 24.41,
    "maxPerKg": 24.7,
    "modalPerKg": 24.61
  },
  {
    "state": "Andhra Pradesh",
    "district": "Visakhapatnam",
    "market": "Bhimunipatnam APMC",
    "commodity": "Ragi(Finger Millet)",
    "canonicalCrop": "Ragi",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 6000,
    "maxPerQuintal": 6000,
    "modalPerQuintal": 6000,
    "minPerKg": 60,
    "maxPerKg": 60,
    "modalPerKg": 60
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Sampara (Kakinada Rural) APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2451,
    "minPerKg": 24.41,
    "maxPerKg": 24.61,
    "modalPerKg": 24.51
  },
  {
    "state": "Andhra Pradesh",
    "district": "Bapatla",
    "market": "Kuchinapudi APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2800,
    "maxPerQuintal": 3000,
    "modalPerQuintal": 2900,
    "minPerKg": 28,
    "maxPerKg": 30,
    "modalPerKg": 29
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Santhamaguluru APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2700,
    "maxPerQuintal": 2780,
    "modalPerQuintal": 2750,
    "minPerKg": 27,
    "maxPerKg": 27.8,
    "modalPerKg": 27.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Nandyal",
    "market": "Atmakur (Nandyal District) APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Sona Masuri (OLD)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2380,
    "maxPerQuintal": 2440,
    "modalPerQuintal": 2410,
    "minPerKg": 23.8,
    "maxPerKg": 24.4,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "Nandyal",
    "market": "Koilkunta APMC",
    "commodity": "Jowar(Sorghum)",
    "canonicalCrop": "Jowar",
    "variety": "Jowar ( White)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 3500,
    "maxPerQuintal": 3900,
    "modalPerQuintal": 3700,
    "minPerKg": 35,
    "maxPerKg": 39,
    "modalPerKg": 37
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Addanki APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2530,
    "maxPerQuintal": 2570,
    "modalPerQuintal": 2550,
    "minPerKg": 25.3,
    "maxPerKg": 25.7,
    "modalPerKg": 25.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Kondapi APMC",
    "commodity": "Bengal Gram(Gram)(Whole)",
    "canonicalCrop": "Bengal Gram",
    "variety": "Average (Whole)",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 6300,
    "maxPerQuintal": 6700,
    "modalPerQuintal": 6500,
    "minPerKg": 63,
    "maxPerKg": 67,
    "modalPerKg": 65
  },
  {
    "state": "Andhra Pradesh",
    "district": "Annamayya",
    "market": "Lakkireddipally APMC",
    "commodity": "Ground Nut Seed",
    "canonicalCrop": "Ground Nut Seed",
    "variety": "Ground Nut Seed",
    "grade": "Grade Range-3",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 11000,
    "maxPerQuintal": 11200,
    "modalPerQuintal": 11100,
    "minPerKg": 110,
    "maxPerKg": 112,
    "modalPerKg": 111
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Peddapuram APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2450,
    "modalPerQuintal": 2445,
    "minPerKg": 24.41,
    "maxPerKg": 24.5,
    "modalPerKg": 24.45
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Durgi APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7800,
    "maxPerQuintal": 8270,
    "modalPerQuintal": 8000,
    "minPerKg": 78,
    "maxPerKg": 82.7,
    "modalPerKg": 80
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Etcherla APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Deshi White",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2410,
    "modalPerQuintal": 2410,
    "minPerKg": 24.1,
    "maxPerKg": 24.1,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Etcherla APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "1121",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2461,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2461,
    "minPerKg": 24.61,
    "maxPerKg": 24.61,
    "modalPerKg": 24.61
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Simhadhripuram APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 2650,
    "modalPerQuintal": 2500,
    "minPerKg": 24,
    "maxPerKg": 26.5,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Nandyal",
    "market": "Nandikotkur APMC",
    "commodity": "Bengal Gram(Gram)(Whole)",
    "canonicalCrop": "Bengal Gram",
    "variety": "Gulabi",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 5500,
    "maxPerQuintal": 5875,
    "modalPerQuintal": 5700,
    "minPerKg": 55,
    "maxPerKg": 58.75,
    "modalPerKg": 57
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Kaikaluru APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Jalumuru APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "1121",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2461,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2461,
    "minPerKg": 24.61,
    "maxPerKg": 24.61,
    "modalPerKg": 24.61
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Gurazala APMC",
    "commodity": "Chili Red",
    "canonicalCrop": "Guntur Red Chilli",
    "variety": "Red",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 18000,
    "maxPerQuintal": 28000,
    "modalPerQuintal": 24500,
    "minPerKg": 180,
    "maxPerKg": 280,
    "modalPerKg": 245
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Hiramandalam APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Macharla APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Bunny",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8500,
    "maxPerQuintal": 8500,
    "modalPerQuintal": 8500,
    "minPerKg": 85,
    "maxPerKg": 85,
    "modalPerKg": 85
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Kothabommali APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Gooti APMC",
    "commodity": "Red gram/Arhar/Tur(whole)",
    "canonicalCrop": "Red Gram",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 6788,
    "maxPerQuintal": 9877,
    "modalPerQuintal": 8976,
    "minPerKg": 67.88,
    "maxPerKg": 98.77,
    "modalPerKg": 89.76
  },
  {
    "state": "Andhra Pradesh",
    "district": "Parvathipuram Manyam",
    "market": "Kurupam APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2410,
    "modalPerQuintal": 2410,
    "minPerKg": 24.1,
    "maxPerKg": 24.1,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kakinada",
    "market": "Pithapuram APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "5001",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2440,
    "maxPerQuintal": 2460,
    "modalPerQuintal": 2450,
    "minPerKg": 24.4,
    "maxPerKg": 24.6,
    "modalPerKg": 24.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "West Godavari",
    "market": "Tanuku APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2445,
    "maxPerQuintal": 2445,
    "modalPerQuintal": 2445,
    "minPerKg": 24.45,
    "maxPerKg": 24.45,
    "modalPerKg": 24.45
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Jammalamadugu APMC",
    "commodity": "Jowar(Sorghum)",
    "canonicalCrop": "Jowar",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2600,
    "maxPerQuintal": 2800,
    "modalPerQuintal": 2700,
    "minPerKg": 26,
    "maxPerKg": 28,
    "modalPerKg": 27
  },
  {
    "state": "Andhra Pradesh",
    "district": "Annamayya",
    "market": "Piler APMC",
    "commodity": "Gur(Jaggery)",
    "canonicalCrop": "Gur (Jaggery)",
    "variety": "NO 3",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 5050,
    "maxPerQuintal": 5150,
    "modalPerQuintal": 5100,
    "minPerKg": 50.5,
    "maxPerKg": 51.5,
    "modalPerKg": 51
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 3000,
    "maxPerQuintal": 3000,
    "modalPerQuintal": 3000,
    "minPerKg": 30,
    "maxPerKg": 30,
    "modalPerKg": 30
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Bengal Gram(Gram)(Whole)",
    "canonicalCrop": "Bengal Gram",
    "variety": "Desi (Whole)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 6000,
    "maxPerQuintal": 6000,
    "modalPerQuintal": 6000,
    "minPerKg": 60,
    "maxPerKg": 60,
    "modalPerKg": 60
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Badvel APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Molagolukulu (New)",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2430,
    "maxPerQuintal": 2490,
    "modalPerQuintal": 2460,
    "minPerKg": 24.3,
    "maxPerKg": 24.9,
    "modalPerKg": 24.6
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Nuzvid APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2500,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2500,
    "minPerKg": 25,
    "maxPerKg": 25,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Kurnool",
    "market": "Pattikonda APMC",
    "commodity": "Tomato",
    "canonicalCrop": "Tomatoes",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 1000,
    "maxPerQuintal": 1600,
    "modalPerQuintal": 1300,
    "minPerKg": 10,
    "maxPerKg": 16,
    "modalPerKg": 13
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Rompicherla APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Hybrid/Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 2800,
    "modalPerQuintal": 2500,
    "minPerKg": 24,
    "maxPerKg": 28,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Rompicherla APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 3000,
    "modalPerQuintal": 2600,
    "minPerKg": 24,
    "maxPerKg": 30,
    "modalPerKg": 26
  },
  {
    "state": "Andhra Pradesh",
    "district": "East Godavari",
    "market": "Nidadavolu APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2410,
    "modalPerQuintal": 2410,
    "minPerKg": 24.1,
    "maxPerKg": 24.1,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Rapthadu APMC",
    "commodity": "Ground Nut Seed",
    "canonicalCrop": "Ground Nut Seed",
    "variety": "Ground Nut Seed",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 13000,
    "maxPerQuintal": 14500,
    "modalPerQuintal": 14000,
    "minPerKg": 130,
    "maxPerKg": 145,
    "modalPerKg": 140
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Vinukonda APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2350,
    "maxPerQuintal": 2500,
    "modalPerQuintal": 2450,
    "minPerKg": 23.5,
    "maxPerKg": 25,
    "modalPerKg": 24.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Maddipadu APMC",
    "commodity": "Bajra(Pearl Millet/Cumbu)",
    "canonicalCrop": "Bajra",
    "variety": "Bold",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2900,
    "maxPerQuintal": 2900,
    "modalPerQuintal": 2900,
    "minPerKg": 29,
    "maxPerKg": 29,
    "modalPerKg": 29
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Kalidindi APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "MTU-1001",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2460,
    "maxPerQuintal": 2460,
    "modalPerQuintal": 2460,
    "minPerKg": 24.6,
    "maxPerKg": 24.6,
    "modalPerKg": 24.6
  },
  {
    "state": "Andhra Pradesh",
    "district": "Prakasam",
    "market": "Addanki APMC",
    "commodity": "Bengal Gram(Gram)(Whole)",
    "canonicalCrop": "Bengal Gram",
    "variety": "Gulabi",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7100,
    "maxPerQuintal": 7200,
    "modalPerQuintal": 7140,
    "minPerKg": 71,
    "maxPerKg": 72,
    "modalPerKg": 71.4
  },
  {
    "state": "Andhra Pradesh",
    "district": "SPSR Nellore",
    "market": "Kavali APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Other",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2350,
    "maxPerQuintal": 2550,
    "modalPerQuintal": 2450,
    "minPerKg": 23.5,
    "maxPerKg": 25.5,
    "modalPerKg": 24.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Pidugurala APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2900,
    "maxPerQuintal": 2900,
    "modalPerQuintal": 2900,
    "minPerKg": 29,
    "maxPerKg": 29,
    "modalPerKg": 29
  },
  {
    "state": "Andhra Pradesh",
    "district": "East Godavari",
    "market": "Mandapeta APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "1001",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2461,
    "maxPerQuintal": 2700,
    "modalPerQuintal": 2500,
    "minPerKg": 24.61,
    "maxPerKg": 27,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Guntakal APMC",
    "commodity": "Bengal Gram(Gram)(Whole)",
    "canonicalCrop": "Bengal Gram",
    "variety": "Gulabi",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 6800,
    "maxPerQuintal": 7500,
    "modalPerQuintal": 7200,
    "minPerKg": 68,
    "maxPerKg": 75,
    "modalPerKg": 72
  },
  {
    "state": "Andhra Pradesh",
    "district": "Srikakulam",
    "market": "Kanchili APMC",
    "commodity": "Paddy(Common)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Paddy",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Markapuram",
    "market": "Kanigiri APMC",
    "commodity": "Red gram/Arhar/Tur(whole)",
    "canonicalCrop": "Red Gram",
    "variety": "(Whole)",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8600,
    "maxPerQuintal": 8800,
    "modalPerQuintal": 8700,
    "minPerKg": 86,
    "maxPerKg": 88,
    "modalPerKg": 87
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Polavaram APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2415,
    "maxPerQuintal": 2415,
    "modalPerQuintal": 2415,
    "minPerKg": 24.15,
    "maxPerKg": 24.15,
    "modalPerKg": 24.15
  },
  {
    "state": "Andhra Pradesh",
    "district": "Parvathipuram Manyam",
    "market": "Palakonda APMC",
    "commodity": "Green Gram(Moong)(Whole)",
    "canonicalCrop": "Green Gram",
    "variety": "Green (Whole)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7500,
    "maxPerQuintal": 7500,
    "modalPerQuintal": 7500,
    "minPerKg": 75,
    "maxPerKg": 75,
    "modalPerKg": 75
  },
  {
    "state": "Andhra Pradesh",
    "district": "Parvathipuram Manyam",
    "market": "Palakonda APMC",
    "commodity": "Black Gram(Urd Beans)(Whole)",
    "canonicalCrop": "Black Gram",
    "variety": "Black Gram (Whole)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8000,
    "maxPerQuintal": 8000,
    "modalPerQuintal": 8000,
    "minPerKg": 80,
    "maxPerKg": 80,
    "modalPerKg": 80
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "RAYADURG APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2400,
    "maxPerQuintal": 2600,
    "modalPerQuintal": 2500,
    "minPerKg": 24,
    "maxPerKg": 26,
    "modalPerKg": 25
  },
  {
    "state": "Andhra Pradesh",
    "district": "Parvathipuram Manyam",
    "market": "Parvathipuram APMC",
    "commodity": "Maize",
    "canonicalCrop": "Maize",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2410,
    "maxPerQuintal": 2410,
    "modalPerQuintal": 2410,
    "minPerKg": 24.1,
    "maxPerKg": 24.1,
    "modalPerKg": 24.1
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Puttaparthi  APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "F.A.Q",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 6400,
    "maxPerQuintal": 6800,
    "modalPerQuintal": 6600,
    "minPerKg": 64,
    "maxPerKg": 68,
    "modalPerKg": 66
  },
  {
    "state": "Andhra Pradesh",
    "district": "Polavaram",
    "market": "Rampachodvaram APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "1001",
    "grade": "Grade Range-2",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2421,
    "maxPerQuintal": 2461,
    "modalPerQuintal": 2441,
    "minPerKg": 24.21,
    "maxPerKg": 24.61,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Jammalamadugu APMC",
    "commodity": "Bengal Gram(Gram)(Whole)",
    "canonicalCrop": "Bengal Gram",
    "variety": "Average (Whole)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7300,
    "maxPerQuintal": 7500,
    "modalPerQuintal": 7400,
    "minPerKg": 73,
    "maxPerKg": 75,
    "modalPerKg": 74
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Rice",
    "canonicalCrop": "Rice",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7000,
    "maxPerQuintal": 7000,
    "modalPerQuintal": 7000,
    "minPerKg": 70,
    "maxPerKg": 70,
    "modalPerKg": 70
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Cotton",
    "canonicalCrop": "Cotton",
    "variety": "Bunny",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 9000,
    "maxPerQuintal": 9000,
    "modalPerQuintal": 9000,
    "minPerKg": 90,
    "maxPerKg": 90,
    "modalPerKg": 90
  },
  {
    "state": "Andhra Pradesh",
    "district": "Palnadu",
    "market": "Narasaraopet APMC",
    "commodity": "Black Gram(Urd Beans)(Whole)",
    "canonicalCrop": "Black Gram",
    "variety": "Black Gram (Whole)",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 9000,
    "maxPerQuintal": 9000,
    "modalPerQuintal": 9000,
    "minPerKg": 90,
    "maxPerKg": 90,
    "modalPerKg": 90
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Divi (HQ-Avanigadda) APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "B P T",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 3800,
    "maxPerQuintal": 4200,
    "modalPerQuintal": 4000,
    "minPerKg": 38,
    "maxPerKg": 42,
    "modalPerKg": 40
  },
  {
    "state": "Andhra Pradesh",
    "district": "Eluru",
    "market": "Chintalapudi APMC",
    "commodity": "Lemon",
    "canonicalCrop": "Lemon",
    "variety": "Lemon",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2500,
    "maxPerQuintal": 3500,
    "modalPerQuintal": 3000,
    "minPerKg": 25,
    "maxPerKg": 35,
    "modalPerKg": 30
  },
  {
    "state": "Andhra Pradesh",
    "district": "Sri Sathya Sai",
    "market": "Madakasira APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "FAQ",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 7530,
    "maxPerQuintal": 7530,
    "modalPerQuintal": 7530,
    "minPerKg": 75.3,
    "maxPerKg": 75.3,
    "modalPerKg": 75.3
  },
  {
    "state": "Andhra Pradesh",
    "district": "East Godavari",
    "market": "Nidadavolu APMC",
    "commodity": "Paddy(Fine/Superfine/Grade A)",
    "canonicalCrop": "Paddy (BPT-5204)",
    "variety": "Common",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 2441,
    "maxPerQuintal": 2441,
    "modalPerQuintal": 2441,
    "minPerKg": 24.41,
    "maxPerKg": 24.41,
    "modalPerKg": 24.41
  },
  {
    "state": "Andhra Pradesh",
    "district": "Ananthapuramu",
    "market": "Singanamala APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "Grade Range-1",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8000,
    "maxPerQuintal": 10000,
    "modalPerQuintal": 9000,
    "minPerKg": 80,
    "maxPerKg": 100,
    "modalPerKg": 90
  },
  {
    "state": "Andhra Pradesh",
    "district": "YSR Kadapa",
    "market": "Kamalapuram APMC",
    "commodity": "Groundnut",
    "canonicalCrop": "Groundnut",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 8150,
    "maxPerQuintal": 8150,
    "modalPerQuintal": 8150,
    "minPerKg": 81.5,
    "maxPerKg": 81.5,
    "modalPerKg": 81.5
  },
  {
    "state": "Andhra Pradesh",
    "district": "Krishna",
    "market": "Penamaluru (HQ-Kankipadu) APMC",
    "commodity": "Black Gram(Urd Beans)(Whole)",
    "canonicalCrop": "Black Gram",
    "variety": "Local",
    "grade": "Local",
    "arrivalDate": "19-12-2026",
    "minPerQuintal": 9800,
    "maxPerQuintal": 9800,
    "modalPerQuintal": 9800,
    "minPerKg": 98,
    "maxPerKg": 98,
    "modalPerKg": 98
  }
];

export const AP_YARD_MARKETS: MarketRecord[] = [
  {
    "id": "mkt-yard-maddipadu-apmc",
    "marketName": "Maddipadu APMC",
    "marketLocation": "Maddipadu Yard",
    "city": "Maddipadu",
    "district": "Prakasam",
    "state": "Andhra Pradesh",
    "pinCode": "523001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-maddipadu-apmc-bengal-gram-1",
        "cropName": "Bengal Gram",
        "pricePerKg": 59.2,
        "pricePerQuintal": 5920,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-maddipadu-apmc-paddy-bpt-5204-2",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 28,
        "pricePerQuintal": 2800,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-maddipadu-apmc-bajra-3",
        "cropName": "Bajra",
        "pricePerKg": 29,
        "pricePerQuintal": 2900,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-pakala-apmc",
    "marketName": "Pakala APMC",
    "marketLocation": "Pakala Yard",
    "city": "Pakala",
    "district": "Tirupathi",
    "state": "Andhra Pradesh",
    "pinCode": "517501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-pakala-apmc-gur-jaggery-1",
        "cropName": "Gur (Jaggery)",
        "pricePerKg": 26,
        "pricePerQuintal": 2600,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-mydukur-apmc",
    "marketName": "Mydukur APMC",
    "marketLocation": "Mydukur Yard",
    "city": "Mydukur",
    "district": "YSR Kadapa",
    "state": "Andhra Pradesh",
    "pinCode": "516001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-mydukur-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24,
        "pricePerQuintal": 2400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-naidupet-apmc",
    "marketName": "Naidupet APMC",
    "marketLocation": "Naidupet Yard",
    "city": "Naidupet",
    "district": "Tirupathi",
    "state": "Andhra Pradesh",
    "pinCode": "517501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-naidupet-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 21,
        "pricePerQuintal": 2100,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-palasa-apmc",
    "marketName": "Palasa APMC",
    "marketLocation": "Palasa Yard",
    "city": "Palasa",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-palasa-apmc-cashewnuts-1",
        "cropName": "Cashewnuts",
        "pricePerKg": 140,
        "pricePerQuintal": 14000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-palasa-apmc-paddy-bpt-5204-2",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 23.69,
        "pricePerQuintal": 2369,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-durgi-apmc",
    "marketName": "Durgi APMC",
    "marketLocation": "Durgi Yard",
    "city": "Durgi",
    "district": "Palnadu",
    "state": "Andhra Pradesh",
    "pinCode": "522601",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-durgi-apmc-red-gram-dal-1",
        "cropName": "Red Gram Dal",
        "pricePerKg": 34,
        "pricePerQuintal": 3400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-durgi-apmc-paddy-bpt-5204-2",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24,
        "pricePerQuintal": 2400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-durgi-apmc-maize-3",
        "cropName": "Maize",
        "pricePerKg": 22,
        "pricePerQuintal": 2200,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-durgi-apmc-cotton-4",
        "cropName": "Cotton",
        "pricePerKg": 80,
        "pricePerQuintal": 8000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-nandikotkur-apmc",
    "marketName": "Nandikotkur APMC",
    "marketLocation": "Nandikotkur Yard",
    "city": "Nandikotkur",
    "district": "Nandyal",
    "state": "Andhra Pradesh",
    "pinCode": "518501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-nandikotkur-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 23,
        "pricePerQuintal": 2300,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-nandikotkur-apmc-bengal-gram-2",
        "cropName": "Bengal Gram",
        "pricePerKg": 57,
        "pricePerQuintal": 5700,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-chipurupalli-apmc",
    "marketName": "Chipurupalli APMC",
    "marketLocation": "Chipurupalli Yard",
    "city": "Chipurupalli",
    "district": "Vijayanagaram",
    "state": "Andhra Pradesh",
    "pinCode": "535002",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-chipurupalli-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 24.1,
        "pricePerQuintal": 2410,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-ipur-apmc",
    "marketName": "Ipur APMC",
    "marketLocation": "Ipur Yard",
    "city": "Ipur",
    "district": "Palnadu",
    "state": "Andhra Pradesh",
    "pinCode": "522601",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-ipur-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 22.5,
        "pricePerQuintal": 2250,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-merakamudidam-apmc",
    "marketName": "Merakamudidam APMC",
    "marketLocation": "Merakamudidam Yard",
    "city": "Merakamudidam",
    "district": "Vijayanagaram",
    "state": "Andhra Pradesh",
    "pinCode": "535002",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-merakamudidam-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 24.1,
        "pricePerQuintal": 2410,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-chirala-apmc",
    "marketName": "Chirala APMC",
    "marketLocation": "Chirala Yard",
    "city": "Chirala",
    "district": "Bapatla",
    "state": "Andhra Pradesh",
    "pinCode": "522101",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-chirala-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 32,
        "pricePerQuintal": 3200,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-macharla-apmc",
    "marketName": "Macharla APMC",
    "marketLocation": "Macharla Yard",
    "city": "Macharla",
    "district": "Palnadu",
    "state": "Andhra Pradesh",
    "pinCode": "522601",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-macharla-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 27.5,
        "pricePerQuintal": 2750,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-macharla-apmc-red-gram-2",
        "cropName": "Red Gram",
        "pricePerKg": 84,
        "pricePerQuintal": 8400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-macharla-apmc-cotton-3",
        "cropName": "Cotton",
        "pricePerKg": 85,
        "pricePerQuintal": 8500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-guntakal-apmc",
    "marketName": "Guntakal APMC",
    "marketLocation": "Guntakal Yard",
    "city": "Guntakal",
    "district": "Ananthapuramu",
    "state": "Andhra Pradesh",
    "pinCode": "515001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-guntakal-apmc-red-gram-1",
        "cropName": "Red Gram",
        "pricePerKg": 85,
        "pricePerQuintal": 8500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-guntakal-apmc-groundnut-2",
        "cropName": "Groundnut",
        "pricePerKg": 80,
        "pricePerQuintal": 8000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-guntakal-apmc-bengal-gram-3",
        "cropName": "Bengal Gram",
        "pricePerKg": 72,
        "pricePerQuintal": 7200,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-palakonda-apmc",
    "marketName": "Palakonda APMC",
    "marketLocation": "Palakonda Yard",
    "city": "Palakonda",
    "district": "Parvathipuram Manyam",
    "state": "Andhra Pradesh",
    "pinCode": "535501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-palakonda-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 25,
        "pricePerQuintal": 2500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-palakonda-apmc-maize-2",
        "cropName": "Maize",
        "pricePerKg": 24,
        "pricePerQuintal": 2400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-palakonda-apmc-green-gram-3",
        "cropName": "Green Gram",
        "pricePerKg": 75,
        "pricePerQuintal": 7500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-palakonda-apmc-black-gram-4",
        "cropName": "Black Gram",
        "pricePerKg": 80,
        "pricePerQuintal": 8000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-rayadurg-apmc",
    "marketName": "RAYADURG APMC",
    "marketLocation": "RAYADURG Yard",
    "city": "RAYADURG",
    "district": "Ananthapuramu",
    "state": "Andhra Pradesh",
    "pinCode": "515001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-rayadurg-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 34,
        "pricePerQuintal": 3400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-rayadurg-apmc-maize-2",
        "cropName": "Maize",
        "pricePerKg": 25,
        "pricePerQuintal": 2500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-srikakulam-apmc",
    "marketName": "Srikakulam APMC",
    "marketLocation": "Srikakulam Yard",
    "city": "Srikakulam",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-srikakulam-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24,
        "pricePerQuintal": 2400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-yellamanchili-apmc",
    "marketName": "Yellamanchili APMC",
    "marketLocation": "Yellamanchili Yard",
    "city": "Yellamanchili",
    "district": "Anakapally",
    "state": "Andhra Pradesh",
    "pinCode": "531001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-yellamanchili-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-puttaparthi-apmc",
    "marketName": "Puttaparthi  APMC",
    "marketLocation": "Puttaparthi Yard",
    "city": "Puttaparthi",
    "district": "Sri Sathya Sai",
    "state": "Andhra Pradesh",
    "pinCode": "515134",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-puttaparthi-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 24.5,
        "pricePerQuintal": 2450,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-puttaparthi-apmc-groundnut-2",
        "cropName": "Groundnut",
        "pricePerKg": 66,
        "pricePerQuintal": 6600,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-penukonda-apmc",
    "marketName": "Penukonda APMC",
    "marketLocation": "Penukonda Yard",
    "city": "Penukonda",
    "district": "Sri Sathya Sai",
    "state": "Andhra Pradesh",
    "pinCode": "515134",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-penukonda-apmc-groundnut-1",
        "cropName": "Groundnut",
        "pricePerKg": 77,
        "pricePerQuintal": 7700,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-penukonda-apmc-maize-2",
        "cropName": "Maize",
        "pricePerKg": 29.5,
        "pricePerQuintal": 2950,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-chintapally-apmc",
    "marketName": "Chintapally APMC",
    "marketLocation": "Chintapally Yard",
    "city": "Chintapally",
    "district": "Alluri Sitharama Raju",
    "state": "Andhra Pradesh",
    "pinCode": "531077",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-chintapally-apmc-turmeric-1",
        "cropName": "Turmeric",
        "pricePerKg": 143,
        "pricePerQuintal": 14300,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-divi-hq-avanigadda-apmc",
    "marketName": "Divi (HQ-Avanigadda) APMC",
    "marketLocation": "Divi Yard",
    "city": "Divi",
    "district": "Krishna",
    "state": "Andhra Pradesh",
    "pinCode": "521001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-divi-hq-avanigadda-apmc-rice-1",
        "cropName": "Rice",
        "pricePerKg": 66,
        "pricePerQuintal": 6600,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-divi-hq-avanigadda-apmc-black-gram-2",
        "cropName": "Black Gram",
        "pricePerKg": 87,
        "pricePerQuintal": 8700,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-divi-hq-avanigadda-apmc-paddy-bpt-5204-3",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 40,
        "pricePerQuintal": 4000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-penamaluru-hq-kankipadu-apmc",
    "marketName": "Penamaluru (HQ-Kankipadu) APMC",
    "marketLocation": "Penamaluru Yard",
    "city": "Penamaluru",
    "district": "Krishna",
    "state": "Andhra Pradesh",
    "pinCode": "521001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-penamaluru-hq-kankipadu-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 28,
        "pricePerQuintal": 2800,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-penamaluru-hq-kankipadu-apmc-black-gram-2",
        "cropName": "Black Gram",
        "pricePerKg": 98,
        "pricePerQuintal": 9800,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-gorantla-apmc",
    "marketName": "Gorantla  APMC",
    "marketLocation": "Gorantla Yard",
    "city": "Gorantla",
    "district": "Sri Sathya Sai",
    "state": "Andhra Pradesh",
    "pinCode": "515134",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-gorantla-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 23,
        "pricePerQuintal": 2300,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-allagadda-apmc",
    "marketName": "Allagadda APMC",
    "marketLocation": "Allagadda Yard",
    "city": "Allagadda",
    "district": "Nandyal",
    "state": "Andhra Pradesh",
    "pinCode": "518501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-allagadda-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 21,
        "pricePerQuintal": 2100,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-attili-apmc",
    "marketName": "Attili APMC",
    "marketLocation": "Attili Yard",
    "city": "Attili",
    "district": "West Godavari",
    "state": "Andhra Pradesh",
    "pinCode": "534201",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-attili-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.45,
        "pricePerQuintal": 2445,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-alur-apmc",
    "marketName": "Alur APMC",
    "marketLocation": "Alur Yard",
    "city": "Alur",
    "district": "Kurnool",
    "state": "Andhra Pradesh",
    "pinCode": "518003",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-alur-apmc-jowar-1",
        "cropName": "Jowar",
        "pricePerKg": 39.4,
        "pricePerQuintal": 3940,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-ichapuram-apmc",
    "marketName": "Ichapuram APMC",
    "marketLocation": "Ichapuram Yard",
    "city": "Ichapuram",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-ichapuram-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-gopalapuram-apmc",
    "marketName": "Gopalapuram APMC",
    "marketLocation": "Gopalapuram Yard",
    "city": "Gopalapuram",
    "district": "East Godavari",
    "state": "Andhra Pradesh",
    "pinCode": "533106",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-gopalapuram-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 24.15,
        "pricePerQuintal": 2415,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-gooti-apmc",
    "marketName": "Gooti APMC",
    "marketLocation": "Gooti Yard",
    "city": "Gooti",
    "district": "Ananthapuramu",
    "state": "Andhra Pradesh",
    "pinCode": "515001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-gooti-apmc-cotton-1",
        "cropName": "Cotton",
        "pricePerKg": 93.59,
        "pricePerQuintal": 9359,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-gooti-apmc-groundnut-2",
        "cropName": "Groundnut",
        "pricePerKg": 62.49,
        "pricePerQuintal": 6249,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-gooti-apmc-red-gram-3",
        "cropName": "Red Gram",
        "pricePerKg": 89.76,
        "pricePerQuintal": 8976,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-karapa-apmc",
    "marketName": "Karapa APMC",
    "marketLocation": "Karapa Yard",
    "city": "Karapa",
    "district": "Kakinada",
    "state": "Andhra Pradesh",
    "pinCode": "533001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-karapa-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.51,
        "pricePerQuintal": 2451,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-ponduru-apmc",
    "marketName": "Ponduru APMC",
    "marketLocation": "Ponduru Yard",
    "city": "Ponduru",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-ponduru-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 25,
        "pricePerQuintal": 2500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-samalkot-apmc",
    "marketName": "Samalkot APMC",
    "marketLocation": "Samalkot Yard",
    "city": "Samalkot",
    "district": "Kakinada",
    "state": "Andhra Pradesh",
    "pinCode": "533001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-samalkot-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.4,
        "pricePerQuintal": 2440,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-b-n-kandriga-apmc",
    "marketName": "B.N.Kandriga APMC",
    "marketLocation": "B.N.Kandriga Yard",
    "city": "B.N.Kandriga",
    "district": "Tirupathi",
    "state": "Andhra Pradesh",
    "pinCode": "517501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-b-n-kandriga-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 20,
        "pricePerQuintal": 2000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-narasannapet-apmc",
    "marketName": "Narasannapet APMC",
    "marketLocation": "Narasannapet Yard",
    "city": "Narasannapet",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-narasannapet-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-darsi-apmc",
    "marketName": "Darsi APMC",
    "marketLocation": "Darsi Yard",
    "city": "Darsi",
    "district": "Prakasam",
    "state": "Andhra Pradesh",
    "pinCode": "523001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-darsi-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 32,
        "pricePerQuintal": 3200,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-darsi-apmc-cotton-2",
        "cropName": "Cotton",
        "pricePerKg": 92,
        "pricePerQuintal": 9200,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-narasaraopet-apmc",
    "marketName": "Narasaraopet APMC",
    "marketLocation": "Narasaraopet Yard",
    "city": "Narasaraopet",
    "district": "Palnadu",
    "state": "Andhra Pradesh",
    "pinCode": "522601",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-narasaraopet-apmc-green-gram-1",
        "cropName": "Green Gram",
        "pricePerKg": 85,
        "pricePerQuintal": 8500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-narasaraopet-apmc-red-gram-2",
        "cropName": "Red Gram",
        "pricePerKg": 90,
        "pricePerQuintal": 9000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-narasaraopet-apmc-paddy-bpt-5204-3",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 30,
        "pricePerQuintal": 3000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-narasaraopet-apmc-bengal-gram-4",
        "cropName": "Bengal Gram",
        "pricePerKg": 60,
        "pricePerQuintal": 6000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-narasaraopet-apmc-rice-5",
        "cropName": "Rice",
        "pricePerKg": 70,
        "pricePerQuintal": 7000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-narasaraopet-apmc-cotton-6",
        "cropName": "Cotton",
        "pricePerKg": 90,
        "pricePerQuintal": 9000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-narasaraopet-apmc-black-gram-7",
        "cropName": "Black Gram",
        "pricePerKg": 90,
        "pricePerQuintal": 9000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kodumur-apmc",
    "marketName": "Kodumur APMC",
    "marketLocation": "Kodumur Yard",
    "city": "Kodumur",
    "district": "Kurnool",
    "state": "Andhra Pradesh",
    "pinCode": "518003",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kodumur-apmc-cotton-1",
        "cropName": "Cotton",
        "pricePerKg": 89,
        "pricePerQuintal": 8900,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-markapur-apmc",
    "marketName": "Markapur APMC",
    "marketLocation": "Markapur Yard",
    "city": "Markapur",
    "district": "Markapuram",
    "state": "Andhra Pradesh",
    "pinCode": "523316",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-markapur-apmc-cotton-1",
        "cropName": "Cotton",
        "pricePerKg": 82,
        "pricePerQuintal": 8200,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-madakasira-apmc",
    "marketName": "Madakasira APMC",
    "marketLocation": "Madakasira Yard",
    "city": "Madakasira",
    "district": "Sri Sathya Sai",
    "state": "Andhra Pradesh",
    "pinCode": "515134",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-madakasira-apmc-ragi-1",
        "cropName": "Ragi",
        "pricePerKg": 52.3,
        "pricePerQuintal": 5230,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-madakasira-apmc-groundnut-2",
        "cropName": "Groundnut",
        "pricePerKg": 75.3,
        "pricePerQuintal": 7530,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-pusapatirega-apmc",
    "marketName": "Pusapatirega APMC",
    "marketLocation": "Pusapatirega Yard",
    "city": "Pusapatirega",
    "district": "Vijayanagaram",
    "state": "Andhra Pradesh",
    "pinCode": "535002",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-pusapatirega-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 25,
        "pricePerQuintal": 2500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-s-r-puram-apmc",
    "marketName": "S.R.Puram APMC",
    "marketLocation": "S.R.Puram Yard",
    "city": "S.R.Puram",
    "district": "Chittor",
    "state": "Andhra Pradesh",
    "pinCode": "517001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-s-r-puram-apmc-gur-jaggery-1",
        "cropName": "Gur (Jaggery)",
        "pricePerKg": 20,
        "pricePerQuintal": 2000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-jaggampet-apmc",
    "marketName": "Jaggampet APMC",
    "marketLocation": "Jaggampet Yard",
    "city": "Jaggampet",
    "district": "Kakinada",
    "state": "Andhra Pradesh",
    "pinCode": "533001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-jaggampet-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.51,
        "pricePerQuintal": 2451,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kamalapuram-apmc",
    "marketName": "Kamalapuram APMC",
    "marketLocation": "Kamalapuram Yard",
    "city": "Kamalapuram",
    "district": "YSR Kadapa",
    "state": "Andhra Pradesh",
    "pinCode": "516001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kamalapuram-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 29.5,
        "pricePerQuintal": 2950,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-kamalapuram-apmc-groundnut-2",
        "cropName": "Groundnut",
        "pricePerKg": 81.5,
        "pricePerQuintal": 8150,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-santhamaguluru-apmc",
    "marketName": "Santhamaguluru APMC",
    "marketLocation": "Santhamaguluru Yard",
    "city": "Santhamaguluru",
    "district": "Prakasam",
    "state": "Andhra Pradesh",
    "pinCode": "523001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-santhamaguluru-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 25.5,
        "pricePerQuintal": 2550,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-santhamaguluru-apmc-paddy-bpt-5204-2",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 27.5,
        "pricePerQuintal": 2750,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-vakadu-apmc",
    "marketName": "Vakadu APMC",
    "marketLocation": "Vakadu Yard",
    "city": "Vakadu",
    "district": "Tirupathi",
    "state": "Andhra Pradesh",
    "pinCode": "517501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-vakadu-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24,
        "pricePerQuintal": 2400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-ongole-apmc",
    "marketName": "Ongole APMC",
    "marketLocation": "Ongole Yard",
    "city": "Ongole",
    "district": "Prakasam",
    "state": "Andhra Pradesh",
    "pinCode": "523001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-ongole-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 27.7,
        "pricePerQuintal": 2770,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-udayagiri-apmc",
    "marketName": "Udayagiri APMC",
    "marketLocation": "Udayagiri Yard",
    "city": "Udayagiri",
    "district": "SPSR Nellore",
    "state": "Andhra Pradesh",
    "pinCode": "524001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-udayagiri-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.51,
        "pricePerQuintal": 2451,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-araku-valley-apmc",
    "marketName": "Araku Valley APMC",
    "marketLocation": "Araku Valley Yard",
    "city": "Araku Valley",
    "district": "Alluri Sitharama Raju",
    "state": "Andhra Pradesh",
    "pinCode": "531077",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-araku-valley-apmc-turmeric-1",
        "cropName": "Turmeric",
        "pricePerKg": 140.75,
        "pricePerQuintal": 14075,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-gurazala-apmc",
    "marketName": "Gurazala APMC",
    "marketLocation": "Gurazala Yard",
    "city": "Gurazala",
    "district": "Palnadu",
    "state": "Andhra Pradesh",
    "pinCode": "522601",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-gurazala-apmc-guntur-red-chilli-1",
        "cropName": "Guntur Red Chilli",
        "pricePerKg": 245,
        "pricePerQuintal": 24500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-hiramandalam-apmc",
    "marketName": "Hiramandalam APMC",
    "marketLocation": "Hiramandalam Yard",
    "city": "Hiramandalam",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-hiramandalam-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 24.5,
        "pricePerQuintal": 2450,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-hiramandalam-apmc-paddy-bpt-5204-2",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kalyandurg-apmc",
    "marketName": "Kalyandurg APMC",
    "marketLocation": "Kalyandurg Yard",
    "city": "Kalyandurg",
    "district": "Ananthapuramu",
    "state": "Andhra Pradesh",
    "pinCode": "515001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kalyandurg-apmc-groundnut-1",
        "cropName": "Groundnut",
        "pricePerKg": 83,
        "pricePerQuintal": 8300,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-polavaram-apmc",
    "marketName": "Polavaram APMC",
    "marketLocation": "Polavaram Yard",
    "city": "Polavaram",
    "district": "Eluru",
    "state": "Andhra Pradesh",
    "pinCode": "534001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-polavaram-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.45,
        "pricePerQuintal": 2445,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-polavaram-apmc-maize-2",
        "cropName": "Maize",
        "pricePerKg": 24.15,
        "pricePerQuintal": 2415,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-panyam-apmc",
    "marketName": "Panyam APMC",
    "marketLocation": "Panyam Yard",
    "city": "Panyam",
    "district": "Nandyal",
    "state": "Andhra Pradesh",
    "pinCode": "518501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-panyam-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 25,
        "pricePerQuintal": 2500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-razole-apmc",
    "marketName": "Razole APMC",
    "marketLocation": "Razole Yard",
    "city": "Razole",
    "district": "Dr.B.R.A.Konaseema",
    "state": "Andhra Pradesh",
    "pinCode": "533201",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-razole-apmc-coconut-1",
        "cropName": "Coconut",
        "pricePerKg": 162,
        "pricePerQuintal": 16200,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-tuni-apmc",
    "marketName": "Tuni APMC",
    "marketLocation": "Tuni Yard",
    "city": "Tuni",
    "district": "Kakinada",
    "state": "Andhra Pradesh",
    "pinCode": "533001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-tuni-apmc-cashewnuts-1",
        "cropName": "Cashewnuts",
        "pricePerKg": 130,
        "pricePerQuintal": 13000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-mulakalacheruvu-apmc",
    "marketName": "Mulakalacheruvu APMC",
    "marketLocation": "Mulakalacheruvu Yard",
    "city": "Mulakalacheruvu",
    "district": "Annamayya",
    "state": "Andhra Pradesh",
    "pinCode": "517325",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-mulakalacheruvu-apmc-tomatoes-1",
        "cropName": "Tomatoes",
        "pricePerKg": 14,
        "pricePerQuintal": 1400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-bangarupalyam-apmc",
    "marketName": "Bangarupalyam APMC",
    "marketLocation": "Bangarupalyam Yard",
    "city": "Bangarupalyam",
    "district": "Chittor",
    "state": "Andhra Pradesh",
    "pinCode": "517001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-bangarupalyam-apmc-mango-1",
        "cropName": "Mango",
        "pricePerKg": 11,
        "pricePerQuintal": 1100,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-amadalavalasa-apmc",
    "marketName": "Amadalavalasa APMC",
    "marketLocation": "Amadalavalasa Yard",
    "city": "Amadalavalasa",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-amadalavalasa-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 23.69,
        "pricePerQuintal": 2369,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kakinada-urban-apmc",
    "marketName": "Kakinada (Urban) APMC",
    "marketLocation": "Kakinada Yard",
    "city": "Kakinada",
    "district": "Kakinada",
    "state": "Andhra Pradesh",
    "pinCode": "533001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kakinada-urban-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 25.5,
        "pricePerQuintal": 2550,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-pathapatnam-apmc",
    "marketName": "Pathapatnam APMC",
    "marketLocation": "Pathapatnam Yard",
    "city": "Pathapatnam",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-pathapatnam-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-rajampet-apmc",
    "marketName": "Rajampet APMC",
    "marketLocation": "Rajampet Yard",
    "city": "Rajampet",
    "district": "YSR Kadapa",
    "state": "Andhra Pradesh",
    "pinCode": "516001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-rajampet-apmc-banana-1",
        "cropName": "Banana",
        "pricePerKg": 14,
        "pricePerQuintal": 1400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-prattipadu-apmc",
    "marketName": "Prattipadu APMC",
    "marketLocation": "Prattipadu Yard",
    "city": "Prattipadu",
    "district": "Kakinada",
    "state": "Andhra Pradesh",
    "pinCode": "533001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-prattipadu-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.61,
        "pricePerQuintal": 2461,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-bhimunipatnam-apmc",
    "marketName": "Bhimunipatnam APMC",
    "marketLocation": "Bhimunipatnam Yard",
    "city": "Bhimunipatnam",
    "district": "Visakhapatnam",
    "state": "Andhra Pradesh",
    "pinCode": "530001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-bhimunipatnam-apmc-ragi-1",
        "cropName": "Ragi",
        "pricePerKg": 60,
        "pricePerQuintal": 6000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-sampara-kakinada-rural-apmc",
    "marketName": "Sampara (Kakinada Rural) APMC",
    "marketLocation": "Sampara Yard",
    "city": "Sampara",
    "district": "Kakinada",
    "state": "Andhra Pradesh",
    "pinCode": "533001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-sampara-kakinada-rural-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.51,
        "pricePerQuintal": 2451,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kuchinapudi-apmc",
    "marketName": "Kuchinapudi APMC",
    "marketLocation": "Kuchinapudi Yard",
    "city": "Kuchinapudi",
    "district": "Bapatla",
    "state": "Andhra Pradesh",
    "pinCode": "522101",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kuchinapudi-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 29,
        "pricePerQuintal": 2900,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-atmakur-nandyal-district-apmc",
    "marketName": "Atmakur (Nandyal District) APMC",
    "marketLocation": "Atmakur Yard",
    "city": "Atmakur",
    "district": "Nandyal",
    "state": "Andhra Pradesh",
    "pinCode": "518501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-atmakur-nandyal-district-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.1,
        "pricePerQuintal": 2410,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-koilkunta-apmc",
    "marketName": "Koilkunta APMC",
    "marketLocation": "Koilkunta Yard",
    "city": "Koilkunta",
    "district": "Nandyal",
    "state": "Andhra Pradesh",
    "pinCode": "518501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-koilkunta-apmc-jowar-1",
        "cropName": "Jowar",
        "pricePerKg": 37,
        "pricePerQuintal": 3700,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-addanki-apmc",
    "marketName": "Addanki APMC",
    "marketLocation": "Addanki Yard",
    "city": "Addanki",
    "district": "Prakasam",
    "state": "Andhra Pradesh",
    "pinCode": "523001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-addanki-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 25.5,
        "pricePerQuintal": 2550,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-addanki-apmc-bengal-gram-2",
        "cropName": "Bengal Gram",
        "pricePerKg": 71.4,
        "pricePerQuintal": 7140,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kondapi-apmc",
    "marketName": "Kondapi APMC",
    "marketLocation": "Kondapi Yard",
    "city": "Kondapi",
    "district": "Prakasam",
    "state": "Andhra Pradesh",
    "pinCode": "523001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kondapi-apmc-bengal-gram-1",
        "cropName": "Bengal Gram",
        "pricePerKg": 65,
        "pricePerQuintal": 6500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-lakkireddipally-apmc",
    "marketName": "Lakkireddipally APMC",
    "marketLocation": "Lakkireddipally Yard",
    "city": "Lakkireddipally",
    "district": "Annamayya",
    "state": "Andhra Pradesh",
    "pinCode": "517325",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-lakkireddipally-apmc-ground-nut-seed-1",
        "cropName": "Ground Nut Seed",
        "pricePerKg": 111,
        "pricePerQuintal": 11100,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-peddapuram-apmc",
    "marketName": "Peddapuram APMC",
    "marketLocation": "Peddapuram Yard",
    "city": "Peddapuram",
    "district": "Kakinada",
    "state": "Andhra Pradesh",
    "pinCode": "533001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-peddapuram-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.45,
        "pricePerQuintal": 2445,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-etcherla-apmc",
    "marketName": "Etcherla APMC",
    "marketLocation": "Etcherla Yard",
    "city": "Etcherla",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-etcherla-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 24.1,
        "pricePerQuintal": 2410,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-etcherla-apmc-paddy-bpt-5204-2",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.61,
        "pricePerQuintal": 2461,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-simhadhripuram-apmc",
    "marketName": "Simhadhripuram APMC",
    "marketLocation": "Simhadhripuram Yard",
    "city": "Simhadhripuram",
    "district": "YSR Kadapa",
    "state": "Andhra Pradesh",
    "pinCode": "516001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-simhadhripuram-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 25,
        "pricePerQuintal": 2500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kaikaluru-apmc",
    "marketName": "Kaikaluru APMC",
    "marketLocation": "Kaikaluru Yard",
    "city": "Kaikaluru",
    "district": "Eluru",
    "state": "Andhra Pradesh",
    "pinCode": "534001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kaikaluru-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-jalumuru-apmc",
    "marketName": "Jalumuru APMC",
    "marketLocation": "Jalumuru Yard",
    "city": "Jalumuru",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-jalumuru-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.61,
        "pricePerQuintal": 2461,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kothabommali-apmc",
    "marketName": "Kothabommali APMC",
    "marketLocation": "Kothabommali Yard",
    "city": "Kothabommali",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kothabommali-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kurupam-apmc",
    "marketName": "Kurupam APMC",
    "marketLocation": "Kurupam Yard",
    "city": "Kurupam",
    "district": "Parvathipuram Manyam",
    "state": "Andhra Pradesh",
    "pinCode": "535501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kurupam-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 24.1,
        "pricePerQuintal": 2410,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-pithapuram-apmc",
    "marketName": "Pithapuram APMC",
    "marketLocation": "Pithapuram Yard",
    "city": "Pithapuram",
    "district": "Kakinada",
    "state": "Andhra Pradesh",
    "pinCode": "533001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-pithapuram-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.5,
        "pricePerQuintal": 2450,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-tanuku-apmc",
    "marketName": "Tanuku APMC",
    "marketLocation": "Tanuku Yard",
    "city": "Tanuku",
    "district": "West Godavari",
    "state": "Andhra Pradesh",
    "pinCode": "534201",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-tanuku-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.45,
        "pricePerQuintal": 2445,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-jammalamadugu-apmc",
    "marketName": "Jammalamadugu APMC",
    "marketLocation": "Jammalamadugu Yard",
    "city": "Jammalamadugu",
    "district": "YSR Kadapa",
    "state": "Andhra Pradesh",
    "pinCode": "516001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-jammalamadugu-apmc-jowar-1",
        "cropName": "Jowar",
        "pricePerKg": 27,
        "pricePerQuintal": 2700,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-jammalamadugu-apmc-bengal-gram-2",
        "cropName": "Bengal Gram",
        "pricePerKg": 74,
        "pricePerQuintal": 7400,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-piler-apmc",
    "marketName": "Piler APMC",
    "marketLocation": "Piler Yard",
    "city": "Piler",
    "district": "Annamayya",
    "state": "Andhra Pradesh",
    "pinCode": "517325",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-piler-apmc-gur-jaggery-1",
        "cropName": "Gur (Jaggery)",
        "pricePerKg": 51,
        "pricePerQuintal": 5100,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-badvel-apmc",
    "marketName": "Badvel APMC",
    "marketLocation": "Badvel Yard",
    "city": "Badvel",
    "district": "YSR Kadapa",
    "state": "Andhra Pradesh",
    "pinCode": "516001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-badvel-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.6,
        "pricePerQuintal": 2460,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-nuzvid-apmc",
    "marketName": "Nuzvid APMC",
    "marketLocation": "Nuzvid Yard",
    "city": "Nuzvid",
    "district": "Eluru",
    "state": "Andhra Pradesh",
    "pinCode": "534001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-nuzvid-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 25,
        "pricePerQuintal": 2500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-pattikonda-apmc",
    "marketName": "Pattikonda APMC",
    "marketLocation": "Pattikonda Yard",
    "city": "Pattikonda",
    "district": "Kurnool",
    "state": "Andhra Pradesh",
    "pinCode": "518003",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-pattikonda-apmc-tomatoes-1",
        "cropName": "Tomatoes",
        "pricePerKg": 13,
        "pricePerQuintal": 1300,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-rompicherla-apmc",
    "marketName": "Rompicherla APMC",
    "marketLocation": "Rompicherla Yard",
    "city": "Rompicherla",
    "district": "Palnadu",
    "state": "Andhra Pradesh",
    "pinCode": "522601",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-rompicherla-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 25,
        "pricePerQuintal": 2500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-rompicherla-apmc-paddy-bpt-5204-2",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 26,
        "pricePerQuintal": 2600,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-nidadavolu-apmc",
    "marketName": "Nidadavolu APMC",
    "marketLocation": "Nidadavolu Yard",
    "city": "Nidadavolu",
    "district": "East Godavari",
    "state": "Andhra Pradesh",
    "pinCode": "533106",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-nidadavolu-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 24.1,
        "pricePerQuintal": 2410,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      },
      {
        "id": "yc-nidadavolu-apmc-paddy-bpt-5204-2",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-rapthadu-apmc",
    "marketName": "Rapthadu APMC",
    "marketLocation": "Rapthadu Yard",
    "city": "Rapthadu",
    "district": "Ananthapuramu",
    "state": "Andhra Pradesh",
    "pinCode": "515001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-rapthadu-apmc-ground-nut-seed-1",
        "cropName": "Ground Nut Seed",
        "pricePerKg": 140,
        "pricePerQuintal": 14000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-vinukonda-apmc",
    "marketName": "Vinukonda APMC",
    "marketLocation": "Vinukonda Yard",
    "city": "Vinukonda",
    "district": "Palnadu",
    "state": "Andhra Pradesh",
    "pinCode": "522601",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-vinukonda-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.5,
        "pricePerQuintal": 2450,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kalidindi-apmc",
    "marketName": "Kalidindi APMC",
    "marketLocation": "Kalidindi Yard",
    "city": "Kalidindi",
    "district": "Eluru",
    "state": "Andhra Pradesh",
    "pinCode": "534001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kalidindi-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.6,
        "pricePerQuintal": 2460,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kavali-apmc",
    "marketName": "Kavali APMC",
    "marketLocation": "Kavali Yard",
    "city": "Kavali",
    "district": "SPSR Nellore",
    "state": "Andhra Pradesh",
    "pinCode": "524001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kavali-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.5,
        "pricePerQuintal": 2450,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-pidugurala-apmc",
    "marketName": "Pidugurala APMC",
    "marketLocation": "Pidugurala Yard",
    "city": "Pidugurala",
    "district": "Palnadu",
    "state": "Andhra Pradesh",
    "pinCode": "522601",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-pidugurala-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 29,
        "pricePerQuintal": 2900,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-mandapeta-apmc",
    "marketName": "Mandapeta APMC",
    "marketLocation": "Mandapeta Yard",
    "city": "Mandapeta",
    "district": "East Godavari",
    "state": "Andhra Pradesh",
    "pinCode": "533106",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-mandapeta-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 25,
        "pricePerQuintal": 2500,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kanchili-apmc",
    "marketName": "Kanchili APMC",
    "marketLocation": "Kanchili Yard",
    "city": "Kanchili",
    "district": "Srikakulam",
    "state": "Andhra Pradesh",
    "pinCode": "532001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kanchili-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-kanigiri-apmc",
    "marketName": "Kanigiri APMC",
    "marketLocation": "Kanigiri Yard",
    "city": "Kanigiri",
    "district": "Markapuram",
    "state": "Andhra Pradesh",
    "pinCode": "523316",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-kanigiri-apmc-red-gram-1",
        "cropName": "Red Gram",
        "pricePerKg": 87,
        "pricePerQuintal": 8700,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-parvathipuram-apmc",
    "marketName": "Parvathipuram APMC",
    "marketLocation": "Parvathipuram Yard",
    "city": "Parvathipuram",
    "district": "Parvathipuram Manyam",
    "state": "Andhra Pradesh",
    "pinCode": "535501",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-parvathipuram-apmc-maize-1",
        "cropName": "Maize",
        "pricePerKg": 24.1,
        "pricePerQuintal": 2410,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-rampachodvaram-apmc",
    "marketName": "Rampachodvaram APMC",
    "marketLocation": "Rampachodvaram Yard",
    "city": "Rampachodvaram",
    "district": "Polavaram",
    "state": "Andhra Pradesh",
    "pinCode": "534315",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-rampachodvaram-apmc-paddy-bpt-5204-1",
        "cropName": "Paddy (BPT-5204)",
        "pricePerKg": 24.41,
        "pricePerQuintal": 2441,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-chintalapudi-apmc",
    "marketName": "Chintalapudi APMC",
    "marketLocation": "Chintalapudi Yard",
    "city": "Chintalapudi",
    "district": "Eluru",
    "state": "Andhra Pradesh",
    "pinCode": "534001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-chintalapudi-apmc-lemon-1",
        "cropName": "Lemon",
        "pricePerKg": 30,
        "pricePerQuintal": 3000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  },
  {
    "id": "mkt-yard-singanamala-apmc",
    "marketName": "Singanamala APMC",
    "marketLocation": "Singanamala Yard",
    "city": "Singanamala",
    "district": "Ananthapuramu",
    "state": "Andhra Pradesh",
    "pinCode": "515001",
    "adminId": "usr-mktadmin-1",
    "crops": [
      {
        "id": "yc-singanamala-apmc-groundnut-1",
        "cropName": "Groundnut",
        "pricePerKg": 90,
        "pricePerQuintal": 9000,
        "unit": "per quintal",
        "qualityAccepted": [
          "Grade A",
          "Grade B",
          "Grade C"
        ],
        "maxCapacityKg": 30000,
        "marketFeePercent": 1,
        "lastUpdated": "19-12-2026 (AP yard.csv)",
        "updatedByAdminId": "usr-mktadmin-1",
        "history": []
      }
    ]
  }
];

export function mapCsvCommodityToCanonicalCrop(commodity: string): string {
  const c = commodity.trim().toLowerCase();
  if (c.includes('paddy')) return 'Paddy (BPT-5204)';
  if (c === 'rice') return 'Rice';
  if (c.includes('chili red') || c.includes('chilli red') || c.includes('red chilli')) return 'Guntur Red Chilli';
  if (c.includes('green chilli')) return 'Green Chilli';
  if (c.includes('tomato')) return 'Tomatoes';
  if (c.includes('turmeric')) return 'Turmeric';
  if (c.includes('cotton')) return 'Cotton';
  if (c.includes('ground nut seed') || c.includes('groundnut seed')) return 'Ground Nut Seed';
  if (c.includes('groundnut') || c.includes('peanut')) return 'Groundnut';
  if (c.includes('banana')) return 'Banana';
  if (c.includes('mango')) return 'Mango';
  if (c.includes('maize') || c.includes('corn')) return 'Maize';
  if (c.includes('black gram') || c.includes('urad')) return 'Black Gram';
  if (c.includes('green gram') || c.includes('moong')) return 'Green Gram';
  if (c.includes('red gram split') || c.includes('arhar dal')) return 'Red Gram Dal';
  if (c.includes('red gram') || c.includes('arhar') || c.includes('toor')) return 'Red Gram';
  if (c.includes('bengal gram') || c.includes('chana')) return 'Bengal Gram';
  if (c.includes('bajra')) return 'Bajra';
  if (c.includes('jowar') || c.includes('sorghum')) return 'Jowar';
  if (c.includes('ragi')) return 'Ragi';
  if (c.includes('cashew')) return 'Cashewnuts';
  if (c.includes('coconut')) return 'Coconut';
  if (c.includes('gur') || c.includes('jaggery')) return 'Gur (Jaggery)';
  if (c.includes('lemon')) return 'Lemon';
  return commodity.trim();
}

function normalizeToken(val: string): string {
  return val.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function rowMatchesCropQuery(row: CsvMandiRow, cropName: string): boolean {
  const q = normalizeToken(cropName);
  if (!q) return false;
  const canonical = normalizeToken(row.canonicalCrop);
  const raw = normalizeToken(row.commodity);
  if (q === canonical || q === raw) return true;
  if (q.includes(canonical) || canonical.includes(q)) return true;
  // Special family aliases
  if ((q.includes('redchilli') || q.includes('drychilli')) && canonical.includes('guntur')) return true;
  if ((q.includes('paddy') || q.includes('sona') || q.includes('bpt')) && canonical.includes('paddy')) return true;
  if ((q.includes('groundnut') || q.includes('peanut')) && canonical === 'groundnut') return true;
  if ((q.includes('jaggery') || q.includes('gur')) && canonical.includes('gur')) return true;
  if ((q.includes('cashew')) && canonical.includes('cashew')) return true;
  if (q.includes('chilli') && !q.includes('green') && canonical.includes('guntur')) return true;
  return false;
}

function rowMatchesVarietyQuery(row: CsvMandiRow, varietyName?: string): boolean {
  if (!varietyName || !varietyName.trim()) return false;
  const v = normalizeToken(varietyName);
  const rv = normalizeToken(row.variety);
  if (!v || !rv) return false;
  return v === rv || v.includes(rv) || rv.includes(v);
}

/**
 * Returns real crop price range from DATASETT.csv (data.gov.in), falling back to YARD.csv if not found.
 * If varietyName matches rows specifically, narrows to those rows for tighter accuracy.
 */
export function getCsvCropPriceRange(
  cropName: string,
  varietyName?: string
): CsvCropPriceRange | null {
  const dsMatches = AP_DATASET_ROWS.filter((r) => rowMatchesCropQuery(r, cropName));
  const yardMatches = AP_YARD_ROWS.filter((r) => rowMatchesCropQuery(r, cropName));

  const useDataset = dsMatches.length > 0;
  const pool = useDataset ? dsMatches : yardMatches;
  if (pool.length === 0) return null;

  const varMatches = varietyName ? pool.filter((r) => rowMatchesVarietyQuery(r, varietyName)) : [];
  const chosen = varMatches.length > 0 ? varMatches : pool;

  const minQ = Math.min(...chosen.map((r) => r.minPerQuintal));
  const maxQ = Math.max(...chosen.map((r) => r.maxPerQuintal));
  const modals = chosen.map((r) => r.modalPerQuintal).sort((a, b) => a - b);
  const mid = Math.floor(modals.length / 2);
  const medianModalQ =
    modals.length % 2 === 0 ? Math.round((modals[mid - 1] + modals[mid]) / 2) : modals[mid];

  return {
    canonicalCrop: chosen[0].canonicalCrop,
    variety: varMatches.length > 0 ? varietyName : undefined,
    sampleCount: chosen.length,
    minPerQuintal: minQ,
    maxPerQuintal: maxQ,
    modalPerQuintal: medianModalQ,
    minPerKg: Math.round((minQ / 100) * 100) / 100,
    maxPerKg: Math.round((maxQ / 100) * 100) / 100,
    modalPerKg: Math.round((medianModalQ / 100) * 100) / 100,
    sourceFile: useDataset ? 'DATASETT.csv' : 'YARD.csv',
    latestArrivalDate: chosen[chosen.length - 1].arrivalDate,
  };
}

export function getCsvVarietiesForCrop(cropName: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const r of [...AP_DATASET_ROWS, ...AP_YARD_ROWS]) {
    if (!rowMatchesCropQuery(r, cropName)) continue;
    const v = r.variety.trim();
    if (!v || v.toLowerCase() === 'other' || v.toLowerCase() === '(whole)') continue;
    const key = v.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(v);
    }
  }
  return out;
}

export function getCsvYardRowsForCrop(cropName: string): CsvMandiRow[] {
  const yardMatches = AP_YARD_ROWS.filter((r) => rowMatchesCropQuery(r, cropName));
  if (yardMatches.length > 0) return yardMatches;
  return AP_DATASET_ROWS.filter((r) => rowMatchesCropQuery(r, cropName));
}
