// Define all interfaces locally to avoid import issues
type PropertyType = 'apartment' | 'house' | 'studio' | 'condo' | 'townhouse' | 'room';
type PropertyStatus = 'available' | 'rented' | 'maintenance' | 'unavailable' | 'active' | 'inactive';

interface PropertyLocation {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  neighborhood?: string;
}

interface PropertyFeatures {
  bedrooms: number;
  bathrooms: number;
  squareFootage?: number;
  furnished?: boolean;
  parking?: boolean;
  petFriendly?: boolean;
  garden?: boolean;
  balcony?: boolean;
  airConditioning?: boolean;
  heating?: boolean;
  internet?: boolean;
  laundry?: boolean;
  gym?: boolean;
  pool?: boolean;
  security?: boolean;
}

interface PropertyImages {
  id: string;
  url: string;
  caption?: string;
  isPrimary: boolean;
  uploadedAt: string;
}

interface PropertyContact {
  name: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  preferredContactMethod: 'email' | 'phone' | 'whatsapp';
  availableHours?: string;
}

interface PropertyListing {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  status: PropertyStatus;
  location: PropertyLocation;
  rentAmount: number;
  currency: string;
  leaseType: 'monthly' | 'yearly' | 'daily' | 'weekly';
  deposit: number;
  utilitiesIncluded?: boolean;
  utilitiesCost?: number;
  features: PropertyFeatures;
  images: PropertyImages[];
  virtualTourUrl?: string;
  ownerId: string;
  ownerName: string;
  contact: PropertyContact;
  availableFrom: string;
  availableTo?: string;
  createdAt: string;
  updatedAt: string;
  lastVerified?: string;
  views: number;
  inquiries: number;
  bookings: number;
  rating?: number;
  isVerified: boolean;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verificationDate?: string;
  tags?: string[];
  nearbyAmenities?: string[];
  transportLinks?: string[];
}

interface PropertySearchFilters {
  location?: {
    latitude: number;
    longitude: number;
    radius: number;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  propertyTypes?: PropertyType[];
  bedrooms?: {
    min: number;
    max?: number;
  };
  bathrooms?: {
    min: number;
    max?: number;
  };
  features?: Partial<PropertyFeatures>;
  verified?: boolean;
  tags?: string[];
  availableFrom?: string;
}

interface PropertySearchResult {
  properties: PropertyListing[];
  total: number;
  hasMore: boolean;
}

interface PropertyPointsTransaction {
  id: string;
  userId: string;
  propertyId?: string;
  action: string;
  points: number;
  description: string;
  createdAt: string;
  metadata?: Record<string, any>;
}

const DEFAULT_PROPERTY_POINTS = {
  PROPERTY_LISTED: 50,
  PROPERTY_VERIFIED: 100,
  PROPERTY_INQUIRY_RECEIVED: 10,
  PROPERTY_BOOKING_RECEIVED: 25,
  PROPERTY_SUCCESSFUL_MATCH: 200,
  PROPERTY_POSITIVE_REVIEW: 30,
  PROPERTY_SEARCHED: 5,
  PROPERTY_VIEWED: 2,
  PROPERTY_INQUIRY_SENT: 10,
  PROPERTY_BOOKING_MADE: 20,
  PROPERTY_REVIEW_LEFT: 15,
  LOCATION_SHARED: 5,
};
interface PropertyInquiry {
  id: string;
  propertyId: string;
  tenantId: string;
  tenantName: string;
  tenantEmail: string;
  tenantPhone?: string;
  message: string;
  requestedViewingDate?: string;
  status: 'pending' | 'sent' | 'viewed' | 'responded' | 'closed';
  createdAt: string;
  respondedAt?: string;
  response?: string;
  propertyTitle?: string;
}

interface PropertyBooking {
  id: string;
  propertyId: string;
  tenantId: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  totalAmount: number;
  deposit: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'partial' | 'paid' | 'refunded';
  createdAt: string;
  confirmedAt?: string;
  notes?: string;
}

import { v4 as uuidv4 } from 'uuid';

class PropertyService {
  private properties: PropertyListing[] = [];
  private inquiries: PropertyInquiry[] = [];
  private bookings: PropertyBooking[] = [];
  private pointsTransactions: PropertyPointsTransaction[] = [];

