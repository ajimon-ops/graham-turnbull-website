/**
 * SINGLE SOURCE OF TRUTH FOR BUSINESS DETAILS
 * ------------------------------------------------------------------
 * Every value below is either:
 *   - VERIFIED: copied from the live site https://gtfinancialservices.com.au/
 *     (audited 3 December 2026), or
 *   - PLACEHOLDER: `null` / marked `pending`, rendered on the site as a visible
 *     "To confirm" marker until Graham supplies the real value.
 *
 * Never type a licence number, ABN, statistic or claim in here unless it has
 * been confirmed in writing. See BUSINESS-VERIFICATION.md.
 */

export const site = {
  /** Production URL used for canonical links, sitemap and Open Graph. */
  url: (import.meta.env.PUBLIC_SITE_URL as string | undefined) ?? 'https://gtfinancialservices.com.au',

  /** Show visible "To confirm" markers for unverified details. Turn off only once all are resolved. */
  showPlaceholders: import.meta.env.PUBLIC_SHOW_PLACEHOLDERS === 'true',

  name: 'Graham Turnbull Financial Services',
  shortName: 'GT Financial Services', // VERIFIED trading name on live site
  owner: 'Graham Turnbull', // VERIFIED
  role: 'Mortgage Broker & Finance Strategist', // VERIFIED wording: "Mortgage Broker and Financial Strategist"

  contact: {
    phone: '1300 686 877', // VERIFIED (site footer)
    phoneHref: 'tel:+611300686877',
    email: 'admin@gtfinancialservices.com.au', // VERIFIED (site footer)
    hours: 'Monday to Friday, 9:00 am – 5:00 pm', // VERIFIED ("Mon-Fri 9:00AM - 5:00PM")
    address: {
      building: 'Nexus Building, Level 5', // VERIFIED ("Nexus Building, L5")
      street: '4 Columbia Court',
      suburb: 'Norwest',
      state: 'NSW',
      postcode: '2153',
    },
    mapsQuery: 'Nexus Building, 4 Columbia Court, Norwest NSW 2153',
  },

  compliance: {
    // VERIFIED (site footer): "Credit Licensee Vow Financial Pty Ltd ACN 138 789 161 | Australian Credit Licence 390261"
    licensee: 'Vow Financial Pty Ltd',
    licenseeAcn: '138 789 161',
    licenseeAcl: '390261',
    // PLACEHOLDERS — not published anywhere we could find
    creditRepNumber: null as string | null, // Graham's Australian Credit Representative (ACR) number
    abn: null as string | null, // Business ABN
    businessEntity: null as string | null, // Legal entity name, e.g. "XYZ Pty Ltd trading as GT Financial Services"
    creditGuideUrl: null as string | null, // Licensee-approved Credit Guide (PDF)
    privacyPolicyApproved: false, // Privacy policy must be approved by Vow Financial
  },

  social: {
    // VERIFIED: linked from the live site footer
    linkedin: 'https://www.linkedin.com/company/gtfinancialservices',
    facebook: 'https://www.facebook.com/gtfinancialservice',
    instagram: 'https://www.instagram.com/gt.financialservices/',
    youtube: 'https://www.youtube.com/@gtfinancialservices',
  },

  /** Claims that appear on the current site but are unverified or inconsistent. Do not publish without confirmation. */
  pendingClaims: {
    yearsExperience: "More than 16 years" as string | null, // confirmed by AJ, 5 Dec 2026
  },
} as const;

export const fullAddress = `${site.contact.address.building}, ${site.contact.address.street}, ${site.contact.address.suburb} ${site.contact.address.state} ${site.contact.address.postcode}`;

export const nav = [
  { href: '/about/', label: 'About Graham' },
  { href: '/services/', label: 'Services' },
  { href: '/tools/', label: 'Tools' },
  { href: '/mentorship/', label: 'Mentorship' },
  { href: '/reviews/', label: 'Reviews' },
  { href: '/contact/', label: 'Contact' },
];
