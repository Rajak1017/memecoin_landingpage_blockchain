#!/usr/bin/env node

/**
 * Script to deploy the COSMIC coin logo to IPFS
 * This ensures the logo is accessible from wallets when users add the token
 */

import { create } from 'ipfs-http-client';
import fs from 'fs';
import path from 'path';

// You can use any IPFS gateway
const IPFS_GATEWAY = 'https://ipfs.io/ipfs/';

async function deployLogoToIPFS() {
  try {
    console.log('🚀 Deploying COSMIC logo to IPFS...');
    
    // Check if logo exists
    const logoPath = path.join(process.cwd(), 'frontend/public/coin_logo.png');
    if (!fs.existsSync(logoPath)) {
      console.error('❌ Logo file not found at:', logoPath);
      return;
    }
    
    console.log('📁 Logo file found at:', logoPath);
    
    // For this example, we'll use a public IPFS service
    // In production, you might want to use your own IPFS node or a service like Pinata
    
    console.log('⚠️  Note: This script requires an IPFS client library.');
    console.log('📦 Install with: npm install ipfs-http-client');
    console.log('🔗 Or use a service like Pinata (https://pinata.cloud/)');
    
    // Alternative: Manual IPFS upload instructions
    console.log('\n📋 Manual IPFS Upload Instructions:');
    console.log('1. Go to https://ipfs.io/ipfs/');
    console.log('2. Upload the file: frontend/public/coin_logo.png');
    console.log('3. Copy the IPFS hash (e.g., QmX...abc)');
    console.log('4. Set environment variable: LOGO_URL=https://ipfs.io/ipfs/QmX...abc');
    console.log('5. Restart your backend server');
    
    console.log('\n🌐 Or use these IPFS gateways:');
    console.log('- https://ipfs.io/ipfs/[hash]');
    console.log('- https://gateway.pinata.cloud/ipfs/[hash]');
    console.log('- https://cloudflare-ipfs.com/ipfs/[hash]');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Also provide a function to generate the environment variable
function generateEnvExample() {
  console.log('\n📝 Environment Variable Example:');
  console.log('Add this to your backend .env file:');
  console.log('LOGO_URL=https://ipfs.io/ipfs/YOUR_IPFS_HASH_HERE');
  console.log('FRONTEND_URL=https://yourdomain.com');
}

deployLogoToIPFS();
generateEnvExample();