  constructor() {
    this.initializeSampleData();
  }

  // Initialize with sample data
  private initializeSampleData(): void {
    const sampleProperties: PropertyListing[] = [
      {
        id: '1',
        title: 'Modern Downtown Apartment',
        description: 'Beautiful 2-bedroom apartment in the heart of the city with stunning views and modern amenities.',
        type: 'apartment',
        status: 'available',
        location: {
          latitude: -17.8252,
          longitude: 31.0335,
          address: '123 Main Street, Unit 4B',
          city: 'Harare',
          country: 'Zimbabwe',
          postalCode: '00263',
          neighborhood: 'City Center',
        },
        rentAmount: 800,
        currency: 'USD',
        leaseType: 'monthly',
        deposit: 1600,
        utilitiesIncluded: false,
        utilitiesCost: 150,
        features: {
          bedrooms: 2,
          bathrooms: 2,
          squareFootage: 900,
          furnished: true,
          parking: true,
          petFriendly: false,
          balcony: true,
          airConditioning: true,
          heating: true,
          internet: true,
          laundry: true,
          gym: true,
          pool: false,
          security: true,
        },
        images: [
          {
            id: '1',
            url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600',
            caption: 'Living room with city view',
            isPrimary: true,
            uploadedAt: new Date().toISOString(),
          },
        ],
        ownerId: 'landlord1',
        ownerName: 'Property Management Co.',
        contact: {
          name: 'John Smith',
          email: 'john@propertyco.com',
          phone: '+263777123456',
          whatsapp: '+263777123456',
          preferredContactMethod: 'whatsapp',
          availableHours: '9AM - 6PM',
        },
        availableFrom: new Date().toISOString(),
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date().toISOString(),
        views: 45,
        inquiries: 8,
        bookings: 2,
        rating: 4.5,
        isVerified: true,
        verificationStatus: 'verified',
        verificationDate: new Date(Date.now() - 3600000).toISOString(),
        tags: ['downtown', 'modern', 'city-view', 'luxury'],
        nearbyAmenities: ['Shopping Mall', 'Restaurants', 'Banks', 'Hospital'],
        transportLinks: ['Bus Station (5 min walk)', 'Taxi Rank (2 min walk)'],
      },
      {
        id: '2',
        title: 'Cozy Suburban House',
        description: 'Family-friendly 3-bedroom house with garden, perfect for families looking for a quiet neighborhood.',
        type: 'house',
        status: 'available',
        location: {
          latitude: -17.7830,
          longitude: 31.0420,
          address: '456 Oak Avenue',
          city: 'Harare',
          country: 'Zimbabwe',
          neighborhood: 'Borrowdale',
        },
        rentAmount: 1200,
        currency: 'USD',
        leaseType: 'yearly',
        deposit: 2400,
        utilitiesIncluded: true,
        features: {
          bedrooms: 3,
          bathrooms: 2,
          squareFootage: 1500,
          furnished: false,
          parking: true,
          petFriendly: true,
          garden: true,
          airConditioning: false,
          heating: false,
          internet: true,
          security: true,
        },
        images: [
          {
            id: '2',
            url: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&h=600',
            caption: 'Front view of the house',
            isPrimary: true,
            uploadedAt: new Date().toISOString(),
          },
        ],
        ownerId: 'landlord2',
        ownerName: 'Jane Doe',
        contact: {
          name: 'Jane Doe',
          email: 'jane.doe@email.com',
          phone: '+263712345678',
          preferredContactMethod: 'email',
          availableHours: '8AM - 8PM',
        },
        availableFrom: new Date(Date.now() + 604800000).toISOString(), // Available next week
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        updatedAt: new Date().toISOString(),
        views: 23,
        inquiries: 4,
        bookings: 0,
        rating: 4.8,
        isVerified: true,
        verificationStatus: 'verified',
        verificationDate: new Date(Date.now() - 86400000).toISOString(),
        tags: ['family-friendly', 'garden', 'quiet', 'suburban'],
        nearbyAmenities: ['Schools', 'Park', 'Grocery Store'],
        transportLinks: ['Bus Stop (10 min walk)'],
      },
      {
        id: '3',
        title: 'Student Studio Near University',
        description: 'Affordable studio apartment perfect for students, located 5 minutes from the university campus.',
        type: 'studio',
        status: 'available',
        location: {
          latitude: -17.7840,
          longitude: 31.0320,
          address: '789 University Road',
          city: 'Harare',
          country: 'Zimbabwe',
          neighborhood: 'Avondale',
        },
        rentAmount: 400,
        currency: 'USD',
        leaseType: 'monthly',
        deposit: 400,
        utilitiesIncluded: true,
        features: {
          bedrooms: 0,
          bathrooms: 1,
          squareFootage: 350,
          furnished: true,
          parking: false,
          petFriendly: false,
          internet: true,
          laundry: true,
        },
        images: [
          {
            id: '3',
            url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600',
            caption: 'Cozy studio layout',
            isPrimary: true,
            uploadedAt: new Date().toISOString(),
          },
        ],
        ownerId: 'landlord3',
        ownerName: 'Student Housing Ltd',
        contact: {
          name: 'Mike Johnson',
          email: 'mike@studenthousing.co.zw',
          phone: '+263734567890',
          preferredContactMethod: 'phone',
          availableHours: '24/7',
        },
        availableFrom: new Date().toISOString(),
        createdAt: new Date(Date.now() - 259200000).toISOString(),
        updatedAt: new Date().toISOString(),
        views: 67,
        inquiries: 15,
        bookings: 3,
        rating: 4.2,
        isVerified: false,
        verificationStatus: 'pending',
        tags: ['student', 'affordable', 'university', 'furnished'],
        nearbyAmenities: ['University', 'Library', 'Cafes', 'Bookstore'],
        transportLinks: ['Walking distance to campus'],
      },
    ];

    this.properties = sampleProperties;

    // Initialize sample inquiries
    this.inquiries = [
      {
        id: 'inq1',
        propertyId: '1',
        tenantId: 'tenant1',
        tenantName: 'Sarah Johnson',
        tenantEmail: 'sarah@email.com',
        tenantPhone: '+263778123456',
        message: 'Hi, I\'m interested in viewing this apartment. When would be a good time to schedule a tour? I\'m looking to move in next month.',
        status: 'pending',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'inq2',
        propertyId: '1',
        tenantId: 'tenant2',
        tenantName: 'Michael Brown',
        tenantEmail: 'michael.brown@email.com',
        message: 'Is this property still available? I would like to know more about the parking situation and if pets are allowed.',
        status: 'responded',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        respondedAt: new Date(Date.now() - 86400000).toISOString(),
        response: 'Thank you for your interest! The property is still available. We have one parking space included, and unfortunately, pets are not allowed in this building. Would you like to schedule a viewing?',
      },
      {
        id: 'inq3',
        propertyId: '2',
        tenantId: 'tenant3',
        tenantName: 'Emma Wilson',
        tenantEmail: 'emma.wilson@email.com',
        tenantPhone: '+263712987654',
        message: 'Hello! I saw your house listing and I\'m very interested. I have a family with two young children. Could you tell me more about the schools in the area?',
        status: 'pending',
        createdAt: new Date(Date.now() - 43200000).toISOString(),
      },
    ];
  }

