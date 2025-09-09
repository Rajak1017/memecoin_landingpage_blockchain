#!/usr/bin/env node

/**
 * Quick script to verify your COSMIC logo is accessible
 */

const LOGO_URL = 'https://gateway.pinata.cloud/ipfs/bafkreiabjoflbouc2emlddv5wfkui636xen6667o4iqfd2ycggkuigmb7y';

async function verifyLogo() {
  console.log('🔍 Verifying COSMIC Logo Accessibility...\n');
  console.log('📍 Logo URL:', LOGO_URL);
  console.log('');
  
  try {
    console.log('📡 Testing logo URL...');
    const response = await fetch(LOGO_URL);
    
    if (response.ok) {
      console.log('✅ Logo URL is accessible!');
      console.log('📊 Status:', response.status);
      console.log('📏 Content Length:', response.headers.get('content-length') || 'Unknown');
      console.log('🔒 Content Type:', response.headers.get('content-type') || 'Unknown');
      console.log('');
      console.log('🎉 Your logo is ready to use in wallets!');
    } else {
      console.log('❌ Logo URL not accessible');
      console.log('📊 Status:', response.status);
      console.log('📝 Status Text:', response.statusText);
    }
  } catch (error) {
    console.log('❌ Error accessing logo:', error.message);
  }
  
  console.log('\n📋 Next Steps:');
  console.log('1. Create backend/.env file with LOGO_URL');
  console.log('2. Restart your backend server');
  console.log('3. Test the logo in your frontend');
}

verifyLogo();
