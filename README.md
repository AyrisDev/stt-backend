# 🎤 Ses Transkripsiyon API

**AssemblyAI** kullanarak ses dosyalarını metne dönüştüren profesyonel Node.js backend servisi.

## ✨ Özellikler

- 🎭 **Speaker Diarization** - 2 konuşmacıyı (Melisa 👩 & Sude 👱‍♀️) otomatik ayırt eder
- 🌍 **Türkçe Desteği** - AssemblyAI'ın Türkçe dil modeli
- 🔒 **Güvenlik** - Dosya tipi/boyut validasyonu, rate limiting
- 📊 **Detaylı Metadata** - Güven skoru, kelime sayısı, süre bilgisi
- 🧹 **Otomatik Temizlik** - Geçici dosyalar otomatik silinir
- 🐳 **Docker Desteği** - Containerization hazır
- 📝 **Kapsamlı Loglama** - Request tracking ve hata yönetimi

## 📦 Kurulum

### 1. Bağımlılıkları Yükle

```bash
npm install
```

### 2. Environment Ayarları

`.env.example` dosyasını `.env` olarak kopyala ve düzenle:

```bash
cp .env.example .env
```

`.env` dosyasındaki değerleri güncelle:

```env
ASSEMBLYAI_API_KEY=your_actual_api_key_here
PORT=3000
MAX_FILE_SIZE_MB=50
```

**AssemblyAI API Key almak için:** https://www.assemblyai.com/

### 3. Sunucuyu Başlat

```bash
npm start
```

Server `http://localhost:3000` adresinde çalışmaya başlar.

## 🚀 Kullanım

### API Endpoints

#### 1. Health Check
```bash
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-12-16T12:00:00.000Z",
  "service": "Audio Transcription API"
}
```

#### 2. Transkripsiyon
```bash
POST /transcribe
Content-Type: multipart/form-data
```

**Request:**
- `file`: Ses dosyası (required)

**Desteklenen Formatlar:**
- MP3, WAV, M4A, MP4, OGG, WEBM, FLAC, AAC

**Response (Başarılı):**
```json
{
  "success": true,
  "text": "**Melisa 👩:** Merhaba, nasılsın?\n\n**Sude 👱‍♀️:** İyiyim, teşekkürler!",
  "metadata": {
    "duration": 45.23,
    "wordCount": 156,
    "confidence": 0.95,
    "audioUrl": "https://assembly.ai/upload/xxx",
    "utteranceCount": 12
  }
}
```

**Response (Hata):**
```json
{
  "error": "Dosya boyutu çok büyük. Maksimum: 50MB"
}
```

### cURL Örneği

```bash
curl -X POST http://localhost:3000/transcribe \
  -F "file=@/path/to/audio.mp3"
```

### JavaScript Test Client

```bash
node test-client.js
```

## 📁 Proje Yapısı

```
melb/
├── server.js              # Ana Express sunucusu
├── test-client.js         # Test client
├── package.json           # Bağımlılıklar
├── .env                   # Environment değişkenleri (git'e eklenmemeli)
├── .env.example           # Environment template
├── .gitignore             # Git ignore kuralları
├── Dockerfile             # Docker yapılandırması
├── README.md              # Bu dosya
└── uploads/               # Geçici dosya klasörü
    └── .gitkeep
```

## 🐳 Docker ile Çalıştırma

### Build

```bash
docker build -t ses-transcribe-api .
```

### Run

```bash
docker run -p 3000:3000 \
  -e ASSEMBLYAI_API_KEY=your_api_key \
  ses-transcribe-api
```

## 🔧 Yapılandırma

### Environment Değişkenleri

| Değişken | Açıklama | Default |
|----------|----------|---------|
| `ASSEMBLYAI_API_KEY` | AssemblyAI API anahtarı | (required) |
| `PORT` | Sunucu portu | 3000 |
| `MAX_FILE_SIZE_MB` | Maksimum dosya boyutu (MB) | 50 |
| `CORS_ORIGIN` | CORS origin ayarı | * (herkese açık) |
| `NODE_ENV` | Çalışma ortamı | development |

## 🛡️ Güvenlik

- ✅ Sadece audio dosyaları kabul edilir
- ✅ Dosya boyutu sınırlaması (varsayılan: 50MB)
- ✅ API anahtarı `.gitignore`'da
- ✅ Error mesajları production'da filtrelenir
- ✅ Geçici dosyalar otomatik temizlenir
- ✅ CORS yapılandırması

## 📊 API Limitleri

- **Dosya Boyutu:** Varsayılan 50MB (yapılandırılabilir)
- **Dosya Formatı:** Audio dosyaları only
- **AssemblyAI Limitleri:** API key'e bağlı ([Pricing](https://www.assemblyai.com/pricing))

## 🧪 Test

Test dosyası ile API'yi test et:

```bash
# Sunucuyu başlat
npm start

# Başka terminalde test et
node test-client.js
```

## 🐛 Hata Ayıklama

### "ASSEMBLYAI_API_KEY bulunamadı" hatası
`.env` dosyasının mevcut olduğundan ve doğru API key'i içerdiğinden emin ol.

### "Desteklenmeyen dosya formatı" hatası
Sadece audio formatları (.mp3, .wav, .m4a vb.) kabul edilir.

### "Dosya boyutu çok büyük" hatası
`.env` dosyasında `MAX_FILE_SIZE_MB` değerini artır.

## 📝 Changelog

### v1.0.0 (2025-12-16)
- ✅ AssemblyAI SDK entegrasyonu düzeltildi
- ✅ Dosya upload mekanizması eklendi
- ✅ Speaker diarization (Melisa/Sude)
- ✅ Güvenlik validasyonları
- ✅ Kapsamlı loglama
- ✅ Error handling
- ✅ Health check endpoint
- ✅ Docker desteği

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing`)
3. Commit yapın (`git commit -m 'feat: amazing feature'`)
4. Push yapın (`git push origin feature/amazing`)
5. Pull Request açın

## 📄 Lisans

MIT

## 🔗 Kaynaklar

- [AssemblyAI Documentation](https://www.assemblyai.com/docs)
- [AssemblyAI API Reference](https://www.assemblyai.com/docs/api-reference)
- [Speaker Diarization Guide](https://www.assemblyai.com/docs/models/speaker-diarization)

---

**Made with ❤️ by Mustafa Yıldız**