  // Property CRUD operations
  async createProperty(propertyData: Omit<PropertyListing, 'id' | 'createdAt' | 'updatedAt' | 'views' | 'inquiries' | 'bookings'>): Promise<PropertyListing> {
    const property: PropertyListing = {
      ...propertyData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      views: 0,
      inquiries: 0,
      bookings: 0,
    };

    this.properties.push(property);

    // Award points for listing a property
    await this.awardPoints(property.ownerId, 'PROPERTY_LISTED', {
      propertyId: property.id,
      propertyTitle: property.title,
    });

    return property;
  }

  async getProperty(id: string): Promise<PropertyListing | null> {
    const property = this.properties.find(p => p.id === id);
    return property || null;
  }

  async updateProperty(id: string, updates: Partial<PropertyListing>): Promise<PropertyListing | null> {
    const index = this.properties.findIndex(p => p.id === id);
    if (index === -1) return null;

    this.properties[index] = {
      ...this.properties[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    return this.properties[index];
  }

  async deleteProperty(id: string): Promise<boolean> {
    const index = this.properties.findIndex(p => p.id === id);
    if (index === -1) return false;

    this.properties.splice(index, 1);
    return true;
  }

  // Property search and filtering
  async searchProperties(filters: PropertySearchFilters = {}): Promise<PropertySearchResult> {
    let filteredProperties = [...this.properties];

    // Status filter (only show available properties by default)
    filteredProperties = filteredProperties.filter(p => p.status === 'available');

    // Location-based filtering
    if (filters.location) {
      const { latitude, longitude, radius } = filters.location;
      filteredProperties = filteredProperties.filter(property => {
        const distance = this.calculateDistance(
          latitude,
          longitude,
          property.location.latitude,
          property.location.longitude
        );
        return distance <= radius;
      });
    }

    // Price range filtering
    if (filters.priceRange) {
      const { min, max } = filters.priceRange;
      filteredProperties = filteredProperties.filter(property =>
        property.rentAmount >= min && property.rentAmount <= max
      );
    }

    // Property type filtering
    if (filters.propertyTypes && filters.propertyTypes.length > 0) {
      filteredProperties = filteredProperties.filter(property =>
        filters.propertyTypes!.includes(property.type)
      );
    }

    // Bedroom filtering
    if (filters.bedrooms) {
      const { min, max } = filters.bedrooms;
      filteredProperties = filteredProperties.filter(property =>
        property.features.bedrooms >= min &&
        (max === undefined || property.features.bedrooms <= max)
      );
    }

    // Bathroom filtering
    if (filters.bathrooms) {
      const { min, max } = filters.bathrooms;
      filteredProperties = filteredProperties.filter(property =>
        property.features.bathrooms >= min &&
        (max === undefined || property.features.bathrooms <= max)
      );
    }

    // Features filtering
    if (filters.features) {
      filteredProperties = filteredProperties.filter(property => {
        return Object.entries(filters.features!).every(([key, value]) => {
          if (value === undefined) return true;
          return property.features[key as keyof typeof property.features] === value;
        });
      });
    }

    // Verification filtering
    if (filters.verified !== undefined) {
      filteredProperties = filteredProperties.filter(property =>
        property.isVerified === filters.verified
      );
    }

    // Tags filtering
    if (filters.tags && filters.tags.length > 0) {
      filteredProperties = filteredProperties.filter(property =>
        property.tags?.some(tag =>
          filters.tags!.some(filterTag =>
            tag.toLowerCase().includes(filterTag.toLowerCase())
          )
        )
      );
    }

    // Date availability filtering
    if (filters.availableFrom) {
      const fromDate = new Date(filters.availableFrom);
      filteredProperties = filteredProperties.filter(property =>
        new Date(property.availableFrom) <= fromDate
      );
    }

    return {
      properties: filteredProperties,
      total: filteredProperties.length,
      hasMore: false,
    };
  }

  // Property interactions
  async viewProperty(propertyId: string, userId: string): Promise<void> {
    const property = this.properties.find(p => p.id === propertyId);
    if (property) {
      property.views++;

      // Award points for viewing a property (tenants only)
      await this.awardPoints(userId, 'PROPERTY_VIEWED', {
        propertyId,
        propertyTitle: property.title,
      });
    }
  }

  async createInquiry(inquiryData: Omit<PropertyInquiry, 'id' | 'createdAt' | 'status'>): Promise<PropertyInquiry> {
    const inquiry: PropertyInquiry = {
      ...inquiryData,
      id: uuidv4(),
      status: 'sent',
      createdAt: new Date().toISOString(),
    };

    this.inquiries.push(inquiry);

    // Update property inquiry count
    const property = this.properties.find(p => p.id === inquiry.propertyId);
    if (property) {
      property.inquiries++;

      // Award points to tenant for sending inquiry
      await this.awardPoints(inquiry.tenantId, 'PROPERTY_INQUIRY_SENT', {
        propertyId: inquiry.propertyId,
        propertyTitle: property.title,
      });

      // Award points to property owner for receiving inquiry
      await this.awardPoints(property.ownerId, 'PROPERTY_INQUIRY_RECEIVED', {
        propertyId: inquiry.propertyId,
        propertyTitle: property.title,
        tenantName: inquiry.tenantName,
      });
    }

    return inquiry;
  }

  async createBooking(bookingData: Omit<PropertyBooking, 'id' | 'createdAt' | 'status' | 'paymentStatus'>): Promise<PropertyBooking> {
    const booking: PropertyBooking = {
      ...bookingData,
      id: uuidv4(),
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: new Date().toISOString(),
    };

    this.bookings.push(booking);

    // Update property booking count
    const property = this.properties.find(p => p.id === booking.propertyId);
    if (property) {
      property.bookings++;

      // Award points to tenant for making booking
      await this.awardPoints(booking.tenantId, 'PROPERTY_BOOKING_MADE', {
        propertyId: booking.propertyId,
        propertyTitle: property.title,
        bookingAmount: booking.totalAmount,
      });

      // Award points to property owner for receiving booking
      await this.awardPoints(property.ownerId, 'PROPERTY_BOOKING_RECEIVED', {
        propertyId: booking.propertyId,
        propertyTitle: property.title,
        bookingAmount: booking.totalAmount,
      });
    }

    return booking;
  }

  // Property verification
  async verifyProperty(propertyId: string, isVerified: boolean): Promise<boolean> {
    const property = this.properties.find(p => p.id === propertyId);
    if (!property) return false;

    property.isVerified = isVerified;
    property.verificationStatus = isVerified ? 'verified' : 'rejected';
    property.verificationDate = new Date().toISOString();

    if (isVerified) {
      // Award points for property verification
      await this.awardPoints(property.ownerId, 'PROPERTY_VERIFIED', {
        propertyId: property.id,
        propertyTitle: property.title,
      });
    }

    return true;
  }

  // Points system
  private async awardPoints(
    userId: string,
    action: keyof typeof DEFAULT_PROPERTY_POINTS,
    metadata: Record<string, any> = {}
  ): Promise<void> {
    const points = DEFAULT_PROPERTY_POINTS[action];
    const transaction: PropertyPointsTransaction = {
      id: uuidv4(),
      userId,
      propertyId: metadata.propertyId,
      action,
      points,
      description: this.getPointsDescription(action, metadata),
      createdAt: new Date().toISOString(),
      metadata,
    };

    this.pointsTransactions.push(transaction);
  }

  private getPointsDescription(action: keyof typeof DEFAULT_PROPERTY_POINTS, metadata: Record<string, any>): string {
    switch (action) {
      case 'PROPERTY_LISTED':
        return `Property listed: ${metadata.propertyTitle}`;
      case 'PROPERTY_VERIFIED':
        return `Property verified: ${metadata.propertyTitle}`;
      case 'PROPERTY_VIEWED':
        return `Viewed property: ${metadata.propertyTitle}`;
      case 'PROPERTY_INQUIRY_SENT':
        return `Sent inquiry for: ${metadata.propertyTitle}`;
      case 'PROPERTY_INQUIRY_RECEIVED':
        return `Received inquiry from ${metadata.tenantName} for: ${metadata.propertyTitle}`;
      case 'PROPERTY_BOOKING_MADE':
        return `Made booking for: ${metadata.propertyTitle}`;
      case 'PROPERTY_BOOKING_RECEIVED':
        return `Received booking for: ${metadata.propertyTitle}`;
      case 'PROPERTY_SUCCESSFUL_MATCH':
        return `Successful tenant match for: ${metadata.propertyTitle}`;
      case 'PROPERTY_POSITIVE_REVIEW':
        return `Received positive review for: ${metadata.propertyTitle}`;
      case 'PROPERTY_REVIEW_LEFT':
        return `Left review for: ${metadata.propertyTitle}`;
      case 'LOCATION_SHARED':
        return 'Shared location for property search';
      default:
        return `${action} completed`;
    }
  }

  async getUserPoints(userId: string): Promise<{ total: number; transactions: PropertyPointsTransaction[] }> {
    const userTransactions = this.pointsTransactions.filter(t => t.userId === userId);
    const total = userTransactions.reduce((sum, t) => sum + t.points, 0);

    return {
      total,
      transactions: userTransactions.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    };
  }

  // Utility methods
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  // Get all properties for a specific owner
  async getOwnerProperties(ownerId: string): Promise<PropertyListing[]> {
    return this.properties.filter(p => p.ownerId === ownerId);
  }

  // Get inquiries for a specific property or owner
  async getInquiries(propertyId?: string, ownerId?: string): Promise<PropertyInquiry[]> {
    let filtered = [...this.inquiries];

    if (propertyId) {
      filtered = filtered.filter(i => i.propertyId === propertyId);
    }

    if (ownerId) {
      const ownerProperties = this.properties.filter(p => p.ownerId === ownerId);
      const ownerPropertyIds = ownerProperties.map(p => p.id);
      filtered = filtered.filter(i => ownerPropertyIds.includes(i.propertyId));
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Get bookings
  async getBookings(propertyId?: string, tenantId?: string, ownerId?: string): Promise<PropertyBooking[]> {
    let filtered = [...this.bookings];

    if (propertyId) {
      filtered = filtered.filter(b => b.propertyId === propertyId);
    }

    if (tenantId) {
      filtered = filtered.filter(b => b.tenantId === tenantId);
    }

    if (ownerId) {
      filtered = filtered.filter(b => b.ownerId === ownerId);
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Dashboard-specific methods
  async getPropertiesByOwner(ownerId: string): Promise<PropertyListing[]> {
    return this.properties.filter(p => p.ownerId === ownerId);
  }

  async getInquiriesForOwner(ownerId: string): Promise<PropertyInquiry[]> {
    const ownerProperties = this.properties.filter(p => p.ownerId === ownerId);
    const ownerPropertyIds = ownerProperties.map(p => p.id);

    // Add property titles to inquiries
    const inquiries = this.inquiries.filter(i => ownerPropertyIds.includes(i.propertyId));
    return inquiries.map(inquiry => {
      const property = this.properties.find(p => p.id === inquiry.propertyId);
      return {
        ...inquiry,
        propertyTitle: property?.title || 'Unknown Property'
      };
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getUserPropertyPoints(userId: string): Promise<PropertyPointsTransaction[]> {
    return this.pointsTransactions
      .filter(t => t.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updatePropertyStatus(propertyId: string, status: 'active' | 'inactive' | 'rented'): Promise<boolean> {
    const property = this.properties.find(p => p.id === propertyId);
    if (!property) return false;

    property.status = status;
    property.updatedAt = new Date().toISOString();
    return true;
  }

  async respondToInquiry(inquiryId: string, response: string): Promise<boolean> {
    const inquiry = this.inquiries.find(i => i.id === inquiryId);
    if (!inquiry) return false;

    inquiry.response = response;
    inquiry.status = 'responded';
    inquiry.respondedAt = new Date().toISOString();
    return true;
  }
}

// Export singleton instance
export const propertyService = new PropertyService();
export default propertyService;