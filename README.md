# 🎤 Ses Transkripsiyon API

**AssemblyAI** kullanarak ses dosyalarını metne dönüştüren profesyonel Node.js backend servisi. Coolify ile tek tıkla deploy edilebilir.

## ✨ Özellikler

- 🎭 **Dinamik Speaker Diarization** - İstediğiniz sayıda konuşmacıyı ayırt edebilir
- 🌍 **Çoklu Dil Desteği** - 99+ dil desteği (Türkçe, İngilizce, vb.)
- 🏷️ **Özelleştirilebilir İsimler** - Konuşmacı isimlerini kendiniz belirleyin
- 🔒 **Güvenlik** - Dosya tipi/boyut validasyonu
- 📊 **Detaylı Metadata** - Güven skoru, kelime sayısı, süre bilgisi
- 🐳 **Docker & Coolify Ready** - Tek komutla deploy
- 📝 **Kapsamlı Loglama** - Request tracking ve hata yönetimi

## 🚀 Hızlı Başlangıç

### Yerel Geliştirme

```bash
# Bağımlılıkları yükle
npm install

# .env dosyasını yapılandır
cp .env.example .env
# .env dosyasını düzenle ve ASSEMBLYAI_API_KEY ekle

# Servisi başlat
npm start

# Test et
npm test
```

## 🐳 Coolify ile Deploy

### 1. Coolify'da Yeni Proje Oluştur

1. Coolify dashboard'a gir
2. **New Resource** → **Docker Compose**
3. Git repository'nizi bağlayın
4. Branch seçin (örn: `main`)

### 2. Environment Variables Ayarla

Coolify dashboard'da şu environment variable'ları ekleyin:

```env
ASSEMBLYAI_API_KEY=your_assemblyai_api_key_here
PORT=3000
MAX_FILE_SIZE_MB=50
CORS_ORIGIN=*
NODE_ENV=production
```

### 3. Deploy

- **Build Command:** `docker compose build`
- **Start Command:** `docker compose up -d`
- **Health Check:** `/health`
- **Port:** `3000`

Deploy butonuna basın! 🚀

### Alternatif: Docker Manuel Deploy

```bash
# Build
docker compose build

# Run
docker compose up -d

# Logs
docker compose logs -f

# Stop
docker compose down
```

## 📡 API Kullanımı

### Endpoint: POST /transcribe

**Multipart Form Data ile gönderim:**

