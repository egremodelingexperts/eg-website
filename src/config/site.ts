interface NavLink {
  label: string;
  href: string;
}

type NavItem = NavLink | { label: string; links: NavLink[] };

export interface SiteConfig {
  name: string;
  legalName: string;
  siteUrl: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  location: string;
  hours: string;
  instagram: string;
  navigation: NavItem[];
  consultationForm: {
    embedUrl: string;
    publicUrl: string;
  };
}

export const siteConfig: SiteConfig = {
  name: "EG Remodeling Experts",
  legalName: "EG Remodeling Experts",
  siteUrl: "https://egremodelingexperts.com",
  phoneDisplay: "(817) 862-1380",
  phoneHref: "tel:+18178621380",
  email: "egpaintingandmore@gmail.com",
  location: "Fort Worth, TX 76116",
  hours: "Mon–Fri | 8:00 AM–5:00 PM",
  instagram: "https://www.instagram.com/egremodelingexperts/",
  navigation: [
    {
      label: "Remodeling",
      links: [
        { label: "Kitchen Remodeling", href: "/kitchen-remodeling/" },
        { label: "Bathroom Remodeling", href: "/bathroom-remodeling/" },
        { label: "Surfaces & Custom Details", href: "/surfaces-custom-details/" },
      ],
    },
    { label: "Portfolio", href: "/portfolio/" },
    { label: "Reviews", href: "/reviews/" },
  ],
  consultationForm: {
    embedUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSeIOdQ7yBXXF4cjz1Uho1y_eYURkfL9d4JOyzwnyCp24Cl_rA/viewform?embedded=true",
    publicUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSeIOdQ7yBXXF4cjz1Uho1y_eYURkfL9d4JOyzwnyCp24Cl_rA/viewform?usp=send_form",
  },
};

export const analyticsConfig = {
  measurementId: "G-QMMK4NPT6J",
  clarityProjectId: "zf68ijcacm",
};
