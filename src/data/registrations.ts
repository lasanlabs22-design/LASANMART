import { ImageSourcePropType } from 'react-native';

/**
 * Business registrations we file for customers. The kinds and their
 * minimums follow India's Companies Act, LLP Act and Partnership Act.
 *
 * Requests go out as type 'custom' with details.source set to
 * REGISTRATION_SOURCE: the API email and the admin console use it to
 * label them and list them under Company Registrations. Keep it stable.
 */
export const REGISTRATION_SOURCE = 'Company Registration';

export type RegistrationType = {
  id: string;
  /** Full name, as it goes to the team */
  label: string;
  /** Fits on a Home card */
  short: string;
  /** Who it suits, in one line */
  bestFor: string;
  /** Icon where there's no room for the artwork: form, search */
  icon: string;
  /** 3D artwork for the Home card, 288px with a transparent background */
  image: ImageSourcePropType;
  /** Card tint, and the form's summary gradient */
  tint: string;
  gradient: [string, string];
  /** What the people running it are called, or null for a sole owner */
  people: 'directors' | 'partners' | null;
  /** The legal minimum, where there's a choice to make */
  minPeople: number;
  /** Companies and LLPs need digital signatures to file */
  needsDsc: boolean;
  /** Short facts shown on the form */
  points: string[];
};

export const registrationTypes: RegistrationType[] = [
  {
    id: 'pvt-ltd',
    image: require('../../assets/registrations/pvt-ltd.png'),
    label: 'Private Limited Company',
    short: 'Private Limited',
    bestFor: 'Startups planning to grow or raise funds',
    icon: 'domain',
    tint: '#F0E9F9',
    gradient: ['#6A2CB0', '#4C1D95'],
    people: 'directors',
    minPeople: 2,
    needsDsc: true,
    points: ['Min 2 directors', 'Limited liability', 'Easy to raise funds'],
  },
  {
    id: 'llp',
    image: require('../../assets/registrations/llp.png'),
    label: 'Limited Liability Partnership (LLP)',
    short: 'LLP',
    bestFor: 'Partners who want limited liability',
    icon: 'handshake-outline',
    tint: '#E6F6F3',
    gradient: ['#13A391', '#0B6E63'],
    people: 'partners',
    minPeople: 2,
    needsDsc: true,
    points: ['Min 2 partners', 'Limited liability', 'Fewer filings'],
  },
  {
    id: 'opc',
    image: require('../../assets/registrations/opc.png'),
    label: 'One Person Company (OPC)',
    short: 'One Person Co.',
    bestFor: 'A single founder who wants a company',
    icon: 'account-tie-outline',
    tint: '#E8F0FE',
    gradient: ['#3A6FF0', '#1E40AF'],
    people: null,
    minPeople: 1,
    needsDsc: true,
    points: ['1 owner + nominee', 'Limited liability'],
  },
  {
    id: 'partnership',
    image: require('../../assets/registrations/partnership.png'),
    label: 'Partnership Firm',
    short: 'Partnership',
    bestFor: 'Two or more partners, low cost',
    icon: 'account-multiple-outline',
    tint: '#FFF1E8',
    gradient: ['#F07A3A', '#C2410C'],
    people: 'partners',
    minPeople: 2,
    needsDsc: false,
    points: ['Min 2 partners', 'Partnership deed', 'Low cost'],
  },
  {
    id: 'proprietorship',
    image: require('../../assets/registrations/proprietorship.png'),
    label: 'Sole Proprietorship',
    short: 'Proprietorship',
    bestFor: 'One owner, quickest to start',
    icon: 'storefront-outline',
    tint: '#FDF6E3',
    gradient: ['#D69E16', '#946C0A'],
    people: null,
    minPeople: 1,
    needsDsc: false,
    points: ['1 owner', 'Through GST or Udyam', 'Quickest'],
  },
  {
    id: 'section-8',
    image: require('../../assets/registrations/section-8.png'),
    label: 'Section 8 Company (Non-profit)',
    short: 'Section 8 / NGO',
    bestFor: 'Non-profits, NGOs and charities',
    icon: 'hand-heart-outline',
    tint: '#FDECEF',
    gradient: ['#D8456B', '#9F1D43'],
    people: 'directors',
    minPeople: 2,
    needsDsc: true,
    points: ['Min 2 directors', 'For charitable work'],
  },
  {
    id: 'public-ltd',
    image: require('../../assets/registrations/public-ltd.png'),
    label: 'Public Limited Company',
    short: 'Public Limited',
    bestFor: 'Big firms with many shareholders',
    icon: 'office-building-outline',
    tint: '#EEF0F3',
    gradient: ['#4B5563', '#1F2937'],
    people: 'directors',
    minPeople: 3,
    needsDsc: true,
    points: ['Min 3 directors', '7+ shareholders'],
  },
];

/** For someone who doesn't know which kind suits them */
export const notSureType: RegistrationType = {
  id: 'not-sure',
    image: require('../../assets/registrations/not-sure.png'),
  label: 'Not sure yet',
  short: 'Not sure?',
  bestFor: 'We help you pick the right one',
  icon: 'help-circle-outline',
  tint: '#F5F5F5',
  gradient: ['#5F259F', '#3B1566'],
  people: null,
  minPeople: 1,
  needsDsc: false,
  points: ['Free advice', 'Compare costs and filings'],
};

export const allRegistrationTypes = [...registrationTypes, notSureType];

export const OFFICE_PREMISES = ['Owned', 'Rented', 'Home address', 'Not decided'];

export const DSC_ANSWERS = ['Yes, all of us', 'Some of us', 'No', 'Not sure'];

export const CAPITAL_RANGES = [
  'Up to ₹1 lakh',
  '₹1–10 lakh',
  'Over ₹10 lakh',
  'Not sure',
];

export const ADD_ONS = [
  'GST registration',
  'MSME / Udyam',
  'Trademark',
  'Current account',
  'Accounting & filings',
];

/** What the team asks for after the call. Never collected in the app. */
export const DOCUMENTS = [
  'PAN and Aadhaar of each owner, director or partner',
  'A recent passport-size photo of each',
  'Address proof: bank statement or utility bill',
  'Office proof: utility bill, plus rent agreement or owner’s NOC',
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];
