/**
 * Test script for new backend features
 * Tests: Vehicle Lookup, Booking History, Car Services CRUD
 */

const BASE_URL = 'http://localhost:5000';

// Helper function to make requests
async function makeRequest(method, endpoint, body = null, token = null) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const options = {
        method,
        headers
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, options);
        const data = await response.json();
        return { status: response.status, data };
    } catch (error) {
        return { error: error.message };
    }
}

async function testNewFeatures() {
    console.log('='.repeat(60));
    console.log('Testing New Backend Features');
    console.log('='.repeat(60));

    // Test 1: Vehicle Lookup by Registration
    console.log('\n1. Testing Vehicle Lookup by Registration...');
    console.log('-'.repeat(60));

    const testRegos = [
        { state: 'VIC', rego: 'ABC123' },
        { state: 'NSW', rego: 'XYZ789' },
        { state: 'QLD', rego: 'TEST01' }
    ];

    for (const { state, rego } of testRegos) {
        const result = await makeRequest('GET', `/api/vehicles/lookup/${state}/${rego}`, null, 'dummy-token');
        console.log(`\n  Lookup ${state} ${rego}:`);
        console.log(`  Status: ${result.status}`);
        if (result.data && result.data.data) {
            const vehicle = result.data.data;
            console.log(`  Vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.variant}`);
            console.log(`  Details: ${vehicle.details}`);
            console.log(`  Color: ${vehicle.color}, Body: ${vehicle.bodyType}, Doors: ${vehicle.doors}`);
        }
    }

    // Test 2: Booking History
    console.log('\n\n2. Testing Booking History...');
    console.log('-'.repeat(60));

    const historyResult = await makeRequest('GET', '/api/bookings/history', null, 'dummy-token');
    console.log(`  Status: ${historyResult.status}`);
    console.log(`  Response: ${JSON.stringify(historyResult.data, null, 2)}`);

    // Test 3: Car Services - Get All
    console.log('\n\n3. Testing Car Services - Get All...');
    console.log('-'.repeat(60));

    const servicesResult = await makeRequest('GET', '/api/car-services');
    console.log(`  Status: ${servicesResult.status}`);
    console.log(`  Message: ${servicesResult.data.message}`);
    console.log(`  Total Services: ${servicesResult.data.data?.pagination?.total || 0}`);

    // Test 4: Car Services - Search  
    console.log('\n\n4. Testing Car Services - Search...');
    console.log('-'.repeat(60));

    const searchResult = await makeRequest('GET', '/api/car-services?search=oil');
    console.log(`  Status: ${searchResult.status}`);
    console.log(`  Message: ${searchResult.data.message}`);

    // Test 5: Car Services - Get by Slug (should fail until we create one)
    console.log('\n\n5. Testing Car Services - Get by Slug...');
    console.log('-'.repeat(60));

    const slugResult = await makeRequest('GET', '/api/car-services/oil-change');
    console.log(`  Status: ${slugResult.status}`);
    console.log(`  Message: ${slugResult.data.message}`);

    console.log('\n' + '='.repeat(60));
    console.log('Testing Complete');
    console.log('='.repeat(60));
    console.log('\nNOTE: To test protected routes (Create/Update/Delete Car Services),');
    console.log('you need to:');
    console.log('1. Login first to get a valid token');
    console.log('2. Use an admin account');
    console.log('3. Pass the token in the request headers');
}

// Run tests if this file is executed directly
if (require.main === module) {
    console.log('Waiting 2 seconds for server to start...\n');
    setTimeout(() => {
        testNewFeatures().catch(console.error);
    }, 2000);
}

module.exports = { makeRequest, testNewFeatures };
