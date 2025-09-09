#!/usr/bin/env node

/**
 * Test script to verify the COSMIC logo functionality
 */

const BASE_URL = process.env.BACKEND_URL || 'http://localhost:3001';

async function testLogoFunctionality() {
  console.log('🧪 Testing COSMIC Logo Functionality...\n');
  
  try {
    // Test 1: Check token info endpoint
    console.log('📋 Test 1: Token Info Endpoint');
    const tokenInfoResponse = await fetch(`${BASE_URL}/token/info`);
    if (tokenInfoResponse.ok) {
      const tokenInfo = await tokenInfoResponse.json();
      console.log('✅ Token info endpoint working');
      console.log('   - Name:', tokenInfo.name);
      console.log('   - Symbol:', tokenInfo.symbol);
      console.log('   - Logo URL:', tokenInfo.logo);
      
      // Test if logo URL is accessible
      try {
        const logoResponse = await fetch(tokenInfo.logo);
        if (logoResponse.ok) {
          console.log('✅ Logo URL is accessible');
        } else {
          console.log('❌ Logo URL not accessible (Status:', logoResponse.status, ')');
        }
      } catch (logoError) {
        console.log('❌ Logo URL error:', logoError.message);
      }
    } else {
      console.log('❌ Token info endpoint failed (Status:', tokenInfoResponse.status, ')');
    }
    
    console.log('');
    
    // Test 2: Check token metadata endpoint
    console.log('📋 Test 2: Token Metadata Endpoint');
    const metadataResponse = await fetch(`${BASE_URL}/token/metadata`);
    if (metadataResponse.ok) {
      const metadata = await metadataResponse.json();
      console.log('✅ Token metadata endpoint working');
      console.log('   - Logo URL:', metadata.logo);
      console.log('   - Description:', metadata.description);
    } else {
      console.log('❌ Token metadata endpoint failed (Status:', metadataResponse.status, ')');
    }
    
    console.log('');
    
    // Test 3: Check config endpoint
    console.log('📋 Test 3: Config Endpoint');
    const configResponse = await fetch(`${BASE_URL}/config`);
    if (configResponse.ok) {
      const config = await configResponse.json();
      console.log('✅ Config endpoint working');
      console.log('   - Token Address:', config.tokenAddress);
      console.log('   - Chain ID:', config.chainId);
    } else {
      console.log('❌ Config endpoint failed (Status:', configResponse.status, ')');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
  
  console.log('\n🎯 Next Steps:');
console.log('1. ✅ Logo already uploaded to IPFS!');
console.log('2. ✅ LOGO_URL environment variable should be set');
console.log('3. ✅ Restart backend server');
console.log('4. ✅ Test adding token to MetaMask');
console.log('\n🔗 Your Logo URL: https://gateway.pinata.cloud/ipfs/bafkreiabjoflbouc2emlddv5wfkui636xen6667o4iqfd2ycggkuigmb7y');
}

// Run the test
testLogoFunctionality();
