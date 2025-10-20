-- Seed data for Haruna Property Manager

-- Insert sample properties (matching the 6 properties from the app)
INSERT INTO properties (id, name, location, property_type, total_units, description, image_url) VALUES
('11111111-1111-1111-1111-111111111111', 'Haruna Towers', 'Wandegeya, Kampala', 'apartment', 45, 'Modern high-rise apartment building in the heart of Wandegeya', '/assets/haruna-towers.jpeg'),
('22222222-2222-2222-2222-222222222222', 'Haruna Shopping Mall', 'Ntinda, Kampala', 'commercial', 30, 'Prime commercial space in bustling Ntinda', '/assets/haruna-mall.jpeg'),
('33333333-3333-3333-3333-333333333333', 'Nakayiza Market', 'Kisenyi, Kampala', 'commercial', 50, 'Traditional market stalls and vendor spaces', '/assets/nakayiza-market.jpeg'),
('44444444-4444-4444-4444-444444444444', 'Segawa Market', 'Kisenyi, Kampala', 'commercial', 40, 'Commercial market complex with modern facilities', '/assets/segawa-market.jpeg'),
('55555555-5555-5555-5555-555555555555', 'Kisenyi Apartment Complex', 'Kisenyi, Kampala', 'apartment', 60, 'Affordable housing complex with family-friendly amenities', '/assets/kisenyi-apartments.jpeg'),
('66666666-6666-6666-6666-666666666666', 'Haruna Estates', 'Ntinda, Kampala', 'apartment', 25, 'Exclusive residential estate with standalone houses', '/assets/haruna-estates.jpeg');

-- Insert sample units for Haruna Towers
INSERT INTO units (property_id, unit_number, unit_type, floor, bedrooms, bathrooms, size_sqft, monthly_rent, status) VALUES
('11111111-1111-1111-1111-111111111111', 'T101', 'Studio', '1', 0, 1, 450, 800000, 'occupied'),
('11111111-1111-1111-1111-111111111111', 'T102', '1 Bedroom', '1', 1, 1, 650, 1200000, 'occupied'),
('11111111-1111-1111-1111-111111111111', 'T201', '2 Bedroom', '2', 2, 2, 900, 1800000, 'occupied'),
('11111111-1111-1111-1111-111111111111', 'T202', '2 Bedroom', '2', 2, 2, 900, 1800000, 'vacant'),
('11111111-1111-1111-1111-111111111111', 'T301', '3 Bedroom', '3', 3, 2, 1200, 2500000, 'occupied'),
('11111111-1111-1111-1111-111111111111', 'T302', '3 Bedroom', '3', 3, 2, 1200, 2500000, 'maintenance');

-- Insert sample units for Haruna Shopping Mall
INSERT INTO units (property_id, unit_number, unit_type, floor, monthly_rent, status, size_sqft) VALUES
('22222222-2222-2222-2222-222222222222', 'M001', 'Shop', 'Ground', 3500000, 'occupied', 800),
('22222222-2222-2222-2222-222222222222', 'M002', 'Shop', 'Ground', 3500000, 'occupied', 800),
('22222222-2222-2222-2222-222222222222', 'M003', 'Shop', 'Ground', 3500000, 'vacant', 800),
('22222222-2222-2222-2222-222222222222', 'M101', 'Office', 'First', 2800000, 'occupied', 600);

-- Insert sample units for Nakayiza Market
INSERT INTO units (property_id, unit_number, unit_type, floor, monthly_rent, status, size_sqft) VALUES
('33333333-3333-3333-3333-333333333333', 'N001', 'Stall', 'Ground', 500000, 'occupied', 200),
('33333333-3333-3333-3333-333333333333', 'N002', 'Stall', 'Ground', 500000, 'occupied', 200),
('33333333-3333-3333-3333-333333333333', 'N003', 'Stall', 'Ground', 500000, 'vacant', 200),
('33333333-3333-3333-3333-333333333333', 'N004', 'Shop', 'Ground', 800000, 'occupied', 350);

-- Insert sample units for Kisenyi Apartment Complex
INSERT INTO units (property_id, unit_number, unit_type, floor, bedrooms, bathrooms, size_sqft, monthly_rent, status) VALUES
('55555555-5555-5555-5555-555555555555', 'K101', '1 Bedroom', '1', 1, 1, 550, 700000, 'occupied'),
('55555555-5555-5555-5555-555555555555', 'K102', '2 Bedroom', '1', 2, 1, 750, 1000000, 'occupied'),
('55555555-5555-5555-5555-555555555555', 'K201', '2 Bedroom', '2', 2, 2, 800, 1100000, 'vacant'),
('55555555-5555-5555-5555-555555555555', 'K202', '3 Bedroom', '2', 3, 2, 1000, 1400000, 'occupied');

-- Insert sample units for Haruna Estates
INSERT INTO units (property_id, unit_number, unit_type, bedrooms, bathrooms, size_sqft, monthly_rent, status) VALUES
('66666666-6666-6666-6666-666666666666', 'H001', '3 Bedroom House', 3, 3, 1800, 3500000, 'occupied'),
('66666666-6666-6666-6666-666666666666', 'H002', '4 Bedroom House', 4, 3, 2200, 4500000, 'occupied'),
('66666666-6666-6666-6666-666666666666', 'H003', '3 Bedroom House', 3, 3, 1800, 3500000, 'vacant');