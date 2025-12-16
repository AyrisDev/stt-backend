const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');

const SERVER_URL = process.env.SERVER_URL || 'http://localhost:3000';
const TEST_FILE = process.env.TEST_FILE || './deneme.mp3';

// Test parametreleri
const LANGUAGE_CODE = process.env.LANGUAGE || 'tr'; // tr, en, en_us, de, fr, es, vb.
const SPEAKERS_EXPECTED = parseInt(process.env.SPEAKERS || 2);
const SPEAKER_NAMES = process.env.SPEAKER_NAMES
  ? process.env.SPEAKER_NAMES.split(',')
  : ['Melisa 👩', 'Sude 👱‍♀️'];

async function testTranscription() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 TRANSKRIPSIYON TEST CLIENT');
  console.log('='.repeat(60));
  console.log(`📍 Server: ${SERVER_URL}`);
  console.log(`📁 Test Dosyası: ${TEST_FILE}`);
  console.log(`🌍 Dil: ${LANGUAGE_CODE}`);
  console.log(`👥 Konuşmacı Sayısı: ${SPEAKERS_EXPECTED}`);
  console.log(`🏷️  İsimler: ${SPEAKER_NAMES.join(', ')}`);
  console.log('='.repeat(60) + '\n');

  try {
    // Health check
    console.log('⚡️ Health Check yapılıyor...');
    const healthResponse = await axios.get(`${SERVER_URL}/health`);
    console.log('✅ Server çalışıyor:', healthResponse.data);
    console.log('');

    // Dosya kontrolü
    if (!fs.existsSync(TEST_FILE)) {
      console.error(`❌ HATA: Ses dosyası bulunamadı: ${TEST_FILE}`);
      console.log('\n💡 İpucu: TEST_FILE environment variable ile dosya yolu belirtin:');
      console.log('   TEST_FILE=./path/to/audio.mp3 node test-client.js\n');
      return;
    }

    const stats = fs.statSync(TEST_FILE);
    const fileSizeMB = (stats.size / 1024 / 1024).toFixed(2);
    console.log(`📊 Dosya Boyutu: ${fileSizeMB} MB`);

    // Form data hazırla
    const form = new FormData();
    form.append('file', fs.createReadStream(TEST_FILE));

    // Parametreleri ekle
    form.append('language_code', LANGUAGE_CODE);
    form.append('speakers_expected', SPEAKERS_EXPECTED);
    form.append('speaker_names', JSON.stringify(SPEAKER_NAMES));

    console.log('📤 Dosya gönderiliyor...\n');

    const startTime = Date.now();

    // Transkripsiyon isteği
    const response = await axios.post(`${SERVER_URL}/transcribe`, form, {
      headers: {
        ...form.getHeaders()
      },
      timeout: 300000, // 5 dakika timeout
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        process.stdout.write(`\r⬆️  Yükleniyor: ${percentCompleted}%`);
      }
    });

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('\n\n' + '='.repeat(60));
    console.log('🎉 BAŞARILI!');
    console.log('='.repeat(60));

    if (response.data.metadata) {
      const meta = response.data.metadata;
      console.log(`⏱️  İşlem Süresi: ${duration}s`);
      console.log(`📝 Kelime Sayısı: ${meta.wordCount}`);
      console.log(`🎭 Konuşma Sayısı: ${meta.utteranceCount}`);
      console.log(`🔊 Güven Skoru: ${(meta.confidence * 100).toFixed(1)}%`);
      console.log(`🌍 Dil: ${meta.languageCode}`);
      console.log(`👥 Konuşmacı: ${meta.speakersExpected}`);
    }

    console.log('='.repeat(60));
    console.log('\n📄 TRANSKRIPT:\n');
    console.log(response.data.text);
    console.log('\n' + '='.repeat(60) + '\n');

  } catch (error) {
    console.error('\n❌ HATA OLUŞTU!\n');

    if (error.code === 'ECONNREFUSED') {
      console.error('🔴 Server\'a bağlanılamadı. Server çalışıyor mu?');
      console.error(`   Kontrol et: ${SERVER_URL}\n`);
    } else if (error.code === 'ENOENT') {
      console.error('🔴 Dosya bulunamadı:', TEST_FILE, '\n');
    } else if (error.response) {
      console.error('🔴 Server Hatası:', error.response.status);
      console.error('📋 Detay:', JSON.stringify(error.response.data, null, 2), '\n');
    } else if (error.request) {
      console.error('🔴 Timeout veya network hatası');
      console.error('💡 Dosya çok büyük olabilir veya network yavaş olabilir.\n');
    } else {
      console.error('🔴 Beklenmeyen hata:', error.message, '\n');
    }

    process.exit(1);
  }
}

// Çalıştır
testTranscription();