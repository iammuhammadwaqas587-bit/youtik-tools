/**
 * Official Electricity Bill Portal Configuration
 *
 * IMPORTANT MAINTENANCE NOTE:
 * Government and utility portals occasionally update paths or domains.
 * Please periodically verify each URL below still opens the legitimate
 * official portal before relying on it or updating links.
 *
 * All external portals listed here are opened directly in the user's browser.
 * YouTikTools does not scrape, proxy, cache, or intercept bill data.
 */

export interface ElectricityCompanyLink {
  id: string;
  code: string;
  name: string;
  region: string;
  url: string;
  officialSiteUrl: string;
  provider: 'PITC' | 'Official Portal';
  isSeparatePortal?: boolean;
  notes?: string;
}

export const LESCO_PORTAL: ElectricityCompanyLink = {
  id: 'lesco',
  code: 'LESCO',
  name: 'Lahore Electric Supply Company',
  region: 'Lahore, Kasur, Okara, Sheikhupura & Nankana Sahib',
  // Verify periodically that PITC still serves LESCO bills at this address
  url: 'https://bill.pitc.com.pk/lescobill',
  officialSiteUrl: 'https://www.lesco.gov.pk/',
  provider: 'PITC',
};

export const OTHER_DISCO_LINKS: ElectricityCompanyLink[] = [
  {
    id: 'fesco',
    code: 'FESCO',
    name: 'Faisalabad Electric Supply Company',
    region: 'Faisalabad, Sargodha, Jhang & Mianwali',
    // Verify periodically that this PITC URL works
    url: 'https://bill.pitc.com.pk/fescobill',
    officialSiteUrl: 'https://www.fesco.com.pk/',
    provider: 'PITC',
  },
  {
    id: 'iesco',
    code: 'IESCO',
    name: 'Islamabad Electric Supply Company',
    region: 'Islamabad, Rawalpindi, Attock, Jhelum & Chakwal',
    // Verify periodically that this PITC URL works
    url: 'https://bill.pitc.com.pk/iescobill',
    officialSiteUrl: 'https://www.iesco.com.pk/',
    provider: 'PITC',
  },
  {
    id: 'mepco',
    code: 'MEPCO',
    name: 'Multan Electric Power Company',
    region: 'Multan, Bahawalpur, D.G. Khan & Sahiwal',
    // Verify periodically that this PITC URL works
    url: 'https://bill.pitc.com.pk/mepcobill',
    officialSiteUrl: 'https://www.mepco.com.pk/',
    provider: 'PITC',
  },
  {
    id: 'gepco',
    code: 'GEPCO',
    name: 'Gujranwala Electric Power Company',
    region: 'Gujranwala, Sialkot, Gujrat, Narowal & Hafizabad',
    // Verify periodically that this PITC URL works
    url: 'https://bill.pitc.com.pk/gepcobill',
    officialSiteUrl: 'https://www.gepco.com.pk/',
    provider: 'PITC',
  },
  {
    id: 'pesco',
    code: 'PESCO',
    name: 'Peshawar Electric Supply Company',
    region: 'Peshawar, Mardan, Abbottabad, Swat & KP regions',
    // Verify periodically that this PITC URL works
    url: 'https://bill.pitc.com.pk/pescobill',
    officialSiteUrl: 'https://www.pesco.com.pk/',
    provider: 'PITC',
  },
  {
    id: 'hesco',
    code: 'HESCO',
    name: 'Hyderabad Electric Supply Company',
    region: 'Hyderabad, Jamshoro, Mirpurkhas & Badin',
    // Verify periodically that this PITC URL works
    url: 'https://bill.pitc.com.pk/hescobill',
    officialSiteUrl: 'https://www.hesco.gov.pk/',
    provider: 'PITC',
  },
  {
    id: 'sepco',
    code: 'SEPCO',
    name: 'Sukkur Electric Power Company',
    region: 'Sukkur, Larkana, Jacobabad & Dadu',
    // Verify periodically that this PITC URL works
    url: 'https://bill.pitc.com.pk/sepcobill',
    officialSiteUrl: 'https://www.sepco.com.pk/',
    provider: 'PITC',
  },
  {
    id: 'qesco',
    code: 'QESCO',
    name: 'Quetta Electric Supply Company',
    region: 'Quetta & Balochistan regions',
    // Verify periodically that this PITC URL works
    url: 'https://bill.pitc.com.pk/qescobill',
    officialSiteUrl: 'https://www.qesco.com.pk/',
    provider: 'PITC',
  },
  {
    id: 'tesco',
    code: 'TESCO',
    name: 'Tribal Areas Electric Supply Company',
    region: 'Merged Tribal Districts',
    // Verify periodically that this PITC URL works
    url: 'https://bill.pitc.com.pk/tescobill',
    officialSiteUrl: 'https://www.tesco.gov.pk/',
    provider: 'PITC',
  },
  {
    id: 'ke',
    code: 'K-Electric',
    name: 'K-Electric Official Website',
    region: 'Karachi & surrounding areas',
    // K-Electric uses its own official website instead of PITC; verify URL periodically
    url: 'https://www.ke.com.pk/',
    officialSiteUrl: 'https://www.ke.com.pk/',
    provider: 'Official Portal',
    isSeparatePortal: true,
    notes: 'Uses K-Electric official website (not PITC)',
  },
];
