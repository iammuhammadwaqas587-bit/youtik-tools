import type { FaqItem } from '../components/ToolLayout';

export const LESCO_BILL_SEO = {
  path: '/lesco-bill-check',
  title: 'LESCO Bill Check Online – View & Download Duplicate Bill',
  description:
    'Check your LESCO bill online via the official PITC portal, format and save 14-digit reference numbers locally, and print or download your duplicate bill.',
  h1: 'LESCO Bill Check Online',
};

export const LESCO_BILL_FAQ: FaqItem[] = [
  {
    question: 'How do I check my LESCO bill online?',
    answer:
      'Find the 14-digit reference number printed near the top of an old electricity bill, enter it into our reference number helper if you want to format or save it locally, click Copy, and paste it on the official LESCO bill portal (bill.pitc.com.pk/lescobill) via the embedded window or the "Open official LESCO bill page" button.',
  },
  {
    question: 'Where is the reference number on the bill?',
    answer:
      'The reference number is printed in the top section of your paper LESCO electricity bill alongside your consumer details, batch number, and sub-division code. It usually consists of 14 digits grouped into segments and is sometimes followed by a single check letter such as U or R.',
  },
  {
    question: 'Can I download a duplicate bill?',
    answer:
      'Yes. Once you enter your reference number on the official LESCO bill portal and submit the form, the full duplicate electricity bill appears with a built-in print or save option so you can save it as a PDF or print a paper copy for payment.',
  },
  {
    question: 'Is this the official LESCO website?',
    answer:
      'No. YouTikTools is an independent utility website and is not affiliated with LESCO, PITC, or any government body. This page only links to the official LESCO bill portal and provides a browser-only reference number helper; we never store, scrape, or process your bill details.',
  },
  {
    question: 'Why does my bill look higher than usual?',
    answer:
      'A higher bill can result from increased seasonal electricity consumption, entering a higher usage tier, unpaid arrears carried forward from a previous month, fuel price adjustments, taxes, or a meter reading error. Compare the meter reading printed on your bill against the physical display on your electricity meter and contact LESCO through its official complaint channels if they do not match.',
  },
];
