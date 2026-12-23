/** The live scenes offered in each finished building. Order matches the scene index in src/scene/showcases/. */
export interface LiveScene { name: string; text: string }
export const liveScenes: Record<string, LiveScene[]> = {
  'urri-travels': [
    { name: 'Flights', text: 'Flight booking, domestic and international.' },
    { name: 'Hotels', text: 'Hotel reservations for your stay.' },
    { name: 'Visas', text: 'Visa assistance and documentation.' },
    { name: 'Tours', text: 'Tour and holiday packages.' },
  ],
  'urri-international': [
    { name: 'Work visas', text: 'Overseas work-visa processing.' },
    { name: 'Migration', text: 'Migration guidance and documentation.' },
    { name: 'Recruitment', text: 'International recruitment and pre-departure support.' },
    { name: 'Matching', text: 'Employer and candidate matching.' },
  ],
  'urri-sourcing': [
    { name: 'Suppliers', text: 'Supplier identification and vetting.' },
    { name: 'Pricing', text: 'Price negotiation with manufacturers.' },
    { name: 'Quality', text: 'Sample coordination and quality inspection support.' },
    { name: 'Delivery', text: 'Order follow-up and logistics coordination.' },
  ],
  'urri-consultancy': [
    { name: 'Strategy', text: 'Corporate and growth strategy.' },
    { name: 'Brand', text: 'Brand strategy and positioning.' },
    { name: 'New markets', text: 'Market-entry advisory and go-to-market support.' },
    { name: 'Planning', text: 'Business planning and operational consulting.' },
  ],
  'urri-media': [
    { name: 'Production', text: 'Content production, from idea to final cut.' },
    { name: 'Social', text: 'Social media management.' },
    { name: 'Campaigns', text: 'Digital campaigns and performance marketing.' },
    { name: 'Photo', text: 'Photography, video and creative design.' },
  ],
};
