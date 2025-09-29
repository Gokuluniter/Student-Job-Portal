// Test script for RapidAPI integration
// Run this with: node test-rapidapi.js

const RAPIDAPI_KEY = '146612e957msh9efe39f0a8b2803p183acbjsne09177d25fe3';

async function testLinkedInAPI() {
  try {
    console.log('🔍 Testing LinkedIn Data API...');
    
    const response = await fetch('https://linkedin-data-api.p.rapidapi.com/get-company-by-domain?domain=apple.com', {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'linkedin-data-api.p.rapidapi.com'
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ LinkedIn API working!');
      console.log('Company data:', data);
    } else {
      console.log('❌ LinkedIn API failed:', response.status, response.statusText);
    }
  } catch (error) {
    console.log('❌ LinkedIn API error:', error.message);
  }
}

async function testIndeedAPI() {
  try {
    console.log('🔍 Testing Indeed API...');
    
    const response = await fetch('https://indeed-indeed.p.rapidapi.com/apisearch', {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'indeed-indeed.p.rapidapi.com'
      },
      body: JSON.stringify({
        publisher: 'demo',
        v: '2',
        format: 'json',
        q: 'software engineer',
        l: 'India',
        sort: 'date',
        radius: '25',
        st: 'employer',
        jt: 'fulltime,parttime,contract,internship',
        start: '0',
        limit: '5'
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Indeed API working!');
      console.log('Jobs found:', data.results?.length || 0);
    } else {
      console.log('❌ Indeed API failed:', response.status, response.statusText);
    }
  } catch (error) {
    console.log('❌ Indeed API error:', error.message);
  }
}

async function testGlassdoorAPI() {
  try {
    console.log('🔍 Testing Glassdoor API...');
    
    const response = await fetch('https://glassdoor-api.p.rapidapi.com/jobs', {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'glassdoor-api.p.rapidapi.com'
      },
      body: JSON.stringify({
        query: 'software engineer',
        location: 'India',
        country: 'India',
        format: 'json'
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Glassdoor API working!');
      console.log('Jobs found:', data.jobs?.length || 0);
    } else {
      console.log('❌ Glassdoor API failed:', response.status, response.statusText);
    }
  } catch (error) {
    console.log('❌ Glassdoor API error:', error.message);
  }
}

async function runTests() {
  console.log('🚀 Testing RapidAPI Integration...');
  console.log('API Key:', RAPIDAPI_KEY.substring(0, 20) + '...');
  console.log('');

  await testLinkedInAPI();
  console.log('');
  
  await testIndeedAPI();
  console.log('');
  
  await testGlassdoorAPI();
  console.log('');
  
  console.log('✅ API testing complete!');
  console.log('');
  console.log('Next steps:');
  console.log('1. Create .env.local file with your API key');
  console.log('2. Restart your development server');
  console.log('3. Test the job portal with real-time data');
}

runTests().catch(console.error);
