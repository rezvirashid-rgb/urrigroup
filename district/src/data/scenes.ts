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
  'urri-education': [
    { name: 'Test prep', text: 'Test preparation.' },
    { name: 'Skills', text: 'Vocational training.' },
    { name: 'Ready to go', text: 'Pre-departure orientation.' },
  ],
  'urri-trade': [
    { name: 'Import', text: 'Bringing goods into Bangladesh.' },
    { name: 'Export', text: 'Sending goods from Bangladesh to buyers abroad.' },
  ],
  'urri-manufacturing': [
    { name: 'Cutting', text: 'Garments begin as cloth, measured and cut.' },
    { name: 'Sewing', text: 'Pieces are sewn into finished garments.' },
    { name: 'Finishing', text: 'Finished garments move down the line.' },
  ],
  'urri-agro': [
    { name: 'Growing', text: 'Produce grown for the market.' },
    { name: 'To market', text: 'Farm-to-market distribution.' },
    { name: 'Packaged food', text: 'Packaged food products.' },
  ],
  'urri-retail': [
    { name: 'In store', text: 'Consumer retail.' },
    { name: 'Online', text: 'E-commerce, delivered to the door.' },
  ],
  'urri-global': [
    { name: 'Cross-border', text: 'Cross-border trade between markets.' },
    { name: 'New markets', text: 'International market-entry services.' },
  ],
  'urri-real-estate': [
    { name: 'Land', text: 'Land development.' },
    { name: 'Homes', text: 'Residential property.' },
    { name: 'Commercial', text: 'Commercial property.' },
  ],
  'urri-construction': [
    { name: 'Building', text: 'Building construction, floor by floor.' },
    { name: 'Projects', text: 'Project execution, stage by stage.' },
  ],
  'urri-energy': [
    { name: 'Solar', text: 'Renewable energy from the sun.' },
    { name: 'Wind', text: 'Renewable energy from the wind.' },
    { name: 'Power', text: 'Power solutions for homes and businesses.' },
  ],
  'urri-logistics': [
    { name: 'Freight', text: 'Moving freight by road.' },
    { name: 'Courier', text: 'Courier deliveries, stop by stop.' },
    { name: 'Warehouse', text: 'Warehousing and storage.' },
  ],
  'urri-hospitality': [
    { name: 'Hotels', text: 'Hotels with a warm welcome.' },
    { name: 'Resorts', text: 'Resorts made for unwinding.' },
  ],
  'urri-pay': [
    { name: 'Payments', text: 'Planned: digital payments. Not available yet.' },
    { name: 'Remittance', text: 'Planned: sending money home. Not available yet.' },
  ],
  'urri-insurance': [
    { name: 'Life', text: 'Planned: life insurance. Not available yet.' },
    { name: 'General', text: 'Planned: general insurance for homes and property. Not available yet.' },
  ],
  'urri-solutions': [
    { name: 'Software', text: 'Software implementation.' },
    { name: 'Systems', text: 'Digital systems, connected and working together.' },
  ],
  'urri-care': [
    { name: 'Healthcare', text: 'An idea in progress: healthcare services.' },
    { name: 'Elder care', text: 'An idea in progress: elder care.' },
    { name: 'Health data', text: 'An idea in progress: health-data services.' },
  ],
};