| Field | Type | Required | Default | Açıklama |
|-------|------|----------|---------|----------|
| `file` | File | ✅ | - | Ses dosyası |
| `language_code` | String | ❌ | `tr` | Dil kodu ([Desteklenen diller](https://www.assemblyai.com/docs/concepts/supported-languages)) |
| `speakers_expected` | Integer | ❌ | `2` | Beklenen konuşmacı sayısı |
| `speaker_names` | JSON Array | ❌ | `[]` | Konuşmacı isimleri `["Ahmet", "Mehmet"]` |

### Örnek Kullanımlar

#### 1️⃣ Temel Kullanım (Varsayılan: Türkçe, 2 konuşmacı)

```bash
curl -X POST http://localhost:3000/transcribe \
  -F "file=@audio.mp3"
```

#### 2️⃣ İngilizce, 3 konuşmacı

```bash
curl -X POST http://localhost:3000/transcribe \
  -F "file=@audio.mp3" \
  -F "language_code=en" \
  -F "speakers_expected=3" \
  -F 'speaker_names=["Alice", "Bob", "Charlie"]'
```

#### 3️⃣ JavaScript Örneği

```javascript
const FormData = require('form-data');
const fs = require('fs');
const axios = require('axios');

const form = new FormData();
form.append('file', fs.createReadStream('./audio.mp3'));
form.append('language_code', 'tr');
form.append('speakers_expected', 2);
form.append('speaker_names', JSON.stringify(['Melisa 👩', 'Sude 👱‍♀️']));

const response = await axios.post('http://localhost:3000/transcribe', form, {
  headers: form.getHeaders()
});

console.log(response.data.text);
```

#### 4️⃣ Python Örneği

```python
import requests

files = {'file': open('audio.mp3', 'rb')}
data = {
    'language_code': 'tr',
    'speakers_expected': 2,
    'speaker_names': '["Ahmet", "Ayşe"]'
}

response = requests.post('http://localhost:3000/transcribe', files=files, data=data)
print(response.json()['text'])
```

### Response Formatı

```json
{
  "success": true,
  "text": "**Melisa 👩:** Merhaba, nasılsın?\n\n**Sude 👱‍♀️:** İyiyim, teşekkürler!",
  "metadata": {
    "duration": 45.23,
    "wordCount": 156,
    "confidence": 0.95,
    "audioUrl": "https://assembly.ai/upload/xxx",
    "utteranceCount": 12,
    "languageCode": "tr",
    "speakersExpected": 2,
    "speakerNames": ["Melisa 👩", "Sude 👱‍♀️"]
  }
}
```

## 🌍 Desteklenen Diller

AssemblyAI 99+ dili destekler. Popüler olanlar:

| Kod | Dil |
|-----|-----|
| `tr` | Türkçe |
| `en` | İngilizce |
| `en_us` | Amerikan İngilizcesi |
| `en_uk` | İngiliz İngilizcesi |
| `de` | Almanca |
| `fr` | Fransızca |
| `es` | İspanyolca |
| `it` | İtalyanca |
| `pt` | Portekizce |
| `ar` | Arapça |

[Tam liste için AssemblyAI dokümantasyonu](https://www.assemblyai.com/docs/concepts/supported-languages)

## 🔧 Environment Variables

| Variable | Açıklama | Default | Required |
|----------|----------|---------|----------|
| `ASSEMBLYAI_API_KEY` | AssemblyAI API anahtarı | - | ✅ |
| `PORT` | Server portu | `3000` | ❌ |
| `MAX_FILE_SIZE_MB` | Max dosya boyutu (MB) | `50` | ❌ |
| `CORS_ORIGIN` | CORS origin | `*` | ❌ |
| `NODE_ENV` | Ortam (development/production) | `development` | ❌ |

## 📁 Proje Yapısı

```
melb/
├── server.js              # Ana Express sunucusu
├── test-client.js         # Test client
├── package.json           # Dependencies
├── Dockerfile             # Multi-stage production build
├── docker-compose.yml     # Coolify deployment config
├── .dockerignore          # Docker ignore patterns
├── .coolify               # Coolify meta config
├── .gitignore             # Git ignore
├── .env.example           # Environment template
├── README.md              # Bu dosya
└── uploads/               # Geçici upload klasörü
```

## 🛡️ Güvenlik

- ✅ Multi-stage Docker build
- ✅ Non-root user in container
- ✅ File type validation (audio only)
- ✅ File size limits
- ✅ Environment variable validation
- ✅ Automatic temp file cleanup
- ✅ CORS configuration
- ✅ Health checks

## 📊 Health Check

```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2025-12-16T12:00:00.000Z",
  "service": "Audio Transcription API"
}
```

## 🧪 Test

```bash
# Varsayılan test (Türkçe, 2 konuşmacı)
npm test

# Özel parametrelerle test
LANGUAGE=en \
SPEAKERS=3 \
SPEAKER_NAMES="Alice,Bob,Charlie" \
TEST_FILE=./my-audio.mp3 \
npm test
```

## 🐛 Sorun Giderme

### "ASSEMBLYAI_API_KEY bulunamadı"
`.env` dosyasının mevcut olduğundan ve API key içerdiğinden emin olun.

### "Desteklenmeyen dosya formatı"
Sadece audio formatları kabul edilir: `.mp3`, `.wav`, `.m4a`, `.ogg`, `.webm`, `.flac`, `.aac`

### "Dosya boyutu çok büyük"
`MAX_FILE_SIZE_MB` environment variable'ını artırın.

### Coolify Deploy Sorunları

1. Environment variables'ın doğru set edildiğinden emin olun
2. Health check endpoint'ini `/health` olarak ayarlayın
3. Port mapping'i kontrol edin (3000:3000)
4. Logs'u inceleyin: `docker compose logs -f`

## 📝 API Rate Limits

AssemblyAI'ın kendi rate limit'leri vardır. Detaylar için:
https://www.assemblyai.com/docs/limits

## 🔗 Kaynaklar

- [AssemblyAI Documentation](https://www.assemblyai.com/docs)
- [Coolify Documentation](https://coolify.io/docs)
- [Supported Languages](https://www.assemblyai.com/docs/concepts/supported-languages)
- [Speaker Diarization](https://www.assemblyai.com/docs/models/speaker-diarization)

## 📄 Lisans

MIT

---

**Made with ❤️ by Mustafa Yıldız**
