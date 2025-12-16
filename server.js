const express = require('express');
const multer = require('multer');
const { AssemblyAI } = require('assemblyai');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
const MAX_FILE_SIZE = (process.env.MAX_FILE_SIZE_MB || 50) * 1024 * 1024; // MB to bytes

// ========================================
// CONFIGURATION
// ========================================

// AssemblyAI Client
if (!process.env.ASSEMBLYAI_API_KEY) {
  console.error('❌ HATA: ASSEMBLYAI_API_KEY bulunamadı! .env dosyasını kontrol edin.');
  process.exit(1);
}

const client = new AssemblyAI({
  apiKey: process.env.ASSEMBLYAI_API_KEY
});

// CORS Configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST'],
  credentials: true
}));

app.use(express.json());

// ========================================
// FILE UPLOAD CONFIGURATION
// ========================================

// Uploads klasörü
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer file filter - sadece audio dosyaları
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/wave',
    'audio/x-wav',
    'audio/m4a',
    'audio/x-m4a',
    'audio/mp4',
    'audio/ogg',
    'audio/webm',
    'audio/flac',
    'audio/aac'
  ];

  const allowedExts = ['.mp3', '.wav', '.m4a', '.mp4', '.ogg', '.webm', '.flac', '.aac'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimes.includes(file.mimetype) || allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Desteklenmeyen dosya formatı. İzin verilen: ${allowedExts.join(', ')}`));
  }
};

const upload = multer({
  dest: uploadsDir,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1
  },
  fileFilter: fileFilter
});

// ========================================
// HELPER FUNCTIONS
// ========================================

const cleanupFile = (filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`🗑️  Dosya silindi: ${path.basename(filePath)}`);
    }
  } catch (error) {
    console.error(`⚠️  Dosya silinemedi: ${error.message}`);
  }
};

const logRequest = (req) => {
  const timestamp = new Date().toISOString();
  const ip = req.ip || req.connection.remoteAddress;
  console.log(`[${timestamp}] 📥 ${req.method} ${req.path} - IP: ${ip}`);
};

// ========================================
// ROUTES
// ========================================

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Audio Transcription API'
  });
});

// Main transcription endpoint
app.post('/transcribe', upload.single('file'), async (req, res) => {
  const startTime = Date.now();
  let filePath = null;

  try {
    logRequest(req);

    // Dosya kontrolü
    if (!req.file) {
      return res.status(400).json({
        error: 'Dosya yüklenmedi.',
        details: 'Lütfen "file" alanında bir ses dosyası gönderin.'
      });
    }

    filePath = req.file.path;
    const fileSize = (req.file.size / 1024 / 1024).toFixed(2);

    // İstek body'sinden parametreleri al
    const languageCode = req.body.language_code || req.body.language || 'tr';
    const speakersExpected = parseInt(req.body.speakers_expected || req.body.speakers || 2);

    // Speaker isimleri - JSON string veya array kabul et
    let speakerNames = [];
    if (req.body.speaker_names) {
      try {
        speakerNames = typeof req.body.speaker_names === 'string'
          ? JSON.parse(req.body.speaker_names)
          : req.body.speaker_names;
      } catch (e) {
        console.warn('⚠️  speaker_names parse edilemedi, varsayılan isimler kullanılacak');
        speakerNames = [];
      }
    }

    // Varsayılan speaker isimleri
    const defaultSpeakerNames = {
      'A': speakerNames[0] || 'Konuşmacı A 👤',
      'B': speakerNames[1] || 'Konuşmacı B 👤',
      'C': speakerNames[2] || 'Konuşmacı C 👤',
      'D': speakerNames[3] || 'Konuşmacı D 👤'
    };

    console.log(`\n${'='.repeat(60)}`);
    console.log(`🎤 Yeni Transkripsiyon İsteği`);
    console.log(`${'='.repeat(60)}`);
    console.log(`📁 Dosya: ${req.file.originalname}`);
    console.log(`📊 Boyut: ${fileSize} MB`);
    console.log(`📝 MIME: ${req.file.mimetype}`);
    console.log(`🌍 Dil: ${languageCode}`);
    console.log(`👥 Beklenen Konuşmacı: ${speakersExpected}`);
    console.log(`🏷️  İsimler: ${speakerNames.join(', ') || 'Varsayılan'}`);
    console.log(`${'='.repeat(60)}\n`);

    // AssemblyAI'a dosyayı upload et
    console.log('⬆️  AssemblyAI\'a yükleniyor...');

    // Dosyayı ReadStream olarak oku
    const audioData = fs.readFileSync(filePath);

    // Önce dosyayı AssemblyAI'a yükle
    const uploadUrl = await client.files.upload(audioData);
    console.log(`✅ Yüklendi: ${uploadUrl}`);

    // Transkripsiyon parametreleri
    const params = {
      audio_url: uploadUrl,
      speaker_labels: speakersExpected > 1,  // Birden fazla konuşmacı varsa aktif
      language_code: languageCode
    };

    // Eğer speaker count belirtilmişse ekle
    if (speakersExpected > 1) {
      params.speakers_expected = speakersExpected;
    }

    console.log('⏳ Transkripsiyon işlemi başlatıldı...');
    console.log(`📋 Parametreler:`, JSON.stringify(params, null, 2));

    // Transkribe et
    const transcript = await client.transcripts.transcribe(params);

    // Dosyayı temizle
    cleanupFile(filePath);
    filePath = null;

    // Hata kontrolü
    if (transcript.status === 'error') {
      console.error('❌ AssemblyAI Hatası:', transcript.error);
      return res.status(500).json({
        error: 'Transkripsiyon başarısız.',
        details: transcript.error
      });
    }

    // Formatlama (Dinamik speaker isimleri)
    let formattedText = '';
    let wordCount = 0;

    if (transcript.utterances && transcript.utterances.length > 0) {
      transcript.utterances.forEach(utterance => {
        const speakerName = defaultSpeakerNames[utterance.speaker] || `Konuşmacı ${utterance.speaker} �`;
        formattedText += `**${speakerName}:** ${utterance.text}\n\n`;
        wordCount += utterance.words?.length || 0;
      });
    } else {
      formattedText = transcript.text || 'Metin bulunamadı.';
      wordCount = transcript.words?.length || 0;
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`\n${'='.repeat(60)}`);
    console.log(`✅ BAŞARILI - ${duration}s`);
    console.log(`${'='.repeat(60)}`);
    console.log(`📝 Toplam Kelime: ${wordCount}`);
    console.log(`🎭 Konuşmacı Sayısı: ${transcript.utterances?.length || 0} konuşma`);
    console.log(`🔊 Güven Skoru: ${(transcript.confidence * 100).toFixed(1)}%`);
    console.log(`${'='.repeat(60)}\n`);

    // Sonucu gönder
    res.json({
      success: true,
      text: formattedText.trim(),
      metadata: {
        duration: parseFloat(duration),
        wordCount: wordCount,
        confidence: transcript.confidence,
        audioUrl: uploadUrl,
        utteranceCount: transcript.utterances?.length || 0,
        languageCode: languageCode,
        speakersExpected: speakersExpected,
        speakerNames: speakerNames
      }
    });

  } catch (error) {
    console.error('\n❌ HATA:', error.message);
    console.error(error.stack);

    // Hata durumunda dosyayı temizle
    if (filePath) cleanupFile(filePath);

    // Hata tipine göre response
    if (error.message.includes('Desteklenmeyen dosya')) {
      return res.status(400).json({
        error: error.message
      });
    }

    res.status(500).json({
      error: 'Sunucu hatası oluştu.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint bulunamadı.',
    availableEndpoints: [
      'GET /health',
      'POST /transcribe'
    ]
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Express Error:', err);

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: `Dosya boyutu çok büyük. Maksimum: ${MAX_FILE_SIZE / 1024 / 1024}MB`
      });
    }
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({
    error: 'Sunucu hatası.',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ========================================
// SERVER START
// ========================================

app.listen(port, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 SES TRANSKRİPSİYON SERVİSİ HAZIR');
  console.log('='.repeat(60));
  console.log(`📍 URL: http://localhost:${port}`);
  console.log(`📝 Max Dosya: ${MAX_FILE_SIZE / 1024 / 1024}MB`);
  console.log(`🌍 CORS: ${process.env.CORS_ORIGIN || 'Herkese açık'}`);
  console.log(`🔑 API Key: ${process.env.ASSEMBLYAI_API_KEY.substring(0, 8)}...`);
  console.log('='.repeat(60));
  console.log('Kullanılabilir Endpoint\'ler:');
  console.log('  - GET  /health     (Servis durumu)');
  console.log('  - POST /transcribe (Ses transkribe et)');
  console.log('='.repeat(60) + '\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 Sunucu kapatılıyor...');
  process.exit(0);
});